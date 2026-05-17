"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  FiArrowLeft,
  FiUser,
  FiMapPin,
  FiLock,
  FiPhone,
  FiCalendar,
  FiEdit2,
  FiCamera,
  FiEye,
  FiEyeOff,
  FiX,
  FiCheck,
  FiShoppingBag,
  FiHeart,
  FiLogOut,
  FiAward,
} from "react-icons/fi";
import { useAuth, type AuthUser } from "@/store/auth";
import { type Locale } from "@/i18n/dictionaries";
import {
  fetchWalletByUserId,
  fetchCities,
  updateUserName,
  updateUserCity,
  changePassword,
  updateAvatar,
  type WalletSummary,
  type City,
} from "@/lib/profile-api";

const POINT_LEVELS = [1000, 3000, 5000, 8000, 15000, 20000];

function nextPointsTarget(points: number) {
  for (const t of POINT_LEVELS) if (points < t) return t;
  return POINT_LEVELS[POINT_LEVELS.length - 1];
}

type Strings = {
  profile_page: string;
  guest: string;
  user: string;
  no_tier: string;
  max_level_reached: string;
  remaining_points: (n: number) => string;
  name: string;
  city: string;
  password: string;
  phone: string;
  birthdate: string;
  current_password: string;
  new_password: string;
  confirm_new_password: string;
  save: string;
  cancel: string;
  fill_all_fields: string;
  password_too_short: string;
  password_mismatch: string;
  password_changed: string;
  name_updated: string;
  city_updated: string;
  avatar_updated: string;
  choose_city: string;
  change_avatar: string;
  change_name: string;
  change_city: string;
  change_password: string;
  guest_banner: string;
  create_account: string;
  hidden_password: string;
  logout: string;
  tier_new: string;
  tier_bronze: string;
  tier_silver: string;
  tier_gold: string;
  tier_platinum: string;
  tier_diamond: string;
  tier_purple: string;
  tier_elite: string;
};

function strings(locale: Locale): Strings {
  if (locale === "en") {
    return {
      profile_page: "Profile",
      guest: "Guest",
      user: "User",
      no_tier: "No tier",
      max_level_reached: "Max level reached!",
      remaining_points: (n) =>
        `${n.toLocaleString()} points left to next level`,
      name: "Name",
      city: "City",
      password: "Password",
      phone: "Phone",
      birthdate: "Birth date",
      current_password: "Current password",
      new_password: "New password",
      confirm_new_password: "Confirm new password",
      save: "Save",
      cancel: "Cancel",
      fill_all_fields: "Please fill all fields",
      password_too_short: "Password must be at least 6 characters",
      password_mismatch: "Passwords do not match",
      password_changed: "Password changed successfully",
      name_updated: "Name updated successfully",
      city_updated: "City updated successfully",
      avatar_updated: "Avatar updated successfully",
      choose_city: "Choose a city",
      change_avatar: "Change avatar",
      change_name: "Change name",
      change_city: "Change city",
      change_password: "Change password",
      guest_banner: "Create an account to enjoy all features.",
      create_account: "Create account",
      hidden_password: "*******",
      logout: "Logout",
      tier_new: "New",
      tier_bronze: "Bronze",
      tier_silver: "Silver",
      tier_gold: "Gold",
      tier_platinum: "Platinum",
      tier_diamond: "Diamond",
      tier_purple: "Purple",
      tier_elite: "Elite",
    };
  }
  if (locale === "he") {
    return {
      profile_page: "פרופיל",
      guest: "אורח",
      user: "משתמש",
      no_tier: "ללא דרגה",
      max_level_reached: "הגעת לרמה המקסימלית!",
      remaining_points: (n) => `נותרו ${n.toLocaleString()} נקודות לרמה הבאה`,
      name: "שם",
      city: "עיר",
      password: "סיסמה",
      phone: "טלפון",
      birthdate: "תאריך לידה",
      current_password: "סיסמה נוכחית",
      new_password: "סיסמה חדשה",
      confirm_new_password: "אימות סיסמה חדשה",
      save: "שמור",
      cancel: "ביטול",
      fill_all_fields: "אנא מלא את כל השדות",
      password_too_short: "הסיסמה חייבת להכיל לפחות 6 תווים",
      password_mismatch: "הסיסמאות אינן תואמות",
      password_changed: "הסיסמה שונתה בהצלחה",
      name_updated: "השם עודכן בהצלחה",
      city_updated: "העיר עודכנה בהצלחה",
      avatar_updated: "תמונת הפרופיל עודכנה",
      choose_city: "בחר עיר",
      change_avatar: "החלף תמונה",
      change_name: "שינוי שם",
      change_city: "שינוי עיר",
      change_password: "שינוי סיסמה",
      guest_banner: "צור חשבון כדי ליהנות מכל התכונות.",
      create_account: "צור חשבון",
      hidden_password: "*******",
      logout: "התנתק",
      tier_new: "חדש",
      tier_bronze: "ברונזה",
      tier_silver: "כסף",
      tier_gold: "זהב",
      tier_platinum: "פלטינום",
      tier_diamond: "יהלום",
      tier_purple: "סגול",
      tier_elite: "עלית",
    };
  }
  return {
    profile_page: "الملف الشخصي",
    guest: "ضيف",
    user: "مستخدم",
    no_tier: "بدون مستوى",
    max_level_reached: "وصلت لأعلى مستوى!",
    remaining_points: (n) => `متبقي ${n.toLocaleString()} نقطة للمستوى التالي`,
    name: "الاسم",
    city: "المدينة",
    password: "كلمة المرور",
    phone: "رقم الهاتف",
    birthdate: "تاريخ الميلاد",
    current_password: "كلمة المرور الحالية",
    new_password: "كلمة المرور الجديدة",
    confirm_new_password: "تأكيد كلمة المرور",
    save: "حفظ",
    cancel: "إلغاء",
    fill_all_fields: "يرجى تعبئة جميع الحقول",
    password_too_short: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
    password_mismatch: "كلمتا المرور غير متطابقتين",
    password_changed: "تم تغيير كلمة المرور بنجاح",
    name_updated: "تم تحديث الاسم بنجاح",
    city_updated: "تم تحديث المدينة بنجاح",
    avatar_updated: "تم تحديث الصورة بنجاح",
    choose_city: "اختر المدينة",
    change_avatar: "تغيير الصورة",
    change_name: "تغيير الاسم",
    change_city: "تغيير المدينة",
    change_password: "تغيير كلمة المرور",
    guest_banner: "أنشئ حساباً للاستفادة من كل المميزات.",
    create_account: "إنشاء حساب",
    hidden_password: "*******",
    logout: "تسجيل خروج",
    tier_new: "جديد",
    tier_bronze: "برونزي",
    tier_silver: "فضي",
    tier_gold: "ذهبي",
    tier_platinum: "بلاتيني",
    tier_diamond: "ألماسي",
    tier_purple: "بنفسجي",
    tier_elite: "إيليت",
  };
}

function translateTier(tierAr: string, s: Strings): string {
  const v = tierAr.trim();
  if (!v) return s.no_tier;
  switch (v) {
    case "جديد":
      return s.tier_new;
    case "برونزي":
      return s.tier_bronze;
    case "فضي":
      return s.tier_silver;
    case "ذهبي":
      return s.tier_gold;
    case "بلاتيني":
      return s.tier_platinum;
    case "ألماسي":
    case "الألماسي":
      return s.tier_diamond;
    case "بنفسجي":
      return s.tier_purple;
    case "ايليت":
    case "إيليت":
    case "ايليلت":
    case "إيليلت":
      return s.tier_elite;
    default:
      return v;
  }
}

function isValidUrl(v: string | undefined | null) {
  const x = (v ?? "").trim();
  return x.startsWith("http://") || x.startsWith("https://");
}

export default function ProfileView({ locale }: { locale: Locale }) {
  const s = useMemo(() => strings(locale), [locale]);
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const user = useAuth((st) => st.user);
  const logout = useAuth((st) => st.logout);
  const setUserState = useAuth.setState;

  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // hydrate avatar + wallet
  useEffect(() => {
    if (!mounted) return;
    if (!user) return;
    setAvatarUrl(isValidUrl(user.avatar) ? (user.avatar as string) : null);
    if (user.id !== undefined && user.id !== null) {
      fetchWalletByUserId(user.id)
        .then((w) => setWallet(w))
        .catch(() => {});
    }
  }, [mounted, user]);

  // redirect to login if not authenticated (after mount to avoid SSR mismatch)
  useEffect(() => {
    if (mounted && !user) router.replace("/login");
  }, [mounted, user, router]);

  if (!mounted) return null;
  if (!user) return null;

  const points = wallet?.totalPurchases ?? 0;
  const target = nextPointsTarget(points);
  const atMax = points >= POINT_LEVELS[POINT_LEVELS.length - 1];
  const progress = atMax ? 1 : Math.max(0, Math.min(1, points / target));
  const remaining = atMax ? 0 : Math.max(0, Math.floor(target - points));
  const badgeText = translateTier(wallet?.tierNameAr ?? "", s);

  function patchUser(patch: Partial<AuthUser>) {
    const next: AuthUser = { ...(user as AuthUser), ...patch };
    setUserState({ user: next });
    // mirror to local storage keys (used by axios interceptor + Flutter parity)
    if (typeof window !== "undefined") {
      if (patch.name !== undefined) localStorage.setItem("name", patch.name);
      if (patch.avatar !== undefined)
        localStorage.setItem("avatar", patch.avatar);
      if (patch.cityId !== undefined)
        localStorage.setItem("city_id", String(patch.cityId));
      if (patch.cityNameAr !== undefined)
        localStorage.setItem("city_name_ar", patch.cityNameAr);
    }
  }

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-3.5rem)] pb-10">
      <ProfileHeader
        user={user}
        avatarUrl={avatarUrl}
        badgeText={badgeText}
        points={points}
        target={target}
        progress={progress}
        atMax={atMax}
        remaining={remaining}
        s={s}
        locale={locale}
        onAvatarChanged={(u) => {
          setAvatarUrl(isValidUrl(u) ? u : null);
          patchUser({ avatar: u });
        }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* === Left: account info === */}
          <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 overflow-hidden">
            <header className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <FiUser className="text-[var(--brand-purple-700)]" />
              <h2 className="font-bold text-[var(--brand-purple-900)]">
                {s.profile_page}
              </h2>
            </header>
            <ul className="divide-y divide-gray-100">
              <InfoRow
                icon={<FiUser />}
                label={s.name}
                value={user.name?.trim() || s.user}
                editable
                onClick={() => openModal("name")}
              />
              <InfoRow
                icon={<FiMapPin />}
                label={s.city}
                value={user.cityNameAr?.trim() || "-"}
                editable
                onClick={() => openModal("city")}
              />
              <InfoRow
                icon={<FiLock />}
                label={s.password}
                value={s.hidden_password}
                editable
                onClick={() => openModal("password")}
              />
              <InfoRow
                icon={<FiPhone />}
                label={s.phone}
                value={user.phone || "-"}
                editable={false}
              />
              <InfoRow
                icon={<FiCalendar />}
                label={s.birthdate}
                value={user.birthDate?.trim() || "-"}
                editable={false}
              />
            </ul>
          </section>

          {/* === Right: quick actions === */}
          <aside className="space-y-4">
            <nav className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 overflow-hidden divide-y divide-gray-100">
              <QuickLink
                href="/orders"
                icon={<FiShoppingBag />}
                label={locale === "ar" ? "طلباتي" : locale === "he" ? "ההזמנות שלי" : "My orders"}
                tint="bg-purple-50 text-[var(--brand-purple-700)]"
              />
              <QuickLink
                href="/favorites"
                icon={<FiHeart />}
                label={locale === "ar" ? "المفضلة" : locale === "he" ? "מועדפים" : "Favorites"}
                tint="bg-rose-50 text-rose-600"
              />
              <QuickLink
                href="/categories"
                icon={<FiAward />}
                label={locale === "ar" ? "تسوّق" : locale === "he" ? "קנייה" : "Shop"}
                tint="bg-amber-50 text-amber-600"
              />
            </nav>

            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/");
                router.refresh();
              }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white ring-1 ring-red-200 text-red-600 font-bold py-3 hover:bg-red-50 transition shadow-sm"
            >
              <FiLogOut />
              {s.logout}
            </button>
          </aside>
        </div>
      </div>

      <ModalsHost s={s} user={user} patchUser={patchUser} locale={locale} />
    </div>
  );
}

// ===== Header card =====
function ProfileHeader(props: {
  user: AuthUser;
  avatarUrl: string | null;
  badgeText: string;
  points: number;
  target: number;
  progress: number;
  atMax: boolean;
  remaining: number;
  s: Strings;
  locale: Locale;
  onAvatarChanged: (url: string) => void;
}) {
  const {
    user,
    avatarUrl,
    badgeText,
    points,
    target,
    progress,
    atMax,
    remaining,
    s,
    locale,
    onAvatarChanged,
  } = props;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setUploading(true);
    try {
      const url = await updateAvatar(f);
      onAvatarChanged(url);
      setToast(s.avatar_updated);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed");
    } finally {
      setUploading(false);
      setTimeout(() => setToast(null), 2500);
    }
  }

  return (
    <div
      className="relative text-white overflow-hidden pb-16"
      style={{
        background:
          "linear-gradient(135deg, var(--brand-purple-900, #2b0a52) 0%, var(--brand-purple-700, #57098D) 60%, #7c3fa4 100%)",
      }}
    >
      {/* Decorative blobs */}
      <div
        aria-hidden
        className="absolute -top-20 -end-16 w-72 h-72 rounded-full opacity-20 blur-3xl"
        style={{ background: "#FFC727" }}
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -start-20 w-80 h-80 rounded-full opacity-15 blur-3xl"
        style={{ background: "#ffffff" }}
      />

      <div className="absolute top-3 start-3 z-10">
        <Link
          href="/"
          aria-label="back"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/95 text-[var(--brand-purple-900)] shadow hover:bg-white transition"
        >
          <FiArrowLeft className={locale === "en" ? "" : "scale-x-[-1]"} />
        </Link>
      </div>

      <div className="relative pt-8 pb-12 flex flex-col items-center text-center px-4">
        <h1 className="text-sm font-semibold uppercase tracking-wider text-white/80 mb-5">
          {s.profile_page}
        </h1>

        <div className="relative">
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center shadow-2xl"
            style={{
              border: "4px solid #FFC727",
              boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            }}
          >
            <div className="w-[104px] h-[104px] rounded-full overflow-hidden bg-white flex items-center justify-center">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={user.name || "avatar"}
                  width={104}
                  height={104}
                  className="object-cover w-full h-full"
                  unoptimized
                />
              ) : (
                <FiUser size={50} color="#9B9B9B" />
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            aria-label={s.change_avatar}
            className="absolute end-1 bottom-2 bg-white text-[var(--brand-purple-700)] rounded-full p-2.5 shadow-lg ring-2 ring-[#FFC727] disabled:opacity-60 hover:scale-105 transition"
          >
            <FiCamera size={16} />
          </button>

          <span
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-extrabold shadow-md whitespace-nowrap"
            style={{
              background: "linear-gradient(to right, #FFC727, #FFB300)",
              color: "#3B2A00",
            }}
          >
            {badgeText}
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPickFile}
          />
        </div>

        <div className="mt-6 text-2xl font-extrabold drop-shadow-sm">
          {user.name?.trim() || s.user}
        </div>

        {user.phone ? (
          <div className="mt-1 text-sm text-white/70">{user.phone}</div>
        ) : null}

        <div className="mt-5 w-full max-w-sm mx-auto bg-white/10 backdrop-blur-sm rounded-2xl p-4 ring-1 ring-white/15">
          <p
            className="text-xs font-semibold"
            style={{ color: atMax ? "#FFE082" : "#E8E4FF" }}
          >
            {atMax ? s.max_level_reached : s.remaining_points(remaining)}
          </p>
          <div
            className="mt-3 mx-auto h-2 w-full rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.18)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress * 100}%`,
                background: "linear-gradient(to right, #FFC727, #FFE082)",
                boxShadow: "0 0 10px rgba(255,199,39,0.55)",
              }}
            />
          </div>
          <div className="mt-2 text-xs font-bold tracking-wide text-white/90">
            {atMax
              ? points.toLocaleString()
              : `${points.toLocaleString()} / ${target.toLocaleString()}`}
          </div>
        </div>
      </div>

      {toast && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-3 bg-black/80 text-white text-xs rounded-full px-3 py-1 z-10">
          {toast}
        </div>
      )}
    </div>
  );
}

// ===== Info row =====
function InfoRow(props: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  editable: boolean;
  onClick?: () => void;
}) {
  const { icon, label, value, editable, onClick } = props;
  const inner = (
    <div className="flex items-center justify-between px-5 py-4 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-10 h-10 grid place-items-center rounded-full bg-purple-50 text-[var(--brand-purple-700)] text-lg shrink-0">
          {icon}
        </span>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold">
            {label}
          </div>
          <div className="truncate text-gray-800 font-medium">
            {value ?? label}
          </div>
        </div>
      </div>
      {editable ? (
        <span className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full bg-purple-50 text-[var(--brand-purple-700)] group-hover:bg-[var(--brand-purple-700)] group-hover:text-white transition">
          <FiEdit2 size={14} />
        </span>
      ) : (
        <span className="text-gray-300">—</span>
      )}
    </div>
  );

  return (
    <li>
      {editable ? (
        <button
          type="button"
          onClick={onClick}
          className="group w-full text-start hover:bg-gray-50 transition"
        >
          {inner}
        </button>
      ) : (
        inner
      )}
    </li>
  );
}

// ===== Quick link card row =====
function QuickLink(props: {
  href: string;
  icon: React.ReactNode;
  label: string;
  tint: string;
}) {
  const { href, icon, label, tint } = props;
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition group"
    >
      <span
        className={`w-10 h-10 grid place-items-center rounded-full text-lg shrink-0 ${tint}`}
      >
        {icon}
      </span>
      <span className="flex-1 font-medium text-gray-800">{label}</span>
      <FiArrowLeft className="text-gray-300 scale-x-[-1] rtl:scale-x-[1] group-hover:text-[var(--brand-purple-700)] transition" />
    </Link>
  );
}

// ===== Modal host (manages which modal is open) =====
type ModalKey = "name" | "city" | "password" | null;
let openModalFn: (k: ModalKey) => void = () => {};
function openModal(k: ModalKey) {
  openModalFn(k);
}

function ModalsHost(props: {
  s: Strings;
  user: AuthUser;
  patchUser: (p: Partial<AuthUser>) => void;
  locale: Locale;
}) {
  const { s, user, patchUser, locale } = props;
  const [open, setOpen] = useState<ModalKey>(null);
  useEffect(() => {
    openModalFn = setOpen;
    return () => {
      openModalFn = () => {};
    };
  }, []);

  if (!open) return null;
  return (
    <ModalShell onClose={() => setOpen(null)} locale={locale}>
      {open === "name" && (
        <NameModal
          s={s}
          initial={user.name || ""}
          onSaved={(name) => {
            patchUser({ name });
            setOpen(null);
          }}
        />
      )}
      {open === "city" && (
        <CityModal
          s={s}
          initialCityId={user.cityId}
          onSaved={(city) => {
            patchUser({ cityId: city.id, cityNameAr: city.name_ar });
            setOpen(null);
          }}
        />
      )}
      {open === "password" && (
        <PasswordModal s={s} onSaved={() => setOpen(null)} />
      )}
    </ModalShell>
  );
}

function ModalShell(props: {
  children: React.ReactNode;
  onClose: () => void;
  locale: Locale;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="close"
        onClick={props.onClose}
        className="absolute inset-0 bg-black/40"
      />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-5">
        <button
          type="button"
          aria-label="close"
          onClick={props.onClose}
          className="absolute top-2 end-2 p-2 text-gray-500 hover:text-gray-700"
        >
          <FiX />
        </button>
        {props.children}
      </div>
    </div>
  );
}

// ===== Name modal =====
function NameModal(props: {
  s: Strings;
  initial: string;
  onSaved: (name: string) => void;
}) {
  const { s, initial, onSaved } = props;
  const [name, setName] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    const v = name.trim();
    if (!v) {
      setErr(s.fill_all_fields);
      return;
    }
    setLoading(true);
    setErr(null);
    try {
      await updateUserName(v);
      onSaved(v);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">{s.change_name}</h3>
      <label className="block text-sm font-semibold mb-1">{s.name}</label>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#7C3FA4]"
      />
      {err && <p className="text-red-600 text-sm mt-2">{err}</p>}
      <button
        type="button"
        onClick={submit}
        disabled={loading}
        className="mt-4 w-full bg-[#7C3FA4] text-white font-bold rounded-xl py-2.5 disabled:opacity-60"
      >
        {loading ? "..." : s.save}
      </button>
    </div>
  );
}

// ===== City modal =====
function CityModal(props: {
  s: Strings;
  initialCityId?: number;
  onSaved: (city: City) => void;
}) {
  const { s, initialCityId, onSaved } = props;
  const [cities, setCities] = useState<City[]>([]);
  const [selected, setSelected] = useState<City | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchCities()
      .then((list) => {
        setCities(list);
        if (initialCityId) {
          const m = list.find((c) => c.id === initialCityId);
          if (m) setSelected(m);
        }
      })
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
      .finally(() => setLoading(false));
  }, [initialCityId]);

  async function submit() {
    if (!selected) {
      setErr(s.fill_all_fields);
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await updateUserCity(selected.id);
      onSaved(selected);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">{s.change_city}</h3>
      <label className="block text-sm font-semibold mb-1">{s.city}</label>
      {loading ? (
        <div className="py-6 text-center text-sm text-gray-500">…</div>
      ) : (
        <select
          value={selected?.id ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            setSelected(cities.find((c) => c.id === id) || null);
          }}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-[#7C3FA4] bg-white"
        >
          <option value="" disabled>
            {s.choose_city}
          </option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_ar}
            </option>
          ))}
        </select>
      )}
      {err && <p className="text-red-600 text-sm mt-2">{err}</p>}
      <button
        type="button"
        onClick={submit}
        disabled={saving || loading}
        className="mt-4 w-full bg-[#7C3FA4] text-white font-bold rounded-xl py-2.5 disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        <FiCheck /> {saving ? "..." : s.save}
      </button>
    </div>
  );
}

// ===== Password modal =====
function PasswordModal(props: { s: Strings; onSaved: () => void }) {
  const { s, onSaved } = props;
  const [cur, setCur] = useState("");
  const [n, setN] = useState("");
  const [c, setC] = useState("");
  const [sc, setSc] = useState(false);
  const [sn, setSn] = useState(false);
  const [scc, setScc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function submit() {
    setErr(null);
    setOk(null);
    if (!cur.trim() || !n.trim() || !c.trim()) {
      setErr(s.fill_all_fields);
      return;
    }
    if (n.length < 6) {
      setErr(s.password_too_short);
      return;
    }
    if (n !== c) {
      setErr(s.password_mismatch);
      return;
    }
    setLoading(true);
    try {
      await changePassword({
        currentPassword: cur.trim(),
        newPassword: n.trim(),
        newPasswordConfirmation: c.trim(),
      });
      setOk(s.password_changed);
      setTimeout(() => onSaved(), 600);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  function Field(p: {
    val: string;
    set: (v: string) => void;
    show: boolean;
    toggle: () => void;
    label: string;
  }) {
    return (
      <div className="mb-3">
        <label className="block text-sm font-semibold mb-1">{p.label}</label>
        <div className="flex items-center rounded-xl border border-gray-200 px-3 py-2 focus-within:border-[#7C3FA4]">
          <input
            type={p.show ? "text" : "password"}
            value={p.val}
            onChange={(e) => p.set(e.target.value)}
            className="flex-1 outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={p.toggle}
            className="text-gray-400 ms-2"
            aria-label="toggle"
          >
            {p.show ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">{s.change_password}</h3>
      <Field
        val={cur}
        set={setCur}
        show={sc}
        toggle={() => setSc((v) => !v)}
        label={s.current_password}
      />
      <Field
        val={n}
        set={setN}
        show={sn}
        toggle={() => setSn((v) => !v)}
        label={s.new_password}
      />
      <Field
        val={c}
        set={setC}
        show={scc}
        toggle={() => setScc((v) => !v)}
        label={s.confirm_new_password}
      />
      {err && <p className="text-red-600 text-sm mb-2">{err}</p>}
      {ok && <p className="text-green-600 text-sm mb-2">{ok}</p>}
      <button
        type="button"
        onClick={submit}
        disabled={loading}
        className="mt-2 w-full bg-[#7C3FA4] text-white font-bold rounded-xl py-2.5 disabled:opacity-60"
      >
        {loading ? "..." : s.save}
      </button>
    </div>
  );
}
