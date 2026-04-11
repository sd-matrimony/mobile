import { Controller, useForm } from "react-hook-form"

import { genderOptions, maritalStatusOptions } from "@/utils/enums"
import { useUpdateProfile } from "@/hooks/use-user"

import { DatePicker } from "@/components/ui/date-picker"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditPersonalModal({ user, id, onClose }: Props) {
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const { control, getValues } = useForm({
    defaultValues: {
      fullName: user.fullName ?? "",
      gender: user.gender ?? "",
      dob: user.dob ?? "",
      maritalStatus: user.maritalStatus ?? "",
    },
  })

  function save() {
    updateProfile({ _id: id, ...getValues() }, { onSuccess: onClose })
  }

  return (
    <EditSheet title="Edit Personal Details" visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="fullName" render={({ field }) => (
        <FormField label="Full Name"><Input value={field.value} onChangeText={field.onChange} placeholder="Full Name" /></FormField>
      )} />
      <Controller control={control} name="gender" render={({ field }) => (
        <FormField label="Gender">
          <Select value={field.value} onValueChange={field.onChange} options={genderOptions.map((g) => ({ label: g, value: g }))} placeholder="Select gender" />
        </FormField>
      )} />
      <Controller control={control} name="dob" render={({ field }) => (
        <FormField label="Date of Birth"><DatePicker value={field.value} onChange={field.onChange} /></FormField>
      )} />
      <Controller control={control} name="maritalStatus" render={({ field }) => (
        <FormField label="Marital Status">
          <Select value={field.value} onValueChange={field.onChange} options={maritalStatusOptions.map((m) => ({ label: m, value: m }))} placeholder="Select marital status" />
        </FormField>
      )} />
    </EditSheet>
  )
}
