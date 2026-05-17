import { API_BASE_URL } from "@/lib/api";
import type { Category } from "@/lib/types";
import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import CategoriesStrip from "@/components/CategoriesStrip";
import CategoriesShowcase from "@/components/CategoriesShowcase";

export const revalidate = 120;

async function fetchCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data)) return data as Category[];
    return (data?.categories ?? data?.data ?? []) as Category[];
  } catch {
    return [];
  }
}

export default async function CategoriesIndexPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const categories = await fetchCategories();

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Page header */}
      <section className="relative text-center mb-10 animate-fade-up">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-6 h-40 bg-gradient-to-b from-[var(--brand-purple-700)]/10 to-transparent blur-2xl"
        />
        <span className="relative inline-block text-xs font-bold tracking-[0.25em] uppercase text-[var(--brand-purple-700)]/80">
          {t.brand}
        </span>
        <h1 className="relative mt-2 text-3xl md:text-4xl font-extrabold text-gradient-brand">
          {t.shop_by_category}
        </h1>
        <div className="relative mx-auto mt-3 h-1 w-24 rounded-full bg-gradient-to-r from-[var(--brand-purple-700)] via-[var(--brand-yellow)] to-[var(--brand-purple-700)]" />
        <p className="relative mt-3 text-sm md:text-base text-gray-500 max-w-xl mx-auto">
          {t.tagline}
        </p>
      </section>

      {categories.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg font-semibold mb-2">{t.could_not_load}</p>
          <p className="text-sm">{t.check_cors}</p>
        </div>
      ) : (
        <>
          <section className="animate-fade-up">
            <CategoriesStrip categories={categories} locale={locale} />
          </section>

          <CategoriesShowcase categories={categories} locale={locale} />
        </>
      )}
    </main>
  );
}
