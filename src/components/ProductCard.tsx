import Link from "next/link";
import { FiTruck } from "react-icons/fi";
import { resolveImageUrl } from "@/lib/api";
import { getDisplayPrice, getOldPrice, hasDiscount, formatNis } from "@/lib/price";
import { pickLocalized, pickProductImage, type Product } from "@/lib/types";
import { getDict, type Locale } from "@/i18n/dictionaries";
import ProductCardActions from "@/components/ProductCardActions";
import FavoriteButton from "@/components/FavoriteButton";

export default function ProductCard({
  product,
  locale = "ar",
}: {
  product: Product;
  locale?: Locale;
}) {
  const t = getDict(locale);
  const p = product as Record<string, unknown>;
  const name =
    pickLocalized(p, "title", locale) ||
    pickLocalized(p, "name", locale) ||
    `#${product.id}`;
  const img = resolveImageUrl(pickProductImage(product));
  const price = getDisplayPrice(p);
  const oldPrice = getOldPrice(p);
  const discount = hasDiscount(p);
  const discountPct = Math.round(Number(product.discount_percentage ?? 0) || 0);
  const freeDelivery = String(p["free_delivery"] ?? "").toLowerCase() === "true";

  return (
    <article className="group card-lift relative bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-full transition hover:border-[var(--brand-purple-700)]/40 hover:shadow-xl">
      {/* Full-card click target — sits behind interactive controls */}
      <Link
        href={`/product/${product.id}`}
        prefetch
        aria-label={name}
        className="absolute inset-0 z-0"
      />

      {/* Image */}
      <div className="relative aspect-square bg-gradient-to-br from-[#faf5ff] via-white to-[#f9fafb] overflow-hidden pointer-events-none">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={name}
            className="w-full h-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
            {t.no_image}
          </div>
        )}

        {/* Top-start badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 items-start">
          {discount && discountPct > 0 ? (
            <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md animate-fade-in">
              -{discountPct}%
            </span>
          ) : discount ? (
            <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md animate-fade-in">
              {t.on_sale}
            </span>
          ) : null}
          {freeDelivery && (
            <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-full border border-blue-100">
              <FiTruck size={11} />
              {t.free_delivery}
            </span>
          )}
        </div>

        {/* Top-end favorite (interactive — above overlay link) */}
        <div className="absolute top-3 end-3 z-10 pointer-events-auto">
          <FavoriteButton
            productId={product.id}
            name={name}
            image={img}
            price={price}
            oldPrice={oldPrice}
            label={t.add_to_favorites}
            locale={locale}
          />
        </div>

        {/* Hover gradient */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition" />
      </div>

      {/* Body */}
      <div className="relative p-4 flex flex-col flex-1 pointer-events-none">
        <h3 className="text-[15px] font-semibold leading-snug line-clamp-2 text-gray-800 min-h-[2.6em] group-hover:text-[var(--brand-purple-700)] transition">
          {name}
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl font-extrabold text-gradient-brand">
            {formatNis(price)}
          </span>
          {oldPrice !== null && (
            <span className="text-sm text-gray-400 line-through">
              {formatNis(oldPrice)}
            </span>
          )}
        </div>

        {/* Action buttons (interactive — re-enable pointer events) */}
        <div className="mt-auto pt-3 relative z-10 pointer-events-auto">
          <ProductCardActions
            productId={product.id}
            name={name}
            image={img}
            price={price}
            locale={locale}
            size="md"
          />
        </div>
      </div>
    </article>
  );
}
