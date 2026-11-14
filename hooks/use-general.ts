import { useQuery } from "@tanstack/react-query"

import { getStatics, getStaticsMap, getStaticsVersion } from "@/actions/general"
import { useLocale } from "@/lib/i18n"
import { translateListValue } from "@/utils/list-translations"

import type { SelectOption } from "@/components/ui/select"

export type staticsNameT = "castes" | "casteMap" | "subCastes" | "educationLevels" | "professions" | "languages" | "religions" | "sectors" | "nakshatra" | "raasi"

export function useStaticsVersion() {
  return useQuery({
    queryKey: ["statics", "latest.json"],
    queryFn: getStaticsVersion,
  })
}

export function useStatics(name: staticsNameT) {
  const { data } = useStaticsVersion()
  const path = data?.[name]

  return useQuery<string[]>({
    queryKey: ["statics", name],
    queryFn: () => getStatics(path as string),
    enabled: !!name && typeof path === "string",
  })
}

export function useStaticsTranslations(name: staticsNameT | undefined) {
  const locale = useLocale()
  const { data } = useStaticsVersion()
  const path = name ? data?.translations?.[locale]?.[name] : undefined

  return useQuery<Record<string, string>>({
    queryKey: ["statics", "translations", locale, name],
    queryFn: () => getStaticsMap(path as string),
    enabled: !!name && !!path && locale !== "en",
  })
}

export function useStaticsAsOptions(name: staticsNameT): SelectOption[] {
  const locale = useLocale()
  const { data = [] } = useStatics(name)
  const { data: map } = useStaticsTranslations(name)
  return data.map((v) => ({ label: translateListValue(map, v, locale), value: v }))
}
