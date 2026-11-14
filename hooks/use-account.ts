import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Alert } from "react-native";

import {
  checkApprovalStatus, forgotPass, login, logout, registerImage,
  resendVerifyEmail, resetPass, signup, updateEmail, updateMobile,
  updatePassword, userDetailsMini, isExists,
} from "@/actions";
import { setToken, setRefreshToken, removeTokens } from "@/utils/storage";
import { useTranslations } from "@/lib/i18n";

export function useSignup() {
  const t = useTranslations("auth.toasts");
  return useMutation({
    mutationFn: signup,
    onSuccess() {
      Alert.alert(t("accountCreated"));
      router.replace("/(auth)/signin");
    },
    onError(error: Error) {
      Alert.alert(t("signupFailed"), error?.message);
    },
  });
}

export function useRegisterImage() {
  return useMutation({
    mutationFn: registerImage,
  });
}

export function useLogin() {
  const t = useTranslations("auth.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess(res: any) {
      const { access_token, refresh_token, ...rest } = res;
      setToken(access_token);
      if (refresh_token) setRefreshToken(refresh_token);
      queryClient.setQueryData(["user-details-mini"], rest);
      router.replace("/(user)");
    },
    onError(error: Error) {
      Alert.alert(t("loginFailed"), error?.message);
    },
  });
}

export function useCheckApprovalStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: checkApprovalStatus,
    onSuccess(res: any) {
      const { access_token, refresh_token, ...rest } = res;
      setToken(access_token);
      if (refresh_token) setRefreshToken(refresh_token);
      queryClient.setQueryData(["user-details-mini"], rest);
      router.replace("/(user)");
    },
    onError(error: Error) {
      Alert.alert(error?.message);
    },
  });
}

export function useIsExists() {
  return useMutation({
    mutationFn: isExists,
  });
}

export function useForgotPass() {
  const t = useTranslations("auth.toasts");
  return useMutation({
    mutationFn: forgotPass,
    onSuccess(data) {
      Alert.alert(t("checkYourEmail"), data?.message);
      router.push("/(auth)/reset-pass");
    },
    onError(error: Error) {
      Alert.alert(t("resetLinkFailed"), error?.message);
    },
  });
}

export function useResetPass() {
  const t = useTranslations("auth.toasts");
  return useMutation({
    mutationFn: resetPass,
    onSuccess() {
      Alert.alert(t("passwordReset"));
      router.replace("/(auth)/signin");
    },
    onError(error: Error) {
      Alert.alert(t("passwordResetFailed"), error?.message);
    },
  });
}

export function useResendVerifyEmail() {
  const t = useTranslations("auth.toasts");
  return useMutation({
    mutationFn: resendVerifyEmail,
    onSuccess() {
      Alert.alert(t("verificationEmailSent"), t("pleaseCheckEmail"));
    },
    onError(error: Error) {
      Alert.alert(t("verificationEmailFailed"), error?.message);
    },
  });
}

export function useUpdatePassword() {
  const t = useTranslations("auth.toasts");
  return useMutation({
    mutationFn: updatePassword,
    onSuccess() {
      Alert.alert(t("passwordUpdated"));
    },
    onError(error: Error) {
      Alert.alert(t("passwordUpdateFailed"), error?.message);
    },
  });
}

export function useUpdateMobile() {
  const t = useTranslations("auth.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMobile,
    onSuccess() {
      Alert.alert(t("mobileUpdated"));
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
    },
    onError(error: Error) {
      Alert.alert(t("mobileUpdateFailed"), error?.message);
    },
  });
}

export function useUpdateEmail() {
  const t = useTranslations("auth.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEmail,
    onSuccess() {
      Alert.alert(t("emailUpdated"), t("emailUpdateVerifyNote"));
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
    },
    onError(error: Error) {
      Alert.alert(t("emailUpdateFailed"), error?.message);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled() {
      removeTokens();
      queryClient.clear();
      router.replace("/(auth)/signin");
    },
  });
}

export function useUserDetailsMini() {
  return useQuery<userMiniT>({
    queryKey: ["user-details-mini"],
    queryFn: userDetailsMini,
  });
}
