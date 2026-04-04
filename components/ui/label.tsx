import { Text, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

type LabelProps = TextProps & {
  required?: boolean;
};

export function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <Text
      className={cn("text-sm font-medium text-gray-700 mb-1", className)}
      {...props}
    >
      {children}
      {required && <Text className="text-red-500"> *</Text>}
    </Text>
  );
}
