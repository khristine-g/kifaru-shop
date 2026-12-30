
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./products";
import type { StaticImageData } from "next/image";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (product: Product, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      add: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.id === product.id
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === product.id
                  ? { ...i, quantity: i.quantity + qty }
                  : i
              ),
            };
          }

          const image =
            typeof product.image === "string"
              ? product.image
              : (product.image as StaticImageData).src;

          return {
            items: [
              ...state.items,
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image,
                quantity: qty,
              },
            ],
          };
        }),

      remove: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      setQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) =>
                  i.id === id ? { ...i, quantity: qty } : i
                ),
        })),

      clear: () => set({ items: [] }),

      _hasHydrated: false,

      setHasHydrated: (state) =>
        set({ _hasHydrated: state }),
    }),

    {
      name: "kifaru-cart",

      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function useCart<T>(
  selector: (state: CartState) => T
): T {
  const store = useCartStore();
  const result = selector(store);

  if (!store._hasHydrated) {
    if (selector.toString().includes(".items")) {
      return [] as unknown as T;
    }
  }

  return result;
}

export const cartTotal = (items: CartItem[]) =>
  items.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

export const cartCount = (items: CartItem[]) =>
  items.reduce(
    (sum, i) => sum + i.quantity,
    0
  );
