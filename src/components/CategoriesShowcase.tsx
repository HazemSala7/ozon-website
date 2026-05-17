import Link from "next/link";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import {
  unwrapProducts,
  pickLocalized,
  type Category,
  type PaginatedProducts,
  type Product,
} from "@/lib/types";
import { getDict, type Locale } from "@/i18n/dictionaries";
import ProductCard from "@/components/ProductCard";
import RevealOnScroll from "@/components/RevealOnScroll";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

type CategoryProductsResponse = {
  products?: PaginatedProducts;
  category?: Category;
};

async function fetchCategoryProducts(id: number | string): Promise<Product[]> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/get_product_by_category_id/${id}?page=1`,
      { headers: { Accept: "application/json" }, next: { revalidate: 120 } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as CategoryProductsResponse;
    return unwrapProducts(data.products).slice(0, 8);
  } catch {
    return [];
  }
}

export default async function CategoriesShowcase({
  categories,
  locale = "ar",
}: {
  categories: Category[];
  locale?: Locale;
}) {
  if (!categories?.length) return null;
  const t = getDict(locale);

  // Fetch products for every category in parallel.
  const productLists = await Promise.all(
    categories.map((c) => fetchCategoryProducts(c.id))
  );

  // Build [category, products] tuples, keeping only categories that returned products.
  const sections = categories
    .map((c, i) => ({ category: c, products: productLists[i] }))
    .filter((s) => s.products.length > 0);

  if (sections.length === 0) return null;

  const ArrowEnd = locale === "en" ? FiArrowRight : FiArrowLeft;

  return (
    <div className="mt-16 space-y-14">
      <RevealOnScroll>
        <div className="text-center">
          <span className="inline-block text-xs font-bold tracking-[0.25em] uppercase text-[var(--brand-purple-700)]/80">
            {t.brand}
          </span>
          <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-gradient-brand">
            {t.shop_by_category}
          </h2>
          <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-gradient-to-r from-[var(--brand-purple-700)] via-[var(--brand-yellow)] to-[var(--brand-purple-700)]" />
        </div>
      </RevealOnScroll>

      {sections.map(({ category, products }, idx) => {
        const name =
          pickLocalized(category as Record<string, unknown>, "name", locale) ||
          `#${category.id}`;
        const img = resolveImageUrl(category.image);
        const href = `/categories/${category.id}`;
        // Alternate accent direction subtly per row for a "magazine" feel
        const accent = idx % 2 === 0 ? "from-[var(--brand-purple-700)]/10" : "from-[var(--brand-yellow)]/10";

        return (
          <RevealOnScroll key={category.id}>
            <section className="relative">
              {/* Soft decorative glow */}
              <div
                aria-hidden
                className={`pointer-events-none absolute -top-10 inset-x-0 h-40 bg-gradient-to-b ${accent} to-transparent blur-2xl opacity-70`}
              />

              {/* Section header */}
              <div className="relative flex items-center justify-between gap-4 mb-5">
                <Link href={href} className="flex items-center gap-3 group min-w-0">
                  {img && (
                    <span className="relative shrink-0">
                      <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[var(--brand-purple-700)] via-[var(--brand-yellow)] to-[var(--brand-purple-700)] opacity-70 blur-sm group-hover:opacity-100 transition" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={name}
                        className="relative w-12 h-12 md:w-14 md:h-14 rounded-full object-cover bg-white border-2 border-white shadow-md"
                      />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="section-accent text-xl md:text-2xl font-extrabold text-[var(--brand-purple-900)] truncate">
                      {name}
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5 line-clamp-1">
                      {products.length} {t.products}
                    </p>
                  </div>
                </Link>

                <Link
                  href={href}
                  className="group hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-purple-700)] hover:text-[var(--brand-purple-900)] transition shrink-0"
                >
                  <span>{t.see_all}</span>
                  <ArrowEnd
                    className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1"
                    size={16}
                  />
                </Link>
              </div>

              {/* Responsive product grid — 2 cols on mobile, more on larger screens */}
              <div className="relative">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 stagger">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} locale={locale} />
                  ))}
                </div>
              </div>

              {/* Mobile see-all */}
              <div className="mt-4 sm:hidden">
                <Link
                  href={href}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-purple-700)]"
                >
                  <span>{t.see_all}</span>
                  <ArrowEnd size={16} />
                </Link>
              </div>
            </section>
          </RevealOnScroll>
        );
      })}
    </div>
  );
}
