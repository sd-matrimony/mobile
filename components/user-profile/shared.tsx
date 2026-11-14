import { Dimensions, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/lib/i18n"

const SCROLL_MAX_HEIGHT = Dimensions.get("window").height * 0.85 - 130

export function InfoRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  const t = useTranslations("common")
  const isEmpty = value === undefined || value === null || value === ""
  const display = isEmpty
    ? "—"
    : typeof value === "boolean" ? (value ? t("yes") : t("no")) : String(value)
  return (
    <View className="flex-row justify-between py-2.5 border-b border-gray-50">
      <Text className="text-gray-400 text-sm flex-1">{label}</Text>
      <Text
        className={`text-sm flex-1 text-right ${isEmpty ? "text-gray-300" : "text-gray-900 font-medium"}`}
        numberOfLines={2}
      >
        {display}
      </Text>
    </View>
  )
}

type SectionProps = {
  title: string
  children: React.ReactNode
  canEdit?: boolean
  onEdit?: () => void
}

export function Section({ title, children, canEdit, onEdit }: SectionProps) {
  const t = useTranslations("common")
  return (
    <View className="mb-5">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</Text>
        {canEdit && onEdit && (
          <Pressable onPress={onEdit} className="flex-row items-center gap-1 py-1 px-2 rounded-lg bg-gray-50">
            <Ionicons name="pencil-outline" size={12} color="#6b7280" />
            <Text className="text-xs text-gray-500">{t("edit")}</Text>
          </Pressable>
        )}
      </View>
      <View className="bg-white rounded-xl border border-gray-100 px-4">{children}</View>
    </View>
  )
}

type EditSheetProps = {
  title: string
  visible: boolean
  onClose: () => void
  children: React.ReactNode
  onSave: () => void
  loading?: boolean
}

export function EditSheet({ title, visible, onClose, children, onSave, loading }: EditSheetProps) {
  const t = useTranslations("common")
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1 }}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
            <View className="flex-row items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900">{title}</Text>
              <Pressable onPress={onClose} className="p-1">
                <Ionicons name="close" size={20} color="#6b7280" />
              </Pressable>
            </View>
            <ScrollView
              style={{ maxHeight: SCROLL_MAX_HEIGHT }}
              contentContainerStyle={{ padding: 16 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            <View className="flex-row gap-3 px-4 py-3 border-t border-gray-100">
              <Button variant="outline" onPress={onClose} className="flex-1">{t("cancel")}</Button>
              <Button onPress={onSave} loading={loading} className="flex-1">{t("save")}</Button>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="mb-4">
      <Text className="text-sm text-gray-600 mb-1.5">{label}</Text>
      {children}
    </View>
  )
}

type BoolToggleProps = {
  value: boolean
  onChange: (v: boolean) => void
}

export function BoolToggle({ value, onChange }: BoolToggleProps) {
  const t = useTranslations("common")
  return (
    <View className="flex-row gap-2">
      {[true, false].map((opt) => {
        const isSelected = value === opt
        return (
          <Pressable
            key={String(opt)}
            onPress={() => onChange(opt)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 8,
              alignItems: "center",
              borderWidth: 1.5,
              borderColor: isSelected ? "#ec4899" : "#d1d5db",
              backgroundColor: isSelected ? "#fdf2f8" : "#fff",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: isSelected ? "600" : "400", color: isSelected ? "#ec4899" : "#6b7280" }}>
              {opt ? t("yes") : t("no")}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
