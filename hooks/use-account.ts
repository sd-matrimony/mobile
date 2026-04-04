import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Alert } from "react-native";

import {
  checkApprovalStatus, forgotPass, login, logout, registerImage,
  resendVerifyEmail, resetPass, signup, updateEmail, updateMobile,
  updatePassword, userDetailsMini, isExists,
} from "@/actions";
import { setToken, setRefreshToken, removeTokens } from "@/utils/storage";

export function useSignup() {
  return useMutation({
    mutationFn: signup,
    onSuccess() {
      Alert.alert("Success", "Account created successfully");
      router.replace("/(auth)/signin");
    },
    onError(error: Error) {
      Alert.alert("Signup failed", error?.message);
    },
  });
}

export function useRegisterImage() {
  return useMutation({
    mutationFn: registerImage,
  });
}

export function useLogin() {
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
      Alert.alert("Login failed", error?.message);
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
  return useMutation({
    mutationFn: forgotPass,
    onSuccess() {
      Alert.alert("Check your email", "A password reset OTP has been sent.");
      router.push("/(auth)/reset-pass");
    },
    onError(error: Error) {
      Alert.alert("Failed", error?.message);
    },
  });
}

export function useResetPass() {
  return useMutation({
    mutationFn: resetPass,
    onSuccess() {
      Alert.alert("Success", "Password reset successfully");
      router.replace("/(auth)/signin");
    },
    onError(error: Error) {
      Alert.alert("Reset failed", error?.message);
    },
  });
}

export function useResendVerifyEmail() {
  return useMutation({
    mutationFn: resendVerifyEmail,
    onSuccess() {
      Alert.alert("Sent", "Verification email sent. Please check your inbox.");
    },
    onError(error: Error) {
      Alert.alert("Failed", error?.message);
    },
  });
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: updatePassword,
    onSuccess() {
      Alert.alert("Success", "Password updated successfully");
    },
    onError(error: Error) {
      Alert.alert("Failed", error?.message);
    },
  });
}

export function useUpdateMobile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMobile,
    onSuccess() {
      Alert.alert("Success", "Mobile number updated");
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
    },
    onError(error: Error) {
      Alert.alert("Failed", error?.message);
    },
  });
}

export function useUpdateEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEmail,
    onSuccess() {
      Alert.alert("Success", "Check your new email to verify it");
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
    },
    onError(error: Error) {
      Alert.alert("Failed", error?.message);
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
