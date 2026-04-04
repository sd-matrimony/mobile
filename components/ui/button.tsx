import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

type Variant = "primary" | "outline" | "ghost" | "destructive";

type ButtonProps = PressableProps & {
  variant?: Variant;
  loading?: boolean;
  children: React.ReactNode;
};

const variantStyles: Record<Variant, { container: string; text: string }> = {
  primary: {
    container: "bg-pink-500 active:bg-pink-600",
    text: "text-white font-semibold",
  },
  outline: {
    container: "border border-pink-500 bg-transparent active:bg-pink-50",
    text: "text-pink-500 font-semibold",
  },
  ghost: {
    container: "bg-transparent active:bg-gray-100",
    text: "text-gray-700 font-medium",
  },
  destructive: {
    container: "bg-red-500 active:bg-red-600",
    text: "text-white font-semibold",
  },
};

export function Button({
  variant = "primary",
  loading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const styles = variantStyles[variant];

  return (
    <Pressable
      className={`
        flex-row items-center justify-center h-11 px-4 rounded-lg gap-2
        ${styles.container}
        ${isDisabled ? "opacity-50" : ""}
        ${className ?? ""}
      `}
      disabled={isDisabled}
      {...props}
    >
      {loading && <ActivityIndicator size="small" color={variant === "primary" || variant === "destructive" ? "#fff" : "#ec4899"} />}
      <Text className={`text-sm ${styles.text}`}>{children}</Text>
    </Pressable>
  );
}
