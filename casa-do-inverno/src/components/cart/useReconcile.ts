"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { reconcileCart } from "@/lib/cart/reconcile";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

export type PriceStatus = "checking" | "ok" | "error";

/**
 * Ao abrir o carrinho, confere preços, estoque e produtos removidos.
 * `status` só fica "ok" depois que os preços do servidor foram aplicados,
 * para o pedido nunca sair com valores antigos guardados no aparelho.
 */
export function useReconcile(active: boolean) {
  const { items, replaceAll } = useCart();
  const [notices, setNotices] = useState<string[]>([]);
  const [status, setStatus] = useState<PriceStatus>("checking");
  const [attempt, setAttempt] = useState(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const idsKey = [...new Set(items.map((i) => i.productId))].sort().join(",");

  useEffect(() => {
    if (!active) return;
    if (!idsKey) {
      setStatus("ok");
      return;
    }
    let cancelled = false;
    setStatus("checking");
    fetch("/api/cart/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: idsKey.split(",") }),
    })
      .then((r) => {
        if (!r.ok) throw new Error(`reconcile ${r.status}`);
        return r.json() as Promise<Product[]>;
      })
      .then((products) => {
        if (cancelled) return;
        const result = reconcileCart(itemsRef.current, products);
        if (result.notices.length) setNotices((n) => [...n, ...result.notices]);
        if (JSON.stringify(result.items) !== JSON.stringify(itemsRef.current)) replaceAll(result.items);
        setStatus("ok");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [active, idsKey, replaceAll, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { notices, status, retry, dismiss: () => setNotices([]) };
}
