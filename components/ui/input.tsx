import { forwardRef, useState, type ComponentRef } from "react"
import { TextInput, View, Text, type TextInputProps } from "react-native"

import { cn } from "@/lib/utils"

type InputProps = TextInputProps & {
  error?: string
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(
  ({ className, error, style, onFocus, onBlur, ...props }, ref) => {
    const [focused, setFocused] = useState(false)

    return (
      <View>
        <TextInput
          ref={ref}
          className={cn(
            !props.multiline && "h-11",
            "rounded-lg border bg-white text-gray-900 text-sm",
            focused ? "border-pink-500" : "border-gray-300",
            error && "border-red-400",
            className
          )}
          style={[{ paddingHorizontal: 12 }, style]}
          placeholderTextColor="#9ca3af"
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            onBlur?.(e)
          }}
          {...props}
        />
        {error && (
          <Text className="text-xs text-red-400 mt-1">{error}</Text>
        )}
      </View>
    )
  }
)

Input.displayName = "Input"
