"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { cartCount, cartKey, cartReducer, cartTotal, type CartItem } from "@/lib/cart/reducer";

export const CART_STORAGE_KEY = "cdi-cart-v1";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: CartItem) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  replaceAll: (items: CartItem[]) => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(x: unknown): x is CartItem {
  const i = x as CartItem;
  return (
    !!i && typeof i.productId === "string" && typeof i.slug === "string" && typeof i.name === "string" &&
    typeof i.unitPrice === "number" && typeof i.qty === "number" && i.qty > 0 &&
    (i.size === null || typeof i.size === "string") && (i.color === null || typeof i.color === "string")
  );
}

function readStored(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [isOpen, setOpen] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    dispatch({ type: "replaceAll", items: readStored() });
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = useCallback((item: CartItem) => dispatch({ type: "add", item }), []);
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "setQty", key, qty }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const replaceAll = useCallback((next: CartItem[]) => dispatch({ type: "replaceAll", items: next }), []);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ items, count: cartCount(items), total: cartTotal(items), add, setQty, remove, clear, replaceAll, isOpen, open, close }),
    [items, isOpen, add, setQty, remove, clear, replaceAll, open, close],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}

export { cartKey };
