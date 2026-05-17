"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiArrowRight,
  FiPackage,
  FiAlertCircle,
  FiGift,
  FiHome,
  FiChevronRight,
  FiChevronLeft,
  FiMapPin,
  FiPhone,
  FiUser,
  FiFileText,
  FiClock,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiCopy,
  FiCheck,
  FiPrinter,
  FiShoppingBag,
} from "react-icons/fi";
import type { Locale } from "@/i18n/dictionaries";
import { formatNis } from "@/lib/price";
import {
  fetchOrderById,
  productLocalizedName,
  statusLabel,
  orderToNum,
  translateAreaSync,
  type OrderItem,
  type OrderProduct,
} from "@/lib/orders-api";
import { fetchDeliveryAreas, type DeliveryArea } from "@/lib/checkout-api";
import { useCart } from "@/store/cart";

function strings(locale: Locale) {
  if (locale === "en")
    return {
      home: "Home",
      orders: "Orders",
      title: "Order details",
      back: "Back to orders",
      empty: "No items in this order",
      not_found: "Order not found",
      retry: "Retry",
      subtotal: "Subtotal",
      delivery: "Delivery",
      points: "Points discount",
      tier: "Tier discount",
      delivery_discount: "Delivery discount",
      total: "Total",
      qty: "Qty",
      size: "Size",
      color: "Color",
      gift: "Free gift",
      placed_on: "Placed on",
      timeline: "Order status",
      step_pending: "Order placed",
      step_in_progress: "Out for delivery",
      step_done: "Delivered",
      step_cancelled: "Cancelled",
      shipping_address: "Shipping address",
      customer: "Customer",
      phone: "Phone",
      notes: "Notes",
      payment_summary: "Payment summary",
      items: "items",
      item: "item",
      items_header: "Items",
      free: "Free",
      copy: "Copy",
      copied: "Copied",
      reorder: "Reorder",
      print: "Print",
    };
  if (locale === "he")
    return {
      home: "בית",
      orders: "הזמנות",
      title: "פרטי הזמנה",
      back: "חזרה להזמנות",
      empty: "אין פריטים בהזמנה זו",
      not_found: "ההזמנה לא נמצאה",
      retry: "נסה שוב",
      subtotal: "סכום ביניים",
      delivery: "משלוח",
      points: "הנחת נקודות",
      tier: "הנחת דרגה",
      delivery_discount: "הנחת משלוח",
      total: "סה\"כ",
      qty: "כמות",
      size: "מידה",
      color: "צבע",
      gift: "מתנה",
      placed_on: "בוצעה ב-",
      timeline: "סטטוס ההזמנה",
      step_pending: "הזמנה נקלטה",
      step_in_progress: "במשלוח",
      step_done: "נמסרה",
      step_cancelled: "בוטלה",
      shipping_address: "כתובת למשלוח",
      customer: "לקוח",
      phone: "טלפון",
      notes: "הערות",
      payment_summary: "סיכום תשלום",
      items: "פריטים",
      item: "פריט",
      items_header: "פריטים",
      free: "חינם",
      copy: "העתק",
      copied: "הועתק",
      reorder: "הזמן שוב",
      print: "הדפסה",
    };
  return {
    home: "الرئيسية",
    orders: "الطلبات",
    title: "تفاصيل الطلب",
    back: "العودة إلى الطلبات",
    empty: "لا يوجد منتجات في هذا الطلب",
    not_found: "الطلب غير موجود",
    retry: "إعادة المحاولة",
    subtotal: "المجموع الفرعي",
    delivery: "التوصيل",
    points: "خصم النقاط",
    tier: "خصم الفئة",
    delivery_discount: "خصم التوصيل",
    total: "الإجمالي",
    qty: "الكمية",
    size: "المقاس",
    color: "اللون",
    gift: "هدية",
    placed_on: "تم الإنشاء في",
    timeline: "حالة الطلب",
    step_pending: "تم استلام الطلب",
    step_in_progress: "خرج للتوصيل",
    step_done: "تم التسليم",
    step_cancelled: "ملغي",
    shipping_address: "عنوان التوصيل",
    customer: "العميل",
    phone: "الهاتف",
    notes: "ملاحظات",
    payment_summary: "ملخص الفاتورة",
    items: "منتجات",
    item: "منتج",
    items_header: "المنتجات",
    free: "مجاني",
    copy: "نسخ",
    copied: "تم النسخ",
    reorder: "إعادة الطلب",
    print: "طباعة",
  };
}

function formatDateTime(s?: string | null, locale: Locale = "ar"): string {
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const lang = locale === "en" ? "en-US" : locale === "he" ? "he-IL" : "ar-EG";
  try {
    return d.toLocaleString(lang, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return d.toISOString().slice(0, 16).replace("T", " ");
  }
}

function colorFromHex(value: unknown): string | null {
  if (value == null) return null;
  let s = String(value).trim();
  if (!s) return null;
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) return s;
  return null;
}

function resolveProductColor(item: OrderProduct): string | null {
  const pc = item.product_color;
  if (pc && typeof pc === "object" && pc.color) {
    return colorFromHex(pc.color);
  }
  if (item.selected_color != null) {
    return colorFromHex(item.selected_color);
  }
  return null;
}

type Step = {
  key: "pending" | "in_progress" | "done";
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

function buildSteps(t: ReturnType<typeof strings>): Step[] {
  return [
    { key: "pending", label: t.step_pending, icon: FiClock },
    { key: "in_progress", label: t.step_in_progress, icon: FiTruck },
    { key: "done", label: t.step_done, icon: FiCheckCircle },
  ];
}

function StatusBanner({
  status,
  locale,
  t,
}: {
  status: string;
  locale: Locale;
  t: ReturnType<typeof strings>;
}) {
  if (status === "cancelled") {
    return (
      <div className="bg-rose-50 ring-1 ring-rose-100 rounded-2xl p-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 grid place-items-center">
          <FiXCircle size={20} />
        </span>
        <div>
          <p className="font-bold text-rose-700">{t.step_cancelled}</p>
          <p className="text-xs text-rose-600/80">
            {statusLabel(status, locale)}
          </p>
        </div>
      </div>
    );
  }

  const steps = buildSteps(t);
  const activeIndex = Math.max(
    0,
    steps.findIndex((s) => s.key === status)
  );

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-800">{t.timeline}</h3>
        <span className="text-xs text-gray-500">
          {statusLabel(status, locale)}
        </span>
      </div>
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((s, i) => {
          const done = i <= activeIndex;
          const Icon = s.icon;
          return (
            <li key={s.key} className="flex flex-col items-center text-center">
              <div className="relative w-full flex items-center">
                {i > 0 && (
                  <div
                    className={`flex-1 h-0.5 ${
                      i <= activeIndex
                        ? "bg-[var(--brand-purple-700)]"
                        : "bg-gray-200"
                    }`}
                  />
                )}
                <div
                  className={`mx-auto w-10 h-10 rounded-full grid place-items-center shrink-0 transition ${
                    done
                      ? "bg-[var(--brand-purple-700)] text-white shadow-md"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <Icon size={16} />
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 ${
                      i < activeIndex
                        ? "bg-[var(--brand-purple-700)]"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
              <p
                className={`mt-2 text-[11px] font-semibold ${
                  done ? "text-[var(--brand-purple-900)]" : "text-gray-400"
                }`}
              >
                {s.label}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function OrderDetailsView({
  locale,
  orderId,
}: {
  locale: Locale;
  orderId: number;
}) {
  const isRtl = locale === "ar" || locale === "he";
  const t = useMemo(() => strings(locale), [locale]);
  const router = useRouter();
  const addToCart = useCart((s) => s.add);

  const [order, setOrder] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(orderId) || orderId <= 0) {
      setError("Invalid order id");
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      fetchOrderById(orderId),
      fetchDeliveryAreas().catch(() => []),
    ])
      .then(([o, a]) => {
        if (cancelled) return;
        setOrder(o);
        setAreas(a);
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
  }, [orderId]);

  const totals = useMemo(() => {
    if (!order)
      return {
        productsTotal: 0,
        delivery: 0,
        redeemedDiscount: 0,
        tierDiscount: 0,
        deliveryDiscount: 0,
        grand: 0,
        totalQty: 0,
      };
    let productsTotal = 0;
    let totalQty = 0;
    for (const p of order.products) {
      const q = orderToNum(p.qty);
      productsTotal += orderToNum(p.price) * q;
      totalQty += q;
    }
    const delivery = orderToNum(order.delivery_price);
    const redeemedDiscount = orderToNum(order.redeemed_discount);
    const tierDiscount = orderToNum(order.tier_discount);
    const deliveryDiscount = orderToNum(order.delivery_discount);
    const totalDiscount = redeemedDiscount + tierDiscount + deliveryDiscount;
    const raw = productsTotal + delivery - totalDiscount;
    return {
      productsTotal,
      delivery,
      redeemedDiscount,
      tierDiscount,
      deliveryDiscount,
      grand: raw < 0 ? 0 : raw,
      totalQty,
    };
  }, [order]);

  const Chevron = isRtl ? FiChevronLeft : FiChevronRight;
  const Back = isRtl ? FiArrowRight : FiArrowLeft;

  function copyOrderNumber() {
    if (!order) return;
    const code = String(order.code || order.id);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      });
    }
  }

  function handleReorder() {
    if (!order) return;
    for (const p of order.products) {
      const pd = p.product_data[0];
      addToCart(
        {
          productId: p.product_id,
          name: productLocalizedName(pd, locale) || `#${p.product_id}`,
          image: p.product_image,
          price: orderToNum(p.price),
        },
        Math.max(1, orderToNum(p.qty))
      );
    }
    router.push("/cart");
  }

  function handlePrint() {
    if (typeof window !== "undefined") window.print();
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 print:py-4">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-3 flex items-center gap-1.5 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-[var(--brand-purple-700)]"
        >
          <FiHome size={12} /> {t.home}
        </Link>
        <Chevron size={12} className="text-gray-300" />
        <Link href="/orders" className="hover:text-[var(--brand-purple-700)]">
          {t.orders}
        </Link>
        <Chevron size={12} className="text-gray-300" />
        <span className="text-gray-700 font-semibold">
          {order ? `#${order.code || order.id}` : t.title}
        </span>
      </nav>

      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-6">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => router.push("/orders")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[var(--brand-purple-700)] mb-2 print:hidden"
          >
            <Back size={14} />
            {t.back}
          </button>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)]">
            {t.title}
          </h1>
          {order && (
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
              <span className="font-mono font-bold text-gray-700">
                #{order.code || order.id}
              </span>
              <button
                type="button"
                onClick={copyOrderNumber}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-[var(--brand-purple-700)] transition print:hidden"
              >
                {copied ? <FiCheck size={11} /> : <FiCopy size={11} />}
                {copied ? t.copied : t.copy}
              </button>
              {order.created_at && (
                <>
                  <span className="text-gray-300">·</span>
                  <span>
                    {t.placed_on} {formatDateTime(order.created_at, locale)}
                  </span>
                </>
              )}
            </p>
          )}
        </div>

        {order && (
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-semibold hover:bg-gray-50 transition"
            >
              <FiPrinter size={14} />
              {t.print}
            </button>
            <button
              type="button"
              onClick={handleReorder}
              disabled={order.products.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-purple-700)] text-white text-sm font-bold hover:bg-[var(--brand-purple-800)] transition disabled:opacity-60"
            >
              <FiShoppingBag size={14} />
              {t.reorder}
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4 animate-pulse">
            <div className="h-24 bg-white border border-gray-100 rounded-2xl" />
            <div className="h-40 bg-white border border-gray-100 rounded-2xl" />
            <div className="h-40 bg-white border border-gray-100 rounded-2xl" />
          </div>
          <div className="h-72 bg-white border border-gray-100 rounded-2xl animate-pulse" />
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

      {!loading && !error && !order && (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
          <FiPackage className="mx-auto text-gray-300" size={56} />
          <h2 className="mt-5 text-xl font-extrabold text-[var(--brand-purple-900)]">
            {t.not_found}
          </h2>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold hover:bg-[var(--brand-purple-800)] transition"
          >
            {t.back}
          </Link>
        </div>
      )}

      {!loading && !error && order && (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* LEFT — timeline, items, info */}
          <div className="lg:col-span-2 space-y-5">
            <StatusBanner status={order.status} locale={locale} t={t} />

            {/* Items */}
            <section className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
              <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-800">
                  {t.items_header}
                </h3>
                <span className="text-xs text-gray-500">
                  {totals.totalQty}{" "}
                  {totals.totalQty === 1 ? t.item : t.items}
                </span>
              </header>

              {order.products.length === 0 ? (
                <div className="text-center py-12 text-gray-500">{t.empty}</div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {order.products.map((item) => {
                    const pd = item.product_data[0];
                    const name = productLocalizedName(pd, locale);
                    const unit = orderToNum(item.price);
                    const qty = orderToNum(item.qty);
                    const line = unit * qty;
                    const color = resolveProductColor(item);
                    const size = (item.selected_size || "")
                      .toString()
                      .trim();

                    return (
                      <li key={item.id} className="p-4 flex gap-4">
                        <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-xl bg-gray-50 overflow-hidden shrink-0">
                          {item.product_image ? (
                            <Image
                              src={item.product_image}
                              alt={name}
                              fill
                              className="object-contain p-1"
                              unoptimized
                            />
                          ) : (
                            <div className="absolute inset-0 grid place-items-center text-gray-300">
                              <FiPackage size={28} />
                            </div>
                          )}
                          {item.is_gift && (
                            <span className="absolute top-1 start-1 inline-flex items-center gap-1 text-[10px] font-bold bg-[var(--brand-yellow,#FFC727)] text-[var(--brand-purple-900)] rounded-full px-1.5 py-0.5">
                              <FiGift size={10} />
                              {t.gift}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm md:text-base font-bold text-gray-900 line-clamp-2">
                            {name || "—"}
                          </p>

                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-gray-100 text-gray-700 rounded-full px-2 py-0.5">
                              {t.qty}: {qty}
                            </span>
                            {size && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-gray-100 text-gray-700 rounded-full px-2 py-0.5">
                                {t.size}: {size}
                              </span>
                            )}
                            {color && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-gray-100 text-gray-700 rounded-full px-2 py-0.5">
                                {t.color}:
                                <span
                                  className="inline-block w-3.5 h-3.5 rounded-full border border-gray-300"
                                  style={{ backgroundColor: color }}
                                />
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline justify-between mt-3 gap-2">
                            <span className="text-[11px] text-gray-400">
                              {formatNis(unit)} × {qty}
                            </span>
                            <span className="text-base md:text-lg font-extrabold text-[var(--brand-purple-700)]">
                              {formatNis(line)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Shipping + customer info */}
            <div className="grid md:grid-cols-2 gap-5">
              <InfoCard title={t.shipping_address} icon={<FiMapPin />}>
                <p className="text-sm font-bold text-gray-800">
                  {translateAreaSync(
                    order.city || order.geoarea || "",
                    areas,
                    locale
                  ) || "—"}
                </p>
                {order.area && (
                  <p className="text-sm text-gray-600 mt-1">{order.area}</p>
                )}
                {order.near && (
                  <p className="text-xs text-gray-500 mt-1">{order.near}</p>
                )}
              </InfoCard>

              <InfoCard title={t.customer} icon={<FiUser />}>
                <p className="text-sm font-bold text-gray-800">
                  {order.customer_name || "—"}
                </p>
                {order.phone && (
                  <p
                    className="text-sm text-gray-600 mt-1 inline-flex items-center gap-1.5"
                    dir="ltr"
                  >
                    <FiPhone size={12} className="text-gray-400" />
                    {order.phone}
                  </p>
                )}
              </InfoCard>

              {order.note && (
                <div className="md:col-span-2">
                  <InfoCard title={t.notes} icon={<FiFileText />}>
                    <p className="text-sm text-gray-700 whitespace-pre-line">
                      {order.note}
                    </p>
                  </InfoCard>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — sticky summary */}
          <aside className="self-start lg:sticky lg:top-24">
            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
              <header className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-800">
                  {t.payment_summary}
                </h3>
              </header>
              <div className="p-5 space-y-2 text-sm">
                <Row
                  label={t.subtotal}
                  value={formatNis(totals.productsTotal)}
                />
                <Row
                  label={t.delivery}
                  value={
                    totals.delivery === 0 ? (
                      <span className="text-emerald-600">{t.free}</span>
                    ) : (
                      formatNis(totals.delivery)
                    )
                  }
                />
                {totals.redeemedDiscount > 0 && (
                  <Row
                    label={t.points}
                    value={`-${formatNis(totals.redeemedDiscount)}`}
                    tone="discount"
                  />
                )}
                {totals.tierDiscount > 0 && (
                  <Row
                    label={t.tier}
                    value={`-${formatNis(totals.tierDiscount)}`}
                    tone="discount"
                  />
                )}
                {totals.deliveryDiscount > 0 && (
                  <Row
                    label={t.delivery_discount}
                    value={`-${formatNis(totals.deliveryDiscount)}`}
                    tone="discount"
                  />
                )}

                <div className="border-t border-dashed border-gray-200 my-3" />

                <div className="flex items-baseline justify-between">
                  <span className="text-gray-800 font-bold">{t.total}</span>
                  <span className="text-2xl font-extrabold text-[var(--brand-purple-900)]">
                    {formatNis(totals.grand)}
                  </span>
                </div>
              </div>
              <div className="px-5 pb-5 print:hidden">
                <button
                  type="button"
                  onClick={handleReorder}
                  disabled={order.products.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold hover:bg-[var(--brand-purple-800)] transition disabled:opacity-60"
                >
                  <FiShoppingBag size={16} />
                  {t.reorder}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

function InfoCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-2">
        <span className="text-gray-400">{icon}</span>
        {title}
      </h4>
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  tone?: "discount";
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={tone === "discount" ? "text-emerald-700" : "text-gray-500"}
      >
        {label}
      </span>
      <span
        className={`font-semibold ${
          tone === "discount" ? "text-emerald-700" : "text-gray-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
