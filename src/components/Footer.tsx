import Image from "next/image";
import Link from "next/link";
import { FiFacebook, FiInstagram, FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { getDict, type Locale } from "@/i18n/dictionaries";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <footer className="mt-16 text-gray-200 bg-brand-gradient-deep relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[var(--brand-yellow)] to-transparent opacity-70" />

      <div className="max-w-7xl mx-auto px-4 pt-12 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt={t.brand}
              width={56}
              height={56}
              className="rounded-full bg-white/10 p-0.5 ring-2 ring-[var(--brand-yellow)]/40"
            />
            <h3 className="text-xl font-extrabold text-[var(--brand-yellow)]">
              {t.brand}
            </h3>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{t.tagline}</p>
          <div className="flex items-center gap-3 mt-2">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[var(--brand-yellow)] hover:text-[var(--brand-purple-900)] grid place-items-center transition">
              <FiFacebook size={16} />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[var(--brand-yellow)] hover:text-[var(--brand-purple-900)] grid place-items-center transition">
              <FiInstagram size={16} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-base">{t.shop}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/categories" className="hover:text-[var(--brand-yellow)]">{t.categories}</Link></li>
            <li><Link href="/cart" className="hover:text-[var(--brand-yellow)]">{t.cart}</Link></li>
            <li><Link href="/favorites" className="hover:text-[var(--brand-yellow)]">{t.favorites}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-base">{t.account}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/login" className="hover:text-[var(--brand-yellow)]">{t.login}</Link></li>
            <li><Link href="/register" className="hover:text-[var(--brand-yellow)]">{t.register}</Link></li>
            <li><Link href="/profile" className="hover:text-[var(--brand-yellow)]">{t.profile}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-base">{t.info}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-[var(--brand-yellow)]">{t.about_us}</Link></li>
            <li><Link href="/privacy" className="hover:text-[var(--brand-yellow)]">{t.privacy}</Link></li>
            <li className="flex items-center gap-2 text-gray-300">
              <FiMail className="text-[var(--brand-yellow)]" size={14} />
              <a href="mailto:info@ozon.ps" className="hover:text-[var(--brand-yellow)]">info@ozon.ps</a>
            </li>
            <li className="flex items-center gap-2 text-gray-300">
              <FiPhone className="text-[var(--brand-yellow)]" size={14} />
              <a href="tel:+970000000000" className="hover:text-[var(--brand-yellow)]" dir="ltr">+970 00 000 0000</a>
            </li>
            <li className="flex items-center gap-2 text-gray-300">
              <FiMapPin className="text-[var(--brand-yellow)]" size={14} />
              <span>Palestine</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-300">
          <p>© {CURRENT_YEAR} {t.brand}. {t.rights}</p>
          <p className="text-gray-400">
            <span className="text-[var(--brand-yellow)]">ozon.ps</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
