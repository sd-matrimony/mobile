import { Animated, Text } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type ToastProps = {
  message: string
  visible: boolean
  opacity: Animated.Value
}

export function Toast({ message, visible, opacity }: ToastProps) {
  if (!visible) return null
  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: 40,
        left: 20,
        right: 20,
        backgroundColor: "rgba(17,24,39,0.92)",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        opacity,
        zIndex: 999,
        elevation: 10,
      }}
    >
      <Ionicons name="checkmark-circle" size={18} color="#4ade80" />
      <Text style={{ color: "#fff", fontSize: 14, flex: 1 }}>{message}</Text>
    </Animated.View>
  )
}
