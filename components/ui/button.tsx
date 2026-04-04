import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "destructive";

type ButtonProps = PressableProps & {
  variant?: Variant;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  children: string;
};

const variantStyles: Record<Variant, { container: string; text: string; iconColor: string }> = {
  primary: {
    container: "bg-pink-500 active:bg-pink-600",
    text: "text-white font-semibold",
    iconColor: "#fff",
  },
  outline: {
    container: "border border-pink-500 bg-transparent active:bg-pink-50",
    text: "text-pink-500 font-semibold",
    iconColor: "#ec4899",
  },
  ghost: {
    container: "bg-transparent active:bg-gray-100",
    text: "text-gray-700 font-medium",
    iconColor: "#374151",
  },
  destructive: {
    container: "bg-red-500 active:bg-red-600",
    text: "text-white font-semibold",
    iconColor: "#fff",
  },
};

export function Button({
  variant = "primary",
  loading = false,
  icon,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const styles = variantStyles[variant];

  return (
    <Pressable
      className={cn(
        "flex-row items-center justify-center h-11 px-4 rounded-lg gap-2",
        styles.container,
        isDisabled && "opacity-50",
        className
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading
        ? <ActivityIndicator size="small" color={styles.iconColor} />
        : icon && <Ionicons name={icon} size={16} color={styles.iconColor} />
      }
      <Text className={cn("text-sm", styles.text)}>{children}</Text>
    </Pressable>
  );
}
