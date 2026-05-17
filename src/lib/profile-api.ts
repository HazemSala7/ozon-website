// Profile API endpoints — mirror lib/services/api_service.dart
import { API_BASE_URL } from "@/lib/api";

function authHeaders(extra: Record<string, string> = {}) {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem("access_token") ||
        window.localStorage.getItem("token") ||
        ""
      : "";
  const tokenType =
    (typeof window !== "undefined" &&
      window.localStorage.getItem("token_type")) ||
    "Bearer";
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `${tokenType} ${token}` } : {}),
    ...extra,
  };
}

async function parseOrThrow(res: Response) {
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const msg =
      (body &&
        typeof body === "object" &&
        ((body as { message?: string }).message ||
          (body as { error?: string }).error)) ||
      `Request failed (${res.status})`;
    throw new Error(String(msg));
  }
  return body;
}

// ===== Wallet =====
export type WalletSummary = {
  totalPurchases: number;
  tierNameAr: string;
};

export async function fetchWalletByUserId(
  userId: number | string
): Promise<WalletSummary> {
  const res = await fetch(`${API_BASE_URL}/wallet/${userId}`, {
    headers: authHeaders(),
  });
  const j = (await parseOrThrow(res)) as Record<string, unknown> | null;
  const totalPurchases = Number((j && (j["total_purchases"] as number)) ?? 0);
  const tier = (j && (j["tier"] as Record<string, unknown> | null)) || null;
  const tierNameAr = String((tier && (tier["name_ar"] as string)) || "");
  return { totalPurchases, tierNameAr };
}

// ===== Cities =====
export type City = { id: number; name_ar: string; [k: string]: unknown };

export async function fetchCities(): Promise<City[]> {
  const res = await fetch(`${API_BASE_URL}/cities`, {
    headers: { Accept: "application/json" },
  });
  const j = (await parseOrThrow(res)) as { data?: City[] } | null;
  return (j && j.data) || [];
}

// ===== Profile updates =====
export async function updateUserName(name: string) {
  const res = await fetch(`${API_BASE_URL}/profile/update-name`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ name }),
  });
  return parseOrThrow(res);
}

export async function updateUserCity(cityId: number) {
  const res = await fetch(`${API_BASE_URL}/profile/update-city`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ city_id: cityId }),
  });
  return parseOrThrow(res);
}

export async function changePassword(params: {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}) {
  const res = await fetch(`${API_BASE_URL}/change-password`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      current_password: params.currentPassword,
      new_password: params.newPassword,
      new_password_confirmation: params.newPasswordConfirmation,
    }),
  });
  const j = (await parseOrThrow(res)) as { status?: unknown; message?: string };
  const ok = j && (j.status === true || j.status === "true");
  if (!ok) {
    throw new Error(j?.message || "Failed to change password");
  }
  return j;
}

export async function updateAvatar(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("avatar", file);
  const res = await fetch(`${API_BASE_URL}/profile/avatar`, {
    method: "POST",
    headers: authHeaders(), // do not set Content-Type for FormData
    body: fd,
  });
  const j = (await parseOrThrow(res)) as
    | { avatar?: string; user?: { avatar?: string } }
    | null;
  const url = (j && (j.avatar || j.user?.avatar)) || "";
  if (!url) throw new Error("Avatar URL missing from response.");
  return url;
}
