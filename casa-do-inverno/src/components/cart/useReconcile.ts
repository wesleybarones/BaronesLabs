"use client";

import { useEffect, useRef, useState } from "react";
import { reconcileCart } from "@/lib/cart/reconcile";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

/** Ao abrir o carrinho, confere preços, estoque e produtos removidos. */
export function useReconcile(active: boolean) {
  const { items, replaceAll } = useCart();
  const [notices, setNotices] = useState<string[]>([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const idsKey = [...new Set(items.map((i) => i.productId))].sort().join(",");

  useEffect(() => {
    if (!active || !idsKey) return;
    let cancelled = false;
    fetch("/api/cart/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: idsKey.split(",") }),
    })
      .then((r) => (r.ok ? (r.json() as Promise<Product[]>) : null))
      .then((products) => {
        if (cancelled || !products) return;
        const result = reconcileCart(itemsRef.current, products);
        if (result.notices.length) setNotices((n) => [...n, ...result.notices]);
        if (JSON.stringify(result.items) !== JSON.stringify(itemsRef.current)) replaceAll(result.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [active, idsKey, replaceAll]);

  return { notices, dismiss: () => setNotices([]) };
}
