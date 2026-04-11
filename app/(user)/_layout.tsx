import { Redirect, Stack } from "expo-router"

import { getToken } from "@/utils/storage"

function UserLayout() {
  const token = getToken()

  if (!token) {
    return <Redirect href="/(auth)/signin" />
  }

  return <Stack screenOptions={{ headerShown: false }} />
}

export default UserLayout
