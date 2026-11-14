import { useStaticsTranslations, type staticsNameT } from "@/hooks/use-general"
import { useLocale } from "@/lib/i18n"
import { translateListValue } from "@/utils/list-translations"

export function useTranslatedValue(value: string | undefined | null, listName: staticsNameT) {
  const locale = useLocale()
  const { data: map } = useStaticsTranslations(listName)
  return value ? translateListValue(map, value, locale) : value
}
