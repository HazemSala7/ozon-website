export type Product = {
  id: number;
  title?: string;
  title_ar?: string;
  title_en?: string;
  title_he?: string;
  name?: string;
  name_ar?: string;
  name_en?: string;
  name_he?: string;
  image?: string;
  images?: Array<{ url?: string; image_url?: string } | string>;
  price_nis?: number | string;
  price_nis_discount?: number | string;
  discount_percentage?: number | string;
  [key: string]: unknown;
};

export type Category = {
  id: number;
  name?: string;
  name_ar?: string;
  name_en?: string;
  name_he?: string;
  image?: string;
  [key: string]: unknown;
};

export type Slider = {
  id: number;
  image?: string;
  url?: string;
  [key: string]: unknown;
};

export type HomepageResponse = {
  sliders?: Slider[];
  sliders2?: Slider[];
  categories?: Category[];
  brands?: unknown[];
  latest_products?: PaginatedProducts | Product[];
  best_products?: PaginatedProducts | Product[];
  special_products?: PaginatedProducts | Product[];
  [key: string]: unknown;
};

export type PaginatedProducts = {
  data?: Product[];
  products?: Product[];
  current_page?: number;
  last_page?: number;
};

export function unwrapProducts(
  src: PaginatedProducts | Product[] | undefined | null
): Product[] {
  if (!src) return [];
  if (Array.isArray(src)) return src;
  if (Array.isArray(src.data)) return src.data;
  if (Array.isArray(src.products)) return src.products;
  return [];
}

export function pickLocalized(
  obj: Record<string, unknown> | null | undefined,
  base: string,
  locale: "ar" | "en" | "he" = "ar"
): string {
  if (!obj) return "";
  const order: Array<string> = [
    `${base}_${locale}`,
    `${base}_ar`,
    `${base}_en`,
    `${base}_he`,
    base,
  ];
  for (const key of order) {
    const v = obj[key];
    if (typeof v === "string" && v.trim()) return v;
  }
  return "";
}

/** Extract the primary image URL from a product, supporting all known API shapes. */
export function pickProductImage(product: Product | Record<string, unknown>): string {
  const p = product as Record<string, unknown>;

  // 1) images: [{ url }] — primary shape used by Flutter app
  const images = p["images"];
  if (Array.isArray(images) && images.length > 0) {
    const first = images[0];
    if (typeof first === "string" && first) return first;
    if (first && typeof first === "object") {
      const f = first as Record<string, unknown>;
      const u = (f["url"] ?? f["image_url"] ?? f["image"]) as string | undefined;
      if (u) return u;
    }
  }

  // 2) single fields
  const single =
    (p["image"] as string | undefined) ??
    (p["image_url"] as string | undefined) ??
    (p["thumbnail"] as string | undefined);
  return single ?? "";
}
