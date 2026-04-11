import { Controller, useForm } from "react-hook-form"

import { useUpdateProfile } from "@/hooks/use-user"

import { Input } from "@/components/ui/input"

import { EditSheet, FormField } from "../shared"

type Props = {
  user: Partial<userT>
  id: string
  onClose: () => void
}

export function EditContactModal({ user, id, onClose }: Props) {
  const { isPending, mutate: updateProfile } = useUpdateProfile()

  const { control, getValues } = useForm({
    defaultValues: {
      address: user.contactDetails?.address ?? "",
    },
  })

  function save() {
    updateProfile({ _id: id, contactDetails: getValues() }, { onSuccess: onClose })
  }

  return (
    <EditSheet title="Edit Contact Details" visible onClose={onClose} onSave={save} loading={isPending}>
      <Controller control={control} name="address" render={({ field }) => (
        <FormField label="Address">
          <Input
            value={field.value}
            onChangeText={field.onChange}
            placeholder="Your address"
            multiline
            scrollEnabled
            style={{ maxHeight: 66, textAlignVertical: "top", paddingVertical: 8 }}
          />
        </FormField>
      )} />
    </EditSheet>
  )
}
