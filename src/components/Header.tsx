import Link from "next/link";
import Image from "next/image";
import { FiHeart, FiSearch } from "react-icons/fi";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import CartIconButton from "@/components/CartIconButton";
import HeaderUserMenu from "@/components/HeaderUserMenu";
import { getDict, type Locale } from "@/i18n/dictionaries";

export default function Header({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <header className="sticky top-0 z-40 bg-brand-gradient text-white shadow-md">
      {/* ===== Top row ===== */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 md:h-20 flex items-center gap-2 sm:gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="relative inline-block">
            <span className="absolute inset-0 rounded-full bg-[var(--brand-yellow)]/40 blur-md" />
            <Image
              src="/logo.png"
              alt={t.brand}
              width={56}
              height={56}
              priority
              className="relative w-9 h-9 md:w-14 md:h-14 rounded-full bg-white/10 p-0.5 ring-2 ring-[var(--brand-yellow)]/60"
            />
          </span>
          <span className="hidden md:inline text-lg lg:text-xl font-extrabold tracking-wide text-[var(--brand-yellow)]">
            {t.brand}
          </span>
          <span className="md:hidden font-extrabold tracking-tight text-[var(--brand-yellow)] text-sm leading-tight">
            Ozon<span className="text-white/80">.ps</span>
          </span>
        </Link>

        {/* Desktop search */}
        <div className="flex-1 hidden md:flex items-center bg-white/95 text-gray-700 rounded-full px-4 py-2 shadow-sm">
          <FiSearch className="text-gray-400 mx-2" />
          <input
            type="text"
            placeholder={t.search_placeholder}
            className="bg-transparent outline-none w-full text-sm"
          />
        </div>

        {/* Right actions */}
        <nav className="flex items-center gap-1.5 sm:gap-3 md:gap-4 ms-auto">
          <Link
            href="/categories"
            className="hidden sm:inline text-sm font-medium hover:text-[var(--brand-yellow)] transition"
          >
            {t.categories}
          </Link>

          <Link
            href="/about"
            className="hidden lg:inline text-sm font-medium hover:text-[var(--brand-yellow)] transition"
          >
            {t.about_us}
          </Link>

          <Link
            href="/privacy"
            className="hidden lg:inline text-sm font-medium hover:text-[var(--brand-yellow)] transition"
          >
            {t.privacy}
          </Link>

          {/* Favorites — desktop only (mobile gets it in the bottom bar) */}
          <Link
            href="/favorites"
            aria-label={t.favorites}
            className="hidden md:inline hover:text-[var(--brand-yellow)] transition"
          >
            <FiHeart size={22} />
          </Link>

          {/* Cart */}
          <span className="inline-flex items-center justify-center w-9 h-9 md:w-auto md:h-auto rounded-full md:rounded-none bg-white/10 md:bg-transparent">
            <CartIconButton label={t.cart} />
          </span>

          <span className="inline-flex items-center justify-center w-9 h-9 md:w-auto md:h-auto rounded-full md:rounded-none bg-white/10 md:bg-transparent">
            <LanguageSwitcher current={locale} />
          </span>

          <HeaderUserMenu locale={locale} />
        </nav>
      </div>

      {/* ===== Mobile search row ===== */}
      <div className="md:hidden px-3 pb-3 -mt-1">
        <div className="flex items-center bg-white/95 text-gray-700 rounded-full px-3 py-2 shadow-sm">
          <FiSearch className="text-gray-400 mx-1.5" />
          <input
            type="text"
            placeholder={t.search_placeholder}
            className="bg-transparent outline-none w-full text-sm"
          />
        </div>
      </div>
    </header>
  );
}
