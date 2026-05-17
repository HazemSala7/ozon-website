"use client";
import { FiShoppingCart } from "react-icons/fi";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";

export default function CartIconButton({ label }: { label: string }) {
  const open = useCart((s) => s.open);
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? items.reduce((n, i) => n + i.quantity, 0) : 0;
  return (
    <button
      type="button"
      onClick={open}
      aria-label={label}
      className="relative hover:text-[var(--brand-yellow)] transition"
    >
      <FiShoppingCart size={22} />
      {count > 0 && (
        <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-[var(--brand-yellow)] text-[var(--brand-purple-900)] text-[10px] font-extrabold animate-scale-in">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
