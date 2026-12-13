"use client";

import Link from "next/link";
import { useState } from "react";
import { NAV } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";

type Props = { cartCount: number; onCartClick?: () => void };

export function Header({ cartCount, onCartClick }: Props) {
  const [open, setOpen] = useState(false);
  const label = `Carrinho, ${cartCount} ${cartCount === 1 ? "item" : "itens"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <button
          type="button"
          className="-ml-2 p-2 md:hidden"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
          </svg>
        </button>

        <Link href="/" aria-label="Casa do Inverno, página inicial" className="flex items-center">
          <Logo size="sm" />
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="eyebrow py-2 hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" aria-label={label} onClick={onCartClick} className="relative -mr-2 p-2">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 8h14l-1.2 12H6.2L5 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          {cartCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.7rem] font-semibold text-cream">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Menu" className="border-t border-ink/10 md:hidden">
          <ul className="flex flex-col px-4 py-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block py-3 font-serif text-2xl">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
