import { Controller, useForm } from "react-hook-form"

import { useStaticsAsOptions } from "@/hooks/use-general"
import { useUpdateProfile } from "@/hooks/use-user"
import { useTranslations } from "@/lib/i18n"

import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditOtherModal({ user, id, onClose }: Props) {
  const t = useTranslations()
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const motherTongueOptions = useStaticsAsOptions("languages")
  const religionOptions = useStaticsAsOptions("religions")
  const casteOptions = useStaticsAsOptions("castes")

  const { control, getValues } = useForm({
    defaultValues: {
      motherTongue: user.otherDetails?.motherTongue ?? "",
      religion: user.otherDetails?.religion ?? "",
      caste: user.otherDetails?.caste ?? "",
      subCaste: user.otherDetails?.subCaste ?? "",
      height: user.otherDetails?.height ?? "",
      color: user.otherDetails?.color ?? "",
      houseType: user.otherDetails?.houseType ?? "",
    },
  })

  function save() {
    updateProfile({ _id: id, otherDetails: getValues() }, { onSuccess: onClose })
  }

  return (
    <EditSheet title={t("shared.userProfile.other.editTitle")} visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="motherTongue" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.motherTongue")}>
          <Select value={field.value} onValueChange={field.onChange} options={motherTongueOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.other.fields.motherTongue") })} />
        </FormField>
      )} />
      <Controller control={control} name="religion" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.religion")}>
          <Select value={field.value} onValueChange={field.onChange} options={religionOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.other.fields.religion") })} />
        </FormField>
      )} />
      <Controller control={control} name="caste" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.caste")}>
          <Select value={field.value} onValueChange={field.onChange} options={casteOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.other.fields.caste") })} />
        </FormField>
      )} />
      <Controller control={control} name="subCaste" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.subCaste")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.other.subCaste")} /></FormField>
      )} />
      <Controller control={control} name="height" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.height")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.other.fields.height")} /></FormField>
      )} />
      <Controller control={control} name="color" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.color")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.other.fields.color")} /></FormField>
      )} />
      <Controller control={control} name="houseType" render={({ field }) => (
        <FormField label={t("shared.userProfile.other.fields.houseType")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.other.fields.own")} /></FormField>
      )} />
    </EditSheet>
  )
}
