import { useState } from "react"
import { Image, Modal, Pressable, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router, type Href } from "expo-router"

import { useUserDetailsMini, useLogout } from "@/hooks/use-account"
import { useTranslations } from "@/lib/i18n"

import { LanguageSwitcher } from "./language-switcher"

const logo = require("@/assets/images/logo.webp")

type navLinkT = {
  icon: keyof typeof Ionicons.glyphMap
  labelKey: string
  href: Href
}

const navLinks: navLinkT[] = [
  { icon: "heart-outline", labelKey: "nav.matches", href: "/(user)" },
  { icon: "heart-outline", labelKey: "shared.navbar.liked", href: "/(user)/liked" },
  { icon: "lock-open-outline", labelKey: "shared.navbar.unlocked", href: "/(user)/unlocked" },
  { icon: "eye-off-outline", labelKey: "shared.navbar.hidden", href: "/(user)/hidden" },
  { icon: "settings-outline", labelKey: "shared.navbar.account", href: "/(user)/account" },
]

function ProfileSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTranslations()
  const { data: user } = useUserDetailsMini()
  const { mutate: logout } = useLogout()

  function handleLogout() {
    onClose()
    logout()
  }

  function handleNav(href: Href) {
    onClose()
    router.push(href)
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={onClose} />
      <View style={{ backgroundColor: "#ffffff", borderTopLeftRadius: 20, borderTopRightRadius: 20, boxShadow: "0 -4px 20px rgba(0,0,0,0.1)" }}>
        <View className="px-5 pt-5 pb-4 border-b border-gray-100">
          <View className="w-12 h-12 rounded-full bg-pink-500 items-center justify-center mb-3">
            <Text className="text-white text-xl font-bold">
              {user?.fullName?.[0]?.toUpperCase() ?? "?"}
            </Text>
          </View>
          <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
            {user?.fullName ?? "—"}
          </Text>
          {!!user?.email && (
            <Text className="text-sm text-gray-500 mt-0.5" numberOfLines={1}>{user.email}</Text>
          )}
          {!!user?.contactDetails?.mobile && (
            <Text className="text-sm text-gray-400 mt-0.5">{user.contactDetails.mobile}</Text>
          )}
        </View>

        <View className="px-2 py-2">
          <Pressable
            className="flex-row items-center gap-3 px-3 py-3.5 rounded-xl active:bg-gray-50"
            onPress={() => { if (user?._id) handleNav(`/(user)/profile/${user._id}`) }}
          >
            <Ionicons name="person-outline" size={20} color="#6b7280" />
            <Text className="text-sm text-gray-700">{t("shared.navbar.profile")}</Text>
          </Pressable>

          {navLinks.map(link => (
            <Pressable
              key={link.labelKey}
              className="flex-row items-center gap-3 px-3 py-3.5 rounded-xl active:bg-gray-50"
              onPress={() => handleNav(link.href)}
            >
              <Ionicons name={link.icon} size={20} color="#6b7280" />
              <Text className="text-sm text-gray-700">{t(link.labelKey)}</Text>
            </Pressable>
          ))}

          <View className="flex-row items-center justify-between px-3 py-3">
            <Text className="text-sm text-gray-700">{t("common.language")}</Text>
            <LanguageSwitcher />
          </View>

          <View className="h-px bg-gray-100 mx-3 my-1" />

          <Pressable
            className="flex-row items-center gap-3 px-3 py-3.5 rounded-xl active:bg-gray-50"
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            <Text className="text-sm text-red-500">{t("shared.navbar.logout")}</Text>
          </Pressable>
        </View>

        <View className="pb-6" />
      </View>
    </Modal>
  )
}

type AppHeaderProps = {
  onFilterPress?: () => void
  filterActive?: boolean
}

export function AppHeader({ onFilterPress, filterActive }: AppHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const { data: user } = useUserDetailsMini()

  return (
    <>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <Image source={logo} style={{ width: 32, height: 32 }} resizeMode="contain" />
        <Text className="text-lg font-bold text-pink-500 ml-2 tracking-wide">SDM</Text>

        <View className="flex-1" />

        {!!onFilterPress && (
          <Pressable onPress={onFilterPress} className="mr-3 relative">
            <Ionicons name="options-outline" size={22} color={filterActive ? "#ec4899" : "#6b7280"} />
            {filterActive && (
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-pink-500" />
            )}
          </Pressable>
        )}

        <Pressable
          onPress={() => setProfileOpen(true)}
          className="w-8 h-8 rounded-full bg-pink-500 items-center justify-center"
        >
          <Text className="text-white text-sm font-bold">
            {user?.fullName?.[0]?.toUpperCase() ?? "?"}
          </Text>
        </Pressable>
      </View>

      <ProfileSheet
        visible={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
    </>
  )
}
