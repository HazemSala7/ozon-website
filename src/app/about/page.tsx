import { API_BASE_URL } from "@/lib/api";
import { getLocale } from "@/i18n/server";
import { getDict, type Locale, isRTL } from "@/i18n/dictionaries";

export const dynamic = "force-dynamic";

type AboutItem = {
  id: number;
  body_ar?: string | null;
  body_en?: string | null;
  body_he?: string | null;
  image?: string | null;
};

async function fetchAbout(): Promise<AboutItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/about`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list = (json?.about ?? []) as AboutItem[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function pickBody(item: AboutItem, locale: Locale): string {
  if (locale === "ar") return item.body_ar || item.body_en || item.body_he || "";
  if (locale === "he") return item.body_he || item.body_ar || item.body_en || "";
  return item.body_en || item.body_ar || item.body_he || "";
}

export default async function AboutPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const rtl = isRTL(locale);
  const items = await fetchAbout();

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-8"
      dir={rtl ? "rtl" : "ltr"}
    >
      <h1 className="text-3xl font-extrabold text-[var(--brand-purple-900)] mb-6">
        {t.about_us}
      </h1>

      {items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-gray-600">
          {t.loading}
        </div>
      ) : (
        <div className="space-y-6" suppressHydrationWarning>
          {items.map((item) => {
            const body = pickBody(item, locale);
            return (
              <article
                key={item.id}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
                suppressHydrationWarning
              >
                {item.image ? (
                  <div
                    className="relative w-full mb-5 rounded-xl overflow-hidden bg-gray-100"
                    suppressHydrationWarning
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={t.about_us}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                ) : null}
                <div
                  className="prose max-w-none prose-headings:text-[var(--brand-purple-900)] prose-strong:text-[var(--brand-purple-800)] leading-loose text-gray-800"
                  dangerouslySetInnerHTML={{ __html: body }}
                  suppressHydrationWarning
                />
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
