import { useCallback, useMemo, useState } from "react"
import { FlatList, View, Text, ActivityIndicator, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"
import { Link } from "expo-router"

import { useUsersList, useLikesList, useAddLiked, useRemoveLiked } from "@/hooks/use-user"

import { FilterSheet } from "@/components/common/filter-sheet"
import { AppHeader } from "@/components/common/app-header"

function getAge(dob: string) {
  return new Date().getFullYear() - new Date(dob).getFullYear()
}

type UserCardProps = {
  user: Partial<userT>
  isLiked: boolean
  onLike: (id: string) => void
  onUnlike: (id: string) => void
}

function UserCard({ user, isLiked, onLike, onUnlike }: UserCardProps) {
  const age = user.dob ? getAge(user.dob) : null
  const imgUri = user.profileImg ?? null

  const details = [
    { icon: "calendar-outline", label: "Age", value: age ? `${age} Yrs` : null },
    {
      icon: "people-outline", label: "Caste",
      value: [user.otherDetails?.caste, user.otherDetails?.subCaste].filter(Boolean).join(" - ") || null,
    },
    { icon: "school-outline", label: "Qualification", value: user.proffessionalDetails?.highestQualification || null },
    { icon: "briefcase-outline", label: "Profession", value: user.proffessionalDetails?.profession || null },
    { icon: "heart-circle-outline", label: "Marital Status", value: user.maritalStatus || null },
  ]

  return (
    <View
      className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden"
      style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}
    >
      <Link href={`/(user)/profile/${user._id}`} asChild>
        <Pressable className="flex-row active:opacity-80">
          {imgUri ? (
            <Image source={{ uri: imgUri }} style={{ width: 120, height: 160 }} contentFit="cover" />
          ) : (
            <View style={{ width: 120, height: 160 }} className="bg-pink-50 items-center justify-center">
              <Ionicons name="person" size={44} color="#f9a8d4" />
            </View>
          )}

          <View className="flex-1 px-3 py-3">
            <View className="flex-row items-start justify-between mb-2">
              <View className="flex-1 mr-1">
                <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
                  {user.fullName ?? "—"}
                </Text>
                {user.isVerified && (
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <Ionicons name="shield-checkmark" size={12} color="#22c55e" />
                    <Text className="text-xs text-green-600">Verified</Text>
                  </View>
                )}
              </View>
              <Ionicons name="chevron-forward" size={16} color="#d1d5db" />
            </View>

            {details.map(({ icon, label, value }) =>
              value ? (
                <View key={label} className="flex-row items-center gap-1.5 mb-1">
                  <Ionicons name={icon as any} size={13} color="#9ca3af" />
                  <Text className="text-xs text-gray-500 w-20" numberOfLines={1}>{label}</Text>
                  <Text className="text-xs text-gray-800 flex-1 font-medium" numberOfLines={1}>{value}</Text>
                </View>
              ) : null
            )}
          </View>
        </Pressable>
      </Link>

      <Pressable
        onPress={() => isLiked ? onUnlike(user._id!) : onLike(user._id!)}
        hitSlop={8}
        style={{ position: "absolute", bottom: 12, right: 12 }}
        className="bg-white rounded-full p-1.5"
      >
        <Ionicons name={isLiked ? "heart" : "heart-outline"} size={22} color={isLiked ? "#ec4899" : "#9ca3af"} />
      </Pressable>
    </View>
  )
}

export default function MatchesScreen() {
  const [filters, setFilters] = useState<Record<string, unknown>>({})
  const [filterOpen, setFilterOpen] = useState(false)

  const filterActive = Object.keys(filters).length > 0

  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useUsersList(filters)
  const { data: likedUsers = [] } = useLikesList("liked")

  const { mutate: removeLiked } = useRemoveLiked()
  const { mutate: addLiked } = useAddLiked()

  const likedIds = useMemo(() => new Set(likedUsers.map((u) => u._id)), [likedUsers])

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <View className="flex-1 bg-white">
      <AppHeader />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-gray-900">Matches</Text>
        <Pressable onPress={() => setFilterOpen(true)} className="flex-row items-center gap-1.5 py-1 px-2 rounded-lg" style={filterActive ? { backgroundColor: "#fdf2f8" } : undefined}>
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
              isLiked={likedIds.has(item._id)}
              onLike={(id) => addLiked({ userId: id })}
              onUnlike={(id) => removeLiked({ userId: id })}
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
    </View>
  )
}
