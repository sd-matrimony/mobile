import { type InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import {
  addLiked, getLikesList, getMatches, getUserDetails, removeLiked,
  addImages, updateProfile, getPartnerPreferences, getUnlockedProfiles,
  unlockProfile, getCurrentPlan, getHiddenList, hideProfile, unhideProfile,
} from "@/actions";
import { useTranslations } from "@/lib/i18n";

export function useUsersList(filters?: Record<string, unknown>) {
  const limit = 50;

  return useInfiniteQuery<Partial<userT>[], Error, Partial<userT>[]>({
    queryKey: ["user-list", "approved", filters],
    queryFn: ({ pageParam }) =>
      getMatches({
        ...filters,
        limit,
        skip: ((pageParam as number) || 0) * limit,
        approvalStatus: "approved",
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === limit ? pages.length : undefined,
    select: (data) => data?.pages?.flat() as Partial<userT>[],
    enabled: !!filters,
  });
}

export function useLikesList() {
  const limit = 50;

  return useInfiniteQuery<Partial<userT>[], Error, Partial<userT>[]>({
    queryKey: ["likes-list"],
    queryFn: ({ pageParam }) =>
      getLikesList({
        skip: ((pageParam as number) || 0) * limit,
        limit,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === limit ? pages.length : undefined,
    select: (data) => data?.pages?.flat() as Partial<userT>[],
  });
}

export function useHiddenList() {
  const limit = 50;

  return useInfiniteQuery<Partial<userT>[], Error, Partial<userT>[]>({
    queryKey: ["hidden-list"],
    queryFn: ({ pageParam }) =>
      getHiddenList({
        skip: ((pageParam as number) || 0) * limit,
        limit,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === limit ? pages.length : undefined,
    select: (data) => data?.pages?.flat() as Partial<userT>[],
  });
}

export function useUserDetails(_id: string) {
  return useQuery<Partial<userT>>({
    queryKey: ["user-details", _id],
    queryFn: () => getUserDetails(_id),
    enabled: !!_id,
  });
}

export function useUnlockedProfiles() {
  return useQuery<Partial<userT>[]>({
    queryKey: ["unlocked-profiles"],
    queryFn: getUnlockedProfiles,
  });
}

export function useCurrentPlan() {
  return useQuery<currentPlanT & { unlockedCount: number }>({
    queryKey: ["current-plan"],
    queryFn: getCurrentPlan,
  });
}

export function usePartnerPreferences(_id: string) {
  return useQuery<Pick<userT, "partnerPreferences"> & { dob: string }>({
    queryKey: ["partner-preferences", _id],
    queryFn: getPartnerPreferences,
    enabled: !!_id,
  });
}

export function useUpdateProfile() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (_res: unknown, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["user-details", variables._id] });
      Alert.alert(t("profileUpdated"));
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("profileUpdateFailed"));
    },
  });
}

export function useAddImages() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addImages,
    onSuccess: (_res: unknown, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["user-details", variables._id] });
      Alert.alert(t("imagesUpdated"));
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("imagesUpdateFailed"));
    },
  });
}

export function useAddLiked() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addLiked,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes-list"] });
      queryClient.invalidateQueries({ queryKey: ["user-list", "approved"] });
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("addToLikedFailed"));
    },
  });
}

export function useRemoveLiked() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeLiked,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes-list"] });
      queryClient.invalidateQueries({ queryKey: ["user-list", "approved"] });
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("removeFromLikedFailed"));
    },
  });
}

export function useUnlockProfile() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unlockProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["unlocked-profiles"] });
      Alert.alert(t("user.toasts.profileUnlocked"));
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("shared.userProfile.unlock.failedToUnlock"));
    },
  });
}

export function useHideProfile() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hideProfile,
    onMutate: async ({ userId }) => {
      const queryKey = ["user-list", "approved"];
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueriesData<InfiniteData<Partial<userT>[]>>({ queryKey });

      queryClient.setQueriesData<InfiniteData<Partial<userT>[]>>({ queryKey }, (old) => old && {
        ...old,
        pages: old.pages.map((page) => page.filter((user) => user._id !== userId)),
      });

      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hidden-list"] });
      queryClient.invalidateQueries({ queryKey: ["likes-list"] });
      queryClient.invalidateQueries({ queryKey: ["unlocked-profiles"] });
    },
    onError: (error: Error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      Alert.alert(error?.message || t("hideFailed"));
    },
  });
}

export function useUnhideProfile() {
  const t = useTranslations("user.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unhideProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hidden-list"] });
      queryClient.invalidateQueries({ queryKey: ["user-list", "approved"] });
      queryClient.invalidateQueries({ queryKey: ["likes-list"] });
      queryClient.invalidateQueries({ queryKey: ["unlocked-profiles"] });
    },
    onError: (error: Error) => {
      Alert.alert(error?.message || t("unhideFailed"));
    },
  });
}
