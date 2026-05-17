"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import {
  FiX,
  FiShoppingBag,
  FiTrash2,
  FiMinus,
  FiPlus,
  FiArrowRight,
} from "react-icons/fi";
import { useCart } from "@/store/cart";
import { formatNis } from "@/lib/price";
import { getDict, type Locale } from "@/i18n/dictionaries";

export default function CartDrawer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const isRtl = locale === "ar" || locale === "he";

  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  // Lock body scroll while open + close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  return (
    <div
      className={`fixed inset-0 z-[60] ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="close"
        onClick={close}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel — slides from LEFT */}
      <aside
        role="dialog"
        aria-modal="true"
        className={`absolute top-0 left-0 h-full w-full sm:w-[420px] max-w-full bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="bg-brand-gradient text-white px-5 py-4 flex items-center justify-between shadow">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 grid place-items-center">
              <FiShoppingBag size={20} />
            </div>
            <div>
              <h2 className="font-extrabold text-lg leading-tight">
                {t.cart_title}
              </h2>
              <p className="text-[11px] text-white/80">
                {count} {t.items_in_cart}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="close"
            className="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <div className="w-20 h-20 rounded-full bg-[var(--brand-purple-100,#f3e8ff)] grid place-items-center text-[var(--brand-purple-700)]">
                <FiShoppingBag size={32} />
              </div>
              <p className="font-bold text-[var(--brand-purple-900)] mt-4">
                {t.cart_empty}
              </p>
              <p className="text-xs text-gray-500 mt-1">{t.cart_empty_hint}</p>
              <button
                type="button"
                onClick={close}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand-purple-700)] text-white font-bold text-sm hover:bg-[var(--brand-purple-800)] transition"
              >
                {t.continue_shopping}
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-3 bg-white border border-gray-100 rounded-xl p-2 hover:shadow-sm transition animate-fade-in"
                >
                  <Link
                    href={`/product/${item.productId}`}
                    onClick={close}
                    className="shrink-0 w-20 h-20 rounded-lg bg-gray-50 overflow-hidden grid place-items-center"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-contain"
                        unoptimized
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400">
                        {t.no_image}
                      </span>
                    )}
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <Link
                      href={`/product/${item.productId}`}
                      onClick={close}
                      className="text-sm font-bold text-[var(--brand-purple-900)] line-clamp-2 hover:text-[var(--brand-purple-700)]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[var(--brand-purple-700)] font-extrabold text-sm mt-0.5">
                      {formatNis(item.price)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-1">
                      <div className="inline-flex items-center border border-gray-200 rounded-full">
                        <button
                          type="button"
                          onClick={() =>
                            setQty(item.productId, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="w-7 h-7 grid place-items-center text-gray-600 hover:text-[var(--brand-purple-700)] disabled:opacity-40"
                          aria-label="decrease"
                        >
                          <FiMinus size={12} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQty(item.productId, item.quantity + 1)
                          }
                          className="w-7 h-7 grid place-items-center text-gray-600 hover:text-[var(--brand-purple-700)]"
                          aria-label="increase"
                        >
                          <FiPlus size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.productId)}
                        aria-label={t.remove}
                        className="text-red-500 hover:text-red-600 p-1"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 bg-white">
            <div className="flex justify-between items-baseline mb-3">
              <span className="text-gray-600 font-semibold text-sm">
                {t.subtotal}
              </span>
              <span className="text-2xl font-extrabold text-gradient-brand">
                {formatNis(subtotal)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={close}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] transition"
            >
              {t.proceed_to_checkout}
              <FiArrowRight className={isRtl ? "rotate-180" : ""} />
            </Link>
            <div className="flex gap-2 mt-2">
              <Link
                href="/cart"
                onClick={close}
                className="flex-1 inline-flex items-center justify-center py-2.5 rounded-full border-2 border-[var(--brand-purple-700)] text-[var(--brand-purple-700)] font-bold text-sm hover:bg-[var(--brand-purple-100,#f3e8ff)] transition"
              >
                {t.cart_title}
              </Link>
              <button
                type="button"
                onClick={close}
                className="flex-1 py-2.5 rounded-full text-gray-600 font-semibold text-sm hover:bg-gray-100 transition"
              >
                {t.continue_shopping}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
