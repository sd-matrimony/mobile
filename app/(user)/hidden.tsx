import { View, Text } from "react-native"

import { useHiddenList } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"

import { AppHeader } from "@/components/common/app-header"
import { UsersList } from "@/components/user-profile/users-list"

function HiddenScreen() {
  const t = useTranslations("shared.navbar")
  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useHiddenList()

  return (
    <View className="flex-1 bg-white">
      <AppHeader />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100">
        <Text className="text-xl font-bold text-gray-900">{t("hidden")}</Text>
      </View>

      <UsersList
        type="hidden"
        users={users}
        isLoading={isLoading}
        refetch={refetch}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
      />
    </View>
  )
}

export default HiddenScreen
