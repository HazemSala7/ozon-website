"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_LABEL,
  type Locale,
} from "@/i18n/dictionaries";

export default function LanguageSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function setLocale(loc: Locale) {
    // 1 year cookie, path=/
    document.cookie = `${LOCALE_COOKIE}=${loc}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium hover:text-[var(--brand-yellow)] transition px-2 py-1 rounded"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-base leading-none">🌐</span>
        <span className="hidden sm:inline">{LOCALE_LABEL[current]}</span>
      </button>
      {open && (
        <>
          <button
            aria-label="close"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <ul
            role="listbox"
            className="absolute end-0 top-full mt-2 z-50 min-w-[140px] bg-white text-gray-800 rounded-lg shadow-lg border border-gray-200 py-1 overflow-hidden"
          >
            {LOCALES.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`w-full text-start px-3 py-2 text-sm hover:bg-[var(--brand-purple-50,#faf5ff)] flex items-center justify-between ${
                    l === current ? "font-bold text-[var(--brand-purple-700)]" : ""
                  }`}
                >
                  <span>{LOCALE_LABEL[l]}</span>
                  {l === current && (
                    <span className="text-[var(--brand-yellow)]">✓</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
