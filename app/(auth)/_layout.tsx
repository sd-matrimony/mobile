import { useEffect } from "react";
import { Stack } from "expo-router";
import { router } from "expo-router";

import { getToken } from "@/utils/storage";

export default function AuthLayout() {
  useEffect(() => {
    const token = getToken();
    if (token) {
      router.replace("/(user)");
    }
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
