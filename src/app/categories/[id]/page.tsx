import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { unwrapProducts, pickLocalized, type Category, type PaginatedProducts, type Product } from "@/lib/types";
import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

type CategoryProductsResponse = {
  products?: PaginatedProducts;
  category?: Category;
};

async function fetchCategoryProducts(
  id: string,
  page: number
): Promise<CategoryProductsResponse> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/get_product_by_category_id/${id}?page=${page}`,
      { headers: { Accept: "application/json" }, next: { revalidate: 60 } }
    );
    if (!res.ok) return {};
    return (await res.json()) as CategoryProductsResponse;
  } catch {
    return {};
  }
}

async function fetchCategory(id: string): Promise<Category | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const list: Category[] = Array.isArray(data)
      ? (data as Category[])
      : ((data?.categories ?? data?.data ?? []) as Category[]);
    return list.find((c) => String(c.id) === id) ?? null;
  } catch {
    return null;
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const locale = await getLocale();
  const t = getDict(locale);

  const [resp, category] = await Promise.all([
    fetchCategoryProducts(id, page),
    fetchCategory(id),
  ]);

  const products: Product[] = unwrapProducts(resp.products);
  const lastPage = resp.products?.last_page ?? 1;
  const currentPage = resp.products?.current_page ?? page;

  const categoryName = category
    ? pickLocalized(category as Record<string, unknown>, "name", locale) ||
      `#${category.id}`
    : t.categories;

  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      <nav className="text-sm text-gray-500 mb-3 flex gap-1 items-center">
        <Link href="/" className="hover:text-[var(--brand-purple-700)]">
          {t.brand}
        </Link>
        <span>/</span>
        <span className="text-gray-700">{categoryName}</span>
      </nav>

      <h1 className="text-2xl md:text-3xl font-bold text-[var(--brand-purple-900)] mb-6">
        {categoryName}
      </h1>

      {products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg font-semibold">{t.no_products}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>

          {lastPage > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              {currentPage > 1 && (
                <Link
                  href={`/categories/${id}?page=${currentPage - 1}`}
                  className="px-4 py-2 rounded-full border-2 border-[var(--brand-purple-700)] text-[var(--brand-purple-700)] font-semibold hover:bg-[var(--brand-purple-700)] hover:text-white transition"
                >
                  {t.prev}
                </Link>
              )}
              <span className="text-sm text-gray-600 font-medium">
                {currentPage} / {lastPage}
              </span>
              {currentPage < lastPage && (
                <Link
                  href={`/categories/${id}?page=${currentPage + 1}`}
                  className="px-4 py-2 rounded-full bg-[var(--brand-purple-700)] text-white font-semibold hover:bg-[var(--brand-purple-800)] transition"
                >
                  {t.next}
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
