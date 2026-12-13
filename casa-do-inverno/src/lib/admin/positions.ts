import "server-only";
import type { requireAdmin } from "../admin";
import { reorder } from "./content-input";

type Supabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
type Table = "banners" | "testimonials";

export type SimpleResult = { ok: true } | { ok: false; error: string };

/** Reescreve as posições 0..n-1 com `id` trocado de lugar com o vizinho. */
export async function moveRow(supabase: Supabase, table: Table, id: string, dir: "up" | "down"): Promise<SimpleResult> {
  const { data, error } = await supabase.from(table).select("id").order("position").order("created_at");
  if (error || !data) return { ok: false, error: "Não foi possível reordenar. Tente de novo." };
  const ids = reorder(data.map((r) => r.id as string), id, dir);
  const results = await Promise.all(ids.map((rowId, position) => supabase.from(table).update({ position }).eq("id", rowId)));
  return results.some((r) => r.error) ? { ok: false, error: "Não foi possível reordenar. Tente de novo." } : { ok: true };
}

export async function nextPosition(supabase: Supabase, table: Table): Promise<number> {
  const { data } = await supabase.from(table).select("position").order("position", { ascending: false }).limit(1).maybeSingle();
  return data ? (data.position as number) + 1 : 0;
}
