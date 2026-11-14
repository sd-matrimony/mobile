import { Controller, useForm } from "react-hook-form"

import { useUpdateProfile } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"

import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditContactModal({ user, id, onClose }: Props) {
  const t = useTranslations("shared.userProfile.contact")
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const { control, getValues } = useForm({
    defaultValues: {
      address: user.contactDetails?.address ?? "",
      place: user.contactDetails?.place ?? "",
    },
  })

  function save() {
    updateProfile({ _id: id, contactDetails: getValues() }, { onSuccess: onClose })
  }

  return (
    <EditSheet title={t("editTitle")} visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="address" render={({ field }) => (
        <FormField label={t("fields.address")}>
          <Input
            value={field.value}
            onChangeText={field.onChange}
            placeholder={t("fields.address")}
            multiline
            scrollEnabled
            style={{ maxHeight: 66, textAlignVertical: "top", paddingVertical: 8 }}
          />
        </FormField>
      )} />
      <Controller control={control} name="place" render={({ field }) => (
        <FormField label={t("fields.place")}>
          <Input value={field.value} onChangeText={field.onChange} placeholder={t("fields.placeholderPlace")} />
        </FormField>
      )} />
    </EditSheet>
  )
}
