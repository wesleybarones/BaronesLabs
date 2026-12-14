"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { type ProductInput, uniqueSlug, validateProductInput } from "@/lib/admin/product-input";
import { removeStoredImages } from "@/lib/admin/remove-images";
import { slugify } from "@/lib/format";

export type ActionResult = { ok: true; id: string; slug: string } | { ok: false; error: string };

type Supabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

const GENERIC_ERROR = "Não foi possível salvar. Verifique a conexão e tente de novo.";

function revalidateProduct(category: string, slug: string) {
  revalidatePath("/");
  revalidatePath(`/${category}`);
  revalidatePath(`/produto/${slug}`);
}

async function takenSlugs(supabase: Supabase, base: string, excludeId?: string) {
  let q = supabase.from("products").select("id, slug").like("slug", `${base}%`);
  if (excludeId) q = q.neq("id", excludeId);
  const { data } = await q;
  return (data ?? []).map((r) => r.slug as string);
}

/** Remove do bucket as fotos que nenhum outro produto usa (cópias compartilham fotos). */
async function removeOrphanImages(supabase: Supabase, paths: string[], excludeId: string) {
  const stored = paths.filter((p) => p && !p.startsWith("/") && !p.startsWith("http"));
  if (!stored.length) return;
  const { data } = await supabase.from("products").select("images").neq("id", excludeId).overlaps("images", stored);
  const stillUsed = new Set((data ?? []).flatMap((r) => r.images as string[]));
  const orphans = stored.filter((p) => !stillUsed.has(p));
  if (orphans.length) await removeStoredImages(supabase, orphans);
}

function clean(input: ProductInput): ProductInput {
  const images = input.images.slice();
  return {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    theme: input.category === "fantasias" ? input.theme : null,
    colors: input.colors.map((c) => c.trim()).filter(Boolean),
    images,
    image_alts: images.map((_, i) => (input.image_alts[i] ?? "").trim()),
  };
}

export async function saveProduct(raw: ProductInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const input = clean(raw);
  const error = validateProductInput(input);
  if (error) return { ok: false, error };

  const row = {
    name: input.name,
    description: input.description,
    category: input.category,
    theme: input.theme,
    audience: input.audience,
    price: input.price,
    promo_price: input.promo_price,
    sizes: input.sizes,
    colors: input.colors,
    images: input.images,
    image_alts: input.image_alts,
    featured: input.featured,
    visible: input.visible,
  };

  if (input.id) {
    const { data: before } = await supabase.from("products").select("slug, category, images").eq("id", input.id).maybeSingle();
    if (!before) return { ok: false, error: "Produto não encontrado" };
    // O slug não muda ao editar: links compartilhados e carrinhos continuam valendo.
    const { error: dbError } = await supabase.from("products").update(row).eq("id", input.id);
    if (dbError) return { ok: false, error: GENERIC_ERROR };
    const removed = (before.images as string[]).filter((p) => !input.images.includes(p));
    await removeOrphanImages(supabase, removed, input.id);
    revalidateProduct(before.category as string, before.slug as string);
    if (before.category !== input.category) revalidatePath(`/${input.category}`);
    return { ok: true, id: input.id, slug: before.slug as string };
  }

  const base = slugify(input.name) || "produto";
  const slug = uniqueSlug(base, await takenSlugs(supabase, base));
  const { data, error: dbError } = await supabase.from("products").insert({ ...row, slug }).select("id").single();
  if (dbError || !data) return { ok: false, error: GENERIC_ERROR };
  revalidateProduct(input.category, slug);
  return { ok: true, id: data.id as string, slug };
}

/** Cria uma cópia oculta, para a dona ajustar antes de publicar. */
export async function duplicateProduct(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!p) return { ok: false, error: "Produto não encontrado" };
  // Base = slug inteiro: nomes que terminam em número ("biquini-tam-12") não perdem o número.
  const base = p.slug as string;
  const slug = uniqueSlug(base, await takenSlugs(supabase, base));
  const copy = {
    slug,
    name: `${p.name} (cópia)`,
    description: p.description,
    category: p.category,
    theme: p.theme,
    audience: p.audience,
    price: p.price,
    promo_price: p.promo_price,
    sizes: p.sizes,
    colors: p.colors,
    images: p.images,
    image_alts: p.image_alts,
    featured: false,
    visible: false,
  };
  const { data, error } = await supabase
    .from("products")
    .insert(copy)
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: GENERIC_ERROR };
  return { ok: true, id: data.id as string, slug };
}

export async function setVisibility(id: string, visible: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("products").update({ visible }).eq("id", id).select("slug, category").maybeSingle();
  if (error || !data) return { ok: false, error: GENERIC_ERROR };
  revalidateProduct(data.category as string, data.slug as string);
  return { ok: true, id, slug: data.slug as string };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("products").delete().eq("id", id).select("slug, category, images").maybeSingle();
  if (error || !data) return { ok: false, error: "Não foi possível excluir. Tente de novo." };
  await removeOrphanImages(supabase, data.images as string[], id);
  revalidateProduct(data.category as string, data.slug as string);
  return { ok: true, id, slug: data.slug as string };
}
