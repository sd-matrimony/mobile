import { View, Text, ScrollView } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { SafeAreaView } from "react-native-safe-area-context";

import { useForgotPass } from "@/hooks/use-account";
import { validateIdentifier } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormFields = { email: string };

export default function ForgotPassScreen() {
  const { isPending, mutate } = useForgotPass();

  const { control, handleSubmit, formState: { errors } } = useForm<FormFields>({
    defaultValues: { email: "" },
  });

  const onSubmit = (data: FormFields) => mutate({ ...data, role: "user" });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-6" contentContainerClassName="py-12">
        <Text className="text-3xl font-bold text-gray-900 mb-2">Forgot password?</Text>
        <Text className="text-gray-500 mb-10">
          Enter your email or mobile number and we'll send you a reset OTP.
        </Text>

        <View className="mb-8">
          <Label required>Email or Mobile Number</Label>
          <Controller
            control={control}
            name="email"
            rules={{ validate: validateIdentifier }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email?.message}
              />
            )}
          />
        </View>

        <Button loading={isPending} onPress={handleSubmit(onSubmit)}>
          Send OTP
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}
