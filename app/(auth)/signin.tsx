import { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useLogin } from "@/hooks/use-account";
import { validateIdentifier } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormFields = {
  email: string;
  password: string;
};

export default function SigninScreen() {
  const [showPass, setShowPass] = useState(false);
  const { isPending, mutate } = useLogin();

  const { control, handleSubmit, formState: { errors } } = useForm<FormFields>({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: FormFields) => mutate({ ...data, role: "user" });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-6" contentContainerClassName="py-12">
        <Text className="text-3xl font-bold text-gray-900 mb-2">Welcome back</Text>
        <Text className="text-gray-500 mb-10">Sign in to your account</Text>

        <View className="mb-5">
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

        <View className="mb-8">
          <Label required>Password</Label>
          <Controller
            control={control}
            name="password"
            rules={{ required: "Password is required", minLength: { value: 8, message: "Min 8 characters" } }}
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="relative">
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPass}
                  error={errors.password?.message}
                />
                <Pressable
                  className="absolute right-3 top-3"
                  onPress={() => setShowPass((p) => !p)}
                >
                  <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={18} color="#9ca3af" />
                </Pressable>
              </View>
            )}
          />
        </View>

        <Button loading={isPending} onPress={handleSubmit(onSubmit)} className="mb-4">
          Sign In
        </Button>

        <Link href="/(auth)/forgot-pass" asChild>
          <Pressable className="items-center mb-6">
            <Text className="text-pink-500 text-sm">Forgot password?</Text>
          </Pressable>
        </Link>

        <View className="flex-row justify-center">
          <Text className="text-gray-500 text-sm">Don't have an account? </Text>
          <Link href="/(auth)/signup" asChild>
            <Pressable>
              <Text className="text-pink-500 text-sm font-medium">Sign up</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
