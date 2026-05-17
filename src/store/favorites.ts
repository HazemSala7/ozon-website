"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type FavoriteItem = {
  productId: number;
  name: string;
  image: string;
  price: number;
  oldPrice?: number | null;
};

type FavState = {
  items: FavoriteItem[];
  toggle: (item: FavoriteItem) => void;
  add: (item: FavoriteItem) => void;
  remove: (productId: number) => void;
  has: (productId: number) => boolean;
  clear: () => void;
  count: () => number;
};

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) =>
        set((s) => {
          const exists = s.items.some((i) => i.productId === item.productId);
          return {
            items: exists
              ? s.items.filter((i) => i.productId !== item.productId)
              : [...s.items, item],
          };
        }),
      add: (item) =>
        set((s) =>
          s.items.some((i) => i.productId === item.productId)
            ? s
            : { items: [...s.items, item] }
        ),
      remove: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      has: (productId) => get().items.some((i) => i.productId === productId),
      clear: () => set({ items: [] }),
      count: () => get().items.length,
    }),
    { name: "ozon_favorites" }
  )
);
