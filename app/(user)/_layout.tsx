import { Redirect, Stack } from "expo-router"

import { getToken } from "@/utils/storage"

export default function UserLayout() {
  const token = getToken()

  if (!token) {
    return <Redirect href="/(auth)/signin" />
  }

  return <Stack screenOptions={{ headerShown: false }} />
}
