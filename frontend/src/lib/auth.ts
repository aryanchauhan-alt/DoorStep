// Token management utilities for localStorage

export const AUTH_TOKEN_KEY = "uc_access_token";
export const AUTH_REFRESH_KEY = "uc_refresh_token";
export const AUTH_ROLE_KEY = "uc_role";
export const AUTH_USER_ID_KEY = "uc_user_id";
export const AUTH_EMAIL_KEY = "uc_email";
export const AUTH_NAME_KEY = "uc_name";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  role: string;
  userId: string;
  email: string;
  firstName: string;
}

export function saveTokens(tokens: AuthTokens): void {
  localStorage.setItem(AUTH_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(AUTH_REFRESH_KEY, tokens.refreshToken);
  localStorage.setItem(AUTH_ROLE_KEY, tokens.role);
  localStorage.setItem(AUTH_USER_ID_KEY, tokens.userId);
  localStorage.setItem(AUTH_EMAIL_KEY, tokens.email);
  localStorage.setItem(AUTH_NAME_KEY, tokens.firstName);
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_REFRESH_KEY);
}

export function getRole(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_ROLE_KEY);
}

export function getUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_USER_ID_KEY);
}

export function getFirstName(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_NAME_KEY);
}

export function isLoggedIn(): boolean {
  return !!getAccessToken();
}

export function clearTokens(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_REFRESH_KEY);
  localStorage.removeItem(AUTH_ROLE_KEY);
  localStorage.removeItem(AUTH_USER_ID_KEY);
  localStorage.removeItem(AUTH_EMAIL_KEY);
  localStorage.removeItem(AUTH_NAME_KEY);
}
