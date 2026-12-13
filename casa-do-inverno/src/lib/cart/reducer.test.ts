import { describe, expect, it } from "vitest";
import { cartCount, cartKey, cartReducer, cartTotal, type CartItem } from "./reducer";

const item = (o: Partial<CartItem> = {}): CartItem => ({
  productId: "p1", slug: "biquini", name: "Biquíni", image: "/a.webp", unitPrice: 50, size: "M", color: null, qty: 1, ...o,
});

describe("cartReducer", () => {
  it("merges the same product, size and color into one line", () => {
    let s = cartReducer([], { type: "add", item: item() });
    s = cartReducer(s, { type: "add", item: item({ qty: 2 }) });
    expect(s).toHaveLength(1);
    expect(s[0].qty).toBe(3);
  });
  it("keeps different sizes as separate lines", () => {
    let s = cartReducer([], { type: "add", item: item({ size: "M" }) });
    s = cartReducer(s, { type: "add", item: item({ size: "G" }) });
    expect(s).toHaveLength(2);
  });
  it("keeps different colors as separate lines", () => {
    let s = cartReducer([], { type: "add", item: item({ color: "Azul" }) });
    s = cartReducer(s, { type: "add", item: item({ color: "Verde" }) });
    expect(s).toHaveLength(2);
  });
  it("removes the line when quantity goes to zero", () => {
    const s = cartReducer([item()], { type: "setQty", key: cartKey(item()), qty: 0 });
    expect(s).toEqual([]);
  });
  it("caps quantity at 99", () => {
    const s = cartReducer([item()], { type: "setQty", key: cartKey(item()), qty: 500 });
    expect(s[0].qty).toBe(99);
  });
  it("removes and clears", () => {
    expect(cartReducer([item()], { type: "remove", key: cartKey(item()) })).toEqual([]);
    expect(cartReducer([item(), item({ size: "G" })], { type: "clear" })).toEqual([]);
  });
  it("sums totals and counts", () => {
    const s = [item({ unitPrice: 59.9 }), item({ size: "G", unitPrice: 35, qty: 2 })];
    expect(cartTotal(s)).toBeCloseTo(129.9);
    expect(cartCount(s)).toBe(3);
  });
});
