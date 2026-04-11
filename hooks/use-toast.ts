import { useState, useCallback, useRef, useEffect } from "react"
import { Animated } from "react-native"

export function useToast() {
  const [message, setMessage] = useState("")
  const [visible, setVisible] = useState(false)
  const opacity = useRef(new Animated.Value(0)).current
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = useCallback((msg: string) => {
    if (timer.current) clearTimeout(timer.current)
    setMessage(msg)
    setVisible(true)
    opacity.setValue(0)
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setVisible(false))
    timer.current = setTimeout(() => setVisible(false), 2300)
  }, [opacity])

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  return { show, message, visible, opacity }
}
