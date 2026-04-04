import { useCallback, useState } from "react";
import { FlatList, View, Text, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useUsersList } from "@/hooks/use-user";
import { baseUrl, endPoints } from "@/services";

function UserCard({ user }: { user: Partial<userT> }) {
  const age = user.dob
    ? new Date().getFullYear() - new Date(user.dob).getFullYear()
    : null;

  const imgUri = user.profileImg
    ? `${baseUrl}${endPoints.static}/${user.profileImg}`
    : null;

  return (
    <Link href={`/(user)/profile/${user._id}`} asChild>
      <Pressable className="flex-row items-center bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100 active:bg-gray-50">
        <View className="w-16 h-16 rounded-full bg-gray-200 mr-4 overflow-hidden items-center justify-center">
          {imgUri ? (
            <View className="w-full h-full bg-pink-100" />
          ) : (
            <Ionicons name="person" size={28} color="#9ca3af" />
          )}
        </View>

        <View className="flex-1">
          <Text className="font-semibold text-gray-900 text-base" numberOfLines={1}>
            {user.fullName ?? "—"}
          </Text>
          <Text className="text-gray-500 text-sm mt-0.5">
            {[age ? `${age} yrs` : null, user.otherDetails?.caste, user.proffessionalDetails?.profession]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          <Text className="text-gray-400 text-xs mt-0.5">
            {user.contactDetails?.address ?? ""}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
      </Pressable>
    </Link>
  );
}

export default function MatchesScreen() {
  const [filters] = useState<Record<string, unknown>>({});
  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useUsersList(filters);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Matches</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id ?? Math.random().toString()}
          renderItem={({ item }) => <UserCard user={item} />}
          contentContainerClassName="px-4 pt-4 pb-8"
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color="#ec4899" className="py-4" /> : null
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-gray-400 text-base">No matches found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
