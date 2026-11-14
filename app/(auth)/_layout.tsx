import { View } from "react-native"
import { Redirect, Stack } from "expo-router"

import { getToken } from "@/utils/storage"

import { LanguageSwitcher } from "@/components/common/language-switcher"

function AuthLayout() {
  const token = getToken()

  if (token) {
    return <Redirect href="/(user)" />
  }

  return (
    <View className="flex-1 bg-white">
      <LanguageSwitcher className="self-end px-6 pt-3" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#ffffff" } }} />
    </View>
  )
}

export default AuthLayout
