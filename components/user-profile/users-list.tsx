import { useCallback, useState } from "react"
import { ActivityIndicator, RefreshControl, Text, View } from "react-native"
import { FlashList, type ListRenderItemInfo } from "@shopify/flash-list"
import { Ionicons } from "@expo/vector-icons"

import { useToast } from "@/hooks/use-toast"
import { useAddLiked, useHideProfile, useRemoveLiked, useUnhideProfile } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"

import { Toast } from "@/components/common/toast"
import { UserCard, type userListTypeT } from "./user-card"

function keyExtractor(item: Partial<userT>, index: number) {
  return item._id ?? String(index)
}

type props = {
  type: userListTypeT
  canHide?: boolean
  users: Partial<userT>[]
  isLoading: boolean
  isFetchingNextPage?: boolean
  hasNextPage?: boolean
  fetchNextPage?: () => void
  refetch?: () => Promise<unknown>
}

export function UsersList({ type, canHide = false, users, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, refetch }: props) {
  const t = useTranslations("user")
  const { show: showToast, message: toastMsg, visible: toastVisible, opacity: toastOpacity } = useToast()
  const [refreshing, setRefreshing] = useState(false)

  const { mutate: addLiked } = useAddLiked()
  const { mutate: removeLiked } = useRemoveLiked()
  const { mutate: hide } = useHideProfile()
  const { mutate: unhide } = useUnhideProfile()

  const onToggleLike = useCallback((userId: string, isLiked: boolean) => {
    if (isLiked) {
      removeLiked({ userId })
      showToast(t("toasts.removedFromLiked"))
    } else {
      addLiked({ userId })
      showToast(t("toasts.addedToLiked"))
    }
  }, [addLiked, removeLiked, showToast, t])

  const onHide = useCallback((userId: string) => {
    hide({ userId })
    showToast(t("toasts.profileHidden"))
  }, [hide, showToast, t])

  const onUnhide = useCallback((userId: string) => {
    unhide({ userId })
    showToast(t("toasts.profileUnhidden"))
  }, [unhide, showToast, t])

  const renderItem = useCallback(({ item }: ListRenderItemInfo<Partial<userT>>) => (
    <UserCard
      user={item}
      type={type}
      canHide={canHide}
      onToggleLike={onToggleLike}
      onHide={onHide}
      onUnhide={onUnhide}
    />
  ), [type, canHide, onToggleLike, onHide, onUnhide])

  const onRefresh = useCallback(async () => {
    if (!refetch) return
    setRefreshing(true)
    try {
      await refetch()
    } finally {
      setRefreshing(false)
    }
  }, [refetch])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage?.()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <>
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      ) : (
        <FlashList
          data={users}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          refreshControl={
            refetch
              ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#ec4899"]} tintColor="#ec4899" />
              : undefined
          }
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color="#ec4899" style={{ paddingVertical: 16 }} /> : undefined
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-24">
              <Ionicons name={type === "hidden" ? "eye-off-outline" : "heart-dislike-outline"} size={48} color="#e5e7eb" />
              <Text className="text-gray-400 text-base mt-3">
                {type === "hidden" ? t("list.emptyHidden") : t("list.empty")}
              </Text>
            </View>
          }
        />
      )}

      <Toast message={toastMsg} visible={toastVisible} opacity={toastOpacity} />
    </>
  )
}
