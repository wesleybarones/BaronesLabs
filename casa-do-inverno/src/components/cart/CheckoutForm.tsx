"use client";

import { useStoreWhatsApp } from "@/components/layout/StoreContext";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFab";
import { buildWhatsAppMessage, buildWhatsAppUrl, type Checkout } from "@/lib/cart/whatsapp";
import { useCart } from "./CartProvider";
import type { PriceStatus } from "./useReconcile";

export function CheckoutForm({ phone: phoneProp, priceStatus, onRetry }: { phone?: string; priceStatus: PriceStatus; onRetry?: () => void }) {
  const storePhone = useStoreWhatsApp();
  const phone = phoneProp ?? storePhone;
  const { items, clear } = useCart();
  const [name, setName] = useState("");
  const [delivery, setDelivery] = useState<Checkout["delivery"]>("retirada");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const href = buildWhatsAppUrl(phone, buildWhatsAppMessage(items, { name, delivery, address, notes }));

  function validate(e: React.MouseEvent) {
    const problem = !name.trim() ? "Informe seu nome" : delivery === "moto" && !address.trim() ? "Informe o endereço para entrega" : null;
    setError(problem);
    if (problem) {
      e.preventDefault();
      return;
    }
    setSent(true);
  }

  const field = "mt-1 w-full border border-ink/25 bg-cream px-3 py-2.5 text-base focus:border-ink focus:outline-none";

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="checkout-name" className="eyebrow text-ink-soft">Seu nome</label>
        <input id="checkout-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </div>
      <fieldset>
        <legend className="eyebrow text-ink-soft">Como quer receber?</legend>
        <div className="mt-2 grid gap-2">
          {([["retirada", "Retirar na barraca"], ["moto", "Entrega por moto (endereços próximos)"]] as const).map(([value, label]) => (
            <label key={value} className={`flex cursor-pointer items-center gap-3 border px-3 py-3 text-sm ${delivery === value ? "border-ink" : "border-ink/20"}`}>
              <input type="radio" name="delivery" value={value} checked={delivery === value} onChange={() => setDelivery(value)} className="accent-[var(--ink)]" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {delivery === "moto" && (
        <div>
          <label htmlFor="checkout-address" className="eyebrow text-ink-soft">Endereço para entrega</label>
          <textarea id="checkout-address" rows={2} className={field} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" />
          <p className="mt-1 text-xs text-ink-soft">O valor do frete por moto é combinado no WhatsApp.</p>
        </div>
      )}
      <div>
        <label htmlFor="checkout-notes" className="eyebrow text-ink-soft">Observação (opcional)</label>
        <textarea id="checkout-notes" rows={2} className={field} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-[#9b2c1f]">{error}</p>}
      {priceStatus === "ok" ? (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={validate}
          className="flex h-12 w-full items-center justify-center gap-2 bg-[#1f7a4d] text-xs font-semibold uppercase tracking-[0.18em] text-white">
          <WhatsAppIcon className="h-5 w-5" /> Enviar pedido pelo WhatsApp
        </a>
      ) : priceStatus === "checking" ? (
        <button type="button" disabled aria-live="polite"
          className="flex h-12 w-full items-center justify-center gap-2 bg-[#1f7a4d]/60 text-xs font-semibold uppercase tracking-[0.18em] text-white">
          Conferindo preços…
        </button>
      ) : (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-semibold text-[#9b2c1f]">Não conseguimos conferir os preços atualizados. Verifique a internet.</p>
          <button type="button" onClick={onRetry} className="h-12 w-full border border-ink text-xs font-semibold uppercase tracking-[0.18em]">
            Tentar de novo
          </button>
        </div>
      )}
      {sent && (
        <button type="button" onClick={() => { clear(); setSent(false); }} className="w-full border border-ink py-3 text-sm">
          Pedido enviado? Limpar carrinho
        </button>
      )}
    </div>
  );
}
