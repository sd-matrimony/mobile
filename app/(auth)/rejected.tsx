import { View, Text } from "react-native";

import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-account";

export default function RejectedScreen() {
  const { mutate: logout, isPending } = useLogout();

  return (
    <View className="flex-1 items-center justify-center px-6 bg-white">
      <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">
        Account Not Approved
      </Text>
      <Text className="text-gray-500 text-center mb-8">
        Unfortunately, your account was not approved. Please contact support for more information.
      </Text>
      <Button variant="outline" loading={isPending} onPress={() => logout()}>
        Sign out
      </Button>
    </View>
  );
}
