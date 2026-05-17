"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiUser,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiKey,
} from "react-icons/fi";
import { useAuth } from "@/store/auth";
import {
  completeSignup,
  sendPhoneCode,
  verifyPhoneCode,
} from "@/lib/auth-api";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Dict = ReturnType<typeof getDict>;
type Fields = "name" | "phone" | "password" | "confirm";

type Step = "form" | "otp";

// Localized labels not yet in dictionaries.ts — kept inline to avoid touching
// the central dictionary file.
function extraStrings(locale: Locale) {
  switch (locale) {
    case "ar":
      return {
        otp_title: "تأكيد رقم الهاتف",
        otp_subtitle: "أدخل رمز التحقق المُرسل إلى هاتفك",
        otp_label: "رمز التحقق",
        send_code: "إرسال الرمز",
        verify_continue: "تأكيد ومتابعة",
        back: "رجوع",
        resend: "إعادة إرسال الرمز",
        invalid_code: "رمز غير صحيح",
      };
    case "he":
      return {
        otp_title: "אימות מספר טלפון",
        otp_subtitle: "הזן את קוד האימות שנשלח לטלפון שלך",
        otp_label: "קוד אימות",
        send_code: "שלח קוד",
        verify_continue: "אישור והמשך",
        back: "חזרה",
        resend: "שלח קוד מחדש",
        invalid_code: "קוד שגוי",
      };
    default:
      return {
        otp_title: "Verify your phone",
        otp_subtitle: "Enter the verification code sent to your phone",
        otp_label: "Verification code",
        send_code: "Send code",
        verify_continue: "Verify & continue",
        back: "Back",
        resend: "Resend code",
        invalid_code: "Invalid code",
      };
  }
}

export default function RegisterForm({
  t,
  locale,
}: {
  t: Dict;
  locale: Locale;
}) {
  const router = useRouter();
  const loginFromApi = useAuth((s) => s.loginFromApi);
  const isRtl = locale === "ar" || locale === "he";
  const x = extraStrings(locale);

  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<Record<Fields, string>>({
    name: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [otp, setOtp] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends Fields>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function validate() {
    const e: Partial<Record<Fields, string>> = {};
    (["name", "phone", "password", "confirm"] as Fields[]).forEach((k) => {
      if (!form[k].trim()) e[k] = t.required_field;
    });
    if (form.password && form.confirm && form.password !== form.confirm) {
      e.confirm = t.password_mismatch;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // Step 1: send SMS verification code (mirrors app: auth/send-code)
  async function startSignup(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await sendPhoneCode(form.phone.trim());
      setStep("otp");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  // Step 2 + 3: verify code, then complete signup
  async function verifyAndComplete(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    const code = otp.trim();
    if (!code) {
      setError(t.required_field);
      return;
    }
    setLoading(true);
    try {
      await verifyPhoneCode(form.phone.trim(), code);
      const resp = await completeSignup({
        phone: form.phone.trim(),
        name: form.name.trim(),
        password: form.password,
        password_confirmation: form.confirm,
      });
      if (resp.status === true && resp.user) {
        loginFromApi(resp);
        router.push("/");
        return;
      }
      setError(resp.message || x.invalid_code);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(null);
    setLoading(true);
    try {
      await sendPhoneCode(form.phone.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  const Field = ({
    icon,
    name,
    type = "text",
    placeholder,
    autoComplete,
  }: {
    icon: React.ReactNode;
    name: Fields;
    type?: string;
    placeholder: string;
    autoComplete?: string;
  }) => (
    <label className="block">
      <span className="text-xs font-semibold text-gray-600">{placeholder}</span>
      <div
        className={`mt-1 flex items-center gap-2 bg-white border rounded-xl px-3 py-2.5 transition ${
          errors[name]
            ? "border-red-400 focus-within:border-red-500"
            : "border-gray-200 focus-within:border-[var(--brand-purple-700)]"
        }`}
      >
        <span className="text-gray-400">{icon}</span>
        <input
          type={type}
          value={form[name]}
          onChange={(e) => update(name, e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent outline-none text-sm"
          dir={name === "phone" ? "ltr" : undefined}
          inputMode={name === "phone" ? "tel" : undefined}
        />
      </div>
      {errors[name] && (
        <span className="text-[11px] text-red-500 mt-1 block">
          {errors[name]}
        </span>
      )}
    </label>
  );

  if (step === "otp") {
    return (
      <form onSubmit={verifyAndComplete} className="space-y-4" noValidate>
        <div className="text-center">
          <h2 className="text-lg font-extrabold text-[var(--brand-purple-900)]">
            {x.otp_title}
          </h2>
          <p className="text-xs text-gray-500 mt-1">{x.otp_subtitle}</p>
          <p className="text-sm font-semibold text-gray-700 mt-2" dir="ltr">
            {form.phone}
          </p>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-gray-600">
            {x.otp_label}
          </span>
          <div className="mt-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[var(--brand-purple-700)] transition">
            <FiKey className="text-gray-400" size={16} />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="••••••"
              className="flex-1 bg-transparent outline-none text-sm tracking-[0.4em] text-center"
              dir="ltr"
            />
          </div>
        </label>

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
          {loading ? t.loading : x.verify_continue}
          {!loading && <FiArrowRight className={isRtl ? "rotate-180" : ""} />}
        </button>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => setStep("form")}
            className="text-gray-600 hover:underline"
          >
            {x.back}
          </button>
          <button
            type="button"
            onClick={resend}
            disabled={loading}
            className="text-[var(--brand-purple-700)] font-semibold hover:underline disabled:opacity-60"
          >
            {x.resend}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={startSignup} className="space-y-4" noValidate>
      <Field
        icon={<FiUser size={16} />}
        name="name"
        placeholder={t.full_name}
        autoComplete="name"
      />
      <Field
        icon={<FiPhone size={16} />}
        name="phone"
        type="tel"
        placeholder={t.phone}
        autoComplete="tel"
      />

      <label className="block">
        <span className="text-xs font-semibold text-gray-600">
          {t.password}
        </span>
        <div
          className={`mt-1 flex items-center gap-2 bg-white border rounded-xl px-3 py-2.5 transition ${
            errors.password
              ? "border-red-400 focus-within:border-red-500"
              : "border-gray-200 focus-within:border-[var(--brand-purple-700)]"
          }`}
        >
          <FiLock className="text-gray-400" size={16} />
          <input
            type={show ? "text" : "password"}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            placeholder={t.password}
            className="flex-1 bg-transparent outline-none text-sm"
            autoComplete="new-password"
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
        {errors.password && (
          <span className="text-[11px] text-red-500 mt-1 block">
            {errors.password}
          </span>
        )}
      </label>

      <Field
        icon={<FiLock size={16} />}
        name="confirm"
        type={show ? "text" : "password"}
        placeholder={t.confirm_password}
        autoComplete="new-password"
      />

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
        {loading ? t.loading : x.send_code}
        {!loading && <FiArrowRight className={isRtl ? "rotate-180" : ""} />}
      </button>

      <p className="text-sm text-center text-gray-600 mt-6">
        {t.have_account}{" "}
        <Link
          href="/login"
          className="text-[var(--brand-purple-700)] font-bold hover:underline"
        >
          {t.sign_in}
        </Link>
      </p>
    </form>
  );
}
