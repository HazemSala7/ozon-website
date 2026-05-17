import Image from "next/image";
import Link from "next/link";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Dict = ReturnType<typeof getDict>;

export default function AuthShell({
  t,
  locale,
  title,
  subtitle,
  children,
}: {
  t: Dict;
  locale: Locale;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden lg:flex relative bg-brand-gradient-deep text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 animate-ken-burns bg-[radial-gradient(circle_at_30%_30%,rgba(255,193,7,0.4),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(255,255,255,0.25),transparent_60%)]" />
        <div className="relative z-10 m-auto px-12 py-16 max-w-md animate-fade-up">
          <Link href="/" className="inline-flex items-center gap-3 mb-10">
            <Image
              src="/logo.png"
              alt={t.brand}
              width={56}
              height={56}
              className="rounded-full bg-white/10 p-0.5"
            />
            <span className="text-2xl font-extrabold text-[var(--brand-yellow)]">
              {t.brand}
            </span>
          </Link>
          <h2 className="text-4xl font-extrabold leading-tight">{t.tagline}</h2>
          <ul className="mt-8 space-y-3 text-sm text-white/90">
            <li className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-yellow)]" />
              {t.fast_shipping_note}
            </li>
            <li className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-yellow)]" />
              {t.secure_payment_note}
            </li>
            <li className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-yellow)]" />
              {t.easy_return_note}
            </li>
          </ul>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-md animate-fade-up">
          <div className="lg:hidden mb-6 text-center">
            <Image
              src="/logo.png"
              alt={t.brand}
              width={56}
              height={56}
              className="inline-block rounded-full"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-[var(--brand-purple-900)] text-center">
            {title}
          </h1>
          <p className="text-sm text-gray-500 text-center mt-2">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="text-[11px] text-gray-400 text-center mt-10">
            {locale === "ar"
              ? `© ${new Date().getFullYear()} ${t.brand}`
              : `© ${new Date().getFullYear()} ${t.brand}`}
          </p>
        </div>
      </section>
    </main>
  );
}
