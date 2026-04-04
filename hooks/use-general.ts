import { useQuery } from "@tanstack/react-query";

import { getStatics } from "@/actions/general";
import type { SelectOption } from "@/components/ui/select";

export function useStatics(name: string) {
  return useQuery<string[]>({
    queryKey: ["statics", name],
    queryFn: () => getStatics(name),
    staleTime: Infinity,
  });
}

export function useStaticsAsOptions(name: string): SelectOption[] {
  const { data = [] } = useStatics(name);
  return data.map((v) => ({ label: v, value: v }));
}
