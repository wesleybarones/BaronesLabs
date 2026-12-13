import type { Audience, Category, SizeOption, Theme } from "../types";

export type ProductInput = {
  id?: string;
  name: string;
  description: string;
  category: Category;
  theme: Theme | null;
  audience: Audience;
  price: number;
  promo_price: number | null;
  sizes: SizeOption[];
  colors: string[];
  images: string[];
  image_alts: string[];
  featured: boolean;
  visible: boolean;
};

export const MAX_PHOTOS = 8;
export const SIZE_PRESETS = ["2", "4", "6", "8", "10", "12", "14", "PP", "P", "M", "G", "GG", "Único"];

export function validateProductInput(p: ProductInput): string | null {
  if (!p.name.trim()) return "Informe o nome do produto";
  if (!Number.isFinite(p.price) || p.price < 0) return "Informe um preço válido";
  if (p.promo_price != null) {
    if (!Number.isFinite(p.promo_price) || p.promo_price < 0) return "Informe um preço promocional válido";
    if (p.promo_price >= p.price) return "O preço promocional precisa ser menor que o preço";
  }
  if (p.category === "fantasias" && !p.theme) return "Escolha o tema: Carnaval ou Halloween";
  const seen = new Set<string>();
  for (const s of p.sizes) {
    if (seen.has(s.label)) return `Tamanho repetido: ${s.label}`;
    seen.add(s.label);
  }
  if (p.images.length > MAX_PHOTOS) return `Máximo de ${MAX_PHOTOS} fotos por produto`;
  return null;
}

export function uniqueSlug(base: string, taken: string[]): string {
  const root = base || "produto";
  const set = new Set(taken);
  if (!set.has(root)) return root;
  let n = 2;
  while (set.has(`${root}-${n}`)) n++;
  return `${root}-${n}`;
}

/** "R$ 1.234,50" → 1234.5; vazio → null; inválido → NaN. */
export function parsePrice(raw: string): number | null {
  const s = raw.replace(/R\$|\s/g, "");
  if (!s) return null;
  const normalized = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : Number.NaN;
}
