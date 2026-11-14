import { View, Text, ScrollView } from "react-native"
import { useForm, Controller } from "react-hook-form"

import { validateIdentifier } from "@/utils"
import { useForgotPass } from "@/hooks/use-account"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslations } from "@/lib/i18n"

type FormFields = { email: string }

function ForgotPassScreen() {
  const t = useTranslations("auth")
  const { isPending, mutate } = useForgotPass()

  const { control, handleSubmit, formState: { errors } } = useForm<FormFields>({
    defaultValues: { email: "" },
  })

  const onSubmit = (data: FormFields) => mutate({ ...data, role: "user" })

  return (
    <ScrollView className="flex-1 px-6 bg-white" contentContainerClassName="py-12">
      <Text className="text-3xl font-bold text-gray-900 mb-2">{t("forgotPass.title")}</Text>
      <Text className="text-gray-500 mb-10">
        {t("forgotPass.recoverAccount")}
      </Text>

      <View className="mb-8">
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

      <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
        {t("actions.submit")}
      </Button>
    </ScrollView>
  )
}

export default ForgotPassScreen
