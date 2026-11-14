import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { router } from "expo-router";

import { baseUrl, endPoints } from "./endpoints";
import { getToken, getRefreshToken, setToken, setRefreshToken, removeTokens } from "@/utils/storage";
import { getLocale } from "@/lib/i18n";

type SendApiReqParams = AxiosRequestConfig & {
  isAuthenticated?: boolean;
};

export type ApiError = Error & { status?: number };

let isRefreshing = false;

let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
  config: AxiosRequestConfig;
}> = [];

function processQueue(error: Error | null, newToken: string | null = null) {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
    } else if (newToken && config.headers) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
      resolve(config);
    }
  });
  failedQueue = [];
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken();
  const response = await axios.post(
    `${baseUrl}${endPoints.getAccessToken}`,
    {},
    {
      headers: refreshToken
        ? { "x-refresh-token": refreshToken }
        : undefined,
      withCredentials: true,
    }
  );

  const { access_token, refresh_token } = response.data;
  setToken(access_token);
  if (refresh_token) setRefreshToken(refresh_token);
  return access_token;
}

function attachRequestInterceptor(instance: AxiosInstance, isAuthenticated: boolean): void {
  instance.interceptors.request.use(
    async (config: any) => {
      config.headers = {
        ...config.headers,
        "x-locale": getLocale(),
      };

      if (isAuthenticated) {
        let token = getToken();
        if (!token) {
          token = await refreshAccessToken();
        }
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
}

function attachResponseInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (res: AxiosResponse) => res.data,
    async (error) => {
      const originalRequest = error.config;

      if (
        error?.response?.status === 401 &&
        !originalRequest._retry &&
        originalRequest.headers?.Authorization
      ) {
        originalRequest._retry = true;

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject, config: originalRequest });
          })
            .then((config) => instance(config as AxiosRequestConfig))
            .catch((err) => Promise.reject(err));
        }

        isRefreshing = true;

        try {
          const newToken = await refreshAccessToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          return instance(originalRequest);
        } catch {
          removeTokens();
          router.replace("/(auth)/signin");
          const err: ApiError = new Error("Session expired. Please log in again.");
          err.status = 401;
          throw err;
        } finally {
          isRefreshing = false;
        }
      }

      const err: ApiError = new Error(error?.message);
      err.status = error?.response?.status;
      err.message = error?.response?.data?.message ?? error?.message;
      throw err;
    }
  );
}

export function sendApiReq<T = unknown>({
  isAuthenticated = true,
  ...rest
}: SendApiReqParams): Promise<T> {
  const instance = axios.create({ baseURL: baseUrl });
  attachRequestInterceptor(instance, isAuthenticated);
  attachResponseInterceptor(instance);
  return instance(rest) as Promise<T>;
}
