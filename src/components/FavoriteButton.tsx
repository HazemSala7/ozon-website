"use client";
import { FiHeart } from "react-icons/fi";
import { useEffect, useState } from "react";
import { useFavorites } from "@/store/favorites";
import { useToast } from "@/store/toast";
import { getDict, type Locale } from "@/i18n/dictionaries";

type Props = {
  productId: number;
  name: string;
  image: string;
  price: number;
  oldPrice?: number | null;
  label?: string;
  locale?: Locale;
};

export default function FavoriteButton({
  productId,
  name,
  image,
  price,
  oldPrice,
  label,
  locale = "ar",
}: Props) {
  // IMPORTANT: subscribe to a derived value (boolean) so Zustand re-renders
  // this button when `items` changes. Subscribing to `s.has` returns the
  // function reference, which never changes, so the UI would never update.
  const isFav = useFavorites((s) =>
    s.items.some((i) => i.productId === productId)
  );
  const toggle = useFavorites((s) => s.toggle);
  const showToast = useToast((s) => s.show);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted && isFav;
  const t = getDict(locale);

  return (
    <button
      type="button"
      aria-label={label ?? "favorite"}
      title={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const wasFav = isFav;
        toggle({ productId, name, image, price, oldPrice: oldPrice ?? null });
        showToast(
          wasFav ? t.removed_from_favorites : t.added_to_favorites,
          wasFav ? "info" : "success"
        );
      }}
      className={`w-9 h-9 grid place-items-center rounded-full backdrop-blur-sm shadow-sm transition-all duration-200 active:scale-90 ${
        active
          ? "bg-rose-500 text-white"
          : "bg-white/95 text-gray-500 hover:bg-rose-500 hover:text-white"
      }`}
    >
      <FiHeart size={16} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
