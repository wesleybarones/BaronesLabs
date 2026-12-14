"use client";

import { CartContents } from "@/components/cart/CartContents";
import { useReconcile } from "@/components/cart/useReconcile";

export function CartPageClient() {
  const { notices, status, retry } = useReconcile(true);
  return <CartContents notices={notices} priceStatus={status} onRetry={retry} />;
}
