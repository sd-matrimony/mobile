import { Pressable, View, Text, type PressableProps } from "react-native";

type CheckboxProps = Omit<PressableProps, "onPress"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
};

export function Checkbox({ checked, onCheckedChange, label, className, ...props }: CheckboxProps) {
  return (
    <Pressable
      className={`flex-row items-center gap-2 ${className ?? ""}`}
      onPress={() => onCheckedChange(!checked)}
      {...props}
    >
      <View
        className={`
          w-5 h-5 rounded border-2 items-center justify-center
          ${checked ? "bg-pink-500 border-pink-500" : "bg-white border-gray-300"}
        `}
      >
        {checked && (
          <View className="w-2.5 h-1.5 border-b-2 border-l-2 border-white -rotate-45 -mt-0.5" />
        )}
      </View>
      {label && (
        <Text className="text-sm text-gray-700">{label}</Text>
      )}
    </Pressable>
  );
}
