import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { Image } from "expo-image"

import { EditHoroscopeModal } from "./modals/edit-horoscope"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
  onViewImage: (images: string[], index: number) => void
}

export function TabHoroscope({ user, id, isOwnProfile, onViewImage }: Props) {
  const [editOpen, setEditOpen] = useState(false)

  return (
    <>
      <Section title="Horoscope" canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label="Nakshatra" value={user.vedicHoroscope?.nakshatra} />
        <InfoRow label="Rasi" value={user.vedicHoroscope?.rasi} />
        <InfoRow label="Lagna" value={user.vedicHoroscope?.lagna} />
        <InfoRow label="Dasha Period" value={user.vedicHoroscope?.dashaPeriod} />
        <InfoRow label="Dosham" value={user.vedicHoroscope?.dosham} />
        <InfoRow label="Horoscope Chart" value={user.vedicHoroscope?.vedicHoroscopePic ? "Uploaded" : null} />
      </Section>

      {user.vedicHoroscope?.vedicHoroscopePic && (
        <View className="mb-5">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Horoscope Chart</Text>
          <Pressable onPress={() => onViewImage([user.vedicHoroscope!.vedicHoroscopePic], 0)}>
            <Image
              source={{ uri: user.vedicHoroscope.vedicHoroscopePic }}
              style={{ width: "100%", height: 200, borderRadius: 12 }}
              contentFit="contain"
            />
          </Pressable>
        </View>
      )}

      {editOpen && (
        <EditHoroscopeModal user={user} id={id} onClose={() => setEditOpen(false)} />
      )}
    </>
  )
}
