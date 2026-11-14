import { useState } from "react"
import { View, Text, ScrollView, Pressable } from "react-native"
import { useForm, Controller } from "react-hook-form"
import { Ionicons } from "@expo/vector-icons"

import { validateIdentifier } from "@/utils"
import { useResetPass } from "@/hooks/use-account"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslations } from "@/lib/i18n"

type FormFields = {
  email: string
  password: string
  otp: string
}

function ResetPassScreen() {
  const t = useTranslations("auth")
  const [showPass, setShowPass] = useState(false)
  const { isPending, mutate } = useResetPass()

  const { control, handleSubmit, formState: { errors } } = useForm<FormFields>({
    defaultValues: {
      email: "",
      password: "",
      otp: ""
    },
  })

  const onSubmit = (data: FormFields) => mutate({ ...data, role: "user" })

  return (
    <ScrollView className="flex-1 px-6 bg-white" contentContainerClassName="py-12">
      <Text className="text-3xl font-bold text-gray-900 mb-2">{t("resetPass.title")}</Text>
      <Text className="text-gray-500 mb-10">{t("resetPass.recoverAccount")}</Text>

      <View className="mb-5">
        <Label required>{t("fields.emailOrMobile")}</Label>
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

      <View className="mb-5">
        <Label required>{t("fields.newPassword")}</Label>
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
              <Pressable className="absolute right-3 top-3" onPress={() => setShowPass((p) => !p)}>
                <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={18} color="#9ca3af" />
              </Pressable>
            </View>
          )}
        />
      </View>

      <View className="mb-8">
        <Label required>{t("fields.otp")}</Label>
        <Controller
          control={control}
          name="otp"
          rules={{ required: "OTP is required" }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="number-pad"
              error={errors.otp?.message}
            />
          )}
        />
      </View>

      <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
        {t("actions.confirm")}
      </Button>
    </ScrollView>
  )
}

export default ResetPassScreen
