import { useState } from "react"
import { Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { useTranslations } from "@/lib/i18n"

import { useTranslatedValue } from "@/components/common/translated-value"
import { EditProfessionalModal } from "./modals/edit-professional"
import { EditPersonalModal } from "./modals/edit-personal"
import { EditContactModal } from "./modals/edit-contact"
import { InfoRow, Section } from "./shared"
import { EditOtherModal } from "./modals/edit-other"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
}

export function TabPersonal({ user, id, isOwnProfile }: Props) {
  const t = useTranslations("shared.userProfile")
  const [editSection, setEditSection] = useState<"personal" | "professional" | "other" | "contact" | null>(null)

  const highestQualification = useTranslatedValue(user.proffessionalDetails?.highestQualification, "educationLevels")
  const sector = useTranslatedValue(user.proffessionalDetails?.sector, "sectors")
  const profession = useTranslatedValue(user.proffessionalDetails?.profession, "professions")
  const motherTongue = useTranslatedValue(user.otherDetails?.motherTongue, "languages")
  const religion = useTranslatedValue(user.otherDetails?.religion, "religions")
  const caste = useTranslatedValue(user.otherDetails?.caste, "castes")
  const subCaste = useTranslatedValue(user.otherDetails?.subCaste, "subCastes")

  return (
    <>
      <Section title={t("personal.cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditSection("personal")}>
        <InfoRow label={t("personal.dob")} value={user.dob ? new Date(user.dob).toLocaleDateString() : null} />
        <InfoRow label={t("personal.gender")} value={user.gender} />
        <InfoRow label={t("personal.maritalStatus")} value={user.maritalStatus} />
        <InfoRow label={t("personal.fields.hasDisability")} value={user.hasDisability} />
      </Section>

      <Section title={t("professional.cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditSection("professional")}>
        <InfoRow label={t("professional.highestQualification")} value={highestQualification} />
        <InfoRow label={t("professional.qualifications")} value={user.proffessionalDetails?.qualifications} />
        <InfoRow label={t("professional.sector")} value={sector} />
        <InfoRow label={t("professional.profession")} value={profession} />
        <InfoRow label={t("professional.companyName")} value={user.proffessionalDetails?.companyName} />
        <InfoRow label={t("professional.companyLocation")} value={user.proffessionalDetails?.companyLocation} />
        <InfoRow label={t("professional.monthlySalary")} value={user.proffessionalDetails?.salary ? `₹${user.proffessionalDetails.salary.toLocaleString()}` : null} />
      </Section>

      <Section title={t("other.cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditSection("other")}>
        <InfoRow label={t("other.motherTongue")} value={motherTongue} />
        <InfoRow label={t("other.religion")} value={religion} />
        <InfoRow label={t("other.caste")} value={caste} />
        <InfoRow label={t("other.subCaste")} value={subCaste} />
        <InfoRow label={t("other.height")} value={user.otherDetails?.height} />
        <InfoRow label={t("other.color")} value={user.otherDetails?.color} />
        <InfoRow label={t("other.houseType")} value={user.otherDetails?.houseType} />
      </Section>

      <Section title={t("contact.cardTitle")} canEdit={isOwnProfile} onEdit={() => setEditSection("contact")}>
        {isOwnProfile || user.hasFullAccess ? (
          <>
            <InfoRow label={t("contact.phone")} value={user.contactDetails?.mobile} />
            <InfoRow label={t("contact.address")} value={user.contactDetails?.address} />
            <InfoRow label={t("contact.place")} value={user.contactDetails?.place} />
          </>
        ) : (
          <View className="py-4 items-center flex-row justify-center gap-2">
            <Ionicons name="lock-closed" size={16} color="#9ca3af" />
            <Text className="text-sm text-gray-400">{t("unlock.unlockToView")}</Text>
          </View>
        )}
      </Section>

      {editSection === "personal" && (
        <EditPersonalModal user={user} id={id} onClose={() => setEditSection(null)} />
      )}
      {editSection === "professional" && (
        <EditProfessionalModal user={user} id={id} onClose={() => setEditSection(null)} />
      )}
      {editSection === "other" && (
        <EditOtherModal user={user} id={id} onClose={() => setEditSection(null)} />
      )}
      {editSection === "contact" && (
        <EditContactModal user={user} id={id} onClose={() => setEditSection(null)} />
      )}
    </>
  )
}
