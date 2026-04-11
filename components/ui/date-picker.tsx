import { useState } from "react"
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker"
import { Modal, Platform, Pressable, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { cn } from "@/lib/utils"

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

function toTimeString(date: Date) {
  const h = String(date.getHours()).padStart(2, "0")
  const m = String(date.getMinutes()).padStart(2, "0")
  return `${h}:${m}`
}

export function DatePicker({ value, onChange, error }: DatePickerProps) {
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
          {value ? new Date(value).toLocaleDateString() : "Select date"}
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
                <Text className="text-gray-500 text-sm">Cancel</Text>
              </Pressable>
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-pink-500 font-medium text-sm">Done</Text>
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
  const [show, setShow] = useState(false)

  const date = (() => {
    if (value) {
      const [h, m] = value.split(":").map(Number)
      const d = new Date()
      d.setHours(h, m, 0, 0)
      return d
    }
    return new Date()
  })()

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setShow(false)
      if (event.type === "set" && selected) onChange(toTimeString(selected))
    } else {
      if (selected) onChange(toTimeString(selected))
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
          {value || "Select time"}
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
          is24Hour
        />
      )}

      {Platform.OS === "ios" && (
        <Modal visible={show} transparent animationType="slide" onRequestClose={() => setShow(false)}>
          <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={() => setShow(false)} />
          <View style={{ backgroundColor: "#ffffff", boxShadow: "0 -4px 16px rgba(0,0,0,0.1)" }}>
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-gray-500 text-sm">Cancel</Text>
              </Pressable>
              <Pressable onPress={() => setShow(false)}>
                <Text className="text-pink-500 font-medium text-sm">Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={date}
              mode="time"
              display="spinner"
              onChange={handleChange}
              is24Hour
            />
          </View>
        </Modal>
      )}
    </View>
  )
}
