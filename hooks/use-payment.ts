import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { router } from "expo-router";

import { createOrder, verifyPayment } from "@/actions";
import { useTranslations } from "@/lib/i18n";

export function useCreateOrder() {
  const t = useTranslations("common.toasts");
  return useMutation({
    mutationFn: createOrder,
    onError: (error: Error) => {
      Alert.alert(error?.message || t("failedToCreateOrder"));
    },
  });
}

export function useVerifyPayment() {
  const t = useTranslations("common.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
      queryClient.invalidateQueries({ queryKey: ["current-plan"] });
      Alert.alert(t("paymentVerified"));
      router.replace("/(user)");
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("failedToVerifyPayment"));
    },
  });
}
