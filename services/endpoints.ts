export const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";

export const endPoints = {
  register: "/account/register",
  login: "/account/login",
  getAccessToken: "/account/access-token",
  forgotPass: "/account/forgot-pass",
  resetPass: "/account/reset-pass",
  registerImage: "/account/register-image",
  checkApprovalStatus: "/account/check-approval-status",
  logout: "/account/logout",
  userDetailsMini: "/account/user-deatils-mini",
  resendVerifyEmail: "/account/resend-verify-email",
  updatePassword: "/account/password",
  verifyAccount: "/account/verify",
  updateMobile: "/account/mobile",
  updateEmail: "/account/email",
  exists: "/account/exists",

  static: "/static",

  getMatches: "/user/matches",
  getLikesList: "/user/likes-list",
  getUserDetails: "/user/profile",
  getPartnerPreferences: "/user/partner-preferences",
  getCurrentPlan: "/user/current-plan",
  addLiked: "/user/addliked",
  removeLiked: "/user/removeliked",
  updateProfile: "/user/profile",
  addImages: "/user/images",
  deleteImage: "/user/image",
  unlockProfile: "/user/unlock",
  getUnlockedProfiles: "/user/unlocked",

  createOrder: "/payment/create-order",
  verifyPayment: "/payment/verify",
};
