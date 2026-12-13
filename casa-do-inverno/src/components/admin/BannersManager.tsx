"use client";

import { useState } from "react";
import { deleteBanner, moveBanner, saveBanner, toggleBanner } from "@/app/admin/actions/banners";
import { validateBanner } from "@/lib/admin/content-input";
import { imageUrl } from "@/lib/images";
import type { Banner } from "@/lib/types";
import { ImageUploader, type Photo } from "./ImageUploader";
import { SortableList } from "./SortableList";
import { useAdminAction } from "./useAdminAction";

const field = "mt-1 block w-full min-h-12 border border-ink/30 bg-white px-3 text-base";
const btn = "min-h-11 border border-ink/30 px-3 text-xs uppercase tracking-wider disabled:opacity-50";

function BannerForm({ banner, onDone }: { banner?: Banner; onDone: () => void }) {
  const { run, pending, message, setMsg } = useAdminAction();
  const [photos, setPhotos] = useState<Photo[]>(banner ? [{ path: banner.image, alt: "" }] : []);
  const [title, setTitle] = useState(banner?.title ?? "");
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? "");
  const [ctaLabel, setCtaLabel] = useState(banner?.cta_label ?? "");
  const [ctaHref, setCtaHref] = useState(banner?.cta_href ?? "");
  const [active, setActive] = useState(banner?.active ?? true);
  const label = banner ? "Editar banner" : "Novo banner";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = { id: banner?.id, image: photos[0]?.path ?? "", title, subtitle, cta_label: ctaLabel || null, cta_href: ctaHref || null, active };
    const invalid = validateBanner(input);
    if (invalid) return setMsg({ ok: false, text: invalid });
    run(() => saveBanner(input), "Banner salvo", onDone);
  }

  return (
    <form aria-label={label} onSubmit={submit} noValidate className="space-y-4 border border-ink/15 bg-white/60 p-4">
      <h2 className="title-serif text-2xl">{label}</h2>
      <ImageUploader value={photos} onChange={(v) => setPhotos(v.slice(-1))} folder="banners" max={1} />
      <p className="text-xs text-ink-soft">Use uma foto deitada (horizontal). O texto aparece sobre a parte de baixo da foto.</p>
      <label className="block text-sm font-semibold">Título<input value={title} onChange={(e) => setTitle(e.target.value)} className={field} /></label>
      <label className="block text-sm font-semibold">Subtítulo<input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={field} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-semibold">Texto do botão<input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder="Ver verão" className={field} /></label>
        <label className="block text-sm font-semibold">Link do botão<input value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} placeholder="/verao" className={field} /></label>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5" /> Ativo (aparece na página inicial)
      </label>
      {message}
      <div className="flex gap-3">
        <button type="button" onClick={onDone} className="min-h-12 px-4 text-sm underline">Cancelar</button>
        <button type="submit" disabled={pending} className="min-h-12 flex-1 bg-ink text-sm uppercase tracking-widest text-cream disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar banner"}
        </button>
      </div>
    </form>
  );
}

export function BannersManager({ banners }: { banners: Banner[] }) {
  const { run, pending, message } = useAdminAction();
  const [editing, setEditing] = useState<string | "new" | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="title-serif text-3xl">Banners</h1>
        {editing !== "new" && (
          <button type="button" onClick={() => setEditing("new")} className="min-h-12 bg-ink px-4 text-xs uppercase tracking-widest text-cream">Novo banner</button>
        )}
      </div>
      <p className="text-sm text-ink-soft">Os banners passam sozinhos no topo da página inicial, nesta ordem. Sem banner ativo, aparece o banner padrão da marca.</p>
      {editing === "new" && <BannerForm onDone={() => setEditing(null)} />}
      {message}
      {banners.length === 0 ? (
        <p className="text-ink-soft">Nenhum banner cadastrado.</p>
      ) : (
        <SortableList items={banners} disabled={pending} onMove={(id, dir) => run(() => moveBanner(id, dir), "Ordem atualizada")}>
          {(b) =>
            editing === b.id ? (
              <BannerForm banner={b} onDone={() => setEditing(null)} />
            ) : (
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(b.image)} alt="" className="h-16 w-24 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{b.title || "(sem título)"}</p>
                  {b.subtitle && <p className="text-sm text-ink-soft">{b.subtitle}</p>}
                  {!b.active && <span className="mt-1 inline-block bg-ink/10 px-2 py-0.5 text-[11px] uppercase tracking-wider">Inativo</span>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className={btn} onClick={() => setEditing(b.id)}>Editar</button>
                    <button type="button" disabled={pending} className={btn} onClick={() => run(() => toggleBanner(b.id, !b.active), b.active ? "Banner desativado" : "Banner ativado")}>
                      {b.active ? "Desativar" : "Ativar"}
                    </button>
                    <button type="button" disabled={pending} className={`${btn} border-red-700 text-red-800`}
                      onClick={() => { if (confirm("Excluir este banner?")) run(() => deleteBanner(b.id), "Banner excluído"); }}>Excluir</button>
                  </div>
                </div>
              </div>
            )
          }
        </SortableList>
      )}
    </div>
  );
}
