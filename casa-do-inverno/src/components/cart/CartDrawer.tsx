"use client";

import { useEffect, useRef } from "react";
import { CartContents } from "./CartContents";
import { useCart } from "./CartProvider";
import { useReconcile } from "./useReconcile";

export function CartDrawer({ phone }: { phone?: string }) {
  const { isOpen, close } = useCart();
  const { notices, dismiss, status, retry } = useReconcile(isOpen);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    opener.current = document.activeElement;
    panel.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const focusables = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (opener.current as HTMLElement | null)?.focus?.();
      dismiss();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, close]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/50" onClick={close} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Seu carrinho" tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-2xl outline-none">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="title-serif text-3xl">Seu carrinho</h2>
          <button type="button" onClick={close} aria-label="Fechar carrinho" className="p-2 text-2xl leading-none">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <CartContents notices={notices} priceStatus={status} onRetry={retry} onNavigate={close} phone={phone} />
          <button type="button" onClick={close} className="mt-6 w-full py-2 text-sm underline">Continuar comprando</button>
        </div>
      </div>
    </div>
  );
}
