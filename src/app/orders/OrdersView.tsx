"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiPackage,
  FiSearch,
  FiChevronRight,
  FiChevronLeft,
  FiAlertCircle,
  FiClock,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiHome,
  FiSlash,
} from "react-icons/fi";
import { useAuth } from "@/store/auth";
import type { Locale } from "@/i18n/dictionaries";
import {
  fetchUserOrders,
  statusLabel,
  translateAreaSync,
  type OrderItem,
} from "@/lib/orders-api";
import { fetchDeliveryAreas, type DeliveryArea } from "@/lib/checkout-api";
import { formatNis } from "@/lib/price";

type StatusKey = "all" | "pending" | "in_progress" | "done" | "cancelled";

function strings(locale: Locale) {
  if (locale === "en")
    return {
      title: "My orders",
      subtitle: "Track and manage all your purchases in one place.",
      home: "Home",
      breadcrumb: "Orders",
      empty_title: "No orders yet",
      empty_sub: "When you place an order it will appear here.",
      shop_now: "Continue shopping",
      login_required: "Please sign in to view your orders.",
      sign_in: "Sign in",
      view_details: "Details",
      placed_on: "Placed on",
      items: "items",
      item: "item",
      delivering_to: "Delivering to",
      search: "Search by order #, name or city",
      retry: "Retry",
      no_match_title: "No orders match this filter",
      no_match_sub: "Try a different status or clear the search.",
      total: "Total",
      filters: { all: "All", pending: "Pending", in_progress: "Shipping", done: "Delivered", cancelled: "Cancelled" },
    };
  if (locale === "he")
    return {
      title: "ההזמנות שלי",
      subtitle: "עקוב אחר כל ההזמנות שלך במקום אחד.",
      home: "בית",
      breadcrumb: "הזמנות",
      empty_title: "אין הזמנות עדיין",
      empty_sub: "כאשר תבצע הזמנה היא תופיע כאן.",
      shop_now: "המשך לקנות",
      login_required: "יש להתחבר כדי לראות את ההזמנות.",
      sign_in: "התחבר",
      view_details: "פרטים",
      placed_on: "בוצעה ב-",
      items: "פריטים",
      item: "פריט",
      delivering_to: "נשלח אל",
      search: "חיפוש לפי מספר, שם או עיר",
      retry: "נסה שוב",
      no_match_title: "אין הזמנות לפי הסינון",
      no_match_sub: "נסה סטטוס אחר או נקה את החיפוש.",
      total: "סה\"כ",
      filters: { all: "הכל", pending: "ממתין", in_progress: "במשלוח", done: "נמסר", cancelled: "בוטל" },
    };
  return {
    title: "طلباتي",
    subtitle: "تابع جميع طلباتك في مكان واحد.",
    home: "الرئيسية",
    breadcrumb: "الطلبات",
    empty_title: "لا توجد طلبات بعد",
    empty_sub: "عند إتمام أي طلب سيظهر هنا.",
    shop_now: "متابعة التسوق",
    login_required: "يرجى تسجيل الدخول لعرض الطلبات.",
    sign_in: "تسجيل الدخول",
    view_details: "التفاصيل",
    placed_on: "تم الإنشاء في",
    items: "منتجات",
    item: "منتج",
    delivering_to: "التوصيل إلى",
    search: "ابحث برقم الطلب أو الاسم أو المدينة",
    retry: "إعادة المحاولة",
    no_match_title: "لا توجد طلبات مطابقة",
    no_match_sub: "جرّب تصفية مختلفة أو امسح البحث.",
    total: "الإجمالي",
    filters: { all: "الكل", pending: "قيد التجهيز", in_progress: "في التوصيل", done: "تم الاستلام", cancelled: "ملغي" },
  };
}

function formatDate(s?: string | null, locale: Locale = "ar"): string {
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const lang = locale === "en" ? "en-US" : locale === "he" ? "he-IL" : "ar-EG";
  try {
    return d.toLocaleDateString(lang, {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

const STATUS_META: Record<
  string,
  {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    pillBg: string;
    pillText: string;
    ring: string;
  }
> = {
  pending: {
    icon: FiClock,
    pillBg: "bg-amber-50",
    pillText: "text-amber-700",
    ring: "ring-amber-100",
  },
  in_progress: {
    icon: FiTruck,
    pillBg: "bg-sky-50",
    pillText: "text-sky-700",
    ring: "ring-sky-100",
  },
  done: {
    icon: FiCheckCircle,
    pillBg: "bg-emerald-50",
    pillText: "text-emerald-700",
    ring: "ring-emerald-100",
  },
  cancelled: {
    icon: FiXCircle,
    pillBg: "bg-rose-50",
    pillText: "text-rose-700",
    ring: "ring-rose-100",
  },
};

function StatusPill({ status, locale }: { status: string; locale: Locale }) {
  const meta = STATUS_META[status] ?? STATUS_META.pending;
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ring-1 ${meta.pillBg} ${meta.pillText} ${meta.ring}`}
    >
      <Icon size={12} />
      {statusLabel(status, locale)}
    </span>
  );
}

export default function OrdersView({ locale }: { locale: Locale }) {
  const isRtl = locale === "ar" || locale === "he";
  const t = useMemo(() => strings(locale), [locale]);
  const router = useRouter();
  const user = useAuth((s) => s.user);

  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<OrderItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [areas, setAreas] = useState<DeliveryArea[]>([]);

  const [filter, setFilter] = useState<StatusKey>("all");
  const [search, setSearch] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      setLoading(false);
      return;
    }
    const userId =
      typeof user.id === "number"
        ? user.id
        : typeof user.id === "string"
        ? Number(user.id)
        : NaN;
    if (!Number.isFinite(userId)) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      fetchUserOrders(userId),
      fetchDeliveryAreas().catch(() => []),
    ])
      .then(([list, areasList]) => {
        if (cancelled) return;
        setOrders(list);
        setAreas(areasList);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [mounted, user]);

  const counts = useMemo(() => {
    const c: Record<StatusKey, number> = {
      all: 0,
      pending: 0,
      in_progress: 0,
      done: 0,
      cancelled: 0,
    };
    if (!orders) return c;
    c.all = orders.length;
    for (const o of orders) {
      const s = (o.status || "").trim();
      if (s in c) c[s as StatusKey] += 1;
    }
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    if (!orders) return [];
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      const hay = [
        String(o.id),
        o.code,
        o.customer_name,
        o.city,
        o.geoarea,
        o.area,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, filter, search]);

  const Chevron = isRtl ? FiChevronLeft : FiChevronRight;

  if (!mounted) return null;

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-[var(--brand-purple-100,#f3e8ff)] grid place-items-center text-[var(--brand-purple-700)]">
          <FiPackage size={36} />
        </div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-purple-900)] mt-5">
          {t.title}
        </h1>
        <p className="text-gray-500 mt-2">{t.login_required}</p>
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold hover:bg-[var(--brand-purple-800)] transition"
        >
          {t.sign_in}
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-[var(--brand-purple-700)]"
        >
          <FiHome size={12} /> {t.home}
        </Link>
        <Chevron size={12} className="text-gray-300" />
        <span className="text-gray-700 font-semibold">{t.breadcrumb}</span>
      </nav>

      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)]">
          {t.title}
        </h1>
        <p className="text-sm text-gray-500">{t.subtitle}</p>
      </div>

      {/* Toolbar: filters + search */}
      <div className="bg-white border border-gray-100 rounded-2xl p-3 md:p-4 mb-6 flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex-1 overflow-x-auto">
          <div className="inline-flex bg-gray-50 rounded-xl p-1 gap-1 min-w-max">
            {(Object.keys(t.filters) as StatusKey[]).map((k) => {
              const active = filter === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition whitespace-nowrap ${
                    active
                      ? "bg-white text-[var(--brand-purple-900)] shadow-sm ring-1 ring-gray-200"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {t.filters[k]}
                  <span
                    className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 ${
                      active
                        ? "bg-[var(--brand-purple-100,#f3e8ff)] text-[var(--brand-purple-700)]"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {counts[k]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 md:w-72 ring-1 ring-transparent focus-within:ring-[var(--brand-purple-200,#ddd6fe)] focus-within:bg-white transition">
          <FiSearch className="text-gray-400" size={16} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search}
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </label>
      </div>

      {loading && (
        <div className="grid gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-gray-100 rounded-2xl p-4 animate-pulse flex gap-3"
            >
              <div className="w-16 h-16 rounded-xl bg-gray-100" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-1/3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="h-3 bg-gray-100 rounded w-1/4" />
              </div>
              <div className="w-20 h-6 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center text-center py-16 gap-3 bg-white border border-gray-100 rounded-2xl">
          <FiAlertCircle size={40} className="text-red-500" />
          <p className="text-sm text-red-600 max-w-md break-words">{error}</p>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="mt-2 px-5 py-2 rounded-full bg-[var(--brand-purple-700)] text-white font-bold text-sm hover:bg-[var(--brand-purple-800)] transition"
          >
            {t.retry}
          </button>
        </div>
      )}

      {!loading && !error && orders && orders.length === 0 && (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-[var(--brand-purple-100,#f3e8ff)] grid place-items-center text-[var(--brand-purple-700)]">
            <FiPackage size={36} />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-[var(--brand-purple-900)]">
            {t.empty_title}
          </h2>
          <p className="text-sm text-gray-500 mt-1">{t.empty_sub}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-5 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold hover:bg-[var(--brand-purple-800)] transition"
          >
            {t.shop_now}
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        orders &&
        orders.length > 0 &&
        filtered.length === 0 && (
          <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl">
            <FiSlash className="mx-auto text-gray-300" size={36} />
            <h2 className="mt-4 text-lg font-bold text-gray-700">
              {t.no_match_title}
            </h2>
            <p className="text-sm text-gray-500 mt-1">{t.no_match_sub}</p>
          </div>
        )}

      {!loading && !error && filtered.length > 0 && (
        <ul className="grid gap-3">
          {filtered.map((o) => {
            const rawArea = o.city || o.geoarea || "";
            const areaText = translateAreaSync(rawArea, areas, locale);
            const thumbs = o.products
              .map((p) => p.product_image)
              .filter(Boolean)
              .slice(0, 4);
            const total = Number(o.total) || 0;
            const itemsCount = o.products.reduce(
              (n, p) => n + (Number(p.qty) || 0),
              0
            );

            return (
              <li key={o.id}>
                <Link
                  href={`/orders/${o.id}`}
                  className="group block bg-white border border-gray-100 hover:border-[var(--brand-purple-200,#ddd6fe)] hover:shadow-md transition rounded-2xl overflow-hidden"
                >
                  <div className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Thumbnails stack */}
                    <div className="md:col-span-2 flex items-center -space-x-2 rtl:space-x-reverse">
                      {thumbs.length === 0 ? (
                        <div className="w-14 h-14 rounded-xl bg-gray-100 grid place-items-center text-gray-300">
                          <FiPackage size={22} />
                        </div>
                      ) : (
                        thumbs.map((src, idx) => (
                          <div
                            key={idx}
                            className="w-14 h-14 rounded-xl bg-gray-50 ring-2 ring-white overflow-hidden relative shadow-sm"
                            style={{ zIndex: thumbs.length - idx }}
                          >
                            <Image
                              src={src}
                              alt=""
                              fill
                              className="object-contain p-1"
                              unoptimized
                            />
                          </div>
                        ))
                      )}
                      {o.products.length > thumbs.length && (
                        <div className="w-14 h-14 rounded-xl bg-gray-50 ring-2 ring-white grid place-items-center text-xs font-bold text-gray-600 shadow-sm">
                          +{o.products.length - thumbs.length}
                        </div>
                      )}
                    </div>

                    {/* Order info */}
                    <div className="md:col-span-6 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-bold tracking-wide text-gray-400">
                          #{o.code || o.id}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-[11px] text-gray-500">
                          {t.placed_on} {formatDate(o.created_at, locale)}
                        </span>
                      </div>
                      <p className="text-sm md:text-base font-bold text-gray-900 mt-1 truncate">
                        {o.customer_name || "—"}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {t.delivering_to}: {areaText}
                        {o.area ? ` · ${o.area}` : ""}
                      </p>
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <StatusPill status={o.status} locale={locale} />
                        <span className="text-[11px] text-gray-500">
                          {itemsCount} {itemsCount === 1 ? t.item : t.items}
                        </span>
                      </div>
                    </div>

                    {/* Total + CTA */}
                    <div className="md:col-span-4 flex md:flex-col md:items-end items-center justify-between gap-3">
                      <div className="text-end">
                        <p className="text-[11px] text-gray-400 uppercase tracking-wider">
                          {t.total}
                        </p>
                        <p className="text-xl md:text-2xl font-extrabold text-[var(--brand-purple-900)]">
                          {formatNis(total)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-purple-700)] group-hover:gap-2 transition-all">
                        {t.view_details}
                        <Chevron size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
