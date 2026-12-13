"use client";

import { useState } from "react";
import { deleteTestimonial, moveTestimonial, saveTestimonial, toggleTestimonial } from "@/app/admin/actions/testimonials";
import { validateTestimonial } from "@/lib/admin/content-input";
import type { Testimonial } from "@/lib/types";
import { SortableList } from "./SortableList";
import { useAdminAction } from "./useAdminAction";

const field = "mt-1 block w-full min-h-12 border border-ink/30 bg-white px-3 text-base";
const btn = "min-h-11 border border-ink/30 px-3 text-xs uppercase tracking-wider disabled:opacity-50";

function TestimonialForm({ item, onDone }: { item?: Testimonial; onDone: () => void }) {
  const { run, pending, message, setMsg } = useAdminAction();
  const [name, setName] = useState(item?.name ?? "");
  const [text, setText] = useState(item?.text ?? "");
  const [rating, setRating] = useState(item?.rating ?? 5);
  const [active, setActive] = useState(item?.active ?? true);
  const label = item ? "Editar depoimento" : "Novo depoimento";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = { id: item?.id, name, text, rating, active };
    const invalid = validateTestimonial(input);
    if (invalid) return setMsg({ ok: false, text: invalid });
    run(() => saveTestimonial(input), "Depoimento salvo", onDone);
  }

  return (
    <form aria-label={label} onSubmit={submit} noValidate className="space-y-4 border border-ink/15 bg-white/60 p-4">
      <h2 className="title-serif text-2xl">{label}</h2>
      <label className="block text-sm font-semibold">Nome<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Só o primeiro nome" className={field} /></label>
      <label className="block text-sm font-semibold">Depoimento<textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className={`${field} py-2`} /></label>
      <label className="block text-sm font-semibold">Nota
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className={field}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5" /> Visível no site
      </label>
      {message}
      <div className="flex gap-3">
        <button type="button" onClick={onDone} className="min-h-12 px-4 text-sm underline">Cancelar</button>
        <button type="submit" disabled={pending} className="min-h-12 flex-1 bg-ink text-sm uppercase tracking-widest text-cream disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar depoimento"}
        </button>
      </div>
    </form>
  );
}

export function TestimonialsManager({ items }: { items: Testimonial[] }) {
  const { run, pending, message } = useAdminAction();
  const [editing, setEditing] = useState<string | "new" | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="title-serif text-3xl">Depoimentos</h1>
        {editing !== "new" && (
          <button type="button" onClick={() => setEditing("new")} className="min-h-12 bg-ink px-4 text-xs uppercase tracking-widest text-cream">Novo depoimento</button>
        )}
      </div>
      <p className="text-sm text-ink-soft">Copie avaliações reais do Google, só com o primeiro nome de quem escreveu.</p>
      {editing === "new" && <TestimonialForm onDone={() => setEditing(null)} />}
      {message}
      {items.length === 0 ? (
        <p className="text-ink-soft">Nenhum depoimento cadastrado.</p>
      ) : (
        <SortableList items={items} disabled={pending} onMove={(id, dir) => run(() => moveTestimonial(id, dir), "Ordem atualizada")}>
          {(t) =>
            editing === t.id ? (
              <TestimonialForm item={t} onDone={() => setEditing(null)} />
            ) : (
              <div>
                <p className="font-semibold">{t.name} <span className="text-gold" aria-label={`Nota ${t.rating} de 5`}>{"★".repeat(t.rating)}</span></p>
                <p className="mt-1 line-clamp-3 text-sm text-ink-soft">“{t.text}”</p>
                {!t.active && <span className="mt-1 inline-block bg-ink/10 px-2 py-0.5 text-[11px] uppercase tracking-wider">Oculto</span>}
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className={btn} onClick={() => setEditing(t.id)}>Editar</button>
                  <button type="button" disabled={pending} className={btn} onClick={() => run(() => toggleTestimonial(t.id, !t.active), t.active ? "Depoimento oculto" : "Depoimento visível")}>
                    {t.active ? "Ocultar" : "Mostrar"}
                  </button>
                  <button type="button" disabled={pending} className={`${btn} border-red-700 text-red-800`}
                    onClick={() => { if (confirm(`Excluir o depoimento de ${t.name}?`)) run(() => deleteTestimonial(t.id), "Depoimento excluído"); }}>Excluir</button>
                </div>
              </div>
            )
          }
        </SortableList>
      )}
    </div>
  );
}
