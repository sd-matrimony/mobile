import { useCallback } from "react";
import { FlatList, View, Text, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useLikesList } from "@/hooks/use-user";

function LikedCard({ user }: { user: Partial<userT> }) {
  const age = user.dob
    ? new Date().getFullYear() - new Date(user.dob).getFullYear()
    : null;

  return (
    <Link href={`/(user)/profile/${user._id}`} asChild>
      <Pressable className="flex-row items-center bg-white rounded-xl p-4 mb-3 border border-gray-100 shadow-sm active:bg-gray-50">
        <View className="w-14 h-14 rounded-full bg-pink-100 mr-4 items-center justify-center">
          <Ionicons name="person" size={24} color="#f9a8d4" />
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-gray-900 text-base" numberOfLines={1}>
            {user.fullName ?? "—"}
          </Text>
          <Text className="text-gray-500 text-sm mt-0.5">
            {[age ? `${age} yrs` : null, user.otherDetails?.caste]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </View>
        <Ionicons name="heart" size={20} color="#f472b6" />
      </Pressable>
    </Link>
  );
}

export default function LikedScreen() {
  const { data: users = [], isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useLikesList("liked");

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Liked</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ec4899" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id ?? Math.random().toString()}
          renderItem={({ item }) => <LikedCard user={item} />}
          contentContainerClassName="px-4 pt-4 pb-8"
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color="#ec4899" className="py-4" /> : null
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-gray-400 text-base">No liked profiles yet</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
