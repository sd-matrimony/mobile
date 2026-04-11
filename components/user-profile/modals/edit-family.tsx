import { Controller, useForm } from "react-hook-form"

import { useUpdateProfile } from "@/hooks/use-user"

import { Input } from "@/components/ui/input"

import { BoolToggle, EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditFamilyModal({ user, id, onClose }: Props) {
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const { control, getValues } = useForm({
    defaultValues: {
      fatherName: user.familyDetails?.fatherName ?? "",
      isFatherAlive: user.familyDetails?.isFatherAlive ?? true,
      motherName: user.familyDetails?.motherName ?? "",
      isMotherAlive: user.familyDetails?.isMotherAlive ?? true,
      noOfBrothers: String(user.familyDetails?.noOfBrothers ?? ""),
      noOfSisters: String(user.familyDetails?.noOfSisters ?? ""),
      birthOrder: String(user.familyDetails?.birthOrder ?? ""),
    },
  })

  function save() {
    const v = getValues()
    updateProfile(
      {
        _id: id,
        familyDetails: {
          fatherName: v.fatherName,
          isFatherAlive: v.isFatherAlive,
          motherName: v.motherName,
          isMotherAlive: v.isMotherAlive,
          noOfBrothers: Number(v.noOfBrothers) || 0,
          noOfSisters: Number(v.noOfSisters) || 0,
          birthOrder: Number(v.birthOrder) || 0,
        },
      },
      { onSuccess: onClose }
    )
  }

  return (
    <EditSheet title="Edit Family Details" visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="fatherName" render={({ field }) => (
        <FormField label="Father's Name"><Input value={field.value} onChangeText={field.onChange} placeholder="Father's name" /></FormField>
      )} />
      <Controller control={control} name="isFatherAlive" render={({ field }) => (
        <FormField label="Father Alive">
          <BoolToggle value={field.value} onChange={field.onChange} />
        </FormField>
      )} />
      <Controller control={control} name="motherName" render={({ field }) => (
        <FormField label="Mother's Name"><Input value={field.value} onChangeText={field.onChange} placeholder="Mother's name" /></FormField>
      )} />
      <Controller control={control} name="isMotherAlive" render={({ field }) => (
        <FormField label="Mother Alive">
          <BoolToggle value={field.value} onChange={field.onChange} />
        </FormField>
      )} />
      <Controller control={control} name="noOfBrothers" render={({ field }) => (
        <FormField label="Number of Brothers"><Input value={field.value} onChangeText={field.onChange} placeholder="0" keyboardType="numeric" /></FormField>
      )} />
      <Controller control={control} name="noOfSisters" render={({ field }) => (
        <FormField label="Number of Sisters"><Input value={field.value} onChangeText={field.onChange} placeholder="0" keyboardType="numeric" /></FormField>
      )} />
      <Controller control={control} name="birthOrder" render={({ field }) => (
        <FormField label="Birth Order"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 1" keyboardType="numeric" /></FormField>
      )} />
    </EditSheet>
  )
}
