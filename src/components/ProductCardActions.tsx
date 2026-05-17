"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiShoppingCart, FiCheck } from "react-icons/fi";
import { useCart } from "@/store/cart";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Props = {
  productId: number;
  name: string;
  image: string;
  price: number;
  locale: Locale;
  size?: "sm" | "md";
};

export default function ProductCardActions({
  productId,
  name,
  image,
  price,
  locale,
  size = "sm",
}: Props) {
  const t = getDict(locale);
  const add = useCart((s) => s.add);
  const closeCart = useCart((s) => s.close);
  const router = useRouter();
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add({ productId, name, image, price });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add({ productId, name, image, price });
    closeCart();
    router.push("/checkout");
  };

  const pad = size === "md" ? "py-2.5 text-sm" : "py-2 text-xs";
  const iconBtn = size === "md" ? "w-11 h-11" : "w-9 h-9";
  const iconSize = size === "md" ? 18 : 15;

  return (
    <div className="flex items-stretch gap-2 mt-2">
      <button
        type="button"
        onClick={handleBuyNow}
        className={`flex-1 ${pad} rounded-lg font-bold text-white bg-[var(--brand-purple-700,#57098D)] hover:bg-[var(--brand-purple-800,#3f0566)] active:scale-[0.98] transition shadow-sm`}
      >
        {t.buy_now}
      </button>
      <button
        type="button"
        onClick={handleAdd}
        aria-label={t.add_to_cart}
        title={t.add_to_cart}
        className={`${iconBtn} shrink-0 grid place-items-center rounded-lg border-2 transition ${
          added
            ? "bg-green-500 border-green-500 text-white"
            : "bg-[var(--brand-yellow)] border-[var(--brand-yellow)] text-[var(--brand-purple-900,#220057)] hover:brightness-110"
        }`}
      >
        {added ? <FiCheck size={iconSize} /> : <FiShoppingCart size={iconSize} />}
      </button>
    </div>
  );
}
