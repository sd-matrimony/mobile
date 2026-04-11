import { Pressable, ScrollView, Text, View } from "react-native"
import * as ExpoImagePicker from "expo-image-picker"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"

type ImagePickerProps = {
  value?: string
  onChange: (uri: string) => void
  label?: string
}

export function ImagePicker({ value, onChange, label }: ImagePickerProps) {
  async function pick() {
    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
    })
    if (!result.canceled) onChange(result.assets[0].uri)
  }

  return (
    <Pressable onPress={pick}>
      {value ? (
        <View className="relative self-start">
          <Image source={{ uri: value }} style={{ width: 100, height: 100, borderRadius: 12 }} contentFit="cover" />
          <View className="absolute -top-2 -right-2 bg-pink-500 rounded-full w-5 h-5 items-center justify-center">
            <Ionicons name="pencil" size={10} color="#fff" />
          </View>
        </View>
      ) : (
        <View className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 items-center justify-center bg-gray-50">
          <Ionicons name="camera-outline" size={24} color="#9ca3af" />
          {label && <Text className="text-xs text-gray-400 mt-1 text-center">{label}</Text>}
        </View>
      )}
    </Pressable>
  )
}

type MultiImagePickerProps = {
  value: string[]
  onChange: (uris: string[]) => void
}

export function MultiImagePicker({ value, onChange }: MultiImagePickerProps) {
  async function pick() {
    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsMultipleSelection: true,
    })
    if (!result.canceled) {
      onChange([...value, ...result.assets.map((a) => a.uri)])
    }
  }

  function remove(uri: string) {
    onChange(value.filter((u) => u !== uri))
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
      <View className="flex-row gap-3">
        {value.map((uri) => (
          <View key={uri} className="relative">
            <Image source={{ uri }} style={{ width: 80, height: 80, borderRadius: 10 }} contentFit="cover" />
            <Pressable
              onPress={() => remove(uri)}
              className="absolute -top-2 -right-2 bg-red-500 rounded-full w-5 h-5 items-center justify-center"
            >
              <Ionicons name="close" size={10} color="#fff" />
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={pick}
          className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 items-center justify-center bg-gray-50"
        >
          <Ionicons name="add" size={24} color="#9ca3af" />
        </Pressable>
      </View>
    </ScrollView>
  )
}
