"use client";

import { useState } from "react";
import { SIZE_PRESETS } from "@/lib/admin/product-input";
import type { SizeOption } from "@/lib/types";

export function SizeChips({ value, onChange }: { value: SizeOption[]; onChange: (v: SizeOption[]) => void }) {
  const [custom, setCustom] = useState("");
  const has = (label: string) => value.some((s) => s.label === label);
  const add = (label: string) => {
    const l = label.trim();
    if (l && !has(l)) onChange([...value, { label: l, available: true }]);
  };

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Tamanhos</legend>
      <p className="text-xs text-ink-soft">Toque para adicionar. Desmarque &quot;disponível&quot; quando um tamanho esgotar. Sem tamanhos = tamanho único.</p>
      <div className="flex flex-wrap gap-2">
        {SIZE_PRESETS.filter((p) => !has(p)).map((p) => (
          <button key={p} type="button" aria-label={`Adicionar tamanho ${p}`} onClick={() => add(p)}
            className="min-h-11 min-w-11 border border-dashed border-ink/40 px-3 text-sm">+ {p}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="custom-size">Outro tamanho</label>
        <input id="custom-size" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Outro tamanho"
          className="min-h-11 flex-1 border border-ink/30 bg-white px-3 text-sm" />
        <button type="button" className="min-h-11 border border-ink px-3 text-sm" onClick={() => { add(custom); setCustom(""); }}>Adicionar</button>
      </div>
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((s, i) => (
            <li key={s.label} className="flex items-center justify-between gap-3 border border-ink/15 bg-white px-3 py-2">
              <span className="font-semibold">{s.label}</span>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={s.available} aria-label={`${s.label} disponível`} className="h-5 w-5"
                  onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, available: e.target.checked } : x)))} />
                {s.available ? "disponível" : "esgotado"}
              </label>
              <button type="button" aria-label={`Remover tamanho ${s.label}`} className="min-h-11 px-2 text-sm underline"
                onClick={() => onChange(value.filter((_, j) => j !== i))}>Remover</button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
