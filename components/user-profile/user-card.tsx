import { useMemo } from "react"
import { View, Text, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"
import { Link } from "expo-router"

import { useAddLiked, useRemoveLiked, useLikesList, useHideProfile, useUnhideProfile } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"
import { getAge, isPlanActive } from "@/utils"

export type userListTypeT = "full" | "liked" | "hidden"

type UserCardProps = {
  user: Partial<userT> & { isHidden?: boolean }
  type?: userListTypeT
  canHide?: boolean
  onLike?: () => void
  onUnlike?: () => void
  onHide?: () => void
  onUnhide?: () => void
}

export function UserCard({ user, type = "full", canHide = false, onLike, onUnlike, onHide, onUnhide }: UserCardProps) {
  const t = useTranslations("user.userCard")
  const { data: likedUsers = [] } = useLikesList()
  const { mutate: addLiked } = useAddLiked()
  const { mutate: removeLiked } = useRemoveLiked()
  const { mutate: hide } = useHideProfile()
  const { mutate: unhide } = useUnhideProfile()

  const likedIds = useMemo(() => new Set(likedUsers.map((u) => u._id)), [likedUsers])
  const isLiked = likedIds.has(user._id)
  const isHidden = type === "hidden" || !!user.isHidden
  const hasPlan = isPlanActive(user.currentPlan?.expiryDate)

  const age = user.dob ? getAge(user.dob) : null
  const imgUri = user.profileImg ?? null

  const details: { icon: keyof typeof Ionicons.glyphMap, label: string, value: string | null }[] = [
    { icon: "calendar-outline", label: t("age"), value: age ? `${age} ${t("years")}` : null },
    {
      icon: "people-outline", label: t("caste"),
      value: [user.otherDetails?.caste, user.otherDetails?.subCaste].filter(Boolean).join(" - ") || t("notSpecified"),
    },
    { icon: "school-outline", label: t("qualification"), value: user.proffessionalDetails?.highestQualification || null },
    { icon: "briefcase-outline", label: t("profession"), value: user.proffessionalDetails?.profession || null },
    { icon: "heart-circle-outline", label: t("maritalStatus"), value: user.maritalStatus || null },
  ]

  function handleLike() {
    if (!user._id) return
    if (isLiked) {
      removeLiked({ userId: user._id })
      onUnlike?.()
    } else {
      addLiked({ userId: user._id })
      onLike?.()
    }
  }

  function handleHide() {
    if (!user._id) return
    hide({ userId: user._id })
    onHide?.()
  }

  function handleUnhide() {
    if (!user._id) return
    unhide({ userId: user._id })
    onUnhide?.()
  }

  return (
    <View
      className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden"
      style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}
    >
      <Link href={`/(user)/profile/${user._id}`} asChild>
        <Pressable className="flex-row active:opacity-80">
          <View>
            {imgUri ? (
              <Image source={{ uri: imgUri }} style={{ width: 120, height: 160 }} contentFit="cover" />
            ) : (
              <View style={{ width: 120, height: 160 }} className="bg-pink-50 items-center justify-center">
                <Ionicons name="person" size={44} color="#f9a8d4" />
              </View>
            )}

            <View
              className="absolute bottom-2 left-2 flex-row items-center gap-1 rounded-full px-2 py-0.5"
              style={{ backgroundColor: hasPlan ? "rgba(236,72,153,0.9)" : "rgba(255,255,255,0.85)" }}
            >
              <Ionicons name={hasPlan ? "diamond" : "person-outline"} size={10} color={hasPlan ? "#ffffff" : "#6b7280"} />
              <Text className={hasPlan ? "text-[10px] text-white font-medium" : "text-[10px] text-gray-600"}>
                {hasPlan ? t("paidUser") : t("freeUser")}
              </Text>
            </View>
          </View>

          <View className="flex-1 px-3 py-3">
            <View className="flex-row items-start justify-between mb-2">
              <View className="flex-1 mr-1">
                <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
                  {user.fullName ?? "—"}
                </Text>
                {user.isVerified && (
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <Ionicons name="shield-checkmark" size={12} color="#22c55e" />
                    <Text className="text-xs text-green-600">{t("verifiedUser")}</Text>
                  </View>
                )}
              </View>
              <Ionicons name="chevron-forward" size={16} color="#d1d5db" />
            </View>

            {details.map(({ icon, label, value }) =>
              value ? (
                <View key={icon} className="flex-row items-center gap-1.5 mb-1">
                  <Ionicons name={icon} size={13} color="#9ca3af" />
                  <Text className="text-xs text-gray-500 w-20" numberOfLines={1}>{label}</Text>
                  <Text className="text-xs text-gray-800 flex-1 font-medium" numberOfLines={1}>{value}</Text>
                </View>
              ) : null
            )}
          </View>
        </Pressable>
      </Link>

      <View className="flex-row items-center gap-2 px-3 py-2 border-t border-gray-50">
        {type !== "hidden" && (
          <Pressable
            onPress={handleLike}
            hitSlop={6}
            accessibilityLabel={isLiked ? t("removeFromLike") : t("addToLike")}
            className="flex-row items-center gap-1 rounded-lg border border-pink-100 px-2.5 py-1.5 active:bg-pink-50"
          >
            <Ionicons name={isLiked ? "heart" : "heart-outline"} size={16} color="#ec4899" />
            <Text className="text-xs text-pink-500">{isLiked ? t("liked") : t("addToLike")}</Text>
          </Pressable>
        )}

        <View className="flex-1" />

        {canHide && !isHidden && (
          <Pressable
            onPress={handleHide}
            hitSlop={6}
            accessibilityLabel={t("notInterested")}
            className="flex-row items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 active:bg-gray-50"
          >
            <Ionicons name="eye-off-outline" size={16} color="#64748b" />
            <Text className="text-xs text-slate-500">{t("notInterested")}</Text>
          </Pressable>
        )}

        {(type === "hidden" || (canHide && isHidden)) && (
          <Pressable
            onPress={handleUnhide}
            hitSlop={6}
            accessibilityLabel={t("unhide")}
            className="flex-row items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 active:bg-gray-50"
          >
            <Ionicons name="arrow-undo-outline" size={16} color="#64748b" />
            <Text className="text-xs text-slate-500">{t("unhide")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}
