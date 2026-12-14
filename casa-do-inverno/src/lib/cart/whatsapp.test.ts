import { describe, expect, it } from "vitest";
import type { CartItem } from "./reducer";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "./whatsapp";

const items: CartItem[] = [
  { productId: "1", slug: "b", name: "Biquíni Tomara que Caia", image: "", unitPrice: 59.9, size: "M", color: "Vermelho", qty: 1 },
  { productId: "2", slug: "s", name: "Sunga Infantil", image: "", unitPrice: 35, size: "6", color: null, qty: 2 },
];

describe("buildWhatsAppMessage", () => {
  it("matches the spec example for motorbike delivery", () => {
    const text = buildWhatsAppMessage(items, { name: "Ana", delivery: "moto", address: "Rua X, 10", notes: "Tocar a campainha" });
    expect(text).toBe(
      [
        "Olá, Casa do Inverno! Quero fazer um pedido:",
        "",
        "• 1x Biquíni Tomara que Caia: Tam. M, Cor Vermelho: R$ 59,90",
        "• 2x Sunga Infantil: Tam. 6: R$ 70,00",
        "",
        "Total dos produtos: R$ 129,90",
        "Receber: Entrega por moto (frete a combinar)",
        "Endereço: Rua X, 10",
        "Nome: Ana",
        "Obs.: Tocar a campainha",
      ].join("\n"),
    );
  });
  it("omits size when the item has none", () => {
    const text = buildWhatsAppMessage([{ ...items[0], size: null, color: null }], { name: "Ana", delivery: "retirada" });
    expect(text).toContain("• 1x Biquíni Tomara que Caia: R$ 59,90");
    expect(text).not.toContain("Tam.");
  });
  it("omits 'Tam.' for 'Único' sizes saved in older carts", () => {
    const text = buildWhatsAppMessage([{ ...items[1], size: "Único", qty: 1 }], { name: "Ana", delivery: "retirada" });
    expect(text).toContain("• 1x Sunga Infantil: R$ 35,00");
    expect(text).not.toContain("Tam.");
  });

  it("says pickup and has no address line for pickup", () => {
    const text = buildWhatsAppMessage(items, { name: "Ana", delivery: "retirada", address: "ignorado" });
    expect(text).toContain("Receber: Retirar na barraca");
    expect(text).not.toContain("Endereço:");
    expect(text).not.toContain("Obs.:");
  });
});

describe("buildWhatsAppUrl", () => {
  it("encodes special characters so they arrive intact", () => {
    const original = "A & B #1 👙\nOi, ção?";
    const url = buildWhatsAppUrl("5521978603899", original);
    expect(url.startsWith("https://wa.me/5521978603899?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1])).toBe(original);
    expect(url.split("?text=")[1]).not.toMatch(/[ #&\n]/);
  });
});
