import { useState } from "react"
import { FlatList, Modal, Pressable, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"

import { cn } from "@/lib/utils"
import { useTranslations } from "@/lib/i18n"

export type SelectOption = {
  label: string
  value: string
}

type SelectProps = {
  options: SelectOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  className?: string
}

export function Select({
  options,
  value,
  onValueChange,
  placeholder,
  error,
  disabled = false,
  className,
}: SelectProps) {
  const t = useTranslations("common")
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)

  function handleSelect(option: SelectOption) {
    onValueChange(option.value)
    setOpen(false)
  }

  return (
    <>
      <Pressable
        onPress={() => !disabled && setOpen(true)}
        className={cn(
          "h-11 px-3 rounded-lg border bg-white flex-row items-center justify-between",
          error ? "border-red-400" : "border-gray-300",
          disabled && "opacity-50",
          className
        )}
      >
        <Text
          className={cn("text-sm flex-1", selected ? "text-gray-900" : "text-gray-400")}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder ?? t("selectPlaceholder", { label: "" })}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#9ca3af" />
      </Pressable>

      {error && <Text className="text-xs text-red-400 mt-1">{error}</Text>}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)} />
        <SafeAreaView style={{ backgroundColor: "#ffffff", borderTopLeftRadius: 16, borderTopRightRadius: 16, boxShadow: "0 -4px 16px rgba(0,0,0,0.1)" }}>
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900">{t("selectPlaceholder", { label: "" })}</Text>
            <Pressable onPress={() => setOpen(false)}>
              <Text className="text-pink-500 font-medium">{t("confirm")}</Text>
            </Pressable>
          </View>

          <FlatList
            data={options}
            keyExtractor={(item) => String(item.value)}
            className="max-h-80"
            renderItem={({ item }) => (
              <Pressable
                className={cn(
                  "px-4 py-3.5 border-b border-gray-50 flex-row items-center justify-between active:bg-pink-50",
                  item.value === value && "bg-pink-50"
                )}
                onPress={() => handleSelect(item)}
              >
                <Text className={cn("text-sm", item.value === value ? "text-pink-600 font-medium" : "text-gray-800")}>
                  {item.label}
                </Text>
                {item.value === value && (
                  <Ionicons name="checkmark" size={16} color="#ec4899" />
                )}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  )
}
