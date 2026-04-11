import { Redirect, Stack } from "expo-router"

import { getToken } from "@/utils/storage"

function AuthLayout() {
  const token = getToken()

  if (token) {
    return <Redirect href="/(user)" />
  }

  return <Stack screenOptions={{ headerShown: false }} />
}

export default AuthLayout
