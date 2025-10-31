// C:\Users\MMC\Desktop\admin-panel\src\lib\auth.ts
"use client";

export const TOKEN_KEY = "ti_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthed(): boolean {
  return !!getToken();
}

// (Optional) Attach to axios global header
export function attachAuthHeader(axiosInstance: any) {
  try {
    const t = getToken();
    if (t) {
      axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    } else {
      delete axiosInstance.defaults.headers.common["Authorization"];
    }
  } catch {}
}
