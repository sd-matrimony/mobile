import { Modal, View, Pressable, Dimensions, FlatList, Text } from "react-native"
import { Image } from "expo-image"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"

const { width, height } = Dimensions.get("window")

type ImageViewerProps = {
  images: string[]
  initialIndex?: number
  visible: boolean
  onClose: () => void
}

export function ImageViewer({ images, initialIndex = 0, visible, onClose }: ImageViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "center" }}>
        <Pressable
          onPress={onClose}
          style={{ position: "absolute", top: 48, right: 16, zIndex: 10, padding: 8 }}
        >
          <Ionicons name="close" size={28} color="#fff" />
        </Pressable>

        {images.length > 1 && (
          <Text style={{ position: "absolute", top: 56, alignSelf: "center", color: "#fff", fontSize: 14, zIndex: 10 }}>
            {currentIndex + 1} / {images.length}
          </Text>
        )}

        <FlatList
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          onMomentumScrollEnd={(e) => {
            setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))
          }}
          renderItem={({ item }) => (
            <View style={{ width, height, justifyContent: "center", alignItems: "center" }}>
              <Image
                source={{ uri: item }}
                style={{ width, height: height * 0.75 }}
                contentFit="contain"
              />
            </View>
          )}
          keyExtractor={(_, i) => String(i)}
        />
      </View>
    </Modal>
  )
}
