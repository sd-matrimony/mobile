import { useCallback, useState } from "react"
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { useToast } from "@/hooks/use-toast"
import { useTranslations } from "@/lib/i18n"

import { Toast } from "@/components/common/toast"
import { UserCard, type userListTypeT } from "./user-card"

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
        <FlatList
          data={users}
          keyExtractor={(item, i) => item._id ?? String(i)}
          renderItem={({ item }) => (
            <UserCard
              user={item}
              type={type}
              canHide={canHide}
              onLike={() => showToast(t("toasts.addedToLiked"))}
              onUnlike={() => showToast(t("toasts.removedFromLiked"))}
              onHide={() => showToast(t("toasts.profileHidden"))}
              onUnhide={() => showToast(t("toasts.profileUnhidden"))}
            />
          )}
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
