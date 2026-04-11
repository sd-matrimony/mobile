import { useCallback, useState } from "react"
import { FlatList, View, Text, ActivityIndicator, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { useUsersList } from "@/hooks/use-user"
import { useToast } from "@/hooks/use-toast"

import { FilterSheet } from "@/components/common/filter-sheet"
import { AppHeader } from "@/components/common/app-header"
import { UserCard } from "@/components/user-profile/user-card"
import { Toast } from "@/components/common/toast"

export default function MatchesScreen() {
  const [filters, setFilters] = useState<Record<string, unknown>>({})
  const [filterOpen, setFilterOpen] = useState(false)
  const { show: showToast, message: toastMsg, visible: toastVisible, opacity: toastOpacity } = useToast()

  const filterActive = Object.keys(filters).length > 0

  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useUsersList(filters)

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <View className="flex-1 bg-white">
      <AppHeader />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-gray-900">Matches</Text>
        <Pressable
          onPress={() => setFilterOpen(true)}
          className="flex-row items-center gap-1.5 py-1 px-2 rounded-lg"
          style={filterActive ? { backgroundColor: "#fdf2f8" } : undefined}
        >
          <Ionicons name="options-outline" size={18} color={filterActive ? "#ec4899" : "#6b7280"} />
          <Text className={filterActive ? "text-xs text-pink-500 font-medium" : "text-xs text-gray-500"}>
            {filterActive ? "Filtered" : "Filter"}
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id ?? Math.random().toString()}
          renderItem={({ item }) => (
            <UserCard
              user={item}
              onLike={() => showToast("Added to liked list")}
              onUnlike={() => showToast("Removed from liked list")}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage
              ? <ActivityIndicator color="#ec4899" style={{ paddingVertical: 16 }} />
              : null
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-24">
              <Ionicons name="heart-dislike-outline" size={48} color="#e5e7eb" />
              <Text className="text-gray-400 text-base mt-3">No matches found</Text>
            </View>
          }
        />
      )}

      <FilterSheet
        visible={filterOpen}
        hasFilters={filterActive}
        onClose={() => setFilterOpen(false)}
        onSave={(f) => {
          setFilters(f)
          setFilterOpen(false)
        }}
      />

      <Toast message={toastMsg} visible={toastVisible} opacity={toastOpacity} />
    </View>
  )
}
