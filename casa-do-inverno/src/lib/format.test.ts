import { describe, expect, it } from "vitest";
import { formatBRL, slugify } from "./format";

const norm = (s: string) => s.replace(/ /g, " ");

describe("formatBRL", () => {
  it("formats reais with comma decimals", () => {
    expect(norm(formatBRL(59.9))).toBe("R$ 59,90");
    expect(norm(formatBRL(1234.5))).toBe("R$ 1.234,50");
  });
});

describe("slugify", () => {
  it("removes accents and punctuation", () => {
    expect(slugify("Biquíni Tomara que Caia c/ Cortininha!")).toBe("biquini-tomara-que-caia-c-cortininha");
  });
  it("collapses separators and trims dashes", () => {
    expect(slugify("  Maiô -- com   Zíper  ")).toBe("maio-com-ziper");
  });
});
