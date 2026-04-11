import { useState } from "react"

import { EditPreferencesModal } from "./modals/edit-preferences"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
}

export function TabPreferences({ user, id, isOwnProfile }: Props) {
  const [editOpen, setEditOpen] = useState(false)

  const pref = user.partnerPreferences

  return (
    <>
      <Section title="Partner Preferences" canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label="Min Age" value={pref?.minAge ? `${pref.minAge} yrs` : null} />
        <InfoRow label="Max Age" value={pref?.maxAge ? `${pref.maxAge} yrs` : null} />
        <InfoRow label="Caste" value={pref?.caste} />
        <InfoRow label="Sub Caste" value={pref?.subCaste} />
        <InfoRow label="Religion" value={pref?.religion} />
        <InfoRow label="Mother Tongue" value={pref?.motherTongue} />
        <InfoRow label="Marital Status" value={pref?.maritalStatus} />
        <InfoRow label="Min Qualification" value={pref?.minQualification} />
        <InfoRow label="Profession" value={pref?.profession} />
        <InfoRow label="Min Salary" value={pref?.minSalary ? `₹${pref.minSalary.toLocaleString()}` : null} />
        <InfoRow label="Location" value={pref?.location} />
        <InfoRow label="Expectation" value={pref?.expectation} />
      </Section>

      {editOpen && (
        <EditPreferencesModal user={user} id={id} onClose={() => setEditOpen(false)} />
      )}
    </>
  )
}
