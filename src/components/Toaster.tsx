"use client";
import { useToast } from "@/store/toast";
import { FiCheck, FiInfo, FiX, FiAlertTriangle } from "react-icons/fi";

export default function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);

  return (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none w-[min(92vw,420px)]"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => {
        const styles =
          t.kind === "success"
            ? "bg-emerald-600 text-white"
            : t.kind === "error"
            ? "bg-rose-600 text-white"
            : "bg-gray-900 text-white";
        const Icon =
          t.kind === "success"
            ? FiCheck
            : t.kind === "error"
            ? FiAlertTriangle
            : FiInfo;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg ring-1 ring-black/5 animate-[toast-in_180ms_ease-out] ${styles}`}
            role="status"
          >
            <Icon size={18} className="shrink-0" />
            <span className="text-sm font-medium flex-1 break-words">
              {t.message}
            </span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="p-1 rounded hover:bg-white/15 transition"
              aria-label="Dismiss"
            >
              <FiX size={16} />
            </button>
          </div>
        );
      })}
      <style jsx global>{`
        @keyframes toast-in {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
