import { useState } from "react"

import { useTranslations } from "@/lib/i18n"

import { useTranslatedValue } from "@/components/common/translated-value"
import { EditPreferencesModal } from "./modals/edit-preferences"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
}

export function TabPreferences({ user, id, isOwnProfile }: Props) {
  const t = useTranslations("shared.userProfile.partner")
  const tf = useTranslations("shared.createUserFields.partnerPreferences")
  const [editOpen, setEditOpen] = useState(false)

  const pref = user.partnerPreferences
  const caste = useTranslatedValue(pref?.caste, "castes")
  const subCaste = useTranslatedValue(pref?.subCaste, "subCastes")
  const religion = useTranslatedValue(pref?.religion, "religions")
  const motherTongue = useTranslatedValue(pref?.motherTongue, "languages")
  const minQualification = useTranslatedValue(pref?.minQualification, "educationLevels")
  const sector = useTranslatedValue(pref?.sector, "sectors")
  const profession = useTranslatedValue(pref?.profession, "professions")

  return (
    <>
      <Section title={t("cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label={tf("minAge")} value={pref?.minAge} />
        <InfoRow label={tf("maxAge")} value={pref?.maxAge} />
        <InfoRow label={t("caste")} value={caste} />
        <InfoRow label={t("subCaste")} value={subCaste} />
        <InfoRow label={t("religion")} value={religion} />
        <InfoRow label={t("motherTongue")} value={motherTongue} />
        <InfoRow label={t("maritalStatus")} value={pref?.maritalStatus} />
        <InfoRow label={t("minQualification")} value={minQualification} />
        <InfoRow label={t("sector")} value={sector} />
        <InfoRow label={t("profession")} value={profession} />
        <InfoRow label={t("minSalary")} value={pref?.minSalary ? t("perMonth", { amount: `₹${pref.minSalary.toLocaleString()}` }) : null} />
        <InfoRow label={t("location")} value={pref?.location} />
        <InfoRow label={t("expectations")} value={pref?.expectation} />
      </Section>

      {editOpen && (
        <EditPreferencesModal user={user} id={id} onClose={() => setEditOpen(false)} />
      )}
    </>
  )
}
