import { useState } from "react"
import { View, Text, ScrollView, Pressable, Alert } from "react-native"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Ionicons } from "@expo/vector-icons"
import { Link } from "expo-router"

import { signupSchema, type SignupInput } from "@/utils/user-schema"
import { filterObj, validateIdentifier } from "@/utils"
import { compressImage } from "@/utils/compress-image"

import { useSignup, useIsExists, useRegisterImage } from "@/hooks/use-account"
import { useStaticsAsOptions } from "@/hooks/use-general"

import { ImagePicker, MultiImagePicker } from "@/components/ui/image-picker"
import { DatePicker, TimePicker } from "@/components/ui/date-picker"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslations } from "@/lib/i18n"

const genderOptions = ["Male", "Female"].map(v => ({ label: v, value: v }))
const maritalStatusOptions = ["Single", "Divorced", "Widowed"].map(v => ({ label: v, value: v }))

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 mt-2">
      {title}
    </Text>
  )
}

function SignupScreen() {
  const t = useTranslations()
  const any = t("shared.userProfile.partner.fields.any")
  const houseTypeOptions = [
    { label: t("shared.userProfile.other.fields.own"), value: "Own" },
    { label: t("shared.userProfile.other.fields.rented"), value: "Rented" },
  ]
  const [showPass, setShowPass] = useState(false)
  const [isMini, setIsMini] = useState(true)
  const [profileImg, setProfileImg] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [horoscopePic, setHoroscopePic] = useState("")

  const { isPending, mutate } = useSignup()
  const { mutateAsync: checkExists } = useIsExists()
  const { mutateAsync: uploadImage } = useRegisterImage()

  const educationOptions = useStaticsAsOptions("educationLevels")
  const sectorOptions = useStaticsAsOptions("sectors")
  const professionOptions = useStaticsAsOptions("professions")
  const casteOptions = useStaticsAsOptions("castes")
  const languageOptions = useStaticsAsOptions("languages")
  const religionOptions = useStaticsAsOptions("religions")
  const nakshatraOptions = useStaticsAsOptions("nakshatra")
  const raasiOptions = useStaticsAsOptions("raasi")

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      gender: "",
      dob: "",
      maritalStatus: "Single",
      hasDisability: false,
      contactDetails: { mobile: "", address: "", place: "" },
      proffessionalDetails: {
        highestQualification: "",
        qualifications: "",
        sector: "",
        profession: "",
        companyName: "",
        companyLocation: "",
        salary: 0,
      },
      familyDetails: {
        fatherName: "",
        motherName: "",
        isFatherAlive: true,
        isMotherAlive: true,
        noOfBrothers: 0,
        noOfSisters: 0,
        birthOrder: 1,
      },
      vedicHoroscope: {
        nakshatra: "",
        rasi: "",
        lagna: "",
        dashaPeriod: "",
        placeOfBirth: "",
        timeOfBirth: "",
        dosham: "",
        vedicHoroscopePic: "",
      },
      otherDetails: {
        caste: "",
        subCaste: "",
        motherTongue: "",
        religion: "",
        height: "",
        color: "",
        houseType: "",
      },
      partnerPreferences: {
        minAge: "",
        maxAge: "",
        minQualification: "",
        sector: "",
        profession: "",
        minSalary: "",
        religion: "",
        caste: "",
        subCaste: "",
        motherTongue: "",
        location: "",
        expectation: "",
        maritalStatus: "",
      },
    },
  })

  async function checkAvailability(field: "email" | "contactDetails.mobile", val: string) {
    if (!val) return
    const result = validateIdentifier(val)
    if (result !== true) {
      setError(field as any, { message: result })
      return false
    }
    const { isExists } = await checkExists(val) as any
    if (isExists) {
      const msg = t("shared.createUser.alreadyExists", { field: field === "email" ? t("shared.createUser.emailLabel") : t("shared.createUser.mobileLabel") })
      setError(field as any, { message: msg })
      Alert.alert(msg)
      return false
    }
    clearErrors(field as any)
    return true
  }

  async function uploadUri(uri: string) {
    const compressed = await compressImage(uri)
    const formData = new FormData()
    formData.append("image", { uri: compressed, type: "image/jpeg", name: "image.jpg" } as unknown as Blob)
    const { url } = await uploadImage(formData) as { url: string }
    return url
  }

  const onSubmit = async (data: SignupInput) => {
    const { email, contactDetails } = data
    if (!email && !contactDetails?.mobile) {
      Alert.alert(t("shared.createUser.eitherEmailOrMobileRequired"))
      return
    }
    if (email) {
      const ok = await checkAvailability("email", email)
      if (!ok) return
    }
    if (contactDetails?.mobile) {
      const ok = await checkAvailability("contactDetails.mobile", contactDetails.mobile)
      if (!ok) return
    }

    const [profileImgUrl, ...imageUrls] = await Promise.all([
      profileImg ? uploadUri(profileImg) : Promise.resolve(""),
      ...images.map(uploadUri),
    ])

    const vedicHoroscopePicUrl = horoscopePic ? await uploadUri(horoscopePic) : ""

    mutate(filterObj({
      ...data,
      role: "user",
      profileImg: profileImgUrl,
      images: imageUrls.filter(Boolean),
      vedicHoroscope: {
        ...data.vedicHoroscope,
        vedicHoroscopePic: vedicHoroscopePicUrl,
      },
    }))
  }

  return (
    <ScrollView className="flex-1 px-6 bg-white" contentContainerClassName="pb-12 pt-8">
      <Text className="text-3xl font-bold text-gray-900 mb-2">{t("auth.signup.title")}</Text>
      <Text className="text-gray-500 mb-6">{t("auth.tagline")}</Text>

      <View className="mb-6">
        <Label>{t("shared.createUserFields.profileImg")}</Label>
        <View className="mt-1 mb-4">
          <ImagePicker value={profileImg} onChange={setProfileImg} label={t("shared.userProfile.sidebar.addImage.title")} />
        </View>
        <Label>{t("shared.createUserFields.images")}</Label>
        <View className="mt-1">
          <MultiImagePicker value={images} onChange={setImages} />
        </View>
      </View>

      <SectionHeader title={t("shared.createUser.sections.account")} />

      <View className="mb-4">
        <Label>{t("shared.createUserFields.email")}</Label>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value ?? ""}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email?.message}
            />
          )}
        />
      </View>

      <View className="mb-6">
        <Label required>{t("shared.createUserFields.password")}</Label>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="relative">
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry={!showPass}
                error={errors.password?.message}
              />
              <Pressable className="absolute right-3 top-3" onPress={() => setShowPass((p) => !p)}>
                <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={18} color="#9ca3af" />
              </Pressable>
            </View>
          )}
        />
      </View>

      <SectionHeader title={t("shared.createUser.sections.personal")} />

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.fullName")}</Label>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.fullName?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.gender")}</Label>
        <Controller
          control={control}
          name="gender"
          render={({ field: { onChange, value } }) => (
            <Select options={genderOptions} value={value} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.gender") })} error={errors.gender?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.dob")}</Label>
        <Controller
          control={control}
          name="dob"
          render={({ field: { onChange, value } }) => (
            <DatePicker
              value={value}
              onChange={onChange}
              error={errors.dob?.message}
            />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.maritalStatus")}</Label>
        <Controller
          control={control}
          name="maritalStatus"
          render={({ field: { onChange, value } }) => (
            <Select options={maritalStatusOptions} value={value} onValueChange={onChange} error={errors.maritalStatus?.message} />
          )}
        />
      </View>

      {!isMini && (
        <View className="mb-6">
          <Controller
            control={control}
            name="hasDisability"
            render={({ field: { onChange, value } }) => (
              <Checkbox checked={value} onCheckedChange={onChange} label={t("shared.createUserFields.hasDisability")} />
            )}
          />
        </View>
      )}

      <SectionHeader title={t("shared.createUser.sections.contact")} />

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.contactDetails.mobile")}</Label>
        <Controller
          control={control}
          name="contactDetails.mobile"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value ?? ""}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.contactDetails?.mobile?.message}
            />
          )}
        />
      </View>

      {!isMini && (
        <View className="mb-6">
          <Label>{t("shared.createUserFields.contactDetails.address")}</Label>
          <Controller
            control={control}
            name="contactDetails.address"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                numberOfLines={3}
                className="h-auto py-2 min-h-[72px]"
                error={errors.contactDetails?.address?.message}
              />
            )}
          />
        </View>
      )}

      {!isMini && (
        <View className="mb-6">
          <Label>{t("shared.createUserFields.contactDetails.place")}</Label>
          <Controller
            control={control}
            name="contactDetails.place"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("shared.createUserFieldPlaceholders.contactDetails.place")}
                error={errors.contactDetails?.place?.message}
              />
            )}
          />
        </View>
      )}

      <SectionHeader title={t("shared.createUser.sections.professional")} />

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.proffessionalDetails.highestQualification")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.highestQualification"
          render={({ field: { onChange, value } }) => (
            <Select options={educationOptions} value={value} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.proffessionalDetails.highestQualification") })} error={errors.proffessionalDetails?.highestQualification?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.proffessionalDetails.qualifications")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.qualifications"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.proffessionalDetails?.qualifications?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.proffessionalDetails.sector")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.sector"
          render={({ field: { onChange, value } }) => (
            <Select options={sectorOptions} value={value} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.proffessionalDetails.sector") })} error={errors.proffessionalDetails?.sector?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.proffessionalDetails.profession")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.profession"
          render={({ field: { onChange, value } }) => (
            <Select options={professionOptions} value={value} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.proffessionalDetails.profession") })} error={(errors.proffessionalDetails?.profession as any)?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.proffessionalDetails.companyName")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.companyName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} error={(errors.proffessionalDetails?.companyName as any)?.message} />
          )}
        />
      </View>

      {!isMini && (
        <View className="mb-4">
          <Label>{t("shared.createUserFields.proffessionalDetails.companyLocation")}</Label>
          <Controller
            control={control}
            name="proffessionalDetails.companyLocation"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
            )}
          />
        </View>
      )}

      <View className="mb-6">
        <Label required>{t("shared.createUserFields.proffessionalDetails.salary")}</Label>
        <Controller
          control={control}
          name="proffessionalDetails.salary"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={String(value ?? "")}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="numeric"
              error={(errors.proffessionalDetails?.salary as any)?.message}
            />
          )}
        />
      </View>

      <SectionHeader title={t("shared.createUser.sections.family")} />

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.familyDetails.fatherName")}</Label>
        <Controller
          control={control}
          name="familyDetails.fatherName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.familyDetails?.fatherName?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>{t("shared.createUserFields.familyDetails.motherName")}</Label>
        <Controller
          control={control}
          name="familyDetails.motherName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.familyDetails?.motherName?.message} />
          )}
        />
      </View>

      {!isMini && (
        <>
          <View className="mb-4 flex-row gap-4">
            <View className="flex-1">
              <Controller
                control={control}
                name="familyDetails.isFatherAlive"
                render={({ field: { onChange, value } }) => (
                  <Checkbox checked={value} onCheckedChange={onChange} label={t("shared.createUserFields.familyDetails.isFatherAlive")} />
                )}
              />
            </View>
            <View className="flex-1">
              <Controller
                control={control}
                name="familyDetails.isMotherAlive"
                render={({ field: { onChange, value } }) => (
                  <Checkbox checked={value} onCheckedChange={onChange} label={t("shared.createUserFields.familyDetails.isMotherAlive")} />
                )}
              />
            </View>
          </View>

          <View className="mb-4 flex-row gap-4">
            <View className="flex-1">
              <Label>{t("shared.createUserFields.familyDetails.noOfBrothers")}</Label>
              <Controller
                control={control}
                name="familyDetails.noOfBrothers"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={String(value ?? 0)} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>{t("shared.createUserFields.familyDetails.noOfSisters")}</Label>
              <Controller
                control={control}
                name="familyDetails.noOfSisters"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={String(value ?? 0)} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
                )}
              />
            </View>
          </View>

          <View className="mb-6">
            <Label>{t("shared.createUserFields.familyDetails.birthOrder")}</Label>
            <Controller
              control={control}
              name="familyDetails.birthOrder"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={String(value ?? 1)} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
              )}
            />
          </View>
        </>
      )}

      {!isMini && (
        <>
          <SectionHeader title={t("shared.createUser.sections.horoscope")} />

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.nakshatra")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.nakshatra"
              render={({ field: { onChange, value } }) => (
                <Select options={nakshatraOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.vedicHoroscope.nakshatra") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.rasi")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.rasi"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.vedicHoroscope.rasi") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.lagna")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.lagna"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.vedicHoroscope.lagna") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.dashaPeriod")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.dashaPeriod"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.placeOfBirth")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.placeOfBirth"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.vedicHoroscope.timeOfBirth")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.timeOfBirth"
              render={({ field: { onChange, value } }) => (
                <TimePicker value={value ?? ""} onChange={onChange} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>{t("shared.createUserFields.vedicHoroscope.dosham")}</Label>
            <Controller
              control={control}
              name="vedicHoroscope.dosham"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>{t("shared.createUserFields.vedicHoroscope.vedicHoroscopePic")}</Label>
            <View className="mt-1">
              <ImagePicker value={horoscopePic} onChange={setHoroscopePic} label={t("shared.userProfile.sidebar.addImage.title")} />
            </View>
          </View>

          <SectionHeader title={t("shared.createUser.sections.other")} />

          <View className="mb-4">
            <Label>{t("shared.createUserFields.otherDetails.caste")}</Label>
            <Controller
              control={control}
              name="otherDetails.caste"
              render={({ field: { onChange, value } }) => (
                <Select options={casteOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.otherDetails.caste") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUser.subCaste")}</Label>
            <Controller
              control={control}
              name="otherDetails.subCaste"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder={t("shared.createUser.selectSubCaste")} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.otherDetails.motherTongue")}</Label>
            <Controller
              control={control}
              name="otherDetails.motherTongue"
              render={({ field: { onChange, value } }) => (
                <Select options={languageOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.otherDetails.motherTongue") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.otherDetails.religion")}</Label>
            <Controller
              control={control}
              name="otherDetails.religion"
              render={({ field: { onChange, value } }) => (
                <Select options={religionOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.otherDetails.religion") })} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.otherDetails.height")}</Label>
            <Controller
              control={control}
              name="otherDetails.height"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder='e.g. 5&apos8"' />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.otherDetails.color")}</Label>
            <Controller
              control={control}
              name="otherDetails.color"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>{t("shared.createUserFields.otherDetails.houseType")}</Label>
            <Controller
              control={control}
              name="otherDetails.houseType"
              render={({ field: { onChange, value } }) => (
                <Select options={houseTypeOptions} value={value ?? ""} onValueChange={onChange} placeholder={t("common.selectPlaceholder", { label: t("shared.createUserFields.otherDetails.houseType") })} />
              )}
            />
          </View>

          <SectionHeader title={t("shared.createUser.sections.partnerPreferences")} />

          <View className="mb-4 flex-row gap-4">
            <View className="flex-1">
              <Label>{t("shared.createUserFields.partnerPreferences.minAge")}</Label>
              <Controller
                control={control}
                name="partnerPreferences.minAge"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={value ? String(value) : ""} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" error={(errors.partnerPreferences?.minAge as any)?.message} />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>{t("shared.createUserFields.partnerPreferences.maxAge")}</Label>
              <Controller
                control={control}
                name="partnerPreferences.maxAge"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={value ? String(value) : ""} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
                )}
              />
            </View>
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.minQualification")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.minQualification"
              render={({ field: { onChange, value } }) => (
                <Select options={educationOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.sector")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.sector"
              render={({ field: { onChange, value } }) => (
                <Select options={sectorOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.profession")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.profession"
              render={({ field: { onChange, value } }) => (
                <Select options={professionOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.minSalary")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.minSalary"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ? String(value) : ""} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.caste")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.caste"
              render={({ field: { onChange, value } }) => (
                <Select options={casteOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUser.subCaste")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.subCaste"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.religion")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.religion"
              render={({ field: { onChange, value } }) => (
                <Select options={religionOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.motherTongue")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.motherTongue"
              render={({ field: { onChange, value } }) => (
                <Select options={languageOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.location")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.location"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>{t("shared.createUserFields.partnerPreferences.maritalStatus")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.maritalStatus"
              render={({ field: { onChange, value } }) => (
                <Select options={maritalStatusOptions} value={value ?? ""} onValueChange={onChange} placeholder={any} />
              )}
            />
          </View>

          <View className="mb-8">
            <Label>{t("shared.createUserFields.partnerPreferences.expectation")}</Label>
            <Controller
              control={control}
              name="partnerPreferences.expectation"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value ?? ""}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={3}
                  className="h-auto py-2 min-h-[72px]"
                />
              )}
            />
          </View>
        </>
      )}

      <Pressable onPress={() => setIsMini((p) => !p)} className="mb-3 self-end">
        <Text className="text-sm text-pink-500">
          {isMini ? t("shared.createUser.showAllFields") : t("shared.createUser.showRequiredOnly")}
        </Text>
      </Pressable>

      <Button loading={isPending} onPress={() => handleSubmit(onSubmit)()}>
        {t("shared.createUser.signUp")}
      </Button>

      <View className="flex-row justify-center mt-6">
        <Text className="text-gray-500 text-sm">{t("auth.signup.haveAccount")} </Text>
        <Link href="/(auth)/signin" asChild>
          <Pressable>
            <Text className="text-pink-500 text-sm font-medium">{t("auth.signup.signIn")}</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  )
}

export default SignupScreen
