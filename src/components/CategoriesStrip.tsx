import Link from "next/link";
import { resolveImageUrl } from "@/lib/api";
import { pickLocalized, type Category } from "@/lib/types";
import type { Locale } from "@/i18n/dictionaries";

export default function CategoriesStrip({
  categories,
  locale = "ar",
}: {
  categories: Category[];
  locale?: Locale;
}) {
  if (!categories?.length) return null;
  return (
    <div
      className="grid gap-4 sm:gap-5 stagger"
      style={{
        gridTemplateColumns:
          "repeat(auto-fit, minmax(150px, 1fr))",
      }}
    >
      {categories.map((c) => {
        const name =
          pickLocalized(c as Record<string, unknown>, "name", locale) ||
          `#${c.id}`;
        const img = resolveImageUrl(c.image);
        return (
          <Link
            key={c.id}
            href={`/categories/${c.id}`}
            className="group relative flex flex-col items-center justify-center gap-3 p-5 rounded-3xl bg-white border border-gray-200 hover:border-[var(--brand-purple-700)]/40 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
          >
            {/* decorative gradient blob */}
            <div className="pointer-events-none absolute -top-12 -end-12 w-32 h-32 rounded-full bg-gradient-to-br from-[var(--brand-purple-700)]/15 to-[var(--brand-yellow)]/10 blur-2xl opacity-70 group-hover:opacity-100 transition" />
            <div className="pointer-events-none absolute -bottom-12 -start-12 w-32 h-32 rounded-full bg-gradient-to-tr from-[var(--brand-yellow)]/15 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition" />

            <div className="relative">
              {/* glowing ring */}
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[var(--brand-purple-700)] via-[var(--brand-yellow)] to-[var(--brand-purple-700)] opacity-0 group-hover:opacity-90 blur-md transition duration-500" />
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-white to-[#faf5ff] overflow-hidden border-2 border-[var(--brand-purple-200,#e9d5ff)] group-hover:border-[var(--brand-yellow)] transition-all duration-300 shadow-inner group-hover:scale-105">
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
              </div>
            </div>

            <span className="relative text-sm sm:text-base font-bold text-gray-800 group-hover:text-[var(--brand-purple-700)] text-center line-clamp-2 transition">
              {name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

