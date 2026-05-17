"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiHome,
  FiGrid,
  FiHeart,
  FiUser,
  FiShoppingCart,
} from "react-icons/fi";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Item = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
  match?: (path: string) => boolean;
};

export default function BottomNav({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const pathname = usePathname() || "/";

  // Counts come from the persisted client stores (cart + favorites).
  const cartItems = useCart((s) => s.items);
  const favItems = useFavorites((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cartCount = mounted
    ? cartItems.reduce((n, i) => n + i.quantity, 0)
    : 0;
  const favCount = mounted ? favItems.length : 0;

  const items: Item[] = [
    { href: "/", label: t.home, icon: FiHome, match: (p) => p === "/" },
    {
      href: "/categories",
      label: t.categories,
      icon: FiGrid,
      match: (p) => p.startsWith("/categories"),
    },
    {
      href: "/cart",
      label: t.cart,
      icon: FiShoppingCart,
      badge: cartCount,
      match: (p) => p.startsWith("/cart") || p.startsWith("/checkout"),
    },
    {
      href: "/favorites",
      label: t.favorites,
      icon: FiHeart,
      badge: favCount,
      match: (p) => p.startsWith("/favorites"),
    },
    {
      href: "/login",
      label: t.account,
      icon: FiUser,
      match: (p) => p.startsWith("/login") || p.startsWith("/register"),
    },
  ];

  return (
    <>
      {/* Spacer so fixed bar doesn't cover content (mobile only) */}
      <div aria-hidden className="md:hidden h-20" />

      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none"
      >
        <div className="pointer-events-auto mx-3 mb-3 rounded-2xl bg-white/95 backdrop-blur border border-gray-200 shadow-[0_-6px_24px_-8px_rgba(34,0,87,0.25)]">
          <ul className="grid grid-cols-5">
            {items.map((it) => {
              const active = it.match ? it.match(pathname) : pathname === it.href;
              const Icon = it.icon;
              return (
                <li key={it.href} className="contents">
                  <Link
                    href={it.href}
                    className="relative flex flex-col items-center justify-center gap-0.5 py-2 px-1 text-[11px] font-semibold transition"
                  >
                    <span
                      className={`relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-300 ${
                        active
                          ? "bg-gradient-to-br from-[var(--brand-purple-700)] to-[var(--brand-purple-500)] text-white shadow-md -translate-y-3 ring-4 ring-white"
                          : "text-gray-500 group-hover:text-[var(--brand-purple-700)]"
                      }`}
                    >
                      <Icon size={20} />
                      {!!it.badge && it.badge > 0 && (
                        <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] text-[10px] font-extrabold ring-2 ring-white">
                          {it.badge > 99 ? "99+" : it.badge}
                        </span>
                      )}
                    </span>
                    <span
                      className={`truncate max-w-[64px] transition-colors ${
                        active
                          ? "text-[var(--brand-purple-800)]"
                          : "text-gray-500"
                      }`}
                    >
                      {it.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
