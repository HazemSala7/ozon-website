"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { FiHeart, FiTrash2, FiShoppingCart, FiArrowRight } from "react-icons/fi";
import { useFavorites } from "@/store/favorites";
import { useCart } from "@/store/cart";
import { formatNis } from "@/lib/price";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Dict = ReturnType<typeof getDict>;

export default function FavoritesView({ t, locale }: { t: Dict; locale: Locale }) {
  const items = useFavorites((s) => s.items);
  const remove = useFavorites((s) => s.remove);
  const clear = useFavorites((s) => s.clear);
  const addToCart = useCart((s) => s.add);
  const isRtl = locale === "ar" || locale === "he";

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-8 w-48 skeleton rounded mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-72 skeleton rounded-xl" />
          ))}
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center animate-fade-up">
        <div className="w-24 h-24 mx-auto rounded-full bg-rose-100 grid place-items-center text-rose-500">
          <FiHeart size={42} />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)] mt-5">
          {t.favorites_empty}
        </h1>
        <p className="text-gray-500 mt-2">{t.favorites_empty_hint}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] transition"
        >
          {t.continue_shopping}
          <FiArrowRight className={isRtl ? "rotate-180" : ""} />
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div>
          <h1 className="section-accent text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)]">
            {t.favorites_title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {items.length} {t.items_in_cart}
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="hidden sm:inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-semibold"
        >
          <FiTrash2 size={16} />
          {t.clear_cart}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 stagger">
        {items.map((item) => (
          <div
            key={item.productId}
            className="card-lift bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col group"
          >
            <Link
              href={`/product/${item.productId}`}
              className="relative aspect-square bg-gray-50 grid place-items-center overflow-hidden"
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  width={300}
                  height={300}
                  className="w-full h-full object-contain transition-transform group-hover:scale-110"
                  unoptimized
                />
              ) : (
                <span className="text-xs text-gray-400">{t.no_image}</span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  remove(item.productId);
                }}
                aria-label={t.remove_from_favorites}
                className="absolute top-2 end-2 w-8 h-8 rounded-full bg-white/95 grid place-items-center text-rose-500 shadow hover:bg-rose-500 hover:text-white transition"
              >
                <FiHeart size={16} fill="currentColor" />
              </button>
            </Link>
            <div className="p-3 flex flex-col flex-1">
              <Link
                href={`/product/${item.productId}`}
                className="text-sm font-bold text-[var(--brand-purple-900)] line-clamp-2 hover:text-[var(--brand-purple-700)]"
              >
                {item.name}
              </Link>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[var(--brand-purple-700)] font-extrabold">
                  {formatNis(item.price)}
                </span>
                {item.oldPrice != null && item.oldPrice > item.price && (
                  <span className="text-xs text-gray-400 line-through">
                    {formatNis(item.oldPrice)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    productId: item.productId,
                    name: item.name,
                    image: item.image,
                    price: item.price,
                  })
                }
                className="mt-3 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] font-bold text-xs hover:brightness-110 transition"
              >
                <FiShoppingCart size={14} />
                {t.add_to_cart}
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
