import { useState } from "react"

import { EditFamilyModal } from "./modals/edit-family"
import { InfoRow, Section } from "./shared"

type Props = {
  user: Partial<userT>
  id: string
  isOwnProfile: boolean
}

export function TabFamily({ user, id, isOwnProfile }: Props) {
  const [editOpen, setEditOpen] = useState(false)

  return (
    <>
      <Section title="Family Details" canEdit={isOwnProfile} onEdit={() => setEditOpen(true)}>
        <InfoRow label="Father" value={user.familyDetails?.fatherName} />
        <InfoRow label="Father Alive" value={user.familyDetails?.isFatherAlive} />
        <InfoRow label="Mother" value={user.familyDetails?.motherName} />
        <InfoRow label="Mother Alive" value={user.familyDetails?.isMotherAlive} />
        <InfoRow label="Brothers" value={user.familyDetails?.noOfBrothers} />
        <InfoRow label="Sisters" value={user.familyDetails?.noOfSisters} />
        <InfoRow label="Birth Order" value={user.familyDetails?.birthOrder} />
      </Section>

      {editOpen && (
        <EditFamilyModal user={user} id={id} onClose={() => setEditOpen(false)} />
      )}
    </>
  )
}
