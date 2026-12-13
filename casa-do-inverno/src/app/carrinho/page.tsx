import type { Metadata } from "next";
import { CartPageClient } from "./CartPageClient";

export const metadata: Metadata = { title: "Carrinho", robots: { index: false } };

export default function CartPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-12">
      <h1 className="title-serif text-5xl">Carrinho</h1>
      <div className="mt-8"><CartPageClient /></div>
    </main>
  );
}
