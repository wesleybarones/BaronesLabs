import type { Audience, Product, Theme } from "./types";

export type CatalogSort = "novidades" | "menor-preco" | "maior-preco";
export type CatalogFilters = { audience?: Audience; size?: string; theme?: Theme; sort?: CatalogSort };

export function effectivePrice(p: Product): number {
  return p.promo_price != null && p.promo_price < p.price ? p.promo_price : p.price;
}

export function isSoldOut(p: Product): boolean {
  return p.sizes.length > 0 && p.sizes.every((s) => !s.available);
}

export function applyCatalogFilters(products: Product[], f: CatalogFilters): Product[] {
  const filtered = products.filter(
    (p) =>
      (!f.audience || p.audience === f.audience) &&
      (!f.theme || p.theme === f.theme) &&
      (!f.size || p.sizes.some((s) => s.label === f.size && s.available)),
  );
  const cmp: Record<CatalogSort, (a: Product, b: Product) => number> = {
    novidades: (a, b) => b.created_at.localeCompare(a.created_at),
    "menor-preco": (a, b) => effectivePrice(a) - effectivePrice(b),
    "maior-preco": (a, b) => effectivePrice(b) - effectivePrice(a),
  };
  const byOrder = cmp[f.sort ?? "novidades"];
  return [...filtered].sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || byOrder(a, b));
}

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export function parseCatalogFilters(sp: Params): CatalogFilters {
  const f: CatalogFilters = {};
  const audience = one(sp.publico);
  if (audience === "infantil" || audience === "adulto") f.audience = audience;
  const size = one(sp.tamanho);
  if (size && size.length <= 10) f.size = size;
  const theme = one(sp.tema);
  if (theme === "carnaval" || theme === "halloween") f.theme = theme;
  const sort = one(sp.ordem);
  if (sort === "novidades" || sort === "menor-preco" || sort === "maior-preco") f.sort = sort;
  return f;
}

export function sizesInCatalog(products: Product[]): string[] {
  const order = ["2", "4", "6", "8", "10", "12", "14", "PP", "P", "M", "G", "GG", "Único"];
  const set = new Set(products.flatMap((p) => p.sizes.map((s) => s.label)));
  return [...set].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
}
