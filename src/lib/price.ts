/* Helpers ported from lib/pages/home_screen/home_screen.dart */

type AnyProduct = Record<string, unknown> | null | undefined;

const toNum = (v: unknown): number => {
  if (v == null) return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
};

export function getDisplayPrice(product: AnyProduct): number {
  if (!product) return 0;
  const discount = toNum(product["price_nis_discount"]);
  if (discount > 0) return discount;
  return toNum(product["price_nis"]);
}

export function getOldPrice(product: AnyProduct): number | null {
  if (!product) return null;
  const priceNis = toNum(product["price_nis"]);
  const discountPrice = toNum(product["price_nis_discount"]);
  const discountPct = toNum(product["discount_percentage"]);
  if (discountPrice > 0) return priceNis;
  if (discountPct > 0 && discountPct < 100) return priceNis / (1 - discountPct / 100);
  return null;
}

export function hasDiscount(product: AnyProduct): boolean {
  if (!product) return false;
  return toNum(product["price_nis_discount"]) > 0 || toNum(product["discount_percentage"]) > 0;
}

export function formatNis(value: number): string {
  return `₪${value.toFixed(2)}`;
}
