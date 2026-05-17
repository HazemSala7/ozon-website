"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiPhone, FiLock, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { useAuth } from "@/store/auth";
import { loginApi } from "@/lib/auth-api";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Dict = ReturnType<typeof getDict>;

export default function LoginForm({ t, locale }: { t: Dict; locale: Locale }) {
  const router = useRouter();
  const loginFromApi = useAuth((s) => s.loginFromApi);
  const isRtl = locale === "ar" || locale === "he";

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!phone.trim() || !password.trim()) {
      setError(t.required_field);
      return;
    }
    setLoading(true);
    try {
      // Mirrors Flutter app's LoginScreen: POST /login { phone, password }
      const resp = await loginApi(phone.trim(), password.trim());
      if (resp.status !== true || !resp.user) {
        setError(
          resp.message ||
            (locale === "ar"
              ? "بيانات الدخول غير صحيحة"
              : locale === "he"
              ? "פרטי התחברות שגויים"
              : "Invalid credentials")
        );
        return;
      }
      loginFromApi(resp);
      if (remember && typeof window !== "undefined") {
        window.localStorage.setItem("saved_phone", phone.trim());
      }
      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "فشل تسجيل الدخول"
          : locale === "he"
          ? "ההתחברות נכשלה"
          : "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label className="block">
        <span className="text-xs font-semibold text-gray-600">{t.phone}</span>
        <div className="mt-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[var(--brand-purple-700)] transition">
          <FiPhone className="text-gray-400" size={16} />
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.phone}
            className="flex-1 bg-transparent outline-none text-sm"
            autoComplete="tel"
            dir="ltr"
          />
        </div>
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-gray-600">{t.password}</span>
        <div className="mt-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[var(--brand-purple-700)] transition">
          <FiLock className="text-gray-400" size={16} />
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.password}
            className="flex-1 bg-transparent outline-none text-sm"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="text-gray-400 hover:text-gray-600"
            aria-label="toggle password"
          >
            {show ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        </div>
      </label>

      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 cursor-pointer text-gray-600">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="accent-[var(--brand-purple-700)]"
          />
          {t.remember_me}
        </label>
        <Link
          href="#"
          className="text-[var(--brand-purple-700)] font-semibold hover:underline"
        >
          {t.forgot_password}
        </Link>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[var(--brand-purple-700)] text-white font-bold shadow hover:bg-[var(--brand-purple-800)] disabled:opacity-60 transition"
      >
        {loading ? t.loading : t.sign_in}
        {!loading && <FiArrowRight className={isRtl ? "rotate-180" : ""} />}
      </button>

      <div className="flex items-center gap-3 my-4">
        <span className="h-px bg-gray-200 flex-1" />
        <span className="text-[11px] text-gray-400 uppercase tracking-wider">
          {t.or_continue_with}
        </span>
        <span className="h-px bg-gray-200 flex-1" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition text-sm font-semibold"
        >
          <FcGoogle size={18} />
          Google
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition text-sm font-semibold"
        >
          <FaFacebook size={18} className="text-[#1877F2]" />
          Facebook
        </button>
      </div>

      <p className="text-sm text-center text-gray-600 mt-6">
        {t.no_account}{" "}
        <Link
          href="/register"
          className="text-[var(--brand-purple-700)] font-bold hover:underline"
        >
          {t.sign_up}
        </Link>
      </p>
    </form>
  );
}
