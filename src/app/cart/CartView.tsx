"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from "react-icons/fi";
import { useCart } from "@/store/cart";
import { formatNis } from "@/lib/price";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Dict = ReturnType<typeof getDict>;

export default function CartView({ t, locale }: { t: Dict; locale: Locale }) {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const shipping = subtotal > 0 && subtotal < 300 ? 20 : 0;
  const total = subtotal + shipping;
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const isRtl = locale === "ar" || locale === "he";

  if (!mounted) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-8 w-48 skeleton rounded mb-6" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 skeleton rounded-xl" />
            ))}
          </div>
          <div className="h-64 skeleton rounded-xl" />
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center animate-fade-up">
        <div className="w-24 h-24 mx-auto rounded-full bg-[var(--brand-purple-100,#f3e8ff)] grid place-items-center text-[var(--brand-purple-700)]">
          <FiShoppingBag size={42} />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)] mt-5">
          {t.cart_empty}
        </h1>
        <p className="text-gray-500 mt-2">{t.cart_empty_hint}</p>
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
            {t.cart_title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {count} {t.items_in_cart}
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

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3 animate-fade-up">
          {items.map((item) => (
            <div
              key={item.productId}
              className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 flex gap-3 sm:gap-4 shadow-sm hover:shadow-md transition"
            >
              <Link
                href={`/product/${item.productId}`}
                className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-gray-50 grid place-items-center"
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={120}
                    height={120}
                    className="w-full h-full object-contain"
                    unoptimized
                  />
                ) : (
                  <span className="text-xs text-gray-400">{t.no_image}</span>
                )}
              </Link>

              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <Link
                    href={`/product/${item.productId}`}
                    className="block font-bold text-sm sm:text-base text-[var(--brand-purple-900)] hover:text-[var(--brand-purple-700)] line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[var(--brand-purple-700)] font-extrabold mt-1">
                    {formatNis(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <div className="inline-flex items-center border border-gray-200 rounded-full">
                    <button
                      type="button"
                      onClick={() => setQty(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-8 h-8 grid place-items-center text-gray-600 hover:text-[var(--brand-purple-700)] disabled:opacity-40"
                      aria-label="decrease"
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(item.productId, item.quantity + 1)}
                      className="w-8 h-8 grid place-items-center text-gray-600 hover:text-[var(--brand-purple-700)]"
                      aria-label="increase"
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    className="text-red-500 hover:text-red-600 text-sm font-semibold inline-flex items-center gap-1"
                  >
                    <FiTrash2 size={14} />
                    <span className="hidden sm:inline">{t.remove}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 self-start animate-fade-up">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-lg text-[var(--brand-purple-900)] mb-4">
              {t.order_summary}
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>{t.subtotal}</span>
                <span className="font-semibold text-gray-800">
                  {formatNis(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t.shipping}</span>
                <span className="font-semibold text-gray-800">
                  {shipping === 0 ? (
                    <span className="text-green-600">{t.free}</span>
                  ) : (
                    formatNis(shipping)
                  )}
                </span>
              </div>
              <div className="border-t border-dashed border-gray-200 my-3" />
              <div className="flex justify-between items-baseline">
                <span className="text-gray-700 font-bold">{t.total}</span>
                <span className="text-2xl font-extrabold text-gradient-brand">
                  {formatNis(total)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] transition"
            >
              {t.proceed_to_checkout}
              <FiArrowRight className={isRtl ? "rotate-180" : ""} />
            </Link>
            <Link
              href="/"
              className="mt-2 w-full inline-flex items-center justify-center py-2.5 rounded-full text-[var(--brand-purple-700)] font-semibold hover:bg-[var(--brand-purple-100,#f3e8ff)] transition"
            >
              {t.continue_shopping}
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
