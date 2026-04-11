import { useState } from "react"
import {
  View, Text, ScrollView, Pressable, ActivityIndicator,
  Modal, Alert,
} from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { Image } from "expo-image"
import { useForm, Controller } from "react-hook-form"

import {
  useUserDetails, useAddLiked, useRemoveLiked, useUnlockProfile,
  useCurrentPlan, useUpdateProfile, useLikesList,
} from "@/hooks/use-user"
import { useUserDetailsMini } from "@/hooks/use-account"
import { useStaticsAsOptions } from "@/hooks/use-general"
import { ImageViewer } from "@/components/common/image-viewer"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { DatePicker } from "@/components/ui/date-picker"
import { getAge } from "@/utils"
import { maritalStatusOptions, genderOptions } from "@/utils/enums"

type TabKey = "personal" | "family" | "horoscope" | "preferences"

function InfoRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === undefined || value === null || value === "") return null
  const display = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)
  return (
    <View className="flex-row justify-between py-2.5 border-b border-gray-50">
      <Text className="text-gray-400 text-sm flex-1">{label}</Text>
      <Text className="text-gray-900 text-sm font-medium flex-1 text-right" numberOfLines={2}>{display}</Text>
    </View>
  )
}

type SectionProps = {
  title: string
  children: React.ReactNode
  canEdit?: boolean
  onEdit?: () => void
}

function Section({ title, children, canEdit, onEdit }: SectionProps) {
  return (
    <View className="mb-5">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</Text>
        {canEdit && onEdit && (
          <Pressable onPress={onEdit} className="flex-row items-center gap-1 py-1 px-2 rounded-lg bg-gray-50">
            <Ionicons name="pencil-outline" size={12} color="#6b7280" />
            <Text className="text-xs text-gray-500">Edit</Text>
          </Pressable>
        )}
      </View>
      <View className="bg-white rounded-xl border border-gray-100 px-4">{children}</View>
    </View>
  )
}

type EditSheetProps = {
  title: string
  visible: boolean
  onClose: () => void
  children: React.ReactNode
  onSave: () => void
  loading?: boolean
}

function EditSheet({ title, visible, onClose, children, onSave, loading }: EditSheetProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={onClose} />
      <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "80%" }}>
        <View className="flex-row items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100">
          <Text className="text-base font-semibold text-gray-900">{title}</Text>
          <Pressable onPress={onClose} className="p-1">
            <Ionicons name="close" size={20} color="#6b7280" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {children}
          <View className="flex-row gap-3 mt-4">
            <Button variant="outline" onPress={onClose} className="flex-1">Cancel</Button>
            <Button onPress={onSave} loading={loading} className="flex-1">Save</Button>
          </View>
        </ScrollView>
      </View>
    </Modal>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="mb-4">
      <Text className="text-sm text-gray-600 mb-1.5">{label}</Text>
      {children}
    </View>
  )
}

function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: user, isLoading } = useUserDetails(id)
  const { data: userMini } = useUserDetailsMini()
  const { data: plan } = useCurrentPlan()
  const { data: likedUsers = [] } = useLikesList("liked")

  const { isPending: isUnlocking, mutate: unlockProfile } = useUnlockProfile()
  const { isPending: isLiking, mutate: addLiked } = useAddLiked()
  const { isPending: isUnliking, mutate: removeLiked } = useRemoveLiked()
  const { isPending: isUpdating, mutate: updateProfile } = useUpdateProfile()

  const [tab, setTab] = useState<TabKey>("personal")
  const [viewerImages, setViewerImages] = useState<string[]>([])
  const [viewerIndex, setViewerIndex] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)

  const [editSection, setEditSection] = useState<string | null>(null)

  const qualificationOptions = useStaticsAsOptions("educationLevels")
  const sectorOptions = useStaticsAsOptions("sectors")
  const professionOptions = useStaticsAsOptions("professions")
  const motherTongueOptions = useStaticsAsOptions("languages")
  const religionOptions = useStaticsAsOptions("religions")
  const casteOptions = useStaticsAsOptions("castes")
  const nakshatraOptions = useStaticsAsOptions("nakshatra")
  const rasiOptions = useStaticsAsOptions("raasi")

  const personalForm = useForm({
    defaultValues: {
      fullName: user?.fullName ?? "",
      gender: user?.gender ?? "",
      dob: user?.dob ?? "",
      maritalStatus: user?.maritalStatus ?? "",
    },
  })

  const professionalForm = useForm({
    defaultValues: {
      highestQualification: user?.proffessionalDetails?.highestQualification ?? "",
      sector: user?.proffessionalDetails?.sector ?? "",
      profession: user?.proffessionalDetails?.profession ?? "",
      companyName: user?.proffessionalDetails?.companyName ?? "",
      companyLocation: user?.proffessionalDetails?.companyLocation ?? "",
      salary: String(user?.proffessionalDetails?.salary ?? ""),
    },
  })

  const otherForm = useForm({
    defaultValues: {
      motherTongue: user?.otherDetails?.motherTongue ?? "",
      religion: user?.otherDetails?.religion ?? "",
      caste: user?.otherDetails?.caste ?? "",
      subCaste: user?.otherDetails?.subCaste ?? "",
      height: user?.otherDetails?.height ?? "",
      color: user?.otherDetails?.color ?? "",
      houseType: user?.otherDetails?.houseType ?? "",
    },
  })

  const familyForm = useForm({
    defaultValues: {
      fatherName: user?.familyDetails?.fatherName ?? "",
      motherName: user?.familyDetails?.motherName ?? "",
      noOfBrothers: String(user?.familyDetails?.noOfBrothers ?? ""),
      noOfSisters: String(user?.familyDetails?.noOfSisters ?? ""),
      birthOrder: String(user?.familyDetails?.birthOrder ?? ""),
    },
  })

  const horoscopeForm = useForm({
    defaultValues: {
      nakshatra: user?.vedicHoroscope?.nakshatra ?? "",
      rasi: user?.vedicHoroscope?.rasi ?? "",
      lagna: user?.vedicHoroscope?.lagna ?? "",
      dashaPeriod: user?.vedicHoroscope?.dashaPeriod ?? "",
      dosham: user?.vedicHoroscope?.dosham ?? "",
    },
  })

  const preferencesForm = useForm({
    defaultValues: {
      minAge: String(user?.partnerPreferences?.minAge ?? ""),
      maxAge: String(user?.partnerPreferences?.maxAge ?? ""),
      religion: user?.partnerPreferences?.religion ?? "",
      caste: user?.partnerPreferences?.caste ?? "",
      minSalary: String(user?.partnerPreferences?.minSalary ?? ""),
      profession: user?.partnerPreferences?.profession ?? "",
      motherTongue: user?.partnerPreferences?.motherTongue ?? "",
      location: user?.partnerPreferences?.location ?? "",
      expectation: user?.partnerPreferences?.expectation ?? "",
    },
  })

  const contactForm = useForm({
    defaultValues: {
      mobile: user?.contactDetails?.mobile ?? "",
      address: user?.contactDetails?.address ?? "",
    },
  })

  function openViewer(images: string[], index: number) {
    setViewerImages(images)
    setViewerIndex(index)
    setViewerOpen(true)
  }

  function handleUnlock() {
    const hasPlan = plan && new Date(plan.expiryDate).getTime() > Date.now()
    if (hasPlan) {
      unlockProfile({ _id: id })
    } else {
      Alert.alert(
        "Unlock Contact Details",
        "Payment required to view contact information. Proceed to payment?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Pay Now", onPress: () => router.push("/(user)/payment" as never) },
        ]
      )
    }
  }

  function savePersonal() {
    const values = personalForm.getValues()
    updateProfile({ _id: id, ...values }, { onSuccess: () => setEditSection(null) })
  }

  function saveProfessional() {
    const values = professionalForm.getValues()
    updateProfile(
      { _id: id, proffessionalDetails: { ...values, salary: Number(values.salary) || 0 } },
      { onSuccess: () => setEditSection(null) }
    )
  }

  function saveOther() {
    const values = otherForm.getValues()
    updateProfile({ _id: id, otherDetails: values }, { onSuccess: () => setEditSection(null) })
  }

  function saveFamily() {
    const values = familyForm.getValues()
    updateProfile(
      {
        _id: id,
        familyDetails: {
          ...values,
          noOfBrothers: Number(values.noOfBrothers) || 0,
          noOfSisters: Number(values.noOfSisters) || 0,
          birthOrder: Number(values.birthOrder) || 0,
        },
      },
      { onSuccess: () => setEditSection(null) }
    )
  }

  function saveHoroscope() {
    const values = horoscopeForm.getValues()
    updateProfile({ _id: id, vedicHoroscope: values }, { onSuccess: () => setEditSection(null) })
  }

  function savePreferences() {
    const values = preferencesForm.getValues()
    updateProfile(
      {
        _id: id,
        partnerPreferences: {
          ...values,
          minAge: Number(values.minAge) || 0,
          maxAge: Number(values.maxAge) || 0,
          minSalary: Number(values.minSalary) || 0,
        },
      },
      { onSuccess: () => setEditSection(null) }
    )
  }

  function saveContact() {
    const values = contactForm.getValues()
    updateProfile({ _id: id, contactDetails: values }, { onSuccess: () => setEditSection(null) })
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#ec4899" />
      </View>
    )
  }

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500">Profile not found</Text>
      </View>
    )
  }

  const age = user.dob ? getAge(user.dob) : null
  const isOwnProfile = userMini?._id === id
  const hasPlan = plan && new Date(plan.expiryDate).getTime() > Date.now()
  const isLiked = likedUsers.some((u) => u._id === id)

  const allImages = [
    ...(user.profileImg ? [user.profileImg] : []),
    ...(user.images ?? []),
  ]

  const tabs: { key: TabKey; label: string }[] = [
    { key: "personal", label: "Personal" },
    { key: "family", label: "Family" },
    { key: "horoscope", label: "Horoscope" },
    { key: "preferences", label: "Preferences" },
  ]

  return (
    <View className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 pt-2 pb-3 bg-white border-b border-gray-100">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={22} color="#ec4899" />
        </Pressable>
        <Text className="text-lg font-semibold text-gray-900 flex-1" numberOfLines={1}>
          {user.fullName}
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="bg-white px-4 pt-5 pb-4 mb-3">
          <View className="items-center mb-4">
            <Pressable onPress={() => allImages.length > 0 && openViewer(allImages, 0)}>
              {user.profileImg ? (
                <Image
                  source={{ uri: user.profileImg }}
                  style={{ width: 100, height: 100, borderRadius: 50 }}
                  contentFit="cover"
                />
              ) : (
                <View style={{ width: 100, height: 100, borderRadius: 50 }} className="bg-pink-100 items-center justify-center">
                  <Ionicons name="person" size={48} color="#f9a8d4" />
                </View>
              )}
            </Pressable>

            <Text className="text-xl font-bold text-gray-900 mt-3">{user.fullName}</Text>
            <Text className="text-gray-400 text-sm mt-0.5">
              {[age ? `${age} yrs` : null, user.gender, user.maritalStatus].filter(Boolean).join(" · ")}
            </Text>
            {user.isVerified && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="shield-checkmark" size={13} color="#22c55e" />
                <Text className="text-xs text-green-600">Verified</Text>
              </View>
            )}
          </View>

          {!isOwnProfile && (
            <View className="flex-row gap-3">
              <Button
                variant="outline"
                icon={isLiked ? "heart" : "heart-outline"}
                className="flex-1"
                loading={isLiking || isUnliking}
                onPress={() => isLiked ? removeLiked({ _id: id }) : addLiked({ _id: id })}
              >
                {isLiked ? "Liked" : "Like"}
              </Button>

              {hasPlan ? (
                <Button
                  icon="lock-open-outline"
                  className="flex-1"
                  loading={isUnlocking}
                  onPress={handleUnlock}
                >
                  Unlock
                </Button>
              ) : (
                <Button
                  variant="outline"
                  icon="lock-closed-outline"
                  className="flex-1"
                  onPress={handleUnlock}
                >
                  Unlock
                </Button>
              )}
            </View>
          )}
        </View>

        {allImages.length > 1 && (
          <View className="bg-white mb-3 px-4 py-4">
            <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {allImages.map((img, i) => (
                  <Pressable key={i} onPress={() => openViewer(allImages, i)}>
                    <Image
                      source={{ uri: img }}
                      style={{ width: 80, height: 80, borderRadius: 8 }}
                      contentFit="cover"
                    />
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        <View className="flex-row bg-white mb-3 border-b border-gray-100">
          {tabs.map(({ key, label }) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              className="flex-1 items-center py-3"
            >
              <Text
                className={tab === key ? "text-sm font-semibold text-pink-500" : "text-sm text-gray-400"}
              >
                {label}
              </Text>
              {tab === key && (
                <View className="absolute bottom-0 left-0 right-0 h-0.5 bg-pink-500" />
              )}
            </Pressable>
          ))}
        </View>

        <View className="px-4">
          {tab === "personal" && (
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
                <InfoRow
                  label="Salary"
                  value={user.proffessionalDetails?.salary ? `₹${user.proffessionalDetails.salary.toLocaleString()}` : null}
                />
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
                  <Pressable onPress={handleUnlock} className="py-4 items-center flex-row justify-center gap-2">
                    <Ionicons name="lock-closed" size={16} color="#9ca3af" />
                    <Text className="text-sm text-gray-400">Unlock to view contact details</Text>
                  </Pressable>
                )}
              </Section>
            </>
          )}

          {tab === "family" && (
            <Section title="Family Details" canEdit={isOwnProfile} onEdit={() => setEditSection("family")}>
              <InfoRow label="Father" value={user.familyDetails?.fatherName} />
              <InfoRow label="Father alive" value={user.familyDetails?.isFatherAlive} />
              <InfoRow label="Mother" value={user.familyDetails?.motherName} />
              <InfoRow label="Mother alive" value={user.familyDetails?.isMotherAlive} />
              <InfoRow label="Brothers" value={user.familyDetails?.noOfBrothers} />
              <InfoRow label="Sisters" value={user.familyDetails?.noOfSisters} />
              <InfoRow label="Birth Order" value={user.familyDetails?.birthOrder} />
            </Section>
          )}

          {tab === "horoscope" && (
            <>
              <Section title="Horoscope" canEdit={isOwnProfile} onEdit={() => setEditSection("horoscope")}>
                <InfoRow label="Nakshatra" value={user.vedicHoroscope?.nakshatra} />
                <InfoRow label="Rasi" value={user.vedicHoroscope?.rasi} />
                <InfoRow label="Lagna" value={user.vedicHoroscope?.lagna} />
                <InfoRow label="Dasha Period" value={user.vedicHoroscope?.dashaPeriod} />
                <InfoRow label="Dosham" value={user.vedicHoroscope?.dosham} />
              </Section>

              {user.vedicHoroscope?.vedicHoroscopePic && (
                <View className="mb-5">
                  <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                    Horoscope Chart
                  </Text>
                  <Pressable onPress={() => openViewer([user.vedicHoroscope!.vedicHoroscopePic], 0)}>
                    <Image
                      source={{ uri: user.vedicHoroscope.vedicHoroscopePic }}
                      style={{ width: "100%", height: 200, borderRadius: 12 }}
                      contentFit="contain"
                    />
                  </Pressable>
                </View>
              )}
            </>
          )}

          {tab === "preferences" && (
            <Section title="Partner Preferences" canEdit={isOwnProfile} onEdit={() => setEditSection("preferences")}>
              <InfoRow
                label="Age"
                value={
                  user.partnerPreferences?.minAge && user.partnerPreferences?.maxAge
                    ? `${user.partnerPreferences.minAge}–${user.partnerPreferences.maxAge} yrs`
                    : null
                }
              />
              <InfoRow label="Caste" value={user.partnerPreferences?.caste} />
              <InfoRow label="Religion" value={user.partnerPreferences?.religion} />
              <InfoRow label="Mother Tongue" value={user.partnerPreferences?.motherTongue} />
              <InfoRow label="Profession" value={user.partnerPreferences?.profession} />
              <InfoRow
                label="Min Salary"
                value={user.partnerPreferences?.minSalary ? `₹${user.partnerPreferences.minSalary.toLocaleString()}` : null}
              />
              <InfoRow label="Location" value={user.partnerPreferences?.location} />
              <InfoRow label="Expectation" value={user.partnerPreferences?.expectation} />
            </Section>
          )}
        </View>
      </ScrollView>

      <ImageViewer
        images={viewerImages}
        initialIndex={viewerIndex}
        visible={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />

      <EditSheet
        title="Edit Personal Details"
        visible={editSection === "personal"}
        onClose={() => setEditSection(null)}
        onSave={savePersonal}
        loading={isUpdating}
      >
        <Controller
          control={personalForm.control}
          name="fullName"
          render={({ field }) => (
            <FormField label="Full Name">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Full Name" />
            </FormField>
          )}
        />
        <Controller
          control={personalForm.control}
          name="gender"
          render={({ field }) => (
            <FormField label="Gender">
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={genderOptions.map((g) => ({ label: g, value: g }))}
                placeholder="Select gender"
              />
            </FormField>
          )}
        />
        <Controller
          control={personalForm.control}
          name="dob"
          render={({ field }) => (
            <FormField label="Date of Birth">
              <DatePicker
                value={field.value}
                onChange={field.onChange}
              />
            </FormField>
          )}
        />
        <Controller
          control={personalForm.control}
          name="maritalStatus"
          render={({ field }) => (
            <FormField label="Marital Status">
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={maritalStatusOptions.map((m) => ({ label: m, value: m }))}
                placeholder="Select marital status"
              />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Professional Details"
        visible={editSection === "professional"}
        onClose={() => setEditSection(null)}
        onSave={saveProfessional}
        loading={isUpdating}
      >
        <Controller
          control={professionalForm.control}
          name="highestQualification"
          render={({ field }) => (
            <FormField label="Highest Qualification">
              <Select value={field.value} onValueChange={field.onChange} options={qualificationOptions} placeholder="Select qualification" />
            </FormField>
          )}
        />
        <Controller
          control={professionalForm.control}
          name="sector"
          render={({ field }) => (
            <FormField label="Sector">
              <Select value={field.value} onValueChange={field.onChange} options={sectorOptions} placeholder="Select sector" />
            </FormField>
          )}
        />
        <Controller
          control={professionalForm.control}
          name="profession"
          render={({ field }) => (
            <FormField label="Profession">
              <Select value={field.value} onValueChange={field.onChange} options={professionOptions} placeholder="Select profession" />
            </FormField>
          )}
        />
        <Controller
          control={professionalForm.control}
          name="companyName"
          render={({ field }) => (
            <FormField label="Company Name">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Company name" />
            </FormField>
          )}
        />
        <Controller
          control={professionalForm.control}
          name="companyLocation"
          render={({ field }) => (
            <FormField label="Company Location">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Company location" />
            </FormField>
          )}
        />
        <Controller
          control={professionalForm.control}
          name="salary"
          render={({ field }) => (
            <FormField label="Salary (₹)">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Monthly salary" keyboardType="numeric" />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Other Details"
        visible={editSection === "other"}
        onClose={() => setEditSection(null)}
        onSave={saveOther}
        loading={isUpdating}
      >
        <Controller
          control={otherForm.control}
          name="motherTongue"
          render={({ field }) => (
            <FormField label="Mother Tongue">
              <Select value={field.value} onValueChange={field.onChange} options={motherTongueOptions} placeholder="Select mother tongue" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="religion"
          render={({ field }) => (
            <FormField label="Religion">
              <Select value={field.value} onValueChange={field.onChange} options={religionOptions} placeholder="Select religion" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="caste"
          render={({ field }) => (
            <FormField label="Caste">
              <Select value={field.value} onValueChange={field.onChange} options={casteOptions} placeholder="Select caste" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="subCaste"
          render={({ field }) => (
            <FormField label="Sub Caste">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Sub caste" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="height"
          render={({ field }) => (
            <FormField label="Height">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 5ft 6in" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="color"
          render={({ field }) => (
            <FormField label="Complexion">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Fair" />
            </FormField>
          )}
        />
        <Controller
          control={otherForm.control}
          name="houseType"
          render={({ field }) => (
            <FormField label="House Type">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Own" />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Family Details"
        visible={editSection === "family"}
        onClose={() => setEditSection(null)}
        onSave={saveFamily}
        loading={isUpdating}
      >
        <Controller
          control={familyForm.control}
          name="fatherName"
          render={({ field }) => (
            <FormField label="Father's Name">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Father's name" />
            </FormField>
          )}
        />
        <Controller
          control={familyForm.control}
          name="motherName"
          render={({ field }) => (
            <FormField label="Mother's Name">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Mother's name" />
            </FormField>
          )}
        />
        <Controller
          control={familyForm.control}
          name="noOfBrothers"
          render={({ field }) => (
            <FormField label="Number of Brothers">
              <Input value={field.value} onChangeText={field.onChange} placeholder="0" keyboardType="numeric" />
            </FormField>
          )}
        />
        <Controller
          control={familyForm.control}
          name="noOfSisters"
          render={({ field }) => (
            <FormField label="Number of Sisters">
              <Input value={field.value} onChangeText={field.onChange} placeholder="0" keyboardType="numeric" />
            </FormField>
          )}
        />
        <Controller
          control={familyForm.control}
          name="birthOrder"
          render={({ field }) => (
            <FormField label="Birth Order">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 1" keyboardType="numeric" />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Horoscope Details"
        visible={editSection === "horoscope"}
        onClose={() => setEditSection(null)}
        onSave={saveHoroscope}
        loading={isUpdating}
      >
        <Controller
          control={horoscopeForm.control}
          name="nakshatra"
          render={({ field }) => (
            <FormField label="Nakshatra">
              <Select value={field.value} onValueChange={field.onChange} options={nakshatraOptions} placeholder="Select nakshatra" />
            </FormField>
          )}
        />
        <Controller
          control={horoscopeForm.control}
          name="rasi"
          render={({ field }) => (
            <FormField label="Rasi">
              <Select value={field.value} onValueChange={field.onChange} options={rasiOptions} placeholder="Select rasi" />
            </FormField>
          )}
        />
        <Controller
          control={horoscopeForm.control}
          name="lagna"
          render={({ field }) => (
            <FormField label="Lagna">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Aries" />
            </FormField>
          )}
        />
        <Controller
          control={horoscopeForm.control}
          name="dashaPeriod"
          render={({ field }) => (
            <FormField label="Dasha Period">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. Saturn" />
            </FormField>
          )}
        />
        <Controller
          control={horoscopeForm.control}
          name="dosham"
          render={({ field }) => (
            <FormField label="Dosham">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. No dosham" />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Partner Preferences"
        visible={editSection === "preferences"}
        onClose={() => setEditSection(null)}
        onSave={savePreferences}
        loading={isUpdating}
      >
        <Controller
          control={preferencesForm.control}
          name="minAge"
          render={({ field }) => (
            <FormField label="Min Age">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 22" keyboardType="numeric" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="maxAge"
          render={({ field }) => (
            <FormField label="Max Age">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 30" keyboardType="numeric" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="religion"
          render={({ field }) => (
            <FormField label="Religion">
              <Select value={field.value} onValueChange={field.onChange} options={religionOptions} placeholder="Select religion" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="caste"
          render={({ field }) => (
            <FormField label="Caste">
              <Select value={field.value} onValueChange={field.onChange} options={casteOptions} placeholder="Select caste" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="motherTongue"
          render={({ field }) => (
            <FormField label="Mother Tongue">
              <Select value={field.value} onValueChange={field.onChange} options={motherTongueOptions} placeholder="Select mother tongue" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="profession"
          render={({ field }) => (
            <FormField label="Profession">
              <Select value={field.value} onValueChange={field.onChange} options={professionOptions} placeholder="Select profession" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="minSalary"
          render={({ field }) => (
            <FormField label="Min Salary (₹)">
              <Input value={field.value} onChangeText={field.onChange} placeholder="e.g. 30000" keyboardType="numeric" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="location"
          render={({ field }) => (
            <FormField label="Location">
              <Input value={field.value} onChangeText={field.onChange} placeholder="Preferred location" />
            </FormField>
          )}
        />
        <Controller
          control={preferencesForm.control}
          name="expectation"
          render={({ field }) => (
            <FormField label="Expectation">
              <Input
                value={field.value}
                onChangeText={field.onChange}
                placeholder="Describe your expectations"
                multiline
                style={{ minHeight: 72, textAlignVertical: "top", paddingVertical: 8 }}
              />
            </FormField>
          )}
        />
      </EditSheet>

      <EditSheet
        title="Edit Contact Details"
        visible={editSection === "contact"}
        onClose={() => setEditSection(null)}
        onSave={saveContact}
        loading={isUpdating}
      >
        <Controller
          control={contactForm.control}
          name="mobile"
          render={({ field }) => (
            <FormField label="Mobile Number">
              <Input value={field.value} onChangeText={field.onChange} placeholder="10-digit mobile number" keyboardType="phone-pad" />
            </FormField>
          )}
        />
        <Controller
          control={contactForm.control}
          name="address"
          render={({ field }) => (
            <FormField label="Address">
              <Input
                value={field.value}
                onChangeText={field.onChange}
                placeholder="Your address"
                multiline
                style={{ minHeight: 72, textAlignVertical: "top", paddingVertical: 8 }}
              />
            </FormField>
          )}
        />
      </EditSheet>
    </View>
  )
}

export default ProfileScreen
