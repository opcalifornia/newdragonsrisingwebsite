"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { createLocalStore } from "@/lib/local-store";

export type CartItem = {
  slug: string;
  name: string;
  priceUsd: number;
  variant?: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (slug: string, variant?: string) => void;
  setQuantity: (slug: string, variant: string | undefined, quantity: number) => void;
  clear: () => void;
  count: number;
  subtotalUsd: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const store = createLocalStore("ndr-cart");

function parse(raw: string | null | undefined): CartItem[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Reads the latest stored cart, applies a change, writes it back. */
function update(change: (items: CartItem[]) => CartItem[]) {
  store.write(JSON.stringify(change(parse(store.read()))));
}

export function CartProvider({ children }: { children: ReactNode }) {
  // The cart lives in localStorage; this renders straight from it.
  const raw = store.useRaw();
  const items = useMemo(() => parse(raw), [raw]);

  const addItem = useCallback<CartContextValue["addItem"]>((item, quantity = 1) => {
    update((prev) => {
      const existing = prev.find((i) => i.slug === item.slug && i.variant === item.variant);
      if (existing) {
        return prev.map((i) => (i === existing ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, { ...item, quantity }];
    });
  }, []);

  const removeItem = useCallback<CartContextValue["removeItem"]>((slug, variant) => {
    update((prev) => prev.filter((i) => !(i.slug === slug && i.variant === variant)));
  }, []);

  const setQuantity = useCallback<CartContextValue["setQuantity"]>((slug, variant, quantity) => {
    update((prev) =>
      prev
        .map((i) => (i.slug === slug && i.variant === variant ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => update(() => []), []);

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );
  const subtotalUsd = useMemo(
    () => items.reduce((sum, i) => sum + i.priceUsd * i.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({ items, addItem, removeItem, setQuantity, clear, count, subtotalUsd }),
    [items, addItem, removeItem, setQuantity, clear, count, subtotalUsd],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
