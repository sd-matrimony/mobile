import { useState } from "react"
import { Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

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
  const [editSection, setEditSection] = useState<"personal" | "professional" | "other" | "contact" | null>(null)

  return (
    <>
      <Section title="Personal Details" canEdit={isOwnProfile} onEdit={() => setEditSection("personal")}>
        <InfoRow label="Date of Birth" value={user.dob ? new Date(user.dob).toLocaleDateString() : null} />
        <InfoRow label="Gender" value={user.gender} />
        <InfoRow label="Marital Status" value={user.maritalStatus} />
        <InfoRow label="Has Disability" value={user.hasDisability} />
      </Section>

      <Section title="Professional Details" canEdit={isOwnProfile} onEdit={() => setEditSection("professional")}>
        <InfoRow label="Qualification" value={user.proffessionalDetails?.highestQualification} />
        <InfoRow label="Sector" value={user.proffessionalDetails?.sector} />
        <InfoRow label="Profession" value={user.proffessionalDetails?.profession} />
        <InfoRow label="Company" value={user.proffessionalDetails?.companyName} />
        <InfoRow label="Location" value={user.proffessionalDetails?.companyLocation} />
        <InfoRow label="Salary" value={user.proffessionalDetails?.salary ? `₹${user.proffessionalDetails.salary.toLocaleString()}` : null} />
      </Section>

      <Section title="Other Details" canEdit={isOwnProfile} onEdit={() => setEditSection("other")}>
        <InfoRow label="Mother Tongue" value={user.otherDetails?.motherTongue} />
        <InfoRow label="Religion" value={user.otherDetails?.religion} />
        <InfoRow label="Caste" value={user.otherDetails?.caste} />
        <InfoRow label="Sub Caste" value={user.otherDetails?.subCaste} />
        <InfoRow label="Height" value={user.otherDetails?.height} />
        <InfoRow label="Complexion" value={user.otherDetails?.color} />
        <InfoRow label="House Type" value={user.otherDetails?.houseType} />
      </Section>

      <Section title="Contact Details" canEdit={isOwnProfile} onEdit={() => setEditSection("contact")}>
        {isOwnProfile || user.hasFullAccess ? (
          <>
            <InfoRow label="Mobile" value={user.contactDetails?.mobile} />
            <InfoRow label="Address" value={user.contactDetails?.address} />
          </>
        ) : (
          <View className="py-4 items-center flex-row justify-center gap-2">
            <Ionicons name="lock-closed" size={16} color="#9ca3af" />
            <Text className="text-sm text-gray-400">Unlock to view contact details</Text>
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
