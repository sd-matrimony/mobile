import { Controller, useForm } from "react-hook-form"

import { useStaticsAsOptions } from "@/hooks/use-general"
import { useUpdateProfile } from "@/hooks/use-user"

import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditProfessionalModal({ user, id, onClose }: Props) {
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
    <EditSheet title="Edit Professional Details" visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="highestQualification" render={({ field }) => (
        <FormField label="Highest Qualification">
          <Select value={field.value} onValueChange={field.onChange} options={qualificationOptions} placeholder="Select qualification" />
        </FormField>
      )} />
      <Controller control={control} name="sector" render={({ field }) => (
        <FormField label="Sector">
          <Select value={field.value} onValueChange={field.onChange} options={sectorOptions} placeholder="Select sector" />
        </FormField>
      )} />
      <Controller control={control} name="profession" render={({ field }) => (
        <FormField label="Profession">
          <Select value={field.value} onValueChange={field.onChange} options={professionOptions} placeholder="Select profession" />
        </FormField>
      )} />
      <Controller control={control} name="companyName" render={({ field }) => (
        <FormField label="Company Name"><Input value={field.value} onChangeText={field.onChange} placeholder="Company name" /></FormField>
      )} />
      <Controller control={control} name="companyLocation" render={({ field }) => (
        <FormField label="Company Location"><Input value={field.value} onChangeText={field.onChange} placeholder="Company location" /></FormField>
      )} />
      <FormField label="Salary (₹)">
        <Input value={watch("salary")} editable={false} style={{ backgroundColor: "#f9fafb" }} />
      </FormField>
    </EditSheet>
  )
}
