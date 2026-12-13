import { describe, expect, it } from "vitest";
import { applyCatalogFilters, effectivePrice, isSoldOut, parseCatalogFilters } from "./catalog";
import type { Product } from "./types";

const base: Product = {
  id: "1", slug: "a", name: "A", description: "", category: "verao", theme: null, audience: "adulto",
  price: 50, promo_price: null, sizes: [], colors: [], images: [], image_alts: [], featured: false,
  visible: true, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z",
};
const p = (o: Partial<Product>): Product => ({ ...base, ...o });

describe("effectivePrice", () => {
  it("uses the promo price when lower", () => expect(effectivePrice(p({ price: 50, promo_price: 40 }))).toBe(40));
  it("ignores a promo price that is not lower", () => expect(effectivePrice(p({ price: 50, promo_price: 60 }))).toBe(50));
  it("uses the price when there is no promo", () => expect(effectivePrice(p({ price: 50 }))).toBe(50));
});

describe("isSoldOut", () => {
  it("is false for products without sizes", () => expect(isSoldOut(p({ sizes: [] }))).toBe(false));
  it("is true when every size is unavailable", () =>
    expect(isSoldOut(p({ sizes: [{ label: "P", available: false }] }))).toBe(true));
});

describe("applyCatalogFilters", () => {
  const items = [
    p({ id: "a", slug: "a", price: 80, audience: "infantil", sizes: [{ label: "6", available: true }], created_at: "2026-12-03T00:00:00Z" }),
    p({ id: "b", slug: "b", price: 30, sizes: [{ label: "6", available: false }, { label: "M", available: true }], created_at: "2026-12-05T00:00:00Z" }),
    p({ id: "c", slug: "c", price: 10, sizes: [{ label: "P", available: false }], created_at: "2026-12-09T00:00:00Z" }),
    p({ id: "d", slug: "d", price: 50, promo_price: 20, theme: "halloween", created_at: "2026-12-01T00:00:00Z" }),
  ];
  const ids = (xs: Product[]) => xs.map((x) => x.id);

  it("filters by audience", () => expect(ids(applyCatalogFilters(items, { audience: "infantil" }))).toEqual(["a"]));
  it("keeps only products with that size available", () => expect(ids(applyCatalogFilters(items, { size: "6" }))).toEqual(["a"]));
  it("filters by theme", () => expect(ids(applyCatalogFilters(items, { theme: "halloween" }))).toEqual(["d"]));
  it("sorts by lowest effective price with sold-out last", () =>
    expect(ids(applyCatalogFilters(items, { sort: "menor-preco" }))).toEqual(["d", "b", "a", "c"]));
  it("sorts by highest price with sold-out last", () =>
    expect(ids(applyCatalogFilters(items, { sort: "maior-preco" }))).toEqual(["a", "b", "d", "c"]));
  it("defaults to newest first with sold-out last", () =>
    expect(ids(applyCatalogFilters(items, {}))).toEqual(["b", "a", "d", "c"]));
});

describe("parseCatalogFilters", () => {
  it("maps the URL params", () =>
    expect(parseCatalogFilters({ publico: "infantil", tamanho: "6", tema: "halloween", ordem: "menor-preco" }))
      .toEqual({ audience: "infantil", size: "6", theme: "halloween", sort: "menor-preco" }));
  it("ignores invalid values", () => expect(parseCatalogFilters({ publico: "xyz", ordem: "nada", tema: ["a"] })).toEqual({}));
});

import { sizesInCatalog } from "./catalog";
describe("sizesInCatalog", () => {
  it("lists distinct sizes in shop order", () =>
    expect(sizesInCatalog([
      p({ sizes: [{ label: "G", available: true }, { label: "10", available: true }] }),
      p({ sizes: [{ label: "2", available: false }, { label: "P", available: true }] }),
    ])).toEqual(["2", "10", "P", "G"]));
});
