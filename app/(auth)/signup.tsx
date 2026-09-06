import { useState } from "react"
import { View, Text, ScrollView, Pressable, Alert } from "react-native"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Ionicons } from "@expo/vector-icons"
import { Link } from "expo-router"

import { signupSchema, type SignupInput } from "@/utils/user-schema"
import { filterObj, validateIdentifier } from "@/utils"

import { useSignup, useIsExists, useRegisterImage } from "@/hooks/use-account"
import { useStaticsAsOptions } from "@/hooks/use-general"

import { ImagePicker, MultiImagePicker } from "@/components/ui/image-picker"
import { DatePicker, TimePicker } from "@/components/ui/date-picker"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const genderOptions = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
]

const maritalStatusOptions = [
  { label: "Single", value: "Single" },
  { label: "Divorced", value: "Divorced" },
  { label: "Widowed", value: "Widowed" },
]

const houseTypeOptions = [
  { label: "Own", value: "Own" },
  { label: "Rented", value: "Rented" },
]

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4 mt-2">
      {title}
    </Text>
  )
}

function SignupScreen() {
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
      const msg = field === "email" ? "Email already exists" : "Mobile number already exists"
      setError(field as any, { message: msg })
      Alert.alert("Already registered", msg)
      return false
    }
    clearErrors(field as any)
    return true
  }

  async function uploadUri(uri: string) {
    const formData = new FormData()
    formData.append("image", { uri, type: "image/jpeg", name: "image.jpg" } as any)
    const { url } = await uploadImage(formData) as { url: string }
    return url
  }

  const onSubmit = async (data: SignupInput) => {
    const { email, contactDetails } = data
    if (!email && !contactDetails?.mobile) {
      Alert.alert("Required", "Either email or mobile number is required")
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
      <Text className="text-3xl font-bold text-gray-900 mb-2">Create account</Text>
      <Text className="text-gray-500 mb-6">Fill in your details to register</Text>

      <View className="mb-6">
        <Label>Profile Photo</Label>
        <View className="mt-1 mb-4">
          <ImagePicker value={profileImg} onChange={setProfileImg} label="Add photo" />
        </View>
        <Label>Additional Photos</Label>
        <View className="mt-1">
          <MultiImagePicker value={images} onChange={setImages} />
        </View>
      </View>

      <SectionHeader title="Account Details" />

      <View className="mb-4">
        <Label>Email</Label>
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
        <Label required>Password</Label>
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

      <SectionHeader title="Personal Details" />

      <View className="mb-4">
        <Label required>Full Name</Label>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.fullName?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Gender</Label>
        <Controller
          control={control}
          name="gender"
          render={({ field: { onChange, value } }) => (
            <Select options={genderOptions} value={value} onValueChange={onChange} placeholder="Select gender" error={errors.gender?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Date of Birth</Label>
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
        <Label required>Marital Status</Label>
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
              <Checkbox checked={value} onCheckedChange={onChange} label="Has disability" />
            )}
          />
        </View>
      )}

      <SectionHeader title="Contact Details" />

      <View className="mb-4">
        <Label required>Mobile Number</Label>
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
          <Label>Full Address</Label>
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
          <Label>Place</Label>
          <Controller
            control={control}
            name="contactDetails.place"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="e.g. Chennai"
                error={errors.contactDetails?.place?.message}
              />
            )}
          />
        </View>
      )}

      <SectionHeader title="Professional Details" />

      <View className="mb-4">
        <Label required>Highest Qualification</Label>
        <Controller
          control={control}
          name="proffessionalDetails.highestQualification"
          render={({ field: { onChange, value } }) => (
            <Select options={educationOptions} value={value} onValueChange={onChange} placeholder="Select qualification" error={errors.proffessionalDetails?.highestQualification?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Qualifications (details)</Label>
        <Controller
          control={control}
          name="proffessionalDetails.qualifications"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.proffessionalDetails?.qualifications?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Sector</Label>
        <Controller
          control={control}
          name="proffessionalDetails.sector"
          render={({ field: { onChange, value } }) => (
            <Select options={sectorOptions} value={value} onValueChange={onChange} placeholder="Select sector" error={errors.proffessionalDetails?.sector?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Profession</Label>
        <Controller
          control={control}
          name="proffessionalDetails.profession"
          render={({ field: { onChange, value } }) => (
            <Select options={professionOptions} value={value} onValueChange={onChange} placeholder="Select profession" error={(errors.proffessionalDetails?.profession as any)?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Company Name</Label>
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
          <Label>Company Location</Label>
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
        <Label required>Salary per Month (₹)</Label>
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

      <SectionHeader title="Family Details" />

      <View className="mb-4">
        <Label required>Father's Name</Label>
        <Controller
          control={control}
          name="familyDetails.fatherName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} error={errors.familyDetails?.fatherName?.message} />
          )}
        />
      </View>

      <View className="mb-4">
        <Label required>Mother's Name</Label>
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
                  <Checkbox checked={value} onCheckedChange={onChange} label="Father alive" />
                )}
              />
            </View>
            <View className="flex-1">
              <Controller
                control={control}
                name="familyDetails.isMotherAlive"
                render={({ field: { onChange, value } }) => (
                  <Checkbox checked={value} onCheckedChange={onChange} label="Mother alive" />
                )}
              />
            </View>
          </View>

          <View className="mb-4 flex-row gap-4">
            <View className="flex-1">
              <Label>Brothers</Label>
              <Controller
                control={control}
                name="familyDetails.noOfBrothers"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={String(value ?? 0)} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>Sisters</Label>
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
            <Label>Birth Order</Label>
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
          <SectionHeader title="Horoscope Details" />

          <View className="mb-4">
            <Label>Nakshatra</Label>
            <Controller
              control={control}
              name="vedicHoroscope.nakshatra"
              render={({ field: { onChange, value } }) => (
                <Select options={nakshatraOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select nakshatra" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Rasi</Label>
            <Controller
              control={control}
              name="vedicHoroscope.rasi"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select rasi" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Lagna</Label>
            <Controller
              control={control}
              name="vedicHoroscope.lagna"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select lagna" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Dasha Period</Label>
            <Controller
              control={control}
              name="vedicHoroscope.dashaPeriod"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Place of Birth</Label>
            <Controller
              control={control}
              name="vedicHoroscope.placeOfBirth"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Time of Birth</Label>
            <Controller
              control={control}
              name="vedicHoroscope.timeOfBirth"
              render={({ field: { onChange, value } }) => (
                <TimePicker value={value ?? ""} onChange={onChange} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>Dosham</Label>
            <Controller
              control={control}
              name="vedicHoroscope.dosham"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>Horoscope Photo</Label>
            <View className="mt-1">
              <ImagePicker value={horoscopePic} onChange={setHoroscopePic} label="Add photo" />
            </View>
          </View>

          <SectionHeader title="Other Details" />

          <View className="mb-4">
            <Label>Caste</Label>
            <Controller
              control={control}
              name="otherDetails.caste"
              render={({ field: { onChange, value } }) => (
                <Select options={casteOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select caste" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Sub Caste</Label>
            <Controller
              control={control}
              name="otherDetails.subCaste"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder="Enter sub caste" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Mother Tongue</Label>
            <Controller
              control={control}
              name="otherDetails.motherTongue"
              render={({ field: { onChange, value } }) => (
                <Select options={languageOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select language" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Religion</Label>
            <Controller
              control={control}
              name="otherDetails.religion"
              render={({ field: { onChange, value } }) => (
                <Select options={religionOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select religion" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Height</Label>
            <Controller
              control={control}
              name="otherDetails.height"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder='e.g. 5&apos8"' />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Complexion</Label>
            <Controller
              control={control}
              name="otherDetails.color"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-6">
            <Label>House Type</Label>
            <Controller
              control={control}
              name="otherDetails.houseType"
              render={({ field: { onChange, value } }) => (
                <Select options={houseTypeOptions} value={value ?? ""} onValueChange={onChange} placeholder="Select house type" />
              )}
            />
          </View>

          <SectionHeader title="Partner Preferences" />

          <View className="mb-4 flex-row gap-4">
            <View className="flex-1">
              <Label>Min Age</Label>
              <Controller
                control={control}
                name="partnerPreferences.minAge"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={value ? String(value) : ""} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" error={(errors.partnerPreferences?.minAge as any)?.message} />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>Max Age</Label>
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
            <Label>Min Qualification</Label>
            <Controller
              control={control}
              name="partnerPreferences.minQualification"
              render={({ field: { onChange, value } }) => (
                <Select options={educationOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Sector</Label>
            <Controller
              control={control}
              name="partnerPreferences.sector"
              render={({ field: { onChange, value } }) => (
                <Select options={sectorOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Profession</Label>
            <Controller
              control={control}
              name="partnerPreferences.profession"
              render={({ field: { onChange, value } }) => (
                <Select options={professionOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Min Salary (₹)</Label>
            <Controller
              control={control}
              name="partnerPreferences.minSalary"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ? String(value) : ""} onChangeText={onChange} onBlur={onBlur} keyboardType="numeric" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Caste</Label>
            <Controller
              control={control}
              name="partnerPreferences.caste"
              render={({ field: { onChange, value } }) => (
                <Select options={casteOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Sub Caste</Label>
            <Controller
              control={control}
              name="partnerPreferences.subCaste"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Religion</Label>
            <Controller
              control={control}
              name="partnerPreferences.religion"
              render={({ field: { onChange, value } }) => (
                <Select options={religionOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Mother Tongue</Label>
            <Controller
              control={control}
              name="partnerPreferences.motherTongue"
              render={({ field: { onChange, value } }) => (
                <Select options={languageOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Location</Label>
            <Controller
              control={control}
              name="partnerPreferences.location"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value ?? ""} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>

          <View className="mb-4">
            <Label>Preferred Marital Status</Label>
            <Controller
              control={control}
              name="partnerPreferences.maritalStatus"
              render={({ field: { onChange, value } }) => (
                <Select options={maritalStatusOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View className="mb-8">
            <Label>Expectations</Label>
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
          {isMini ? "Show all fields" : "Show required fields only"}
        </Text>
      </Pressable>

      <Button loading={isPending} onPress={handleSubmit(onSubmit)}>
        Sign Up
      </Button>

      <View className="flex-row justify-center mt-6">
        <Text className="text-gray-500 text-sm">Already have an account? </Text>
        <Link href="/(auth)/signin" asChild>
          <Pressable>
            <Text className="text-pink-500 text-sm font-medium">Sign in</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  )
}

export default SignupScreen
