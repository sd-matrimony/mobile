import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import {
  addLiked, getLikesList, getMatches, getUserDetails, removeLiked,
  addImages, updateProfile, getPartnerPreferences, getUnlockedProfiles,
  unlockProfile, getCurrentPlan,
} from "@/actions";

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

export function useLikesList(type: "liked" | "disliked") {
  const limit = 50;

  return useInfiniteQuery<Partial<userT>[], Error, Partial<userT>[]>({
    queryKey: ["likes-list", type],
    queryFn: ({ pageParam }) =>
      getLikesList({
        skip: ((pageParam as number) || 0) * limit,
        limit,
        type,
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (_res: unknown, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["user-details", variables._id] });
      Alert.alert("Success", "Profile updated successfully");
    },
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to update profile");
    },
  });
}

export function useAddImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addImages,
    onSuccess: (_res: unknown, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["user-details", variables._id] });
      Alert.alert("Success", "Images updated successfully");
    },
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to update images");
    },
  });
}

export function useAddLiked() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addLiked,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes-list", "liked"] });
      queryClient.invalidateQueries({ queryKey: ["user-list", "approved"] });
    },
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to add to liked list");
    },
  });
}

export function useRemoveLiked() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeLiked,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes-list", "liked"] });
      queryClient.invalidateQueries({ queryKey: ["user-list", "approved"] });
    },
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to remove from liked list");
    },
  });
}

export function useUnlockProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unlockProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["unlocked-profiles"] });
      Alert.alert("Success", "Profile unlocked");
    },
    onError: (error: Error) => {
      Alert.alert("Failed", error?.message || "Failed to unlock profile");
    },
  });
}
