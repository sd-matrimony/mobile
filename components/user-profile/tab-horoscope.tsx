import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { Image } from "expo-image"

import { useTranslations } from "@/lib/i18n"

import { useTranslatedValue } from "@/components/common/translated-value"
import { EditHoroscopeModal } from "./modals/edit-horoscope"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
  onViewImage: (images: string[], index: number) => void
}

export function TabHoroscope({ user, id, isOwnProfile, onViewImage }: Props) {
  const t = useTranslations("shared.userProfile.horoscope")
  const [editOpen, setEditOpen] = useState(false)

  const nakshatra = useTranslatedValue(user.vedicHoroscope?.nakshatra, "nakshatra")
  const rasi = useTranslatedValue(user.vedicHoroscope?.rasi, "raasi")
  const lagna = useTranslatedValue(user.vedicHoroscope?.lagna, "raasi")
  const pic = user.vedicHoroscope?.vedicHoroscopePic

  return (
    <>
      <Section title={t("cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label={t("nakshatra")} value={nakshatra} />
        <InfoRow label={t("rasi")} value={rasi} />
        <InfoRow label={t("lagna")} value={lagna} />
        <InfoRow label={t("dashaPeriod")} value={user.vedicHoroscope?.dashaPeriod} />
        <InfoRow label={t("fields.dosham")} value={user.vedicHoroscope?.dosham} />
      </Section>

      {!!pic && (
        <View className="mb-5">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{t("picLabel")}</Text>
          <Pressable onPress={() => onViewImage([pic], 0)}>
            <Image
              source={{ uri: pic }}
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
