import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useUserDetails, useAddLiked, useRemoveLiked, useUnlockProfile, useCurrentPlan } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { getAge } from "@/utils";

function InfoRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === undefined || value === null || value === "") return null;

  const display = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);

  return (
    <View className="flex-row justify-between py-2 border-b border-gray-50">
      <Text className="text-gray-400 text-sm flex-1">{label}</Text>
      <Text className="text-gray-900 text-sm flex-1 text-right" numberOfLines={2}>{display}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-6">
      <Text className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{title}</Text>
      <View className="bg-white rounded-xl border border-gray-100 px-4">{children}</View>
    </View>
  );
}

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: user, isLoading } = useUserDetails(id);
  const { data: plan } = useCurrentPlan();

  const { isPending: isLiking, mutate: addLiked } = useAddLiked();
  const { isPending: isUnliking, mutate: removeLiked } = useRemoveLiked();
  const { isPending: isUnlocking, mutate: unlockProfile } = useUnlockProfile();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#ec4899" />
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500">Profile not found</Text>
      </View>
    );
  }

  const age = user.dob ? getAge(user.dob) : null;
  const canViewContact = plan && plan.unlockedCount > 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 pt-2 pb-3 bg-white border-b border-gray-100">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={22} color="#ec4899" />
        </Pressable>
        <Text className="text-lg font-semibold text-gray-900 flex-1" numberOfLines={1}>
          {user.fullName}
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 pt-6 pb-12">
        {/* Hero card */}
        <View className="bg-white rounded-2xl p-6 mb-6 border border-gray-100 items-center shadow-sm">
          <View className="w-24 h-24 rounded-full bg-pink-100 items-center justify-center mb-4">
            <Ionicons name="person" size={48} color="#f9a8d4" />
          </View>
          <Text className="text-xl font-bold text-gray-900">{user.fullName}</Text>
          <Text className="text-gray-500 text-sm mt-1">
            {[age ? `${age} yrs` : null, user.gender, user.maritalStatus]
              .filter(Boolean)
              .join(" · ")}
          </Text>

          <View className="flex-row gap-3 mt-5 w-full">
            <Button
              variant="outline"
              icon="heart-outline"
              className="flex-1"
              loading={isLiking}
              onPress={() => addLiked({ _id: id })}
            >
              Like
            </Button>

            {canViewContact ? (
              <Button
                icon="lock-open-outline"
                className="flex-1"
                loading={isUnlocking}
                onPress={() => unlockProfile({ _id: id })}
              >
                Unlock
              </Button>
            ) : (
              <Button variant="outline" icon="lock-closed-outline" className="flex-1" disabled>
                Upgrade to unlock
              </Button>
            )}
          </View>
        </View>

        {/* Personal */}
        <Section title="Personal Details">
          <InfoRow label="Date of Birth" value={user.dob ? new Date(user.dob).toLocaleDateString() : null} />
          <InfoRow label="Has Disability" value={user.hasDisability} />
        </Section>

        {/* Professional */}
        {user.proffessionalDetails && (
          <Section title="Professional Details">
            <InfoRow label="Qualification" value={user.proffessionalDetails.highestQualification} />
            <InfoRow label="Qualifications" value={user.proffessionalDetails.qualifications} />
            <InfoRow label="Sector" value={user.proffessionalDetails.sector} />
            <InfoRow label="Profession" value={user.proffessionalDetails.profession} />
            <InfoRow label="Company" value={user.proffessionalDetails.companyName} />
            <InfoRow label="Location" value={user.proffessionalDetails.companyLocation} />
            <InfoRow label="Salary" value={user.proffessionalDetails.salary ? `₹${user.proffessionalDetails.salary.toLocaleString()}` : null} />
          </Section>
        )}

        {/* Family */}
        {user.familyDetails && (
          <Section title="Family Details">
            <InfoRow label="Father" value={user.familyDetails.fatherName} />
            <InfoRow label="Father alive" value={user.familyDetails.isFatherAlive} />
            <InfoRow label="Mother" value={user.familyDetails.motherName} />
            <InfoRow label="Mother alive" value={user.familyDetails.isMotherAlive} />
            <InfoRow label="Brothers" value={user.familyDetails.noOfBrothers} />
            <InfoRow label="Sisters" value={user.familyDetails.noOfSisters} />
            <InfoRow label="Birth order" value={user.familyDetails.birthOrder} />
          </Section>
        )}

        {/* Other */}
        {user.otherDetails && (
          <Section title="Other Details">
            <InfoRow label="Caste" value={user.otherDetails.caste} />
            <InfoRow label="Sub Caste" value={user.otherDetails.subCaste} />
            <InfoRow label="Religion" value={user.otherDetails.religion} />
            <InfoRow label="Mother Tongue" value={user.otherDetails.motherTongue} />
            <InfoRow label="Height" value={user.otherDetails.height} />
            <InfoRow label="Complexion" value={user.otherDetails.color} />
            <InfoRow label="House Type" value={user.otherDetails.houseType} />
          </Section>
        )}

        {/* Horoscope */}
        {user.vedicHoroscope && (
          <Section title="Horoscope">
            <InfoRow label="Nakshatra" value={user.vedicHoroscope.nakshatra} />
            <InfoRow label="Rasi" value={user.vedicHoroscope.rasi} />
            <InfoRow label="Lagna" value={user.vedicHoroscope.lagna} />
            <InfoRow label="Dasha Period" value={user.vedicHoroscope.dashaPeriod} />
            <InfoRow label="Dosham" value={user.vedicHoroscope.dosham} />
          </Section>
        )}

        {/* Partner Preferences */}
        {user.partnerPreferences && (
          <Section title="Partner Preferences">
            <InfoRow label="Age" value={user.partnerPreferences.minAge && user.partnerPreferences.maxAge ? `${user.partnerPreferences.minAge}–${user.partnerPreferences.maxAge} yrs` : null} />
            <InfoRow label="Caste" value={user.partnerPreferences.caste} />
            <InfoRow label="Religion" value={user.partnerPreferences.religion} />
            <InfoRow label="Mother Tongue" value={user.partnerPreferences.motherTongue} />
            <InfoRow label="Profession" value={user.partnerPreferences.profession} />
            <InfoRow label="Min Salary" value={user.partnerPreferences.minSalary ? `₹${user.partnerPreferences.minSalary.toLocaleString()}` : null} />
            <InfoRow label="Location" value={user.partnerPreferences.location} />
            <InfoRow label="Expectation" value={user.partnerPreferences.expectation} />
          </Section>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
