import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { router } from "expo-router";

import { createOrder, verifyPayment } from "@/actions";

export function useCreateOrder() {
  return useMutation({
    mutationFn: createOrder,
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to create order");
    },
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-details-mini"] });
      queryClient.invalidateQueries({ queryKey: ["current-plan"] });
      Alert.alert("Success", "Payment verified. Your plan is now active.");
      router.replace("/(user)");
    },
    onError: (error: Error) => {
      Alert.alert("Payment Failed", error?.message || "Could not verify payment");
    },
  });
}
