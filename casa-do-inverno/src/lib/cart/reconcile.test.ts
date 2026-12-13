import { describe, expect, it } from "vitest";
import { makeProduct } from "@/test/fixtures";
import type { CartItem } from "./reducer";
import { reconcileCart } from "./reconcile";

const item = (o: Partial<CartItem> = {}): CartItem => ({
  productId: "1", slug: "biquini", name: "Biquíni Cortininha", image: "/seed/a.webp", unitPrice: 59.9, size: "P", color: null, qty: 1, ...o,
});

describe("reconcileCart", () => {
  it("keeps items that are unchanged, without notices", () => {
    const r = reconcileCart([item()], [makeProduct()]);
    expect(r.items).toEqual([item()]);
    expect(r.notices).toEqual([]);
  });
  it("removes products that no longer exist", () => {
    const r = reconcileCart([item({ productId: "x", name: "Maiô Antigo" })], [makeProduct()]);
    expect(r.items).toEqual([]);
    expect(r.notices).toEqual(["Maiô Antigo não está mais disponível"]);
  });
  it("updates the price when it changed", () => {
    const r = reconcileCart([item({ unitPrice: 70 })], [makeProduct({ price: 59.9 })]);
    expect(r.items[0].unitPrice).toBe(59.9);
    expect(r.notices[0]).toMatch(/Biquíni Cortininha mudou de preço/);
  });
  it("uses the promo price", () => {
    const r = reconcileCart([item()], [makeProduct({ price: 59.9, promo_price: 49.9 })]);
    expect(r.items[0].unitPrice).toBe(49.9);
  });
  it("removes a size that sold out", () => {
    const r = reconcileCart([item({ size: "P" })], [makeProduct({ sizes: [{ label: "P", available: false }, { label: "M", available: true }] })]);
    expect(r.items).toEqual([]);
    expect(r.notices).toEqual(["Biquíni Cortininha (tam. P) esgotou"]);
  });
  it("removes a size that was deleted", () => {
    const r = reconcileCart([item({ size: "GG" })], [makeProduct({ sizes: [{ label: "P", available: true }] })]);
    expect(r.items).toEqual([]);
  });
  it("refreshes name, slug and image", () => {
    const r = reconcileCart([item({ name: "Velho" })], [makeProduct({ name: "Biquíni Novo", images: ["/b.webp"] })]);
    expect(r.items[0]).toMatchObject({ name: "Biquíni Novo", image: "/b.webp" });
  });
});
