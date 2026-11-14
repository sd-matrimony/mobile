import { useState } from "react"
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker"
import { Modal, Platform, Pressable, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { cn } from "@/lib/utils"
import { useTranslations } from "@/lib/i18n"

type PickerProps = {
  value: string
  onChange: (value: string) => void
  error?: string
}

type DatePickerProps = PickerProps

function toDateString(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function to12HourLabel(date: Date) {
  let h = date.getHours()
  const m = String(date.getMinutes()).padStart(2, "0")
  const period = h >= 12 ? "PM" : "AM"
  h = h % 12 || 12
  return `${h}:${m} ${period}`
}

function parseTimeValue(value: string) {
  const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  const d = new Date()
  if (match) {
    let h = Number(match[1]) % 12
    if (match[3].toUpperCase() === "PM") h += 12
    d.setHours(h, Number(match[2]), 0, 0)
    return d
  }
  const [h, m] = value.split(":").map(Number)
  if (!Number.isNaN(h) && !Number.isNaN(m)) {
    d.setHours(h, m, 0, 0)
    return d
  }
  return d
}

export function DatePicker({ value, onChange, error }: DatePickerProps) {
  const t = useTranslations()
  const [show, setShow] = useState(false)
  const date = value ? new Date(value) : new Date(new Date().setFullYear(new Date().getFullYear() - 18))

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setShow(false)
      if (event.type === "set" && selected) onChange(toDateString(selected))
    } else {
      if (selected) onChange(toDateString(selected))
    }
  }

  return (
    <View>
      <Pressable
        onPress={() => setShow(true)}
        className={cn(
          "h-11 px-3 rounded-lg border bg-white flex-row items-center justify-between",
          error ? "border-red-400" : "border-gray-300"
        )}
      >
        <Text className={cn("text-sm", value ? "text-gray-900" : "text-gray-400")}>
          {value ? new Date(value).toLocaleDateString() : t("common.selectPlaceholder", { label: t("shared.createUserFields.dob") })}
        </Text>
        <Ionicons name="calendar-outline" size={16} color="#9ca3af" />
      </Pressable>

      {error && <Text className="text-xs text-red-400 mt-1">{error}</Text>}

      {Platform.OS === "android" && show && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleChange}
          maximumDate={new Date()}
        />
      )}

      {Platform.OS === "ios" && (
        <Modal visible={show} transparent animationType="slide" onRequestClose={() => setShow(false)}>
          <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={() => setShow(false)} />
          <View style={{ backgroundColor: "#ffffff", boxShadow: "0 -4px 16px rgba(0,0,0,0.1)" }}>
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-gray-500 text-sm">{t("common.cancel")}</Text>
              </Pressable>
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-pink-500 font-medium text-sm">{t("common.confirm")}</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={date}
              mode="date"
              display="spinner"
              onChange={handleChange}
              maximumDate={new Date()}
            />
          </View>
        </Modal>
      )}
    </View>
  )
}

export function TimePicker({ value, onChange, error }: PickerProps) {
  const t = useTranslations()
  const [show, setShow] = useState(false)

  const date = value ? parseTimeValue(value) : new Date()

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setShow(false)
      if (event.type === "set" && selected) onChange(to12HourLabel(selected))
    } else {
      if (selected) onChange(to12HourLabel(selected))
    }
  }

  return (
    <View>
      <Pressable
        onPress={() => setShow(true)}
        className={cn(
          "h-11 px-3 rounded-lg border bg-white flex-row items-center justify-between",
          error ? "border-red-400" : "border-gray-300"
        )}
      >
        <Text className={cn("text-sm", value ? "text-gray-900" : "text-gray-400")}>
          {value || t("common.selectPlaceholder", { label: t("shared.createUserFields.vedicHoroscope.timeOfBirth") })}
        </Text>
        <Ionicons name="time-outline" size={16} color="#9ca3af" />
      </Pressable>

      {error && <Text className="text-xs text-red-400 mt-1">{error}</Text>}

      {Platform.OS === "android" && show && (
        <DateTimePicker
          value={date}
          mode="time"
          display="default"
          onChange={handleChange}
          is24Hour={false}
        />
      )}

      {Platform.OS === "ios" && (
        <Modal visible={show} transparent animationType="slide" onRequestClose={() => setShow(false)}>
          <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={() => setShow(false)} />
          <View style={{ backgroundColor: "#ffffff", boxShadow: "0 -4px 16px rgba(0,0,0,0.1)" }}>
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-gray-500 text-sm">{t("common.cancel")}</Text>
              </Pressable>
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-pink-500 font-medium text-sm">{t("common.confirm")}</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={date}
              mode="time"
              display="spinner"
              onChange={handleChange}
              is24Hour={false}
            />
          </View>
        </Modal>
      )}
    </View>
  )
}
