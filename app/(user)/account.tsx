import { useState } from "react"
import { View, Text, ScrollView, Pressable, Alert } from "react-native"
import { useForm, Controller } from "react-hook-form"

import { useUserDetailsMini, useLogout, useUpdatePassword, useUpdateMobile, useUpdateEmail } from "@/hooks/use-account"

import { AppHeader } from "@/components/common/app-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslations } from "@/lib/i18n"

const planNames: Record<subscribedToT, string> = {
  basic: "Silver",
  gold: "Gold",
  diamond: "Diamond",
  platinum: "Platinum",
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-6">
      <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">{title}</Text>
      <View className="bg-white rounded-xl border border-gray-100 px-4 py-4 gap-4">
        {children}
      </View>
    </View>
  )
}

function UpdatePasswordForm() {
  const t = useTranslations()
  const [show, setShow] = useState(false)
  const { isPending, mutate } = useUpdatePassword()

  const { control, handleSubmit, reset, formState: { errors } } = useForm<{
    oldPassword: string
    newPassword: string
  }>({
    defaultValues: { oldPassword: "", newPassword: "" },
  })

  const onSubmit = (data: { oldPassword: string; newPassword: string }) => {
    mutate(data, { onSuccess: () => reset() })
  }

  return (
    <View>
      <Pressable onPress={() => setShow((p) => !p)}>
        <Text className="text-pink-500 font-medium text-sm">{show ? t("common.cancel") : t("user.account.password.change")}</Text>
      </Pressable>

      {show && (
        <View className="mt-4 gap-4">
          <View>
            <Label required>{t("user.updatePass.currentPasswordLabel")}</Label>
            <Controller
              control={control}
              name="oldPassword"
              rules={{ required: "Required" }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry error={errors.oldPassword?.message} />
              )}
            />
          </View>
          <View>
            <Label required>{t("user.updatePass.newPasswordLabel")}</Label>
            <Controller
              control={control}
              name="newPassword"
              rules={{ required: "Required", minLength: { value: 8, message: "Min 8 characters" } }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry error={errors.newPassword?.message} />
              )}
            />
          </View>
          <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
            {t("user.updatePass.submit")}
          </Button>
        </View>
      )}
    </View>
  )
}

function UpdateMobileForm() {
  const t = useTranslations()
  const [show, setShow] = useState(false)
  const { isPending, mutate } = useUpdateMobile()

  const { control, handleSubmit, reset, formState: { errors } } = useForm<{ mobile: string }>({
    defaultValues: {
      mobile: ""
    },
  })

  const onSubmit = (data: { mobile: string }) => {
    mutate(data, {
      onSuccess: () => {
        reset()
        setShow(false)
      }
    })
  }

  return (
    <View>
      <Pressable onPress={() => setShow((p) => !p)}>
        <Text className="text-pink-500 font-medium text-sm">{show ? t("common.cancel") : `${t("common.edit")} ${t("user.account.mobile.label")}`}</Text>
      </Pressable>

      {show && (
        <View className="mt-4 gap-4">
          <View>
            <Label required>{t("user.account.mobile.label")}</Label>
            <Controller
              control={control}
              name="mobile"
              rules={{ required: "Required", pattern: { value: /^\d{10}$/, message: "Must be 10 digits" } }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} keyboardType="phone-pad" maxLength={10} error={errors.mobile?.message} />
              )}
            />
          </View>
          <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
            {t("user.confirmUpdate.trigger")}
          </Button>
        </View>
      )}
    </View>
  )
}

function UpdateEmailForm() {
  const t = useTranslations()
  const [show, setShow] = useState(false)
  const { isPending, mutate } = useUpdateEmail()

  const { control, handleSubmit, reset, formState: { errors } } = useForm<{ email: string }>({
    defaultValues: {
      email: ""
    },
  })

  const onSubmit = (data: { email: string }) => {
    mutate(data, {
      onSuccess: () => {
        reset()
        setShow(false)
      }
    })
  }

  return (
    <View>
      <Pressable onPress={() => setShow((p) => !p)}>
        <Text className="text-pink-500 font-medium text-sm">{show ? t("common.cancel") : `${t("common.edit")} ${t("user.account.email.label")}`}</Text>
      </Pressable>

      {show && (
        <View className="mt-4 gap-4">
          <View>
            <Label required>{t("user.account.email.label")}</Label>
            <Controller
              control={control}
              name="email"
              rules={{ required: "Required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" } }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} autoCapitalize="none" keyboardType="email-address" error={errors.email?.message} />
              )}
            />
          </View>
          <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
            {t("user.confirmUpdate.trigger")}
          </Button>
        </View>
      )}
    </View>
  )
}

function AccountScreen() {
  const t = useTranslations()
  const { data: user } = useUserDetailsMini()
  const { isPending: isLoggingOut, mutate: logout } = useLogout()

  function confirmLogout() {
    Alert.alert(t("shared.navbar.logout"), t("user.confirmUpdate.title"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("shared.navbar.logout"), style: "destructive", onPress: () => logout() },
    ])
  }

  return (
    <>
      <AppHeader />
      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100">
        <Text className="text-xl font-bold text-gray-900">{t("shared.navbar.account")}</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-6 bg-white" contentContainerClassName="pb-12">
        <Section title={t("user.account.title")}>
          <View>
            <Text className="text-xs text-gray-400 mb-0.5">{t("shared.userProfile.personal.fullName")}</Text>
            <Text className="text-gray-900 font-medium">{user?.fullName ?? "—"}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400 mb-0.5">{t("user.account.email.label")}</Text>
            <Text className="text-gray-900">{user?.email ?? "—"}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400 mb-0.5">{t("user.account.mobile.label")}</Text>
            <Text className="text-gray-900">{user?.contactDetails?.mobile ?? "—"}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400 mb-0.5">{t("user.account.plan.title")}</Text>
            <Text className="text-gray-900">{user?.currentPlan?.subscribedTo ? planNames[user.currentPlan.subscribedTo] : "—"}</Text>
          </View>
        </Section>

        <Section title={t("user.account.password.label")}>
          <UpdatePasswordForm />
          <View className="border-t border-gray-100" />
          <UpdateMobileForm />
          <View className="border-t border-gray-100" />
          <UpdateEmailForm />
        </Section>

        <Button variant="destructive" icon="log-out-outline" loading={isLoggingOut} onPress={confirmLogout}>
          {t("shared.navbar.logout")}
        </Button>
      </ScrollView>
    </>
  )
}

export default AccountScreen
