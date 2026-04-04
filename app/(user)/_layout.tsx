import { useEffect } from "react";
import { Stack, router } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useUserDetailsMini } from "@/hooks/use-account";
import { getToken } from "@/utils/storage";

export default function UserLayout() {
  const token = getToken();
  const { data: user, isLoading } = useUserDetailsMini();

  useEffect(() => {
    if (!token) {
      router.replace("/(auth)/signin");
      return;
    }
  }, [token]);

  useEffect(() => {
    if (!user || isLoading) return;

    if (user.approvalStatus === "pending") {
      router.replace("/(auth)/pending");
      return;
    }

    if (user.approvalStatus === "rejected") {
      router.replace("/(auth)/rejected");
      return;
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#ec4899" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
