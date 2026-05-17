"use client";
import { create } from "zustand";

export type ToastKind = "success" | "info" | "error";

export type Toast = {
  id: number;
  message: string;
  kind: ToastKind;
};

type ToastState = {
  toasts: Toast[];
  show: (message: string, kind?: ToastKind, durationMs?: number) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

export const useToast = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (message, kind = "success", durationMs = 2200) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        get().dismiss(id);
      }, durationMs);
    }
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

// Convenience helper for non-React call sites.
export const toast = {
  success: (m: string) => useToast.getState().show(m, "success"),
  info: (m: string) => useToast.getState().show(m, "info"),
  error: (m: string) => useToast.getState().show(m, "error"),
};
