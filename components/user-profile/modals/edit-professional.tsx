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

export function EditProfessionalModal({ user, id, onClose }: Props) {
  const t = useTranslations()
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const qualificationOptions = useStaticsAsOptions("educationLevels")
  const sectorOptions = useStaticsAsOptions("sectors")
  const professionOptions = useStaticsAsOptions("professions")

  const { control, getValues, watch } = useForm({
    defaultValues: {
      highestQualification: user.proffessionalDetails?.highestQualification ?? "",
      sector: user.proffessionalDetails?.sector ?? "",
      profession: user.proffessionalDetails?.profession ?? "",
      companyName: user.proffessionalDetails?.companyName ?? "",
      companyLocation: user.proffessionalDetails?.companyLocation ?? "",
      salary: String(user.proffessionalDetails?.salary ?? ""),
    },
  })

  function save() {
    const v = getValues()
    updateProfile(
      { _id: id, proffessionalDetails: { ...v, salary: Number(v.salary) || undefined } },
      { onSuccess: onClose }
    )
  }

  return (
    <EditSheet title={t("shared.userProfile.professional.editTitle")} visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="highestQualification" render={({ field }) => (
        <FormField label={t("shared.userProfile.professional.highestQualification")}>
          <Select value={field.value} onValueChange={field.onChange} options={qualificationOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.professional.highestQualification") })} />
        </FormField>
      )} />
      <Controller control={control} name="sector" render={({ field }) => (
        <FormField label={t("shared.userProfile.professional.sector")}>
          <Select value={field.value} onValueChange={field.onChange} options={sectorOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.professional.sector") })} />
        </FormField>
      )} />
      <Controller control={control} name="profession" render={({ field }) => (
        <FormField label={t("shared.userProfile.professional.profession")}>
          <Select value={field.value} onValueChange={field.onChange} options={professionOptions} placeholder={t("common.selectPlaceholder", { label: t("shared.userProfile.professional.profession") })} />
        </FormField>
      )} />
      <Controller control={control} name="companyName" render={({ field }) => (
        <FormField label={t("shared.userProfile.professional.companyName")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.professional.companyName")} /></FormField>
      )} />
      <Controller control={control} name="companyLocation" render={({ field }) => (
        <FormField label={t("shared.userProfile.professional.companyLocation")}><Input value={field.value} onChangeText={field.onChange} placeholder={t("shared.userProfile.professional.companyLocation")} /></FormField>
      )} />
      <FormField label={t("shared.userProfile.professional.monthlySalary")}>
        <Input value={watch("salary")} editable={false} style={{ backgroundColor: "#f9fafb" }} />
      </FormField>
    </EditSheet>
  )
}
