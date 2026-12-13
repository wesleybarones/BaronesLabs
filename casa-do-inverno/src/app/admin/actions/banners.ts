"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { type BannerInput, validateBanner } from "@/lib/admin/content-input";
import { moveRow, nextPosition, type SimpleResult } from "@/lib/admin/positions";
import { BUCKET } from "@/lib/images";

const ERR = "Não foi possível salvar. Verifique a conexão e tente de novo.";
const blank = (s: string | null | undefined) => (s?.trim() ? s.trim() : null);
const isStored = (p: string) => !!p && !p.startsWith("/") && !p.startsWith("http");

export async function saveBanner(input: BannerInput): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const row = {
    image: input.image,
    title: blank(input.title),
    subtitle: blank(input.subtitle),
    cta_label: blank(input.cta_label),
    cta_href: blank(input.cta_href),
    active: input.active,
  };
  const invalid = validateBanner(row);
  if (invalid) return { ok: false, error: invalid };
  if (input.id) {
    const { data: before } = await supabase.from("banners").select("image").eq("id", input.id).maybeSingle();
    const { error } = await supabase.from("banners").update(row).eq("id", input.id);
    if (error) return { ok: false, error: ERR };
    if (before && before.image !== row.image && isStored(before.image as string)) await supabase.storage.from(BUCKET).remove([before.image as string]);
  } else {
    const { error } = await supabase.from("banners").insert({ ...row, position: await nextPosition(supabase, "banners") });
    if (error) return { ok: false, error: ERR };
  }
  revalidatePath("/");
  return { ok: true };
}

export async function moveBanner(id: string, dir: "up" | "down"): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const res = await moveRow(supabase, "banners", id, dir);
  if (res.ok) revalidatePath("/");
  return res;
}

export async function toggleBanner(id: string, active: boolean): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("banners").update({ active }).eq("id", id);
  if (error) return { ok: false, error: ERR };
  revalidatePath("/");
  return { ok: true };
}

export async function deleteBanner(id: string): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("banners").delete().eq("id", id).select("image").maybeSingle();
  if (error || !data) return { ok: false, error: "Não foi possível excluir. Tente de novo." };
  if (isStored(data.image as string)) await supabase.storage.from(BUCKET).remove([data.image as string]);
  revalidatePath("/");
  return { ok: true };
}
