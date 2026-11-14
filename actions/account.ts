import { sendApiReq, endPoints } from "@/services";

export function signup(data: unknown) {
  return sendApiReq({
    isAuthenticated: false,
    url: endPoints.register,
    method: "POST",
    data,
  });
}

export function registerImage(data: unknown) {
  return sendApiReq({
    isAuthenticated: false,
    method: "POST",
    url: endPoints.registerImage,
    data,
  });
}

export function login(data: unknown) {
  return sendApiReq({
    isAuthenticated: false,
    url: endPoints.login,
    method: "POST",
    data,
  });
}

export function checkApprovalStatus() {
  return sendApiReq({
    url: endPoints.checkApprovalStatus,
  });
}

export function isExists(email: string) {
  return sendApiReq({
    isAuthenticated: false,
    url: endPoints.exists,
    params: { email },
  });
}

export function forgotPass(data: unknown) {
  return sendApiReq<{ message?: string }>({
    isAuthenticated: false,
    method: "POST",
    url: endPoints.forgotPass,
    data,
  });
}

export function resetPass(data: unknown) {
  return sendApiReq({
    isAuthenticated: false,
    method: "POST",
    url: endPoints.resetPass,
    data,
  });
}

export function verifyAccount(data: unknown) {
  return sendApiReq({
    isAuthenticated: false,
    method: "POST",
    url: endPoints.verifyAccount,
    data,
  });
}

export function resendVerifyEmail(data: unknown) {
  return sendApiReq({
    method: "POST",
    url: endPoints.resendVerifyEmail,
    data,
  });
}

export function logout() {
  return sendApiReq({
    url: endPoints.logout,
    method: "POST",
    data: {},
  });
}

export function userDetailsMini() {
  return sendApiReq<userMiniT>({
    url: endPoints.userDetailsMini,
  });
}

export function updatePassword(data: { oldPassword: string; newPassword: string }) {
  return sendApiReq({
    url: endPoints.updatePassword,
    method: "PUT",
    data,
  });
}

export function updateMobile(data: { mobile: string }) {
  return sendApiReq({
    url: endPoints.updateMobile,
    method: "PUT",
    data,
  });
}

export function updateEmail(data: { email: string }) {
  return sendApiReq({
    url: endPoints.updateEmail,
    method: "PUT",
    data,
  });
}
