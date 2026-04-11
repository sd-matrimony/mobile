import { View, Text, FlatList, ActivityIndicator } from "react-native"

import { useUnlockedProfiles } from "@/hooks/use-user"
import { useToast } from "@/hooks/use-toast"

import { AppHeader } from "@/components/common/app-header"
import { UserCard } from "@/components/user-profile/user-card"
import { Toast } from "@/components/common/toast"

function UnlockedScreen() {
  const { data: users = [], isLoading } = useUnlockedProfiles()
  const { show: showToast, message: toastMsg, visible: toastVisible, opacity: toastOpacity } = useToast()

  return (
    <View className="flex-1 bg-white">
      <AppHeader />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-gray-100">
        <Text className="text-xl font-bold text-gray-900">Unlocked</Text>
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
          ListEmptyComponent={
            <View className="items-center justify-center py-24">
              <Text className="text-gray-400 text-base">No unlocked profiles yet</Text>
            </View>
          }
        />
      )}

      <Toast message={toastMsg} visible={toastVisible} opacity={toastOpacity} />
    </View>
  )
}

export default UnlockedScreen
