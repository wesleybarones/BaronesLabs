"use client";

import { useRef, useState } from "react";
import { MAX_PHOTOS } from "@/lib/admin/product-input";
import { compressImage } from "@/lib/compress";
import { BUCKET, imageUrl } from "@/lib/images";
import { createBrowserClient } from "@/lib/supabase/browser";

export type Photo = { path: string; alt: string };

export function ImageUploader({ value, onChange, folder = "products", max = MAX_PHOTOS }: {
  value: Photo[];
  onChange: (v: Photo[]) => void;
  folder?: string;
  max?: number;
}) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(value);
  latest.current = value;

  async function upload(files: FileList) {
    setError(null);
    const room = max - latest.current.length;
    const list = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > room) setError(`Máximo de ${max} fotos`);
    const supabase = createBrowserClient();
    for (const file of list) {
      setBusy((n) => n + 1);
      try {
        const webp = await compressImage(file);
        const path = `${folder}/${crypto.randomUUID()}.webp`;
        const { error: upError } = await supabase.storage.from(BUCKET).upload(path, webp, { contentType: "image/webp" });
        if (upError) throw new Error("Falha ao enviar a foto. Verifique a conexão e tente de novo.");
        latest.current = [...latest.current, { path, alt: "" }];
        onChange(latest.current);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Falha ao enviar a foto.");
      } finally {
        setBusy((n) => n - 1);
      }
    }
  }

  const move = (i: number, d: -1 | 1) => {
    const next = value.slice();
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Fotos</legend>
      <p className="text-xs text-ink-soft">A primeira foto é a capa. Até {max} fotos; elas são reduzidas antes de enviar.</p>
      <ol className="space-y-3">
        {value.map((p, i) => (
          <li key={p.path} className="flex gap-3 border border-ink/15 bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(p.path)} alt={`Foto ${i + 1}`} className="h-20 w-20 shrink-0 object-cover" />
            <div className="flex flex-1 flex-col gap-2">
              {i === 0 && <span className="eyebrow text-[10px]">Capa</span>}
              <label className="text-xs">
                Descrição da foto {i + 1} (opcional)
                <input value={p.alt} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  className="mt-1 block w-full border border-ink/30 px-2 py-2 text-sm" />
              </label>
              <div className="flex gap-1 text-sm">
                <button type="button" disabled={i === 0} aria-label={`Mover foto ${i + 1} para cima`} onClick={() => move(i, -1)} className="min-h-11 min-w-11 border border-ink/30 disabled:opacity-30">↑</button>
                <button type="button" disabled={i === value.length - 1} aria-label={`Mover foto ${i + 1} para baixo`} onClick={() => move(i, 1)} className="min-h-11 min-w-11 border border-ink/30 disabled:opacity-30">↓</button>
                <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="min-h-11 px-3 underline">Remover</button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {value.length < max && (
        <label className="flex min-h-12 cursor-pointer items-center justify-center border border-dashed border-ink/50 text-sm font-semibold">
          {busy > 0 ? "Enviando foto…" : "+ Adicionar fotos"}
          <input type="file" accept="image/*" multiple aria-label="Adicionar fotos" className="sr-only"
            onChange={(e) => { if (e.target.files?.length) void upload(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
