import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useUnlockedProfiles } from "@/hooks/use-user";

function UnlockedCard({ user }: { user: Partial<userT> }) {
  return (
    <Link href={`/(user)/profile/${user._id}`} asChild>
      <Pressable className="flex-row items-center bg-white rounded-xl p-4 mb-3 border border-gray-100 shadow-sm active:bg-gray-50">
        <View className="w-14 h-14 rounded-full bg-green-100 mr-4 items-center justify-center">
          <Ionicons name="lock-open" size={22} color="#4ade80" />
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-gray-900 text-base" numberOfLines={1}>
            {user.fullName ?? "—"}
          </Text>
          <Text className="text-gray-500 text-sm mt-0.5">
            {user.contactDetails?.mobile ?? "Contact unlocked"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
      </Pressable>
    </Link>
  );
}

export default function UnlockedScreen() {
  const { data: users = [], isLoading } = useUnlockedProfiles();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Unlocked</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id ?? Math.random().toString()}
          renderItem={({ item }) => <UnlockedCard user={item} />}
          contentContainerClassName="px-4 pt-4 pb-8"
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-gray-400 text-base">No unlocked profiles yet</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
