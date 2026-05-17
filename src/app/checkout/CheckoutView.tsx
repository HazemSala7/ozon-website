"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiUser,
  FiPhone,
  FiMapPin,
  FiHome,
  FiEdit3,
  FiCreditCard,
  FiTruck,
  FiCheckCircle,
  FiArrowRight,
  FiTag,
  FiCheck,
} from "react-icons/fi";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import type { LoginResponse } from "@/lib/auth-api";
import { formatNis } from "@/lib/price";
import { API_BASE_URL } from "@/lib/api";
import { getDict, type Locale } from "@/i18n/dictionaries";
import {
  fetchDeliveryAreas,
  localizedAreaName,
  checkCoupon,
  type DeliveryArea,
} from "@/lib/checkout-api";

type Dict = ReturnType<typeof getDict>;
type FieldKey = "name" | "phone" | "address" | "notes";

function couponLabels(locale: Locale) {
  if (locale === "en")
    return {
      coupon_title: "Coupon",
      coupon_placeholder: "Enter coupon code",
      apply: "Apply",
      remove: "Remove",
      invalid: "Invalid coupon",
      success: (n: string) => `Coupon applied — discount ₪${n}`,
      free_delivery: "Free delivery",
      discount: "Discount",
      select_city: "Select city",
      coupon_loading: "Checking...",
    };
  if (locale === "he")
    return {
      coupon_title: "קופון",
      coupon_placeholder: "הזן קוד קופון",
      apply: "החל",
      remove: "הסר",
      invalid: "קופון לא תקין",
      success: (n: string) => `הקופון הוחל — הנחה ₪${n}`,
      free_delivery: "משלוח חינם",
      discount: "הנחה",
      select_city: "בחר עיר",
      coupon_loading: "בודק...",
    };
  return {
    coupon_title: "كود الخصم",
    coupon_placeholder: "أدخل كود الخصم",
    apply: "تطبيق",
    remove: "إزالة",
    invalid: "كود الخصم غير صالح",
    success: (n: string) => `تم تطبيق الكوبون — خصم ₪${n}`,
    free_delivery: "توصيل مجاني",
    discount: "الخصم",
    select_city: "اختر المدينة",
    coupon_loading: "جارٍ التحقق...",
  };
}

function CityGrid({
  areas,
  value,
  onChange,
  locale,
  label,
  loading,
  error,
  loadingText,
  emptyText,
}: {
  areas: DeliveryArea[];
  value: number | "";
  onChange: (id: number) => void;
  locale: Locale;
  label: string;
  loading: boolean;
  error?: string | null;
  loadingText: string;
  emptyText: string;
}) {
  return (
    <div>
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      <div
        className={`mt-2 rounded-2xl border p-2 transition ${
          error
            ? "border-red-300 bg-red-50/40"
            : "border-gray-200 bg-gray-50/40"
        }`}
      >
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-4">{loadingText}</p>
        ) : areas.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">{emptyText}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {areas.map((a) => {
              const active = a.id === value;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange(a.id)}
                  className={`group flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-start transition ${
                    active
                      ? "border-[var(--brand-purple-700)] bg-[var(--brand-purple-100,#f3e8ff)] shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <span
                    className={`grid place-items-center w-9 h-9 rounded-lg shrink-0 transition ${
                      active
                        ? "bg-[var(--brand-purple-700)] text-white"
                        : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                    }`}
                  >
                    <FiMapPin size={15} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={`block text-sm font-bold truncate ${
                        active ? "text-[var(--brand-purple-900)]" : "text-gray-800"
                      }`}
                    >
                      {localizedAreaName(a, locale)}
                    </span>
                    <span className="block text-[11px] text-gray-500">
                      ₪{a.delivery_price.toFixed(0)}
                    </span>
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 transition ${
                      active
                        ? "border-[var(--brand-purple-700)] bg-[var(--brand-purple-700)] text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {active && <FiCheck size={12} />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {error && (
        <span className="text-[11px] text-red-500 mt-1 block">{error}</span>
      )}
    </div>
  );
}

function Field({
  icon,
  name,
  type = "text",
  placeholder,
  value,
  error,
  onChange,
}: {
  icon: React.ReactNode;
  name: FieldKey;
  type?: string;
  placeholder: string;
  value: string;
  error?: string;
  onChange: (name: FieldKey, value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-gray-600">{placeholder}</span>
      <div
        className={`mt-1 flex items-center gap-2 bg-white border rounded-xl px-3 py-2.5 transition ${
          error
            ? "border-red-400 focus-within:border-red-500"
            : "border-gray-200 focus-within:border-[var(--brand-purple-700)]"
        }`}
      >
        <span className="text-gray-400">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-sm"
        />
      </div>
      {error && (
        <span className="text-[11px] text-red-500 mt-1 block">{error}</span>
      )}
    </label>
  );
}

export default function CheckoutView({
  t,
  locale,
}: {
  t: Dict;
  locale: Locale;
}) {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const user = useAuth((s) => s.user);
  const loginFromApi = useAuth((s) => s.loginFromApi);
  const router = useRouter();
  const isRtl = locale === "ar" || locale === "he";
  const cl = useMemo(() => couponLabels(locale), [locale]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [form, setForm] = useState<Record<FieldKey, string>>({
    name: "",
    phone: "",
    address: "",
    notes: "",
  });

  // delivery areas (city)
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [areaId, setAreaId] = useState<number | "">("");
  const [areaError, setAreaError] = useState<string | null>(null);
  const [areasLoading, setAreasLoading] = useState(true);

  // coupon
  const [coupon, setCoupon] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponFreeDelivery, setCouponFreeDelivery] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    setAreasLoading(true);
    fetchDeliveryAreas()
      .then((list) => setAreas(list))
      .catch(() => setAreas([]))
      .finally(() => setAreasLoading(false));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: f.name || user.name || "",
        phone: f.phone || user.phone || "",
      }));
    }
    if (typeof window !== "undefined") {
      const savedAddress = window.localStorage.getItem("address") || "";
      if (savedAddress) {
        setForm((f) => ({ ...f, address: f.address || savedAddress }));
      }
    }
  }, [user]);

  // restore saved delivery area when areas load
  useEffect(() => {
    if (areas.length === 0 || areaId !== "") return;
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("saved_delivery_name");
    if (!saved) return;
    const match = areas.find(
      (a) =>
        a.name_ar === saved ||
        a.name_en === saved ||
        a.name_he === saved ||
        localizedAreaName(a, locale) === saved
    );
    if (match) setAreaId(match.id);
  }, [areas, areaId, locale]);

  const [payment, setPayment] = useState<"cod">("cod");
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [guestAccountCreated, setGuestAccountCreated] = useState(false);
  const [redirectIn, setRedirectIn] = useState<number | null>(null);
  // Diagnostics so the user can see exactly what each auth attempt returned
  // even when the live API doesn't expose the new endpoint yet.
  const [authDebug, setAuthDebug] = useState<{
    guestAuthStatus?: number;
    guestAuthBody?: string;
    registerStatus?: number;
    registerBody?: string;
    finalUserId?: string;
    tokenReceived?: boolean;
  }>({});

  // After a successful guest-checkout (auto-register + auto-login), bounce the
  // buyer straight to their orders page. We do a short visible countdown so they
  // can see the success screen first, then router.push.
  useEffect(() => {
    if (!placed || !guestAccountCreated) return;
    setRedirectIn(3);
    const interval = setInterval(() => {
      setRedirectIn((n) => (n != null && n > 0 ? n - 1 : n));
    }, 1000);
    const timeout = setTimeout(() => {
      router.push("/orders");
    }, 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [placed, guestAccountCreated, router]);

  const selectedArea = areas.find((a) => a.id === areaId) || null;
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const baseShipping = selectedArea ? selectedArea.delivery_price : 0;
  const shipping = couponFreeDelivery ? 0 : baseShipping;
  const total = Math.max(0, subtotal + shipping - couponDiscount);

  function update<K extends FieldKey>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function validate() {
    const e: Partial<Record<FieldKey, string>> = {};
    (["name", "phone", "address"] as FieldKey[]).forEach((k) => {
      if (!form[k].trim()) e[k] = t.required_field;
    });
    setErrors(e);
    if (!selectedArea) setAreaError(t.required_field);
    else setAreaError(null);
    return Object.keys(e).length === 0 && !!selectedArea;
  }

  async function applyCoupon() {
    setCouponMsg(null);
    if (subtotal <= 0 || items.length === 0) return;
    const code = coupon.trim();
    if (!code) return;
    setCouponLoading(true);
    try {
      const result = await checkCoupon({
        code,
        userId: user?.id ?? 0,
        subtotal,
        productIds: items.map((i) => i.productId),
      });
      if (result.ok) {
        const amount = Number(result.discount_amount ?? 0);
        setCouponApplied(true);
        setCouponDiscount(amount);
        setCouponFreeDelivery(!!result.has_free_delivery);
        setCouponMsg({ type: "ok", text: cl.success(amount.toFixed(2)) });
      } else {
        setCouponApplied(false);
        setCouponDiscount(0);
        setCouponFreeDelivery(false);
        setCouponMsg({ type: "err", text: result.message || cl.invalid });
      }
    } catch (e) {
      setCouponMsg({
        type: "err",
        text: e instanceof Error ? e.message : cl.invalid,
      });
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCouponApplied(false);
    setCouponDiscount(0);
    setCouponFreeDelivery(false);
    setCouponMsg(null);
    setCoupon("");
  }

  // Guest auto-register + auto-login.
  //
  // Strategy:
  //  1. Try the dedicated /checkout/guest-auth endpoint (returns Sanctum token
  //     + user, handles existing phones gracefully).
  //  2. If that 404s (route not deployed yet) OR fails for any other reason,
  //     fall back to the legacy /register endpoint which still works against
  //     the live API for new phone numbers and returns at least user_id (and,
  //     after backend deploy, also access_token).
  //
  // Whenever we get back a usable user_id we set guestAccountCreated=true so
  // the success screen shows the "account created / signed in" banner and the
  // 3-second auto-redirect to /orders kicks in.
  async function ensureUserId(): Promise<string> {
    if (user && user.id !== undefined && user.id !== null) {
      return String(user.id);
    }

    const debug: typeof authDebug = {};

    // --- 1) preferred path: /checkout/guest-auth ---
    try {
      const fd1 = new FormData();
      fd1.append("name", form.name.trim());
      fd1.append("phone", form.phone.trim());

      const r1 = await fetch(`${API_BASE_URL}/checkout/guest-auth`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd1,
      });
      debug.guestAuthStatus = r1.status;
      const rawText = await r1.text();
      debug.guestAuthBody = rawText.slice(0, 400);
      if (r1.ok) {
        let j: (LoginResponse & { is_new?: boolean }) | null = null;
        try {
          j = JSON.parse(rawText) as LoginResponse & { is_new?: boolean };
        } catch {
          /* not JSON */
        }
        if (j && j.user?.id != null) {
          if (j.access_token) {
            loginFromApi(j);
            debug.tokenReceived = true;
          }
          setGuestAccountCreated(true);
          debug.finalUserId = String(j.user.id);
          setAuthDebug(debug);
          return String(j.user.id);
        }
      }
    } catch (err) {
      debug.guestAuthBody = `network error: ${
        err instanceof Error ? err.message : String(err)
      }`;
    }

    // --- 2) fallback: legacy /register ---
    try {
      const randomPassword = `Ozn_${Math.random()
        .toString(36)
        .slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

      const fd2 = new FormData();
      fd2.append("name", form.name.trim());
      fd2.append("phone", form.phone.trim());
      fd2.append("password", randomPassword);
      // role_id intentionally omitted — backend resolves a valid id since
      // role_id=4 doesn't exist on every environment (FK violation).

      const r2 = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd2,
      });
      debug.registerStatus = r2.status;
      const rawText = await r2.text();
      debug.registerBody = rawText.slice(0, 400);

      if (r2.status === 201 || r2.status === 202 || r2.ok) {
        let j: (LoginResponse & { user_id?: number | string }) | null = null;
        try {
          j = JSON.parse(rawText) as LoginResponse & {
            user_id?: number | string;
          };
        } catch {
          /* not JSON */
        }
        if (j && (j.user_id != null || j.user?.id != null)) {
          if (j.access_token && j.user) {
            loginFromApi(j);
            debug.tokenReceived = true;
          }
          setGuestAccountCreated(true);
          const uid = String(j.user_id ?? j.user?.id);
          debug.finalUserId = uid;
          setAuthDebug(debug);
          return uid;
        }
      }
    } catch (err) {
      debug.registerBody = `network error: ${
        err instanceof Error ? err.message : String(err)
      }`;
    }

    debug.finalUserId = "0";
    setAuthDebug(debug);
    return "0";
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const userIdForOrder = await ensureUserId();

      // Mirror Flutter submitOrder() exactly.
      const fd = new FormData();
      // Flutter uses delivery area's localized NAME for `city`.
      fd.append("city", localizedAreaName(selectedArea!, locale));
      fd.append("area", form.address);
      fd.append("near", "");
      fd.append("note", form.notes ?? "");
      fd.append("phone", form.phone);
      fd.append("customer_name", form.name);
      fd.append("user_id", userIdForOrder);
      fd.append("delivery_price", String(shipping));
      fd.append("use_points", "0");
      if (couponApplied && coupon.trim()) {
        fd.append("coupon_code", coupon.trim());
        fd.append("coupon_discount", String(couponDiscount));
      }

      items.forEach((it, i) => {
        fd.append(`product_id[${i}]`, String(it.productId));
        fd.append(`price[${i}]`, String(it.price));
        fd.append(`qty[${i}]`, String(it.quantity));
        fd.append(`selected_size[${i}]`, "");
        fd.append(`selected_color[${i}]`, "");
        fd.append(`is_gift[${i}]`, "false");
      });

      const res = await fetch(`${API_BASE_URL}/add_order`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Order failed (${res.status}) ${body}`.trim());
      }

      // Persist for next time (Flutter parity).
      if (typeof window !== "undefined") {
        window.localStorage.setItem("address", form.address);
        window.localStorage.setItem(
          "saved_delivery_name",
          localizedAreaName(selectedArea!, locale)
        );
      }

      clear();
      setPlaced(true);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  }

  if (mounted && items.length === 0 && !placed) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center animate-fade-up">
        <h1 className="text-2xl font-extrabold text-[var(--brand-purple-900)]">
          {t.cart_empty}
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold"
        >
          {t.continue_shopping}
        </Link>
      </main>
    );
  }

  if (placed) {
    const guestNotice =
      locale === "en"
        ? {
            title: "We created an account and signed you in",
            body: "A new Ozon account was created with your phone number and you are now signed in. We also sent a 4-digit verification code by SMS — use it next time you sign in from another device.",
            cta: "View my orders",
          }
        : locale === "he"
        ? {
            title: "פתחנו עבורך חשבון והתחברנו אותך",
            body: "יצרנו חשבון Ozon חדש לפי מספר הטלפון שלך ואתה מחובר כעת. שלחנו גם קוד אימות בתום 4 ספרות ב-SMS — השתמש בו בפעם הבאה ממכשיר אחר.",
            cta: "להזמנות שלי",
          }
        : {
            title: "أنشأنا لك حساباً وتم تسجيل دخولك",
            body: "تم إنشاء حساب جديد على أوزون باستخدام رقم هاتفك وأنت الآن مسجّل الدخول. أرسلنا لك أيضاً رمز تحقّق مكوّن من 4 أرقام عبر SMS — استخدمه عند تسجيل الدخول من جهاز آخر.",
            cta: "تتبع طلباتي",
          };

    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-up">
        <div className="w-24 h-24 mx-auto rounded-full bg-green-100 grid place-items-center text-green-600 animate-scale-in">
          <FiCheckCircle size={56} />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)] mt-6">
          {t.order_placed}
        </h1>
        <p className="text-gray-500 mt-2">{t.order_placed_msg}</p>

        {guestAccountCreated && (
          <div className="mt-6 mx-auto max-w-md text-start bg-[var(--brand-purple-100,#f3e8ff)] border border-[var(--brand-purple-200,#ddd6fe)] rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-full bg-white text-[var(--brand-purple-700)] grid place-items-center shrink-0 shadow-sm">
                <FiUser size={18} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-[var(--brand-purple-900)]">
                  {guestNotice.title}
                </p>
                <p className="text-sm text-[var(--brand-purple-900)]/80 mt-1 leading-relaxed">
                  {guestNotice.body}
                </p>
                <p
                  className="text-xs text-[var(--brand-purple-900)]/70 mt-2 font-mono"
                  dir="ltr"
                >
                  {form.phone}
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/orders")}
                  className="inline-flex items-center gap-2 mt-3 px-5 py-2 rounded-full bg-[var(--brand-purple-700)] text-white font-bold text-sm hover:bg-[var(--brand-purple-800)] transition"
                >
                  {guestNotice.cta}
                  {redirectIn != null && redirectIn > 0 ? (
                    <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-full bg-white/25 text-xs font-mono">
                      {redirectIn}
                    </span>
                  ) : null}
                  <FiArrowRight className={isRtl ? "rotate-180" : ""} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Always-on diagnostics: shows what each auth attempt returned so we
            can see exactly why auto-login didn't happen. Remove once verified. */}
        {!user && (
          <div className="mt-6 mx-auto max-w-md text-start bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs font-mono leading-relaxed">
            <p className="font-bold text-amber-900 mb-2 text-sm">
              Guest auth debug
            </p>
            <p className="text-amber-900">
              API: <span dir="ltr">{API_BASE_URL}</span>
            </p>
            <p className="text-amber-900">
              POST /checkout/guest-auth →{" "}
              <b>{authDebug.guestAuthStatus ?? "—"}</b>
            </p>
            {authDebug.guestAuthBody ? (
              <p
                className="text-amber-800 whitespace-pre-wrap break-all bg-white/60 rounded p-2 mt-1"
                dir="ltr"
              >
                {authDebug.guestAuthBody}
              </p>
            ) : null}
            <p className="text-amber-900 mt-2">
              POST /register → <b>{authDebug.registerStatus ?? "—"}</b>
            </p>
            {authDebug.registerBody ? (
              <p
                className="text-amber-800 whitespace-pre-wrap break-all bg-white/60 rounded p-2 mt-1"
                dir="ltr"
              >
                {authDebug.registerBody}
              </p>
            ) : null}
            <p className="text-amber-900 mt-2">
              final user_id: <b>{authDebug.finalUserId ?? "—"}</b> · token
              received: <b>{authDebug.tokenReceived ? "yes" : "no"}</b> ·
              guestAccountCreated:{" "}
              <b>{guestAccountCreated ? "true" : "false"}</b>
            </p>
            <p className="text-amber-900 mt-2">
              localStorage.token:{" "}
              <b>
                {typeof window !== "undefined" &&
                window.localStorage.getItem("token")
                  ? "present"
                  : "missing"}
              </b>
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] transition"
        >
          {t.continue_shopping}
          <FiArrowRight className={isRtl ? "rotate-180" : ""} />
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="section-accent text-2xl md:text-3xl font-extrabold text-[var(--brand-purple-900)] mb-6 animate-fade-in">
        {t.checkout_title}
      </h1>

      <form
        onSubmit={submit}
        className="grid lg:grid-cols-3 gap-6 animate-fade-up"
        noValidate
      >
        <div className="lg:col-span-2 space-y-5">
          {/* Shipping info */}
          <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-lg text-[var(--brand-purple-900)] mb-4 flex items-center gap-2">
              <FiTruck className="text-[var(--brand-purple-700)]" />
              {t.shipping_info}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                icon={<FiUser size={16} />}
                name="name"
                placeholder={t.full_name}
                value={form.name}
                error={errors.name}
                onChange={update}
              />
              <Field
                icon={<FiPhone size={16} />}
                name="phone"
                type="tel"
                placeholder={t.phone}
                value={form.phone}
                error={errors.phone}
                onChange={update}
              />

              <div className="sm:col-span-2">
                <Field
                  icon={<FiHome size={16} />}
                  name="address"
                  placeholder={t.address}
                  value={form.address}
                  error={errors.address}
                  onChange={update}
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  icon={<FiEdit3 size={16} />}
                  name="notes"
                  placeholder={t.notes}
                  value={form.notes}
                  error={errors.notes}
                  onChange={update}
                />
              </div>

              {/* City list — inline selectable cards driving the delivery price */}
              <div className="sm:col-span-2">
                <CityGrid
                  areas={areas}
                  value={areaId}
                  onChange={(id) => {
                    setAreaId(id);
                    setAreaError(null);
                  }}
                  locale={locale}
                  label={cl.select_city}
                  loading={areasLoading}
                  loadingText={t.loading}
                  emptyText="—"
                  error={areaError}
                />
              </div>
            </div>
          </section>

          {/* Coupon / discount */}
          <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-lg text-[var(--brand-purple-900)] mb-4 flex items-center gap-2">
              <FiTag className="text-[var(--brand-purple-700)]" />
              {cl.coupon_title}
            </h2>

            <div className="flex items-stretch gap-2">
              <div
                className={`flex items-center gap-2 bg-white border rounded-xl px-3 py-2.5 flex-1 ${
                  couponApplied
                    ? "border-green-400"
                    : "border-gray-200 focus-within:border-[var(--brand-purple-700)]"
                }`}
              >
                <FiTag className="text-gray-400" />
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  disabled={couponApplied || couponLoading}
                  placeholder={cl.coupon_placeholder}
                  className="flex-1 bg-transparent outline-none text-sm disabled:text-gray-500"
                />
                {couponApplied && <FiCheck className="text-green-600" />}
              </div>
              {couponApplied ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="px-4 rounded-xl border border-red-300 text-red-600 font-semibold hover:bg-red-50 transition"
                >
                  {cl.remove}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={
                    couponLoading || !coupon.trim() || items.length === 0
                  }
                  className="px-5 rounded-xl bg-[var(--brand-purple-700)] text-white font-bold hover:bg-[var(--brand-purple-800)] disabled:opacity-60 transition"
                >
                  {couponLoading ? cl.coupon_loading : cl.apply}
                </button>
              )}
            </div>

            {couponMsg && (
              <p
                className={`mt-3 text-sm rounded-lg px-3 py-2 ${
                  couponMsg.type === "ok"
                    ? "text-green-700 bg-green-50 border border-green-100"
                    : "text-red-600 bg-red-50 border border-red-100"
                }`}
              >
                {couponMsg.text}
                {couponMsg.type === "ok" && couponFreeDelivery && (
                  <span className="ms-2 text-xs font-semibold text-green-700">
                    + {cl.free_delivery}
                  </span>
                )}
              </p>
            )}
          </section>

          {/* Payment */}
          <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-lg text-[var(--brand-purple-900)] mb-4 flex items-center gap-2">
              <FiCreditCard className="text-[var(--brand-purple-700)]" />
              {t.payment_method}
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  key: "cod" as const,
                  label: t.cash_on_delivery,
                  icon: <FiTruck />,
                },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPayment(opt.key)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition text-left ${
                    payment === opt.key
                      ? "border-[var(--brand-purple-700)] bg-[var(--brand-purple-100,#f3e8ff)]"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <span
                    className={`w-10 h-10 grid place-items-center rounded-full ${
                      payment === opt.key
                        ? "bg-[var(--brand-purple-700)] text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {opt.icon}
                  </span>
                  <span className="font-semibold text-sm flex-1">
                    {opt.label}
                  </span>
                  <span
                    className={`w-4 h-4 rounded-full border-2 ${
                      payment === opt.key
                        ? "border-[var(--brand-purple-700)] bg-[var(--brand-purple-700)] ring-2 ring-[var(--brand-purple-700)] ring-offset-2"
                        : "border-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Order summary */}
        <aside className="self-start lg:sticky lg:top-24">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-lg text-[var(--brand-purple-900)] mb-4">
              {t.order_summary}
            </h2>
            <ul className="space-y-3 max-h-72 overflow-auto pr-1">
              {items.map((i) => (
                <li key={i.productId} className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-gray-50 overflow-hidden shrink-0 grid place-items-center">
                    {i.image ? (
                      <Image
                        src={i.image}
                        alt={i.name}
                        width={56}
                        height={56}
                        className="w-full h-full object-contain"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold line-clamp-1">
                      {i.name}
                    </p>
                    <p className="text-[11px] text-gray-500">×{i.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-[var(--brand-purple-700)] shrink-0">
                    {formatNis(i.price * i.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-dashed border-gray-200 my-4" />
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
              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>{cl.discount}</span>
                  <span className="font-semibold">
                    -{formatNis(couponDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
                <span className="text-gray-700 font-bold">{t.total}</span>
                <span className="text-2xl font-extrabold text-gradient-brand">
                  {formatNis(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] disabled:opacity-60 transition"
            >
              {submitting ? t.loading : t.place_order}
              {!submitting && (
                <FiArrowRight className={isRtl ? "rotate-180" : ""} />
              )}
            </button>
            {submitError && (
              <p className="mt-3 text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}
          </div>
        </aside>
      </form>
    </main>
  );
}
