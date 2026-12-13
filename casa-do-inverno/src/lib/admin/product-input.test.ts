import { describe, expect, it } from "vitest";
import { parsePrice, uniqueSlug, validateProductInput, type ProductInput } from "./product-input";

const valid: ProductInput = {
  name: "Maiô Teste", description: "", category: "verao", theme: null, audience: "adulto", price: 79.9, promo_price: null,
  sizes: [{ label: "P", available: true }], colors: [], images: [], image_alts: [], featured: false, visible: true,
};

describe("validateProductInput", () => {
  it("accepts a valid product", () => expect(validateProductInput(valid)).toBeNull());
  it("requires a name", () => expect(validateProductInput({ ...valid, name: "  " })).toBe("Informe o nome do produto"));
  it("requires a positive price", () => expect(validateProductInput({ ...valid, price: Number.NaN })).toBe("Informe um preço válido"));
  it("requires the promo to be lower than the price", () =>
    expect(validateProductInput({ ...valid, promo_price: 90 })).toBe("O preço promocional precisa ser menor que o preço"));
  it("requires a theme for fantasias", () =>
    expect(validateProductInput({ ...valid, category: "fantasias", theme: null })).toBe("Escolha o tema: Carnaval ou Halloween"));
  it("rejects duplicated sizes", () =>
    expect(validateProductInput({ ...valid, sizes: [{ label: "P", available: true }, { label: "P", available: false }] })).toBe("Tamanho repetido: P"));
  it("limits photos to 8", () => expect(validateProductInput({ ...valid, images: Array(9).fill("a.webp") })).toBe("Máximo de 8 fotos por produto"));
});

describe("uniqueSlug", () => {
  it("uses the base when free", () => expect(uniqueSlug("teste-maio", [])).toBe("teste-maio"));
  it("adds -2, -3… when taken", () => {
    expect(uniqueSlug("teste-maio", ["teste-maio"])).toBe("teste-maio-2");
    expect(uniqueSlug("teste-maio", ["teste-maio", "teste-maio-2"])).toBe("teste-maio-3");
  });
  it("falls back to 'produto' for empty names", () => expect(uniqueSlug("", [])).toBe("produto"));
});

describe("parsePrice", () => {
  it("accepts comma decimals", () => expect(parsePrice("79,90")).toBe(79.9));
  it("accepts R$ and thousands dots", () => expect(parsePrice("R$ 1.234,50")).toBe(1234.5));
  it("returns null for empty", () => expect(parsePrice(" ")).toBeNull());
  it("returns NaN for garbage", () => expect(parsePrice("abc")).toBeNaN());
});
