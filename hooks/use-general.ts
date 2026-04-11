import { useQuery } from "@tanstack/react-query"

import { getStatics } from "@/actions/general"

import type { SelectOption } from "@/components/ui/select"

type staticsNameT = "castes" | "casteMap" | "educationLevels" | "professions" | "languages" | "religions" | "sectors" | "nakshatra" | "raasi"

export function useStaticsVersion() {
  return useQuery({
    queryKey: ["statics", "latest.json"],
    queryFn: () => getStatics("latest.json"),
  })
}

export function useStatics(name: staticsNameT) {
  const { data } = useStaticsVersion()

  return useQuery<string[]>({
    queryKey: ["statics", name],
    // @ts-ignore
    queryFn: () => getStatics(data?.[name]),
    enabled: !!name && !!data,
  })
}

export function useStaticsAsOptions(name: staticsNameT): SelectOption[] {
  const { data = [] } = useStatics(name)
  return data.map((v) => ({ label: v, value: v }))
}
