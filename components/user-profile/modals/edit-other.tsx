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

export function EditOtherModal({ user, id, onClose }: Props) {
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
    <EditSheet title="Edit Other Details" visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="motherTongue" render={({ field }) => (
        <FormField label="Mother Tongue">
          <Select value={field.value} onValueChange={field.onChange} options={motherTongueOptions} placeholder="Select mother tongue" />
        </FormField>
      )} />
      <Controller control={control} name="religion" render={({ field }) => (
        <FormField label="Religion">
          <Select value={field.value} onValueChange={field.onChange} options={religionOptions} placeholder="Select religion" />
        </FormField>
      )} />
      <Controller control={control} name="caste" render={({ field }) => (
        <FormField label="Caste">
          <Select value={field.value} onValueChange={field.onChange} options={casteOptions} placeholder="Select caste" />
        </FormField>
      )} />
      <Controller control={control} name="subCaste" render={({ field }) => (
        <FormField label="Sub Caste"><Input value={field.value} onChangeText={field.onChange} placeholder="Sub caste" /></FormField>
      )} />
      <Controller control={control} name="height" render={({ field }) => (
        <FormField label="Height"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 5ft 6in" /></FormField>
      )} />
      <Controller control={control} name="color" render={({ field }) => (
        <FormField label="Complexion"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Fair" /></FormField>
      )} />
      <Controller control={control} name="houseType" render={({ field }) => (
        <FormField label="House Type"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Own" /></FormField>
      )} />
    </EditSheet>
  )
}
