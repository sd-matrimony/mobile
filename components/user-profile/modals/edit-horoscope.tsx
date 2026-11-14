import { useState } from "react"
import { Alert, Pressable, Text, View } from "react-native"
import { Controller, useForm } from "react-hook-form"
import * as ExpoImagePicker from "expo-image-picker"
import { useQueryClient } from "@tanstack/react-query"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"

import { sendApiReq, endPoints } from "@/services"
import { useStaticsAsOptions } from "@/hooks/use-general"
import { useUpdateProfile } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"
import { getUserDetails } from "@/actions"

import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditHoroscopeModal({ user, id, onClose }: Props) {
  const t = useTranslations()
  const [pendingPicUri, setPendingPicUri] = useState<string | null>(null)
  const [isUploadingPic, setIsUploadingPic] = useState(false)

  const { isPending, mutate: updateProfile } = useUpdateProfile()
  const queryClient = useQueryClient()

  const nakshatraOptions = useStaticsAsOptions("nakshatra")
  const rasiOptions = useStaticsAsOptions("raasi")

  const { control, getValues } = useForm({
    defaultValues: {
      nakshatra: user.vedicHoroscope?.nakshatra ?? "",
      rasi: user.vedicHoroscope?.rasi ?? "",
      lagna: user.vedicHoroscope?.lagna ?? "",
      dashaPeriod: user.vedicHoroscope?.dashaPeriod ?? "",
      dosham: user.vedicHoroscope?.dosham ?? "",
    },
  })

  async function pickHoroscopePic() {
    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
    })
    if (!result.canceled && result.assets[0]) {
      setPendingPicUri(result.assets[0].uri)
    }
  }

  async function save() {
    const values = getValues()
    let vedicHoroscopePic = user.vedicHoroscope?.vedicHoroscopePic

    if (pendingPicUri) {
      setIsUploadingPic(true)
      try {
        const formData = new FormData()
        formData.append("images", { uri: pendingPicUri, type: "image/jpeg", name: "horoscope.jpg" } as unknown as Blob)
        await sendApiReq({ url: endPoints.addImages, method: "PUT", data: formData })

        const fresh = await queryClient.fetchQuery({
          queryKey: ["user-details", id],
          queryFn: () => getUserDetails(id),
          staleTime: 0,
        })
        const newUrl = fresh?.images?.[fresh.images?.length - 1]
        if (newUrl) vedicHoroscopePic = newUrl
      } catch {
        Alert.alert(t("user.toasts.imagesUpdateFailed"))
      } finally {
        setIsUploadingPic(false)
      }
    }

    updateProfile(
      {
        _id: id,
        vedicHoroscope: {
          nakshatra: values.nakshatra || undefined,
          rasi: values.rasi || undefined,
          lagna: values.lagna || undefined,
          dashaPeriod: values.dashaPeriod || undefined,
          dosham: values.dosham || undefined,
          vedicHoroscopePic,
        },
      },
      { onSuccess: onClose }
    )
  }

  const currentPic = pendingPicUri ?? user.vedicHoroscope?.vedicHoroscopePic

  return (
    <EditSheet title={t("shared.userProfile.horoscope.editTitle")} visible onClose={onClose} onSave={save} loading={isPending || isUploadingPic}>
      <Controller control={control} name="nakshatra" render={({ field }) => (
        <FormField label={t("shared.userProfile.horoscope.fields.nakshatra")}>
          <Select value={field.value} onValueChange={field.onChange} options={nakshatraOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.horoscope.fields.nakshatra") })} />
        </FormField>
      )} />
      <Controller control={control} name="rasi" render={({ field }) => (
        <FormField label={t("shared.userProfile.horoscope.fields.rasi")}>
          <Select value={field.value} onValueChange={field.onChange} options={rasiOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.horoscope.fields.rasi") })} />
        </FormField>
      )} />
      <Controller control={control} name="lagna" render={({ field }) => (
        <FormField label={t("shared.userProfile.horoscope.fields.lagna")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.horoscope.fields.lagna")} /></FormField>
      )} />
      <Controller control={control} name="dashaPeriod" render={({ field }) => (
        <FormField label={t("shared.userProfile.horoscope.fields.dashaPeriod")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.horoscope.fields.dashaPeriod")} /></FormField>
      )} />
      <Controller control={control} name="dosham" render={({ field }) => (
        <FormField label={t("shared.userProfile.horoscope.fields.dosham")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.horoscope.fields.dosham")} /></FormField>
      )} />

      <FormField label={t("shared.userProfile.horoscope.fields.image")}>
        <Pressable
          onPress={pickHoroscopePic}
          style={{ borderRadius: 10, overflow: "hidden", borderWidth: 1.5, borderColor: "#e5e7eb", borderStyle: "dashed" }}
        >
          {currentPic ? (
            <View>
              <Image source={{ uri: currentPic }} style={{ width: "100%", height: 160 }} contentFit="contain" />
              <View style={{ position: "absolute", bottom: 8, right: 8, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="camera-outline" size={14} color="#fff" />
                <Text style={{ color: "#fff", fontSize: 12 }}>{t("common.edit")}</Text>
              </View>
            </View>
          ) : (
            <View style={{ height: 120, alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Ionicons name="cloud-upload-outline" size={28} color="#9ca3af" />
              <Text style={{ color: "#9ca3af", fontSize: 13 }}>{t("shared.userProfile.horoscope.fields.image")}</Text>
            </View>
          )}
        </Pressable>
      </FormField>
    </EditSheet>
  )
}
