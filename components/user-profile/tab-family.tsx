import { useState } from "react"

import { useTranslations } from "@/lib/i18n"

import { EditFamilyModal } from "./modals/edit-family"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
}

export function TabFamily({ user, id, isOwnProfile }: Props) {
  const t = useTranslations("shared.userProfile.family")
  const tf = useTranslations("shared.createUserFields.familyDetails")
  const [editOpen, setEditOpen] = useState(false)

  return (
    <>
      <Section title={t("cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label={t("fatherName")} value={user.familyDetails?.fatherName} />
        <InfoRow label={tf("isFatherAlive")} value={user.familyDetails?.isFatherAlive} />
        <InfoRow label={t("motherName")} value={user.familyDetails?.motherName} />
        <InfoRow label={tf("isMotherAlive")} value={user.familyDetails?.isMotherAlive} />
        <InfoRow label={t("noOfBrothers")} value={user.familyDetails?.noOfBrothers} />
        <InfoRow label={t("noOfSisters")} value={user.familyDetails?.noOfSisters} />
        <InfoRow label={t("birthOrder")} value={user.familyDetails?.birthOrder} />
      </Section>

      {editOpen && (
        <EditFamilyModal user={user} id={id} onClose={() => setEditOpen(false)} />
      )}
    </>
  )
}
