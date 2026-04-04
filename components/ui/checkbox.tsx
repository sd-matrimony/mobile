import { Pressable, View, Text, type PressableProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { cn } from "@/lib/utils";

type CheckboxProps = Omit<PressableProps, "onPress"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
};

export function Checkbox({ checked, onCheckedChange, label, className, ...props }: CheckboxProps) {
  return (
    <Pressable
      className={cn("flex-row items-center gap-2", className)}
      onPress={() => onCheckedChange(!checked)}
      {...props}
    >
      <View
        className={cn(
          "w-5 h-5 rounded border-2 items-center justify-center",
          checked ? "bg-pink-500 border-pink-500" : "bg-white border-gray-300"
        )}
      >
        {checked && <Ionicons name="checkmark" size={13} color="#fff" />}
      </View>
      {label && (
        <Text className="text-sm text-gray-700">{label}</Text>
      )}
    </Pressable>
  );
}
