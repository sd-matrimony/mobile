import { useState } from "react"
import { View, Text, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { useUsersList } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"

import { FilterSheet } from "@/components/common/filter-sheet"
import { AppHeader } from "@/components/common/app-header"
import { UsersList } from "@/components/user-profile/users-list"

export default function MatchesScreen() {
  const t = useTranslations()
  const [filters, setFilters] = useState<Record<string, unknown>>({})
  const [filterOpen, setFilterOpen] = useState(false)

  const filterActive = Object.keys(filters).length > 0

  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useUsersList(filters)

  return (
    <View className="flex-1 bg-white">
      <AppHeader />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-gray-900">{t("nav.matches")}</Text>
        <Pressable
          onPress={() => setFilterOpen(true)}
          className="flex-row items-center gap-1.5 py-1 px-2 rounded-lg"
          style={filterActive ? { backgroundColor: "#fdf2f8" } : undefined}
        >
          <Ionicons name="options-outline" size={18} color={filterActive ? "#ec4899" : "#6b7280"} />
          <Text className={filterActive ? "text-xs text-pink-500 font-medium" : "text-xs text-gray-500"}>
            {t("user.filters.title")}{filterActive ? ` ${t("user.filters.applied")}` : ""}
          </Text>
        </Pressable>
      </View>

      <UsersList
        canHide
        type="full"
        users={users}
        isLoading={isLoading}
        refetch={refetch}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
      />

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
