"use client";

import { useStoreWhatsApp } from "@/components/layout/StoreContext";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFab";
import { effectivePrice, isSoldOut } from "@/lib/catalog";
import { buildWhatsAppUrl } from "@/lib/cart/whatsapp";
import { isSingleSize } from "@/lib/format";
import type { Product } from "@/lib/types";

function OptionGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="eyebrow text-ink-soft">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ label, name, checked, disabled, onChange, ariaLabel }: {
  label: string; name: string; checked: boolean; disabled?: boolean; onChange: () => void; ariaLabel?: string;
}) {
  return (
    <label className={`relative min-w-12 cursor-pointer border px-3 py-2 text-center text-sm transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent
      ${checked ? "border-accent bg-accent text-accent-ink" : "border-ink/30"} ${disabled ? "cursor-not-allowed text-ink/35 line-through" : "hover:border-ink"}`}>
      <input type="radio" name={name} className="sr-only" checked={checked} disabled={disabled} onChange={onChange} aria-label={ariaLabel ?? label} />
      {label}
    </label>
  );
}

export function AddToCart({ product, phone: phoneProp, productUrl }: { product: Product; phone?: string; productUrl?: string }) {
  const storePhone = useStoreWhatsApp();
  const phone = phoneProp ?? storePhone;
  const { add, open } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const soldOut = isSoldOut(product);
  const singleSize = product.sizes.length === 1 && isSingleSize(product.sizes[0].label);
  const needsSize = product.sizes.length > 0 && !singleSize;
  const needsColor = product.colors.length > 0;
  const ready = (!needsSize || size) && (!needsColor || color);

  const question = buildWhatsAppUrl(phone, `Olá! Tenho uma dúvida sobre: ${product.name}${productUrl ? ` (${productUrl})` : ""}`);

  function handleAdd() {
    if (!ready) return;
    add({
      productId: product.id, slug: product.slug, name: product.name, image: product.images[0] ?? "",
      unitPrice: effectivePrice(product), size, color, qty,
    });
    open();
  }

  return (
    <div>
      {singleSize && <p className="mt-6 text-sm text-ink-soft">Tamanho único</p>}
      {needsSize && (
        <OptionGroup legend="Tamanho">
          {product.sizes.map((s) => (
            <Chip key={s.label} name="tamanho" label={s.label} checked={size === s.label} disabled={!s.available}
              ariaLabel={s.available ? s.label : `${s.label} (esgotado)`} onChange={() => setSize(s.label)} />
          ))}
        </OptionGroup>
      )}
      {needsColor && (
        <OptionGroup legend="Cor">
          {product.colors.map((c) => (
            <Chip key={c} name="cor" label={c} checked={color === c} onChange={() => setColor(c)} />
          ))}
        </OptionGroup>
      )}

      {soldOut ? (
        <p className="mt-8 inline-block bg-ink px-4 py-2 text-sm uppercase tracking-widest text-cream">Esgotado</p>
      ) : (
        <div className="mt-8 flex gap-3">
          <div className="flex items-center border border-ink/30">
            <button type="button" aria-label="Diminuir quantidade" className="h-12 w-10" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span aria-live="polite" aria-label={`Quantidade ${qty}`} className="w-8 text-center">{qty}</span>
            <button type="button" aria-label="Aumentar quantidade" className="h-12 w-10" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
          </div>
          <button type="button" disabled={!ready} onClick={handleAdd}
            className="h-12 flex-1 bg-accent px-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent-ink transition disabled:cursor-not-allowed disabled:opacity-40">
            Adicionar ao carrinho
          </button>
        </div>
      )}
      {!soldOut && !ready && (
        <p className="mt-2 text-xs text-ink-soft">
          Escolha {[needsSize && !size ? "o tamanho" : null, needsColor && !color ? "a cor" : null].filter(Boolean).join(" e ")} para adicionar.
        </p>
      )}

      <a href={question} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm underline">
        <WhatsAppIcon className="h-4 w-4" /> Dúvida? Chama no WhatsApp
      </a>
    </div>
  );
}
