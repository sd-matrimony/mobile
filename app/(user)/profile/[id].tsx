import { useState } from "react"
import { Alert, Pressable, RefreshControl, ScrollView, Text, View, ActivityIndicator } from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"

import { useUserDetails, useAddLiked, useRemoveLiked, useUnlockProfile, useCurrentPlan, useLikesList } from "@/hooks/use-user"
import { useUserDetailsMini } from "@/hooks/use-account"
import { useToast } from "@/hooks/use-toast"
import { getAge, isPlanActive } from "@/utils"
import { useTranslations } from "@/lib/i18n"

import { ImageViewer } from "@/components/common/image-viewer"
import { AppHeader } from "@/components/common/app-header"
import { Button } from "@/components/ui/button"
import { Toast } from "@/components/common/toast"

import { TabPreferences } from "@/components/user-profile/tab-preferences"
import { TabHoroscope } from "@/components/user-profile/tab-horoscope"
import { TabPersonal } from "@/components/user-profile/tab-personal"
import { TabFamily } from "@/components/user-profile/tab-family"

type TabKey = "personal" | "family" | "horoscope" | "preferences"

const TABS: TabKey[] = ["personal", "family", "horoscope", "preferences"]

function ProfileScreen() {
  const t = useTranslations()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: user, isLoading, refetch: refetchUser } = useUserDetails(id)
  const { data: userMini } = useUserDetailsMini()
  const { data: plan, refetch: refetchPlan } = useCurrentPlan()
  const { data: likedUsers = [], refetch: refetchLikes } = useLikesList()

  const { isPending: isLiking, mutate: addLiked } = useAddLiked()
  const { isPending: isUnliking, mutate: removeLiked } = useRemoveLiked()
  const { isPending: isUnlocking, mutate: unlockProfile } = useUnlockProfile()

  const [tab, setTab] = useState<TabKey>("personal")
  const [viewerImages, setViewerImages] = useState<string[]>([])
  const [viewerIndex, setViewerIndex] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)
  const { show: showToast, message: toastMsg, visible: toastVisible, opacity: toastOpacity } = useToast()
  const [refreshing, setRefreshing] = useState(false)

  async function onRefresh() {
    setRefreshing(true)
    try {
      await Promise.all([refetchUser(), refetchPlan(), refetchLikes()])
    } finally {
      setRefreshing(false)
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#ec4899" />
      </View>
    )
  }

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500">{t("user.list.empty")}</Text>
      </View>
    )
  }

  const age = user.dob ? getAge(user.dob) : null
  const isOwnProfile = userMini?._id === id
  const hasPlan = isPlanActive(plan?.expiryDate)
  const isLiked = likedUsers.some((u) => u._id === id)

  const allImages = [
    ...(user.profileImg ? [user.profileImg] : []),
    ...(user.images ?? []),
  ]

  function openViewer(images: string[], index: number) {
    setViewerImages(images)
    setViewerIndex(index)
    setViewerOpen(true)
  }

  function handleUnlock() {
    if (hasPlan) {
      unlockProfile({ _id: id })
    } else {
      Alert.alert(
        t("shared.userProfile.unlock.unlockMoreDetails"),
        t("shared.userProfile.unlock.paymentRequired"),
        [
          { text: t("common.cancel"), style: "cancel" },
          { text: t("shared.userProfile.unlock.payNow"), onPress: () => router.push("/(user)/payment" as never) },
        ]
      )
    }
  }

  return (
    <View className="flex-1 bg-gray-50">
      <AppHeader />
      <View className="flex-row items-center px-4 pt-2 pb-3 bg-white border-b border-gray-100">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={22} color="#ec4899" />
        </Pressable>
        <Text className="text-lg font-semibold text-gray-900 flex-1" numberOfLines={1}>{user.fullName}</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#ec4899"]} tintColor="#ec4899" />}
      >
        <View className="bg-white px-4 pt-5 pb-4 mb-3">
          <View className="items-center mb-4">
            <Pressable onPress={() => allImages.length > 0 && openViewer(allImages, 0)}>
              {user.profileImg ? (
                <Image source={{ uri: user.profileImg }} style={{ width: 100, height: 100, borderRadius: 50 }} contentFit="cover" />
              ) : (
                <View style={{ width: 100, height: 100, borderRadius: 50 }} className="bg-pink-100 items-center justify-center">
                  <Ionicons name="person" size={48} color="#f9a8d4" />
                </View>
              )}
            </Pressable>

            <Text className="text-xl font-bold text-gray-900 mt-3">{user.fullName}</Text>
            <Text className="text-gray-400 text-sm mt-0.5">
              {[age ? `${age} ${t("user.userCard.years")}` : null, user.gender, user.maritalStatus].filter(Boolean).join(" · ")}
            </Text>
            {user.isVerified && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="shield-checkmark" size={13} color="#22c55e" />
                <Text className="text-xs text-green-600">{t("user.userCard.verifiedUser")}</Text>
              </View>
            )}
          </View>

          {!isOwnProfile && (
            <View className="flex-row gap-3">
              <Button
                variant="outline"
                icon={isLiked ? "heart" : "heart-outline"}
                className="flex-1"
                loading={isLiking || isUnliking}
                onPress={() => {
                  if (!user._id) return
                  if (isLiked) {
                    removeLiked({ userId: user._id }, { onSuccess: () => showToast(t("user.toasts.removedFromLiked")) })
                  } else {
                    addLiked({ userId: user._id }, { onSuccess: () => showToast(t("user.toasts.addedToLiked")) })
                  }
                }}
              >
                {isLiked ? t("user.userCard.liked") : t("user.userCard.addToLike")}
              </Button>

              <Button
                variant={hasPlan ? "primary" : "outline"}
                icon={hasPlan ? "lock-open-outline" : "lock-closed-outline"}
                className="flex-1"
                loading={isUnlocking}
                onPress={handleUnlock}
              >
                {t("shared.userProfile.unlock.unlockToView")}
              </Button>
            </View>
          )}
        </View>

        {allImages.length > 1 && (
          <View className="bg-white mb-3 px-4 py-4">
            <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">{t("shared.userProfile.sidebar.photoGallery")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {allImages.map((img, i) => (
                  <Pressable key={i} onPress={() => openViewer(allImages, i)}>
                    <Image source={{ uri: img }} style={{ width: 80, height: 80, borderRadius: 8 }} contentFit="cover" />
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        <View className="flex-row bg-white mb-3 border-b border-gray-100">
          {TABS.map((key) => (
            <Pressable key={key} onPress={() => setTab(key)} className="flex-1 items-center py-3">
              <Text className={tab === key ? "text-sm font-semibold text-pink-500" : "text-sm text-gray-400"}>
                {t(`shared.userProfile.tabs.${key}`)}
              </Text>
              {tab === key && <View className="absolute bottom-0 left-0 right-0 h-0.5 bg-pink-500" />}
            </Pressable>
          ))}
        </View>

        <View className="px-4">
          {tab === "personal" && <TabPersonal user={user} id={id} isOwnProfile={isOwnProfile} />}
          {tab === "family" && <TabFamily user={user} id={id} isOwnProfile={isOwnProfile} />}
          {tab === "horoscope" && <TabHoroscope user={user} id={id} isOwnProfile={isOwnProfile} onViewImage={openViewer} />}
          {tab === "preferences" && <TabPreferences user={user} id={id} isOwnProfile={isOwnProfile} />}
        </View>
      </ScrollView>

      <ImageViewer images={viewerImages} initialIndex={viewerIndex} visible={viewerOpen} onClose={() => setViewerOpen(false)} />
      <Toast message={toastMsg} visible={toastVisible} opacity={toastOpacity} />
    </View>
  )
}

export default ProfileScreen
