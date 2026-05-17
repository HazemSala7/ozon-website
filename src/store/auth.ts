"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LoginResponse } from "@/lib/auth-api";

export type AuthUser = {
  id?: number | string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  roleId?: number;
  isBanned?: boolean;
  banReason?: string;
  birthDate?: string;
  phoneVerifiedAt?: string;
  cityId?: number;
  cityNameAr?: string;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  tokenType: string | null;
  login: (user: AuthUser, token?: string, tokenType?: string) => void;
  loginFromApi: (resp: LoginResponse) => AuthUser | null;
  logout: () => void;
  isAuthenticated: () => boolean;
};

// Mirror Flutter app's SharedPreferences keys onto window.localStorage so the
// rest of the site (and the axios interceptor in lib/api.ts which reads
// "token") shares the same state.
function syncToLocalStorage(
  user: AuthUser | null,
  token: string | null,
  tokenType: string | null
) {
  if (typeof window === "undefined") return;
  const ls = window.localStorage;
  if (user && token) {
    ls.setItem("token", token);
    ls.setItem("access_token", token);
    if (tokenType) ls.setItem("token_type", tokenType);
    ls.setItem("is_login", "true");
    if (user.id !== undefined && user.id !== null)
      ls.setItem("user_id", String(user.id));
    if (user.roleId !== undefined) ls.setItem("role_id", String(user.roleId));
    if (user.name) ls.setItem("name", user.name);
    if (user.phone) ls.setItem("phone", user.phone);
    if (user.avatar) ls.setItem("avatar", user.avatar);
    if (user.birthDate) ls.setItem("birth_date", user.birthDate);
    if (user.phoneVerifiedAt)
      ls.setItem("phone_verified_at", user.phoneVerifiedAt);
    if (user.cityId !== undefined) ls.setItem("city_id", String(user.cityId));
    if (user.cityNameAr) ls.setItem("city_name_ar", user.cityNameAr);
    if (user.isBanned !== undefined)
      ls.setItem("is_banned", user.isBanned ? "true" : "false");
    if (user.banReason !== undefined) ls.setItem("ban_reason", user.banReason);
  } else {
    [
      "token",
      "access_token",
      "token_type",
      "is_login",
      "user_id",
      "role_id",
      "name",
      "phone",
      "avatar",
      "birth_date",
      "phone_verified_at",
      "city_id",
      "city_name_ar",
      "is_banned",
      "ban_reason",
    ].forEach((k) => ls.removeItem(k));
  }
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      tokenType: null,
      login: (user, token, tokenType) => {
        const t = token ?? null;
        const tt = tokenType ?? (t ? "Bearer" : null);
        syncToLocalStorage(user, t, tt);
        set({ user, token: t, tokenType: tt });
      },
      loginFromApi: (resp) => {
        if (!resp || resp.status !== true || !resp.user) return null;
        const u = resp.user;
        const user: AuthUser = {
          id: u.id,
          name: u.name ?? "",
          phone: u.phone ?? "",
          avatar: u.avatar,
          roleId: u.role_id,
          isBanned: u.is_banned,
          banReason: u.ban_reason,
          birthDate: u.birth_date,
          phoneVerifiedAt: u.phone_verified_at,
          cityId: u.city?.id,
          cityNameAr: u.city?.name_ar,
        };
        const token = resp.access_token ?? null;
        const tokenType =
          resp.token_type && resp.token_type.length > 0
            ? resp.token_type
            : token
            ? "Bearer"
            : null;
        syncToLocalStorage(user, token, tokenType);
        set({ user, token, tokenType });
        return user;
      },
      logout: () => {
        syncToLocalStorage(null, null, null);
        set({ user: null, token: null, tokenType: null });
      },
      isAuthenticated: () => !!get().user,
    }),
    {
      name: "ozon_auth",
      onRehydrateStorage: () => (state) => {
        if (state) syncToLocalStorage(state.user, state.token, state.tokenType);
      },
    }
  )
);
