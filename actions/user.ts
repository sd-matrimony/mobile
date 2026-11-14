import { sendApiReq, endPoints } from "@/services";

export function getMatches(params: Record<string, unknown>) {
  return sendApiReq<Partial<userT>[]>({
    url: endPoints.getMatches,
    params,
  });
}

export function getLikesList(params: Record<string, unknown>) {
  return sendApiReq<Partial<userT>[]>({
    url: endPoints.getLikesList,
    params,
  });
}

export function getUserDetails(_id: string) {
  return sendApiReq<Partial<userT>>({
    url: `${endPoints.getUserDetails}/${_id}`,
  });
}

export function getPartnerPreferences() {
  return sendApiReq<Pick<userT, "partnerPreferences"> & { dob: string }>({
    url: endPoints.getPartnerPreferences,
  });
}

export function getUnlockedProfiles() {
  return sendApiReq<Partial<userT>[]>({
    url: endPoints.getUnlockedProfiles,
  });
}

export function getCurrentPlan() {
  return sendApiReq<currentPlanT & { unlockedCount: number }>({
    url: endPoints.getCurrentPlan,
  });
}

export function updateProfile(data: unknown) {
  return sendApiReq({
    url: endPoints.updateProfile,
    method: "PUT",
    data,
  });
}

export function addImages(data: FormData) {
  return sendApiReq<{ message: string; urls: string[] }>({
    url: endPoints.addImages,
    method: "PUT",
    data,
  });
}

export function deleteImage(data: { url: string; _id?: string }) {
  return sendApiReq({
    url: endPoints.deleteImage,
    method: "DELETE",
    data,
  });
}

export function addLiked(data: { userId: string }) {
  return sendApiReq({
    url: endPoints.addLiked,
    method: "POST",
    data,
  });
}

export function removeLiked(data: { userId: string }) {
  return sendApiReq({
    url: endPoints.removeLiked,
    method: "POST",
    data,
  });
}

export function getHiddenList(params: { skip: number; limit: number }) {
  return sendApiReq<Partial<userT>[]>({
    url: endPoints.getHiddenList,
    params,
  });
}

export function hideProfile(data: { userId: string }) {
  return sendApiReq({
    url: endPoints.hideProfile,
    method: "POST",
    data,
  });
}

export function unhideProfile(data: { userId: string }) {
  return sendApiReq({
    url: endPoints.unhideProfile,
    method: "POST",
    data,
  });
}

export function unlockProfile(data: { _id: string }) {
  return sendApiReq({
    url: endPoints.unlockProfile,
    method: "POST",
    data,
  });
}
