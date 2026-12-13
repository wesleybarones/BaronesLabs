"use client";

import { useState } from "react";
import { saveSettings } from "@/app/admin/actions/settings";
import { formatWhatsApp, validateSettings } from "@/lib/admin/content-input";
import type { StoreSettings } from "@/lib/types";
import { useAdminAction } from "./useAdminAction";

const field = "mt-1 block w-full min-h-12 border border-ink/30 bg-white px-3 text-base font-normal";

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const { run, pending, message, setMsg } = useAdminAction();
  const [s, setS] = useState({
    ...settings,
    whatsapp: formatWhatsApp(settings.whatsapp),
    special_hours_text: settings.special_hours_text ?? "",
    special_hours_until: settings.special_hours_until ?? "",
  });
  const set = (k: keyof typeof s) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS({ ...s, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input: StoreSettings = { ...s, special_hours_text: s.special_hours_text || null, special_hours_until: s.special_hours_until || null };
    const invalid = validateSettings(input);
    if (invalid) return setMsg({ ok: false, text: invalid });
    run(() => saveSettings(input), "Informações salvas");
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <h1 className="title-serif text-3xl">Informações da loja</h1>
      <div>
        <label className="block text-sm font-semibold">WhatsApp (com DDD)
          <input inputMode="tel" value={s.whatsapp} onChange={set("whatsapp")} aria-describedby="ajuda-whatsapp" className={field} />
        </label>
        <p id="ajuda-whatsapp" className="mt-1 text-xs text-ink-soft">Os pedidos do carrinho chegam neste número.</p>
      </div>
      <label className="block text-sm font-semibold">Endereço<input value={s.address} onChange={set("address")} className={field} /></label>
      <label className="block text-sm font-semibold">Referência<input value={s.reference} onChange={set("reference")} className={field} /></label>
      <label className="block text-sm font-semibold">Horário normal<input value={s.hours} onChange={set("hours")} className={field} /></label>

      <fieldset className="space-y-3 border border-ink/15 p-4">
        <legend className="px-1 text-sm font-semibold">Horário especial (dezembro, feriados…)</legend>
        <label className="block text-sm font-semibold">Aviso de horário especial
          <input value={s.special_hours_text} onChange={set("special_hours_text")} placeholder="Dezembro: todos os dias, 8h às 20h" className={field} />
        </label>
        <label className="block text-sm font-semibold">Aviso válido até (opcional)
          <input type="date" value={s.special_hours_until} onChange={set("special_hours_until")} aria-describedby="ajuda-validade" className={field} />
        </label>
        <p id="ajuda-validade" className="text-xs text-ink-soft">Depois deste dia o aviso some sozinho. Sem data, fica até você apagar o texto.</p>
      </fieldset>

      <label className="block text-sm font-semibold">Instagram (link do perfil)<input value={s.instagram} onChange={set("instagram")} className={field} /></label>
      <label className="block text-sm font-semibold">Texto do Sobre
        <textarea value={s.about_text} onChange={set("about_text")} rows={6} className={`${field} py-2`} />
      </label>

      {message}
      <div className="sticky bottom-0 -mx-4 border-t border-ink/10 bg-cream px-4 py-3">
        <button type="submit" disabled={pending} className="min-h-12 w-full bg-ink text-sm uppercase tracking-widest text-cream disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar informações"}
        </button>
      </div>
    </form>
  );
}
