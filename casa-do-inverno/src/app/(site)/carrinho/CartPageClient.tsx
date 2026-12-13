"use client";

import { CartContents } from "@/components/cart/CartContents";
import { useReconcile } from "@/components/cart/useReconcile";

export function CartPageClient() {
  const { notices } = useReconcile(true);
  return <CartContents notices={notices} />;
}
