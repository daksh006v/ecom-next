"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      setItems: (items) => set({ items }),

      addItem: (newItem) => {
        const current = get().items;
        const idx = current.findIndex(
          (i) =>
            i.productId === newItem.productId && i.variant === newItem.variant
        );

        if (idx >= 0) {
          const updated = [...current];
          const existing = updated[idx];
          const nextQty = Math.min(
            existing.quantity + Math.max(1, newItem.quantity),
            Math.max(1, newItem.stock)
          );
          updated[idx] = { ...existing, quantity: nextQty, stock: newItem.stock };
          set({ items: updated });
        } else {
          const qty = Math.min(
            Math.max(1, newItem.quantity),
            Math.max(1, newItem.stock)
          );
          set({ items: [...current, { ...newItem, quantity: qty }] });
        }
      },

      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        });
      },

      increaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              const nextQty = Math.min(i.quantity + 1, Math.max(1, i.stock));
              return { ...i, quantity: nextQty };
            }
            return i;
          }),
        });
      },

      decreaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              const nextQty = Math.max(1, i.quantity - 1);
              return { ...i, quantity: nextQty };
            }
            return i;
          }),
        });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "novamart-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
