"use client";

import Image from "next/image";
import Link from "next/link";
import { cartKey } from "@/lib/cart/reducer";
import { formatBRL } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { useCart } from "./CartProvider";
import { CheckoutForm } from "./CheckoutForm";
import type { PriceStatus } from "./useReconcile";

export function CartContents({ notices, priceStatus, onRetry, onNavigate, phone }: { notices: string[]; priceStatus: PriceStatus; onRetry: () => void; onNavigate?: () => void; phone?: string }) {
  const { items, total, setQty, remove } = useCart();
  return (
    <div className="space-y-6">
      {notices.length > 0 && (
        <ul role="status" className="space-y-1 bg-cream-deep p-3 text-sm">
          {notices.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      )}
      {items.length === 0 ? (
        <div className="py-10 text-center">
          <p className="title-serif text-2xl">Seu carrinho está vazio</p>
          <Link href="/verao" onClick={onNavigate} className="mt-4 inline-block text-sm underline">Ver produtos</Link>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-ink/10">
            {items.map((i) => {
              const key = cartKey(i);
              return (
                <li key={key} className="flex gap-3 py-4">
                  <div className="relative h-24 w-20 shrink-0 bg-cream-deep">
                    {i.image && <Image src={imageUrl(i.image)} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <Link href={`/produto/${i.slug}`} onClick={onNavigate} className="font-serif text-lg leading-tight hover:underline">{i.name}</Link>
                    <p className="text-xs text-ink-soft">{[i.size && `Tam. ${i.size}`, i.color && `Cor ${i.color}`].filter(Boolean).join(" · ")}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center border border-ink/25">
                        <button type="button" aria-label={`Diminuir ${i.name}`} className="h-8 w-8" onClick={() => setQty(key, i.qty - 1)}>−</button>
                        <span className="w-6 text-center text-sm">{i.qty}</span>
                        <button type="button" aria-label={`Aumentar ${i.name}`} className="h-8 w-8" onClick={() => setQty(key, i.qty + 1)}>+</button>
                      </div>
                      <button type="button" className="text-xs underline" onClick={() => remove(key)}>Remover</button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold">{formatBRL(i.unitPrice * i.qty)}</p>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-between border-t border-ink/20 pt-4 text-lg">
            <span>Total dos produtos</span>
            <span className="font-semibold">{formatBRL(total)}</span>
          </div>
          <CheckoutForm phone={phone} priceStatus={priceStatus} onRetry={onRetry} />
        </>
      )}
    </div>
  );
}
