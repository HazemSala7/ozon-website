// Mirrors the Flutter app's auth endpoints (lib/services/api_service.dart).
// All endpoints are under https://ozon.ps/admin/api by default.
import { API_BASE_URL } from "@/lib/api";

async function postJson<T = Record<string, unknown>>(
  endpoint: string,
  data: Record<string, unknown>
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });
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
        // common Laravel error shapes
        ((body as { message?: string }).message ||
          (body as { error?: string }).error)) ||
      `Request failed (${res.status})`;
    throw new Error(String(msg));
  }
  return body as T;
}

export type LoginResponse = {
  status?: boolean;
  message?: string;
  access_token?: string;
  token_type?: string;
  user?: {
    id: number;
    name?: string;
    phone?: string;
    avatar?: string;
    role_id?: number;
    is_banned?: boolean;
    ban_reason?: string;
    birth_date?: string;
    phone_verified_at?: string;
    show_welcome?: boolean;
    city?: { id?: number; name_ar?: string } | null;
  };
};

export function loginApi(phone: string, password: string) {
  return postJson<LoginResponse>("login", { phone, password });
}

// 3-step signup flow (auth/send-code → auth/verify-code → auth/complete)
export function sendPhoneCode(phone: string) {
  return postJson("auth/send-code", { phone });
}

export function verifyPhoneCode(phone: string, code: string) {
  return postJson("auth/verify-code", { phone, code });
}

export type CompleteSignupBody = {
  phone: string;
  name: string;
  password: string;
  password_confirmation: string;
  email?: string;
  role_id?: number;
  gender?: "male" | "female";
  birth_date?: string;
  country_code?: string;
  governorate_id?: number;
  city_id?: number;
};

export function completeSignup(body: CompleteSignupBody) {
  const payload: Record<string, unknown> = {
    phone: body.phone,
    name: body.name,
    password: body.password,
    password_confirmation: body.password_confirmation,
  };
  if (body.email && body.email.trim())
    payload.email = body.email.trim().toLowerCase();
  if (body.role_id !== undefined) payload.role_id = body.role_id;
  if (body.gender) payload.gender = body.gender;
  if (body.birth_date) payload.birth_date = body.birth_date;
  if (body.country_code) payload.country_code = body.country_code;
  if (body.governorate_id !== undefined)
    payload.governorate_id = body.governorate_id;
  if (body.city_id !== undefined) payload.city_id = body.city_id;
  return postJson<LoginResponse>("auth/complete", payload);
}
