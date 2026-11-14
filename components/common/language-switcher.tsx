import { Pressable, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { setLocale, useLocale } from "@/lib/i18n"
import { localeLabels, locales } from "@/utils/enums"
import { cn } from "@/lib/utils"

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale()

  return (
    <View className={cn("flex-row items-center gap-2", className)}>
      <Ionicons name="language-outline" size={18} color="#6b7280" />
      <View className="flex-row rounded-lg border border-gray-200 overflow-hidden">
        {locales.map(l => (
          <Pressable
            key={l}
            onPress={() => setLocale(l)}
            className={cn("px-3 py-1.5", l === locale ? "bg-pink-500" : "bg-white")}
          >
            <Text className={cn("text-xs font-medium", l === locale ? "text-white" : "text-gray-600")}>
              {localeLabels[l]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
