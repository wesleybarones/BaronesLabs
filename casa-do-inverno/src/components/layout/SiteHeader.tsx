"use client";

import { useCart } from "@/components/cart/CartProvider";
import { Header } from "./Header";

export function SiteHeader() {
  const { count, open } = useCart();
  return <Header cartCount={count} onCartClick={open} />;
}
