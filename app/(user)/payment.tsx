import React, { useState } from "react"
import { View, Text, ScrollView, Pressable } from "react-native"
import { router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import * as WebBrowser from "expo-web-browser"

import { useCreateOrder, useVerifyPayment } from "@/hooks/use-payment"
import { useCurrentPlan } from "@/hooks/use-user"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { useTranslations } from "@/lib/i18n"

const planPrices: Record<subscribedToT, number> = {
  basic: 1_999,
  gold: 3_999,
  diamond: 5_999,
  platinum: 7_999,
}

const profilesCount: Record<subscribedToT, number> = {
  basic: 25,
  gold: 50,
  diamond: 75,
  platinum: 100,
}

const planValidityMonths: Record<subscribedToT, number> = {
  basic: 3,
  gold: 6,
  diamond: 9,
  platinum: 12,
}

const extraProfiles: Record<number, number> = {
  10: 1_000,
  20: 1_850,
  40: 3_000,
  100: 7_000,
  999: 20_000,
}

const assistedPrices: Record<number, number> = {
  1: 10_000,
  2: 18_000,
  3: 25_000,
  4: 34_000,
  5: 42_000,
  6: 50_000,
}

type PlanInfo = {
  name: string
  iconName: React.ComponentProps<typeof Ionicons>["name"]
  color: string
}

const planDetails: Record<subscribedToT, PlanInfo> = {
  basic: { name: "Silver", iconName: "star-outline", color: "#6b7280" },
  gold: { name: "Gold", iconName: "star", color: "#f59e0b" },
  diamond: { name: "Diamond", iconName: "diamond-outline", color: "#3b82f6" },
  platinum: { name: "Platinum", iconName: "trophy-outline", color: "#8b5cf6" },
}


function SummaryRow({ label, sub, value }: { label: string; sub?: string; value: string }) {
  return (
    <View className="flex-row justify-between items-start py-2">
      <View className="flex-1 mr-4">
        <Text className="text-sm text-gray-700">{label}</Text>
        {sub && <Text className="text-xs text-gray-400 mt-0.5">{sub}</Text>}
      </View>
      <Text className="text-sm font-semibold text-gray-900">{value}</Text>
    </View>
  )
}

function PaymentScreen() {
  const t = useTranslations("user")
  const months = (count: number) => t("plan.monthsCount", { count })
  const profilesLabel = (count: number) => count === 999 ? t("plan.profilesCountUnlimited") : t("plan.profilesCountLine", { count })
  const extraProfileOptions = Object.entries(extraProfiles).map(([key, price]) => ({
    label: `${Number(key) === 999 ? t("payment.unlimited") : `+${key}`} ${t("payment.profilesSuffix")}  (+₹${price.toLocaleString()})`,
    value: key,
  }))
  const [subscribedTo, setSubscribedTo] = useState<subscribedToT>("basic")
  const [addAdditionalProfiles, setAddAdditionalProfiles] = useState(false)
  const [additionalProfilesCount, setAdditionalProfilesCount] = useState(10)
  const [isAssisted, setIsAssisted] = useState(false)
  const [assistedMonths, setAssistedMonths] = useState(1)

  const { data: currentPlan } = useCurrentPlan()
  const activeUntil = currentPlan?.expiryDate && new Date(currentPlan.expiryDate) > new Date() ? new Date(currentPlan.expiryDate) : null

  const { mutateAsync: createOrder, isPending: isCreating } = useCreateOrder()
  const { mutate: verifyPayment, isPending: isVerifying } = useVerifyPayment()

  let finalAmount = planPrices[subscribedTo]
  if (addAdditionalProfiles) finalAmount += extraProfiles[additionalProfilesCount]
  if (isAssisted) finalAmount += assistedPrices[assistedMonths]

  const noOfProfilesCanView = !addAdditionalProfiles
    ? profilesCount[subscribedTo]
    : additionalProfilesCount === 999
      ? 999
      : additionalProfilesCount + profilesCount[subscribedTo]

  async function handlePayment() {
    const payload = {
      subscribedTo,
      noOfProfilesCanView,
      isAssisted,
      assistedMonths,
    }

    const data = await createOrder(payload) as {
      redirectUrl: string
      amount: number
      orderId: string
      merchantOrderId: string
    }
    if (!data?.redirectUrl) return

    const result = await WebBrowser.openBrowserAsync(data.redirectUrl)

    if (result.type === "cancel" || result.type === "dismiss") {
      verifyPayment({ merchantOrderId: data.merchantOrderId })
    }
  }

  const assistedMonthOptions = Object.entries(assistedPrices)
    .filter(([month]) => +month <= planValidityMonths[subscribedTo])
    .map(([month, price]) => ({
      label: `${months(+month)}  (+₹${price.toLocaleString()})`,
      value: month,
    }))

  return (
    <View className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 pt-2 pb-3 bg-white border-b border-gray-100">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={22} color="#ec4899" />
        </Pressable>
        <Text className="text-lg font-semibold text-gray-900">{t("payment.heroTitle")}</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">{t("payment.selectPlan")}</Text>

        <View className="gap-3 mb-5">
          {(Object.entries(planDetails) as [subscribedToT, PlanInfo][]).map(([key, plan]) => {
            const isSelected = subscribedTo === key
            return (
              <Pressable
                key={key}
                onPress={() => setSubscribedTo(key)}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: isSelected ? "#ec4899" : "#e5e7eb",
                  padding: 16,
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isSelected ? "#fdf2f8" : "#f9fafb", alignItems: "center", justifyContent: "center" }}>
                      <Ionicons name={plan.iconName} size={20} color={isSelected ? "#ec4899" : plan.color} />
                    </View>
                    <View>
                      <Text className="font-semibold text-gray-900 text-base">{plan.name}</Text>
                      <Text className="text-xs text-gray-400">{months(planValidityMonths[key])} · {profilesLabel(profilesCount[key])}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-lg font-bold text-gray-900">₹{planPrices[key].toLocaleString()}</Text>
                    {isSelected && <Ionicons name="checkmark-circle" size={18} color="#ec4899" />}
                  </View>
                </View>
              </Pressable>
            )
          })}
        </View>

        <View className="bg-white rounded-xl border border-gray-100 p-4 mb-5">
          <Pressable
            onPress={() => setAddAdditionalProfiles((v) => !v)}
            className="flex-row items-center justify-between mb-1"
          >
            <View className="flex-1 mr-4">
              <Text className="text-sm font-medium text-gray-800">{t("payment.additionalUnlockProfiles")}</Text>
              <Text className="text-xs text-gray-400 mt-0.5">{t("payment.fullAccessNote")}</Text>
            </View>
            <View
              style={{
                width: 22, height: 22, borderRadius: 4,
                backgroundColor: addAdditionalProfiles ? "#ec4899" : "#fff",
                borderWidth: 2,
                borderColor: addAdditionalProfiles ? "#ec4899" : "#d1d5db",
                alignItems: "center", justifyContent: "center",
              }}
            >
              {addAdditionalProfiles && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
          </Pressable>

          {addAdditionalProfiles && (
            <View className="mt-3">
              <Select
                value={String(additionalProfilesCount)}
                onValueChange={(v) => setAdditionalProfilesCount(Number(v))}
                options={extraProfileOptions}
                placeholder={t("payment.additionalUnlockProfiles")}
              />
            </View>
          )}
        </View>

        <View className="bg-white rounded-xl border border-gray-100 p-4 mb-5">
          <Pressable
            onPress={() => setIsAssisted((v) => !v)}
            className="flex-row items-center justify-between mb-1"
          >
            <View className="flex-1 mr-4">
              <Text className="text-sm font-medium text-gray-800">{t("payment.assistedServices")}</Text>
              <Text className="text-xs text-gray-400 mt-0.5">{t("payment.assistedNote")}</Text>
            </View>
            <View
              style={{
                width: 22, height: 22, borderRadius: 4,
                backgroundColor: isAssisted ? "#ec4899" : "#fff",
                borderWidth: 2,
                borderColor: isAssisted ? "#ec4899" : "#d1d5db",
                alignItems: "center", justifyContent: "center",
              }}
            >
              {isAssisted && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
          </Pressable>

          {isAssisted && (
            <View className="mt-3">
              <Select
                value={String(assistedMonths)}
                onValueChange={(v) => setAssistedMonths(Number(v))}
                options={assistedMonthOptions}
                placeholder={t("payment.assistedServices")}
              />
            </View>
          )}
        </View>

        <View className="bg-white rounded-xl border border-gray-100 p-4 mb-5">
          <Text className="text-sm font-semibold text-gray-900 mb-3">{t("payment.orderSummary")}</Text>

          <SummaryRow
            label={t("plan.nameSuffix", { name: planDetails[subscribedTo].name })}
            sub={`${months(planValidityMonths[subscribedTo])} · ${profilesLabel(profilesCount[subscribedTo])}`}
            value={`₹${planPrices[subscribedTo].toLocaleString()}`}
          />

          {addAdditionalProfiles && (
            <SummaryRow
              label={t("payment.additionalProfiles")}
              sub={additionalProfilesCount === 999 ? t("payment.unlimited") : `+${additionalProfilesCount}`}
              value={`+₹${extraProfiles[additionalProfilesCount].toLocaleString()}`}
            />
          )}

          {isAssisted && (
            <SummaryRow
              label={t("payment.assistedServices")}
              sub={months(assistedMonths)}
              value={`+₹${assistedPrices[assistedMonths].toLocaleString()}`}
            />
          )}

          <View className="border-t border-gray-100 mt-2 pt-3 flex-row justify-between items-center">
            <Text className="text-base font-bold text-gray-900">{t("payment.totalAmount")}</Text>
            <Text className="text-xl font-bold text-pink-500">₹{finalAmount.toLocaleString()}</Text>
          </View>

          <View className="mt-3 gap-1">
            <Text className="text-xs text-gray-400">• {t("payment.additionalUnlockProfilesLine", { value: noOfProfilesCanView === 999 ? t("payment.unlimited") : noOfProfilesCanView })}</Text>
            <Text className="text-xs text-gray-400">• {t("payment.assistedServicesLine", { value: isAssisted ? months(assistedMonths) : t("payment.notOpted") })}</Text>
          </View>
        </View>

        {
          activeUntil &&
          <Text className="text-xs text-amber-800 bg-amber-50 rounded-lg p-3 mb-3">
            {t("payment.activePlanNote", { date: activeUntil.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) })}
          </Text>
        }

        <Button
          onPress={handlePayment}
          loading={isCreating || isVerifying}
          icon="shield-checkmark-outline"
          className="w-full"
        >
          {t("payment.proceedToPayment", { amount: finalAmount.toLocaleString() })}
        </Button>

        <Text className="text-xs text-gray-400 text-center mt-3">
          Secured payment via PhonePe
        </Text>
      </ScrollView>
    </View>
  )
}

export default PaymentScreen
