import { FiTruck, FiShield, FiRefreshCw, FiHeadphones } from "react-icons/fi";
import { getDict, type Locale } from "@/i18n/dictionaries";

export default function FeatureStrip({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const items = [
    {
      icon: <FiTruck size={22} />,
      title:
        locale === "ar"
          ? "توصيل سريع"
          : locale === "he"
          ? "משלוח מהיר"
          : "Fast delivery",
      desc:
        locale === "ar"
          ? "خلال 24-72 ساعة"
          : locale === "he"
          ? "תוך 24-72 שעות"
          : "Within 24–72 hours",
    },
    {
      icon: <FiShield size={22} />,
      title:
        locale === "ar"
          ? "دفع آمن"
          : locale === "he"
          ? "תשלום מאובטח"
          : "Secure payment",
      desc:
        locale === "ar"
          ? "حماية كاملة لمعاملاتك"
          : locale === "he"
          ? "הגנה מלאה על העסקאות"
          : "Full transaction protection",
    },
    {
      icon: <FiRefreshCw size={22} />,
      title:
        locale === "ar"
          ? "إرجاع سهل"
          : locale === "he"
          ? "החזרה קלה"
          : "Easy returns",
      desc:
        locale === "ar"
          ? "حتى 14 يوم"
          : locale === "he"
          ? "עד 14 ימים"
          : "Within 14 days",
    },
    {
      icon: <FiHeadphones size={22} />,
      title:
        locale === "ar"
          ? "دعم 24/7"
          : locale === "he"
          ? "תמיכה 24/7"
          : "24/7 support",
      desc:
        locale === "ar"
          ? "نحن دائماً معك"
          : locale === "he"
          ? "אנחנו תמיד איתך"
          : "We're always here",
    },
  ];

  // Suppress unused warning while keeping dict importable for future
  void t;

  return (
    <section className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 stagger">
      {items.map((it, i) => (
        <div
          key={i}
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-3 sm:p-4 card-lift"
        >
          <div className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-gradient-to-br from-[var(--brand-purple-700)] to-[var(--brand-purple-900)] text-[var(--brand-yellow)] shadow-sm">
            {it.icon}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--brand-purple-900)] truncate">
              {it.title}
            </p>
            <p className="text-xs text-gray-500 truncate">{it.desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
