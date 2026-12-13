"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { type TestimonialInput, validateTestimonial } from "@/lib/admin/content-input";
import { moveRow, nextPosition, type SimpleResult } from "@/lib/admin/positions";

const ERR = "Não foi possível salvar. Verifique a conexão e tente de novo.";

export async function saveTestimonial(input: TestimonialInput): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const row = { name: input.name.trim(), text: input.text.trim(), rating: input.rating, active: input.active };
  const invalid = validateTestimonial(row);
  if (invalid) return { ok: false, error: invalid };
  const { error } = input.id
    ? await supabase.from("testimonials").update(row).eq("id", input.id)
    : await supabase.from("testimonials").insert({ ...row, position: await nextPosition(supabase, "testimonials") });
  if (error) return { ok: false, error: ERR };
  revalidatePath("/");
  return { ok: true };
}

export async function moveTestimonial(id: string, dir: "up" | "down"): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const res = await moveRow(supabase, "testimonials", id, dir);
  if (res.ok) revalidatePath("/");
  return res;
}

export async function toggleTestimonial(id: string, active: boolean): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("testimonials").update({ active }).eq("id", id);
  if (error) return { ok: false, error: ERR };
  revalidatePath("/");
  return { ok: true };
}

export async function deleteTestimonial(id: string): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { ok: false, error: "Não foi possível excluir. Tente de novo." };
  revalidatePath("/");
  return { ok: true };
}
