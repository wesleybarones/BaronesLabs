"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, duplicateProduct, setVisibility } from "@/app/admin/actions/products";

export function ProductRowActions({ id, name, visible }: { id: string; name: string; visible: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = (fn: () => Promise<{ ok: true; slug: string } | { ok: false; error: string }>, okText: (slug: string) => string) =>
    start(async () => {
      try {
        const res = await fn();
        setMsg(res.ok ? { ok: true, text: okText(res.slug) } : { ok: false, text: res.error });
        if (res.ok) router.refresh();
      } catch {
        setMsg({ ok: false, text: "Algo deu errado. Tente de novo." });
      }
    });

  const btn = "min-h-11 border border-ink/30 px-3 text-xs uppercase tracking-wider disabled:opacity-50";
  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/produtos/${id}`} className={`${btn} flex items-center`}>Editar</Link>
        <button type="button" disabled={pending} className={btn} onClick={() => run(() => duplicateProduct(id), (s) => `Cópia criada: ${s}`)}>Duplicar</button>
        <button type="button" disabled={pending} className={btn}
          onClick={() => run(() => setVisibility(id, !visible), () => (visible ? "Produto oculto" : "Produto visível no site"))}>
          {visible ? "Ocultar" : "Mostrar"}
        </button>
        <button type="button" disabled={pending} className={`${btn} border-red-700 text-red-800`}
          onClick={() => { if (confirm(`Excluir "${name}"? Isso não pode ser desfeito.`)) run(() => deleteProduct(id), () => "Produto excluído"); }}>
          Excluir
        </button>
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-800" : "text-red-800"}`}>{msg.text}</p>}
    </div>
  );
}
