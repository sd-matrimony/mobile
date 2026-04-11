import { QueryClientProvider } from "@tanstack/react-query"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { StatusBar } from "expo-status-bar"
import { Stack } from "expo-router"

import "react-native-reanimated"
import "./global.css"

import { queryClient } from "@/lib/query-client"

function RootLayout() {
  const { top, bottom } = useSafeAreaInsets()

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            paddingTop: top,
            paddingBottom: bottom,
            backgroundColor: "#ffffff",
          },
        }}
      />
    </QueryClientProvider>
  )
}

export default RootLayout
