import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from "react-native"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { useUserDetailsMini } from "@/hooks/use-account"
import { usePartnerPreferences } from "@/hooks/use-user"
import { useStaticsAsOptions } from "@/hooks/use-general"

import { Select, type SelectOption } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ageRangeOptions: SelectOption[] = [
  { label: "Below 25", value: "below_25" },
  { label: "25 to 30", value: "25_30" },
  { label: "30 to 40", value: "30_40" },
  { label: "Above 40", value: "above_50" },
]

const salaryRangeOptions: SelectOption[] = [
  { label: "Below ₹20,000", value: "below_20000" },
  { label: "₹20,000 - ₹30,000", value: "20000_30000" },
  { label: "₹30,000 - ₹40,000", value: "30000_40000" },
  { label: "₹40,000 - ₹50,000", value: "40000_50000" },
  { label: "Above ₹50,000", value: "above_50000" },
]

const maritalStatusOptions: SelectOption[] = [
  { label: "Any", value: "" },
  { label: "Single", value: "Single" },
  { label: "Divorced", value: "Divorced" },
  { label: "Widowed", value: "Widowed" },
]

const schema = z.object({
  salaryRange: z.string().optional(),
  minSalary: z.coerce.number().optional().or(z.literal("")),
  ageRange: z.string().optional(),
  minAge: z.coerce.number().optional().or(z.literal("")),
  maxAge: z.coerce.number().optional().or(z.literal("")),
  maritalStatus: z.string().optional(),
  minQualification: z.string().optional(),
  sector: z.string().optional(),
  profession: z.string().optional(),
  motherTongue: z.string().optional(),
  religion: z.string().optional(),
  caste: z.string().optional(),
  rasi: z.string().optional(),
  nakshatra: z.string().optional(),
  lagna: z.string().optional(),
})

type FilterValues = z.infer<typeof schema>

const defaultValues: FilterValues = {
  salaryRange: "",
  minSalary: "",
  ageRange: "",
  minAge: "",
  maxAge: "",
  maritalStatus: "",
  minQualification: "",
  sector: "",
  profession: "",
  motherTongue: "",
  religion: "",
  caste: "",
  rasi: "",
  nakshatra: "",
  lagna: "",
}

function toAny(opts: SelectOption[]): SelectOption[] {
  return [{ label: "Any", value: "" }, ...opts]
}

function buildPayload(prefs: Pick<userT, "partnerPreferences"> & { dob: string }): FilterValues {
  const p = prefs.partnerPreferences
  const payload: FilterValues = {
    ...defaultValues,
    minAge: p.minAge || "",
    maxAge: p.maxAge || "",
    minSalary: p.minSalary || "",
    maritalStatus: p.maritalStatus || "",
    minQualification: p.minQualification || "",
    sector: p.sector || "",
    profession: p.profession || "",
    motherTongue: p.motherTongue || "",
    religion: p.religion || "",
    caste: p.caste || "",
  }
  return payload
}

function clean(data: FilterValues): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data)
      .filter(([_, v]) => Boolean(v) && v !== "Any")
      .map(([k, v]) => [k, typeof v === "string" ? v.split(" (")[0] : v])
  )
}

type FilterSheetProps = {
  visible: boolean
  onClose: () => void
  onSave: (filters: Record<string, unknown>) => void
  hasFilters: boolean
}

export function FilterSheet({ visible, onClose, onSave, hasFilters }: FilterSheetProps) {
  const { data: userMini, isLoading: isLoadingMini } = useUserDetailsMini()
  const { data: prefs, isLoading: isLoadingPrefs } = usePartnerPreferences(
    isLoadingMini ? "" : userMini?._id ?? ""
  )
  const isLoadingPreferences = isLoadingMini || isLoadingPrefs

  const educationOptions = toAny(useStaticsAsOptions("educationLevels"))
  const sectorOptions = toAny(useStaticsAsOptions("sectors"))
  const professionOptions = toAny(useStaticsAsOptions("professions"))
  const languageOptions = toAny(useStaticsAsOptions("languages"))
  const religionOptions = toAny(useStaticsAsOptions("religions"))
  const casteOptions = toAny(useStaticsAsOptions("castes"))
  const raasiOptions = toAny(useStaticsAsOptions("raasi"))
  const nakshatraOptions = toAny(useStaticsAsOptions("nakshatra"))

  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  function applyPreferences() {
    if (!prefs) return
    const payload = buildPayload(prefs)
    reset(payload)
    onSave(clean(payload))
  }

  function onReset() {
    reset(defaultValues)
    onSave({})
  }

  function onSubmit(data: FilterValues) {
    onSave(clean(data))
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={onClose} />

      <View style={{ backgroundColor: "#ffffff", borderTopLeftRadius: 20, borderTopRightRadius: 20, boxShadow: "0 -4px 20px rgba(0,0,0,0.1)", maxHeight: "85%" }}>
        <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100">
          <Text className="text-base font-semibold text-gray-900">
            Filters {hasFilters && <Text className="text-xs font-normal text-gray-400">(Applied)</Text>}
          </Text>
          <View className="flex-row items-center gap-3">
            {hasFilters && (
              <Pressable onPress={onReset}>
                <Text className="text-sm text-gray-500">Reset</Text>
              </Pressable>
            )}
            <Pressable onPress={handleSubmit(onSubmit)}>
              <Text className="text-sm font-semibold text-pink-500">Save</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView className="px-5" contentContainerClassName="py-4 gap-4">
          <View>
            <Label>Salary Range</Label>
            <Controller
              control={control}
              name="salaryRange"
              render={({ field: { onChange, value } }) => (
                <Select
                  options={salaryRangeOptions}
                  value={value ?? ""}
                  onValueChange={(v) => {
                    onChange(v)
                    setValue("minSalary", "")
                  }}
                  placeholder="Any"
                />
              )}
            />
          </View>

          <View className="flex-row items-center gap-2">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="text-xs text-gray-400">or</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          <View>
            <Label>Min Salary (₹)</Label>
            <Controller
              control={control}
              name="minSalary"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value ? String(value) : ""}
                  onChangeText={(v) => { onChange(v); setValue("salaryRange", "") }}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  placeholder="e.g. 30000"
                />
              )}
            />
          </View>

          <View className="h-px bg-gray-100" />

          {/* Age */}
          <View>
            <Label>Age Range</Label>
            <Controller
              control={control}
              name="ageRange"
              render={({ field: { onChange, value } }) => (
                <Select
                  options={ageRangeOptions}
                  value={value ?? ""}
                  onValueChange={(v) => {
                    onChange(v)
                    setValue("minAge", "")
                    setValue("maxAge", "")
                  }}
                  placeholder="Any"
                />
              )}
            />
          </View>

          <View className="flex-row items-center gap-2">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="text-xs text-gray-400">or</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Label>Min Age</Label>
              <Controller
                control={control}
                name="minAge"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    value={value ? String(value) : ""}
                    onChangeText={(v) => { onChange(v); setValue("ageRange", "") }}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    placeholder="18"
                  />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>Max Age</Label>
              <Controller
                control={control}
                name="maxAge"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    value={value ? String(value) : ""}
                    onChangeText={(v) => { onChange(v); setValue("ageRange", "") }}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    placeholder="40"
                  />
                )}
              />
            </View>
          </View>

          <View className="h-px bg-gray-100" />

          <View>
            <Label>Marital Status</Label>
            <Controller
              control={control}
              name="maritalStatus"
              render={({ field: { onChange, value } }) => (
                <Select options={maritalStatusOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Min Qualification</Label>
            <Controller
              control={control}
              name="minQualification"
              render={({ field: { onChange, value } }) => (
                <Select options={educationOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Sector</Label>
            <Controller
              control={control}
              name="sector"
              render={({ field: { onChange, value } }) => (
                <Select options={sectorOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Profession</Label>
            <Controller
              control={control}
              name="profession"
              render={({ field: { onChange, value } }) => (
                <Select options={professionOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Mother Tongue</Label>
            <Controller
              control={control}
              name="motherTongue"
              render={({ field: { onChange, value } }) => (
                <Select options={languageOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Religion</Label>
            <Controller
              control={control}
              name="religion"
              render={({ field: { onChange, value } }) => (
                <Select options={religionOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Caste</Label>
            <Controller
              control={control}
              name="caste"
              render={({ field: { onChange, value } }) => (
                <Select options={casteOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Rasi</Label>
            <Controller
              control={control}
              name="rasi"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Nakshatra</Label>
            <Controller
              control={control}
              name="nakshatra"
              render={({ field: { onChange, value } }) => (
                <Select options={nakshatraOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <View>
            <Label>Lagna</Label>
            <Controller
              control={control}
              name="lagna"
              render={({ field: { onChange, value } }) => (
                <Select options={raasiOptions} value={value ?? ""} onValueChange={onChange} placeholder="Any" />
              )}
            />
          </View>

          <Pressable
            onPress={applyPreferences}
            disabled={isLoadingPreferences}
            className="flex-row items-center justify-center py-3 gap-2"
          >
            {isLoadingPreferences
              ? <ActivityIndicator size="small" color="#ec4899" />
              : <Text className="text-sm text-pink-500 font-medium">Apply Your Preferences</Text>
            }
          </Pressable>

          <View className="pb-4" />
        </ScrollView>
      </View>
    </Modal>
  )
}
