import { useMemo } from "react"
import { View, Text, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"
import { Link } from "expo-router"

import { useAddLiked, useRemoveLiked, useLikesList } from "@/hooks/use-user"

function getAge(dob: string) {
  return new Date().getFullYear() - new Date(dob).getFullYear()
}

type UserCardProps = {
  user: Partial<userT>
  onLike?: () => void
  onUnlike?: () => void
}

export function UserCard({ user, onLike, onUnlike }: UserCardProps) {
  const { data: likedUsers = [] } = useLikesList("liked")
  const { mutate: addLiked } = useAddLiked()
  const { mutate: removeLiked } = useRemoveLiked()

  const likedIds = useMemo(() => new Set(likedUsers.map((u) => u._id)), [likedUsers])
  const isLiked = likedIds.has(user._id)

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

  function handleLike() {
    if (!user._id) return
    if (isLiked) {
      removeLiked({ userId: user._id })
      onUnlike?.()
    } else {
      addLiked({ userId: user._id })
      onLike?.()
    }
  }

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
        onPress={handleLike}
        hitSlop={8}
        style={{ position: "absolute", bottom: 12, right: 12 }}
        className="bg-white rounded-full p-1.5"
      >
        <Ionicons name={isLiked ? "heart" : "heart-outline"} size={22} color={isLiked ? "#ec4899" : "#9ca3af"} />
      </Pressable>
    </View>
  )
}
