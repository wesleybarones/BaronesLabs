"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/banners", label: "Banners" },
  { href: "/admin/depoimentos", label: "Depoimentos" },
  { href: "/admin/loja", label: "Loja" },
];

export function AdminTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Seções do painel" className="mx-auto flex max-w-3xl overflow-x-auto px-2">
      {TABS.map((t) => {
        const active = path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm ${active ? "border-ink font-semibold" : "border-transparent text-ink-soft"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
