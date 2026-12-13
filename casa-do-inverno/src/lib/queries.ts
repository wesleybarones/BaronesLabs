import "server-only";
import { createPublicClient } from "./supabase/server";
import { SITE } from "./site";
import type { Banner, Category, Product, StoreSettings, Testimonial } from "./types";

const FALLBACK_SETTINGS: StoreSettings = {
  whatsapp: SITE.whatsapp,
  address: SITE.address,
  reference: SITE.reference,
  hours: SITE.hours,
  special_hours_text: null,
  special_hours_until: null,
  instagram: SITE.instagram,
  about_text: "Há mais de 30 anos no mesmo ponto da Rua Antônio Alves, em Alcântara.",
};

const PRODUCT_COLUMNS =
  "id, slug, name, description, category, theme, audience, price, promo_price, sizes, colors, images, image_alts, featured, visible, created_at, updated_at";

function normalize(row: Record<string, unknown>): Product {
  const p = row as unknown as Product;
  return { ...p, price: Number(p.price), promo_price: p.promo_price == null ? null : Number(p.promo_price) };
}

export async function getSettings(): Promise<StoreSettings> {
  const { data, error } = await createPublicClient().from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) return FALLBACK_SETTINGS;
  return data as StoreSettings;
}

export async function getBanners(): Promise<Banner[]> {
  const { data } = await createPublicClient().from("banners").select("*").eq("active", true).order("position");
  return (data ?? []) as Banner[];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data } = await createPublicClient().from("testimonials").select("*").eq("active", true).order("position");
  return (data ?? []) as Testimonial[];
}

export async function getProducts(opts: { category?: Category; featured?: boolean; limit?: number } = {}): Promise<Product[]> {
  let q = createPublicClient().from("products").select(PRODUCT_COLUMNS).eq("visible", true).order("created_at", { ascending: false });
  if (opts.category) q = q.eq("category", opts.category);
  if (opts.featured) q = q.eq("featured", true);
  if (opts.limit) q = q.limit(opts.limit);
  const { data } = await q;
  return (data ?? []).map(normalize);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data } = await createPublicClient().from("products").select(PRODUCT_COLUMNS).eq("slug", slug).eq("visible", true).maybeSingle();
  return data ? normalize(data) : null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const { data } = await createPublicClient().from("products").select(PRODUCT_COLUMNS).in("id", ids).eq("visible", true);
  return (data ?? []).map(normalize);
}
