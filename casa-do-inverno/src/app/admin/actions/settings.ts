"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { normalizeWhatsApp, validateSettings } from "@/lib/admin/content-input";
import type { SimpleResult } from "@/lib/admin/positions";
import type { StoreSettings } from "@/lib/types";

export async function saveSettings(input: StoreSettings): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const s: StoreSettings = {
    whatsapp: input.whatsapp,
    address: input.address.trim(),
    reference: input.reference.trim(),
    hours: input.hours.trim(),
    special_hours_text: input.special_hours_text?.trim() || null,
    special_hours_until: input.special_hours_until || null,
    instagram: input.instagram.trim(),
    about_text: input.about_text.trim(),
  };
  const invalid = validateSettings(s);
  if (invalid) return { ok: false, error: invalid };
  const { error } = await supabase.from("store_settings").update({ ...s, whatsapp: normalizeWhatsApp(s.whatsapp) }).eq("id", 1);
  if (error) return { ok: false, error: "Não foi possível salvar. Verifique a conexão e tente de novo." };
  revalidatePath("/", "layout");
  return { ok: true };
}
