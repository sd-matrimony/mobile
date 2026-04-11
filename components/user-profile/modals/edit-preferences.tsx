import { Controller, useForm } from "react-hook-form"
import { View } from "react-native"

import { maritalStatusOptions } from "@/utils/enums"
import { useStaticsAsOptions } from "@/hooks/use-general"
import { useUpdateProfile } from "@/hooks/use-user"

import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

const ANY_OPT = { label: "Any", value: "" }

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditPreferencesModal({ user, id, onClose }: Props) {
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const professionOptions = useStaticsAsOptions("professions")
  const motherTongueOptions = useStaticsAsOptions("languages")
  const religionOptions = useStaticsAsOptions("religions")
  const casteOptions = useStaticsAsOptions("castes")
  const qualificationOptions = useStaticsAsOptions("educationLevels")

  const { control, getValues } = useForm({
    defaultValues: {
      minAge: String(user.partnerPreferences?.minAge ?? ""),
      maxAge: String(user.partnerPreferences?.maxAge ?? ""),
      religion: user.partnerPreferences?.religion ?? "",
      caste: user.partnerPreferences?.caste ?? "",
      subCaste: user.partnerPreferences?.subCaste ?? "",
      motherTongue: user.partnerPreferences?.motherTongue ?? "",
      maritalStatus: user.partnerPreferences?.maritalStatus ?? "",
      minQualification: user.partnerPreferences?.minQualification ?? "",
      profession: user.partnerPreferences?.profession ?? "",
      minSalary: String(user.partnerPreferences?.minSalary ?? ""),
      location: user.partnerPreferences?.location ?? "",
      expectation: user.partnerPreferences?.expectation ?? "",
    },
  })

  function save() {
    const v = getValues()
    updateProfile(
      {
        _id: id,
        partnerPreferences: {
          minAge: Number(v.minAge) || undefined,
          maxAge: Number(v.maxAge) || undefined,
          religion: v.religion || undefined,
          caste: v.caste || undefined,
          subCaste: v.subCaste || undefined,
          motherTongue: v.motherTongue || undefined,
          maritalStatus: (v.maritalStatus as userT["maritalStatus"]) || undefined,
          minQualification: v.minQualification || undefined,
          profession: v.profession || undefined,
          minSalary: Number(v.minSalary) || undefined,
          location: v.location || undefined,
          expectation: v.expectation || undefined,
        },
      },
      { onSuccess: onClose }
    )
  }

  return (
    <EditSheet title="Edit Partner Preferences" visible onClose={onClose} onSave={save} loading={isPending}>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Controller control={control} name="minAge" render={({ field }) => (
            <FormField label="Min Age"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 22" keyboardType="numeric" /></FormField>
          )} />
        </View>
        <View className="flex-1">
          <Controller control={control} name="maxAge" render={({ field }) => (
            <FormField label="Max Age"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 30" keyboardType="numeric" /></FormField>
          )} />
        </View>
      </View>

      <Controller control={control} name="religion" render={({ field }) => (
        <FormField label="Religion">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...religionOptions]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="caste" render={({ field }) => (
        <FormField label="Caste">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...casteOptions]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="subCaste" render={({ field }) => (
        <FormField label="Sub Caste"><Input value={field.value} onChangeText={field.onChange} placeholder="Any" /></FormField>
      )} />
      <Controller control={control} name="motherTongue" render={({ field }) => (
        <FormField label="Mother Tongue">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...motherTongueOptions]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="maritalStatus" render={({ field }) => (
        <FormField label="Marital Status">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...maritalStatusOptions.map((m) => ({ label: m, value: m }))]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="minQualification" render={({ field }) => (
        <FormField label="Min Qualification">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...qualificationOptions]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="profession" render={({ field }) => (
        <FormField label="Profession">
          <Select value={field.value} onValueChange={field.onChange} options={[ANY_OPT, ...professionOptions]} placeholder="Any" />
        </FormField>
      )} />
      <Controller control={control} name="minSalary" render={({ field }) => (
        <FormField label="Min Salary (₹)"><Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 30000" keyboardType="numeric" /></FormField>
      )} />
      <Controller control={control} name="location" render={({ field }) => (
        <FormField label="Preferred Location"><Input value={field.value} onChangeText={field.onChange} placeholder="City or state" /></FormField>
      )} />
      <Controller control={control} name="expectation" render={({ field }) => (
        <FormField label="Expectations">
          <Input
            value={field.value}
            onChangeText={field.onChange}
            placeholder="Describe your expectations..."
            multiline
            scrollEnabled
            style={{ maxHeight: 66, textAlignVertical: "top", paddingVertical: 8 }}
          />
        </FormField>
      )} />
    </EditSheet>
  )
}
