// Wrappers around the Flutter `track_order.dart` + `order_details.dart` endpoints.
import { API_BASE_URL } from "@/lib/api";
import {
  fetchDeliveryAreas,
  localizedAreaName,
  type DeliveryArea,
} from "@/lib/checkout-api";
import type { Locale } from "@/i18n/dictionaries";

export type OrderProductData = {
  id: number;
  name_ar?: string;
  name_en?: string;
  name_he?: string;
  image?: string | null;
};

export type OrderProductColor = {
  color?: string;
} | null;

export type OrderProduct = {
  id: number;
  order_id: number;
  product_id: number;
  qty: number;
  price: number;
  sum_all: number;
  product_image: string;
  selected_size: string;
  selected_color: string | number | null;
  product_color?: OrderProductColor;
  is_gift: boolean;
  product_data: OrderProductData[];
};

export type OrderStatus =
  | "pending"
  | "in_progress"
  | "done"
  | "cancelled"
  | string;

export type OrderItem = {
  id: number;
  code: string;
  status: OrderStatus;
  customer_name: string;
  phone?: string | null;
  note: string;
  city: string;
  geoarea: string;
  area: string;
  near: string;
  created_at?: string | null;
  updated_at?: string | null;
  delivery_price: string;
  total: string;
  sum: string;
  redeemed_points: string;
  redeemed_discount: string;
  tier_discount: string;
  delivery_discount: string;
  products: OrderProduct[];
};

function toNum(v: unknown, fallback = 0): number {
  if (v == null) return fallback;
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : fallback;
}

function toStr(v: unknown, fallback = ""): string {
  if (v == null) return fallback;
  return String(v);
}

function toBool(v: unknown): boolean {
  if (v === true || v === 1 || v === "1") return true;
  if (typeof v === "string") return v.toLowerCase() === "true";
  return false;
}

function parseProduct(raw: unknown): OrderProduct {
  const j = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  let productData: OrderProductData[] = [];
  if (Array.isArray(j.product_data)) {
    productData = (j.product_data as unknown[])
      .filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
      .map((p) => ({
        id: toNum(p.id),
        name_ar: (p.name_ar as string) ?? "",
        name_en: (p.name_en as string) ?? "",
        name_he: (p.name_he as string) ?? "",
        image: (p.image as string) ?? null,
      }));
  } else if (j.product && typeof j.product === "object") {
    const p = j.product as Record<string, unknown>;
    productData = [
      {
        id: toNum(p.id),
        name_ar: (p.name_ar as string) ?? "",
        name_en: (p.name_en as string) ?? "",
        name_he: (p.name_he as string) ?? "",
        image: (p.image as string) ?? null,
      },
    ];
  }

  return {
    id: toNum(j.id),
    order_id: toNum(j.order_id),
    product_id: toNum(j.product_id),
    qty: toNum(j.qty),
    price: toNum(j.price),
    sum_all: toNum(j.sum_all),
    product_image:
      toStr(j.product_image) ||
      "https://ozon.ps/admin/storage/Products/CR2nSJ7i9exCFQuG52loWuLUSsBhSYHBp9faerqz.png",
    selected_size: toStr(j.selected_size),
    selected_color: (j.selected_color as string | number | null) ?? null,
    product_color: (j.product_color as OrderProductColor) ?? null,
    is_gift: toBool(j.is_gift),
    product_data: productData,
  };
}

function parseOrder(raw: unknown): OrderItem {
  const j = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const productsRaw =
    (Array.isArray(j.products)
      ? (j.products as unknown[])
      : Array.isArray(j.order_details)
      ? (j.order_details as unknown[])
      : []) ?? [];

  return {
    id: toNum(j.id),
    code: toStr(j.code),
    status: toStr(j.status, "pending"),
    customer_name: toStr(j.customer_name),
    phone: (j.phone as string) ?? "",
    note: toStr(j.note),
    city: toStr(j.city),
    geoarea: toStr(j.geoarea),
    area: toStr(j.area),
    near: toStr(j.near),
    created_at: (j.created_at as string) ?? null,
    updated_at: (j.updated_at as string) ?? null,
    delivery_price: toStr(j.delivery_price, "0"),
    total: toStr(j.total, "0"),
    sum: toStr(j.sum, "0"),
    redeemed_points: toStr(j.redeemed_points, "0"),
    redeemed_discount: toStr(j.redeemed_discount, "0"),
    tier_discount: toStr(j.tier_discount, "0"),
    delivery_discount: toStr(j.delivery_discount, "0"),
    products: productsRaw.map((p) => parseProduct(p)),
  };
}

export async function fetchUserOrders(userId: number): Promise<OrderItem[]> {
  const url = `${API_BASE_URL}/get_orders_depend_on_user_id/${userId}?page=1`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load orders (${res.status})`);
  const json = (await res.json()) as unknown;
  if (!json || typeof json !== "object") return [];
  const arr = (json as Record<string, unknown>).orders;
  if (!Array.isArray(arr)) return [];
  return (arr as unknown[]).map((o) => parseOrder(o));
}

export async function fetchOrderById(id: number): Promise<OrderItem | null> {
  const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as unknown;
  if (!json || typeof json !== "object") return null;
  const order = (json as Record<string, unknown>).order;
  if (!order || typeof order !== "object") return null;
  return parseOrder(order);
}

export function statusColor(status: string): {
  bg: string;
  text: string;
  dot: string;
} {
  switch ((status ?? "").trim()) {
    case "pending":
      return { bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-400" };
    case "in_progress":
      return {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        dot: "bg-yellow-500",
      };
    case "done":
      return {
        bg: "bg-green-100",
        text: "text-green-700",
        dot: "bg-green-500",
      };
    case "cancelled":
      return { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-400" };
  }
}

export function statusLabel(status: string, locale: Locale): string {
  const s = (status ?? "").trim();
  const dict: Record<string, Record<Locale, string>> = {
    pending: { ar: "في التجهيز", en: "Pending", he: "תָלוּי וְעוֹמֵד" },
    in_progress: { ar: "في التوصيل", en: "In progress", he: "בְּהִתְקַדֵּם" },
    done: { ar: "تم الاستلام", en: "Done", he: "בוצע" },
    cancelled: { ar: "ملغي", en: "Cancelled", he: "בוטל" },
  };
  if (dict[s]) return dict[s][locale];
  return s || (locale === "ar" ? "غير معروف" : locale === "he" ? "לא ידוע" : "Unknown");
}

export function productLocalizedName(
  p: OrderProductData | undefined,
  locale: Locale
): string {
  if (!p) return "";
  if (locale === "en") return p.name_en || p.name_ar || "";
  if (locale === "he") return p.name_he || p.name_ar || "";
  return p.name_ar || p.name_en || "";
}

// Translate a city/geoarea string by matching against fetched delivery areas.
export async function translateArea(
  raw: string,
  locale: Locale
): Promise<string> {
  const s = (raw ?? "").trim();
  if (!s) return s;
  try {
    const areas = await fetchDeliveryAreas();
    const match = areas.find(
      (a: DeliveryArea) =>
        a.name_ar === s || a.name_en === s || a.name_he === s
    );
    if (match) return localizedAreaName(match, locale);
  } catch {
    // ignore
  }
  return s;
}

export async function loadAreas(): Promise<DeliveryArea[]> {
  try {
    return await fetchDeliveryAreas();
  } catch {
    return [];
  }
}

export function translateAreaSync(
  raw: string,
  areas: DeliveryArea[],
  locale: Locale
): string {
  const s = (raw ?? "").trim();
  if (!s) return s;
  const match = areas.find(
    (a) => a.name_ar === s || a.name_en === s || a.name_he === s
  );
  if (match) return localizedAreaName(match, locale);
  return s;
}

export function moneyFmt(v: number | string): string {
  const n = typeof v === "number" ? v : toNum(v);
  const s = n.toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

export { toNum as orderToNum };
