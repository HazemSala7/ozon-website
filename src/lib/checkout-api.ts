// Mirrors lib/services/delivery_area_store.dart + payment_confirm.dart helpers.
import { API_BASE_URL } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

export type DeliveryArea = {
  id: number;
  name_ar: string;
  name_en: string;
  name_he: string;
  delivery_price: number;
  delivery_time?: string | null;
};

export function localizedAreaName(a: DeliveryArea, locale: Locale): string {
  if (locale === "en") return a.name_en || a.name_ar;
  if (locale === "he") return a.name_he || a.name_ar;
  return a.name_ar;
}

export async function fetchDeliveryAreas(): Promise<DeliveryArea[]> {
  const res = await fetch(
    `${API_BASE_URL}/control-panel/delivery-areas-all`,
    { headers: { Accept: "application/json" } }
  );
  if (!res.ok) throw new Error(`Failed (${res.status})`);
  const j = (await res.json()) as { data?: DeliveryArea[] };
  return (j.data || []).map((a) => ({
    ...a,
    delivery_price: Number(a.delivery_price ?? 0),
  }));
}

export type CouponCheckResult = {
  ok: boolean;
  discount_amount?: number;
  has_free_delivery?: boolean;
  message?: string;
};

export async function checkCoupon(params: {
  code: string;
  userId: number | string;
  subtotal: number;
  productIds: Array<number | string>;
}): Promise<CouponCheckResult> {
  const q = new URLSearchParams({
    user_id: String(params.userId ?? 0),
    subtotal: params.subtotal.toFixed(2),
    product_ids: params.productIds.join(","),
  });
  const url = `${API_BASE_URL}/copons/check/${encodeURIComponent(
    params.code
  )}?${q.toString()}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    return { ok: false, message: `Failed (${res.status})` };
  }
  const j = (await res.json()) as CouponCheckResult;
  return {
    ok: !!j.ok,
    discount_amount: Number(j.discount_amount ?? 0),
    has_free_delivery: !!j.has_free_delivery,
    message: j.message,
  };
}
