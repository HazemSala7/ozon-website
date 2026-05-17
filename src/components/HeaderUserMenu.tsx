"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiUser, FiLogOut, FiChevronDown, FiPackage } from "react-icons/fi";
import { useAuth } from "@/store/auth";
import { getDict, type Locale } from "@/i18n/dictionaries";

export default function HeaderUserMenu({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const router = useRouter();

  // Avoid SSR/CSR mismatch — render the logged-out state until hydrated.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const [open, setOpen] = useState(false);

  const logoutLabel =
    locale === "ar" ? "تسجيل خروج" : locale === "he" ? "התנתק" : "Logout";
  const accountLabel =
    locale === "ar" ? "حسابي" : locale === "he" ? "החשבון שלי" : "My account";
  const ordersLabel =
    locale === "ar"
      ? "تتبع الطلبات"
      : locale === "he"
      ? "מעקב הזמנות"
      : "Track orders";

  function handleLogout() {
    logout();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  if (!mounted || !user) {
    return (
      <>
        <Link
          href="/login"
          className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] font-bold rounded-full px-4 py-2 text-sm hover:brightness-110 transition"
        >
          <FiUser size={16} />
          {t.login}
        </Link>
        <Link
          href="/login"
          aria-label={t.login}
          className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] shadow-sm hover:brightness-110 transition"
        >
          <FiUser size={18} />
        </Link>
      </>
    );
  }

  const displayName = (user.name && user.name.trim()) || user.phone || "";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] font-bold rounded-full px-3 py-2 text-sm hover:brightness-110 transition max-w-[180px]"
      >
        <FiUser size={16} />
        <span className="truncate">{displayName}</span>
        <FiChevronDown size={14} />
      </button>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={accountLabel}
        className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] shadow-sm hover:brightness-110 transition"
      >
        <FiUser size={18} />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute end-0 mt-2 w-56 rounded-2xl bg-white shadow-lg border border-gray-100 overflow-hidden z-50 text-gray-800"
            role="menu"
          >
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-bold truncate">{displayName}</p>
              {user.phone && (
                <p className="text-xs text-gray-500 truncate" dir="ltr">
                  {user.phone}
                </p>
              )}
            </div>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="w-full text-start flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-gray-50 transition text-gray-800"
            >
              <FiUser size={16} />
              {accountLabel}
            </Link>
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="w-full text-start flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-gray-50 transition text-gray-800"
            >
              <FiPackage size={16} />
              {ordersLabel}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-start flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-gray-50 transition text-red-600"
            >
              <FiLogOut size={16} />
              {logoutLabel}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
