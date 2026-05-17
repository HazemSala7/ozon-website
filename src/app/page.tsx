import { API_BASE_URL } from "@/lib/api";
import { unwrapProducts, type HomepageResponse } from "@/lib/types";
import HeroSlider from "@/components/HeroSlider";
import CategoriesStrip from "@/components/CategoriesStrip";
import ProductCard from "@/components/ProductCard";
import SectionTitle from "@/components/SectionTitle";
import FeatureStrip from "@/components/FeatureStrip";
import CategoriesShowcase from "@/components/CategoriesShowcase";
import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";

export const revalidate = 60;

async function getHomepage(): Promise<HomepageResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/homepage?per_page=20`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return {};
    return (await res.json()) as HomepageResponse;
  } catch {
    return {};
  }
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const data = await getHomepage();

  const sliders = data.sliders ?? [];
  const categories = data.categories ?? [];
  const latest = unwrapProducts(data.latest_products);
  const best = unwrapProducts(data.best_products);
  const special = unwrapProducts(data.special_products);

  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      <section className="animate-fade-up">
        <HeroSlider slides={sliders} />
      </section>

      <FeatureStrip locale={locale} />

      <section className="animate-fade-up">
        <SectionTitle title={t.categories} href="/categories" seeAllLabel={t.see_all} />
        <CategoriesStrip categories={categories} locale={locale} />
      </section>

      {special.length > 0 && (
        <section className="animate-fade-up">
          <SectionTitle title={t.special_offers} href="/categories" seeAllLabel={t.see_all} />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6 stagger">
            {special.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {best.length > 0 && (
        <section className="animate-fade-up">
          <SectionTitle title={t.best_sellers} seeAllLabel={t.see_all} />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6 stagger">
            {best.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {latest.length > 0 && (
        <section className="animate-fade-up">
          <SectionTitle title={t.latest_products} seeAllLabel={t.see_all} />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6 stagger">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {sliders.length === 0 && categories.length === 0 && latest.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg font-semibold mb-2">{t.could_not_load}</p>
          <p className="text-sm">{t.check_cors}</p>
        </div>
      )}

      {/* Browse-by-category showcase (lazy reveals on scroll) */}
      <CategoriesShowcase categories={categories} locale={locale} />
    </main>
  );
}
