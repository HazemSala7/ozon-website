import Link from "next/link";
import { FiTruck, FiShield, FiRefreshCw, FiCheckCircle } from "react-icons/fi";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import { getDisplayPrice, getOldPrice, hasDiscount, formatNis } from "@/lib/price";
import { pickLocalized, type Product, type Category } from "@/lib/types";
import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import ProductCardActions from "@/components/ProductCardActions";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

type ProductLabel = { id: number; text?: string; icon?: string | null };
type ProductEnvelope = {
  product?: Product & {
    categories?: Category[];
    product_labels?: ProductLabel[];
    free_delivery?: string | boolean;
    is_special?: string | boolean;
    is_offer?: string | boolean;
    discount_percentage?: string | number;
  };
  related_product?: Product[];
  related_products?: Product[];
};

function asBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes";
}

async function fetchProductEnvelope(id: string): Promise<ProductEnvelope | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as ProductEnvelope;
  } catch {
    return null;
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();
  const t = getDict(locale);
  const envelope = await fetchProductEnvelope(id);
  const product = envelope?.product;

  if (!product) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-20 text-center animate-fade-up">
        <p className="text-xl font-bold text-gray-700">{t.product_not_found}</p>
        <Link
          href="/"
          className="inline-block mt-6 px-5 py-2 rounded-full bg-[var(--brand-purple-700)] text-white font-semibold"
        >
          {t.back}
        </Link>
      </main>
    );
  }

  const p = product as Record<string, unknown>;
  const name =
    pickLocalized(p, "name", locale) ||
    pickLocalized(p, "title", locale) ||
    `#${product.id}`;
  const description = pickLocalized(p, "description", locale);
  const price = getDisplayPrice(p);
  const oldPrice = getOldPrice(p);
  const discount = hasDiscount(p);
  const discountPct = Math.round(Number(product.discount_percentage ?? 0) || 0);

  // Category from envelope's categories[0]
  const category = (product.categories && product.categories[0]) || null;
  const categoryName = category
    ? pickLocalized(category as unknown as Record<string, unknown>, "name", locale) ||
      `#${category.id}`
    : "";
  const categoryId = category?.id ?? null;

  // Images: array of { url } already absolute
  const rawImages =
    (product.images as Array<{ url?: string } | string> | undefined) ?? [];
  const galleryUrls: string[] = rawImages
    .map((it) => {
      if (typeof it === "string") return resolveImageUrl(it);
      return resolveImageUrl(it?.url);
    })
    .filter((u): u is string => !!u);
  if (galleryUrls.length === 0) {
    const fallback = resolveImageUrl(product.image);
    if (fallback) galleryUrls.push(fallback);
  }

  const available = asBool(product.available);
  const freeDelivery = asBool(product.free_delivery);
  const isSpecial = asBool(product.is_special);
  const isOffer = asBool(product.is_offer);

  const labels = (product.product_labels ?? [])
    .map((l) => (l.text ?? "").trim())
    .filter((s) => !!s);

  const related =
    envelope?.related_product ?? envelope?.related_products ?? [];

  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-5 flex flex-wrap gap-1 items-center animate-fade-in">
        <Link href="/" className="hover:text-[var(--brand-purple-700)] transition">
          {t.brand}
        </Link>
        <span className="text-gray-300">/</span>
        {categoryName && categoryId ? (
          <Link
            href={`/categories/${categoryId}`}
            className="hover:text-[var(--brand-purple-700)] transition"
          >
            {categoryName}
          </Link>
        ) : (
          <span>{t.categories}</span>
        )}
        <span className="text-gray-300">/</span>
        <span className="text-gray-700 line-clamp-1">{name}</span>
      </nav>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-up">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          <div className="p-4 md:p-6 md:border-e md:border-gray-100 bg-gradient-to-br from-[#faf5ff] to-white">
            <ProductGallery
              images={galleryUrls}
              alt={name}
              noImageLabel={t.no_image}
            />
          </div>

          <div className="p-5 md:p-8 flex flex-col">
            {/* Category chip + labels */}
            <div className="flex flex-wrap gap-2 mb-3">
              {categoryName && categoryId ? (
                <Link
                  href={`/categories/${categoryId}`}
                  className="text-[11px] font-semibold uppercase tracking-wide px-3 py-1 rounded-full bg-[var(--brand-purple-100,#f3e8ff)] text-[var(--brand-purple-700)] hover:bg-[var(--brand-purple-200,#e9d5ff)] transition"
                >
                  {categoryName}
                </Link>
              ) : null}
              {isSpecial && (
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-[var(--brand-purple-900)] shadow-sm">
                  ★ {locale === "ar" ? "مميز" : locale === "he" ? "מומלץ" : "Featured"}
                </span>
              )}
              {labels.map((lbl, i) => (
                <span
                  key={i}
                  className="text-[11px] font-semibold px-3 py-1 rounded-full bg-rose-100 text-rose-700"
                >
                  {lbl}
                </span>
              ))}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)] leading-tight">
              {name}
            </h1>

            {/* Price block */}
            <div className="mt-5 flex items-end gap-3 flex-wrap">
              <span className="text-3xl md:text-4xl font-extrabold text-gradient-brand">
                {formatNis(price)}
              </span>
              {oldPrice !== null && (
                <span className="text-lg text-gray-400 line-through pb-1">
                  {formatNis(oldPrice)}
                </span>
              )}
              {discount && discountPct > 0 && (
                <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow animate-fade-in">
                  -{discountPct}%
                </span>
              )}
              {discount && discountPct === 0 && (
                <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow">
                  {t.on_sale}
                </span>
              )}
            </div>

            {/* Status chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
                  available
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                <FiCheckCircle size={14} />
                {available ? t.in_stock : t.out_of_stock}
              </span>
              {freeDelivery && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-100 text-blue-700">
                  <FiTruck size={14} />
                  {t.free_delivery}
                </span>
              )}
              {isOffer && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-100 text-amber-800">
                  🔥 {t.on_sale}
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div className="mt-6 max-w-md">
              <ProductCardActions
                productId={product.id}
                name={name}
                image={galleryUrls[0] ?? ""}
                price={price}
                locale={locale}
                size="md"
              />
            </div>

            {/* Trust badges */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-purple-100,#f3e8ff)] text-[var(--brand-purple-700)] grid place-items-center">
                  <FiTruck size={16} />
                </div>
                <p className="text-[11px] font-semibold text-gray-700 leading-tight">
                  {t.fast_shipping_note}
                </p>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-purple-100,#f3e8ff)] text-[var(--brand-purple-700)] grid place-items-center">
                  <FiShield size={16} />
                </div>
                <p className="text-[11px] font-semibold text-gray-700 leading-tight">
                  {t.secure_payment_note}
                </p>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-purple-100,#f3e8ff)] text-[var(--brand-purple-700)] grid place-items-center">
                  <FiRefreshCw size={16} />
                </div>
                <p className="text-[11px] font-semibold text-gray-700 leading-tight">
                  {t.easy_return_note}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description card */}
      {description && (
        <section className="mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm p-5 md:p-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="section-accent text-xl font-extrabold text-[var(--brand-purple-900)]">
              {t.description}
            </h2>
          </div>
          <p className="text-[15px] text-gray-700 leading-loose whitespace-pre-line">
            {description}
          </p>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-10 animate-fade-up">
          <h2 className="section-accent text-xl md:text-2xl font-extrabold text-[var(--brand-purple-900)] mb-5">
            {t.related_products}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 stagger">
            {related.slice(0, 10).map((rp) => (
              <ProductCard key={rp.id} product={rp} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
