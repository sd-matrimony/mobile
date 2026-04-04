import * as SecureStore from "expo-secure-store";

import { tokenKeys } from "./enums";

export function getToken(): string | null {
  return SecureStore.getItem(tokenKeys.accessToken);
}

export async function getTokenAsync(): Promise<string | null> {
  return SecureStore.getItemAsync(tokenKeys.accessToken);
}

export function setToken(token: string): void {
  SecureStore.setItem(tokenKeys.accessToken, token);
}

export function setRefreshToken(token: string): void {
  SecureStore.setItem(tokenKeys.refreshToken, token);
}

export function getRefreshToken(): string | null {
  return SecureStore.getItem(tokenKeys.refreshToken);
}

export function removeTokens(): void {
  SecureStore.deleteItemAsync(tokenKeys.accessToken);
  SecureStore.deleteItemAsync(tokenKeys.refreshToken);
}
