import { describe, expect, it } from "vitest";
import { formatWhatsApp, normalizeWhatsApp, reorder, validateBanner, validateSettings, validateTestimonial } from "./content-input";

const settings = {
  whatsapp: "5521978603899", address: "R. Antônio Alves", reference: "Primeira barraca", hours: "Seg. a sáb., 9h às 19h",
  special_hours_text: null, special_hours_until: null, instagram: "https://www.instagram.com/casadoinvernoalcantara", about_text: "Texto",
};

describe("normalizeWhatsApp", () => {
  it("aceita número com máscara e põe o 55", () => expect(normalizeWhatsApp("(21) 97860-3899")).toBe("5521978603899"));
  it("mantém número já com 55", () => expect(normalizeWhatsApp("+55 21 97860-3899")).toBe("5521978603899"));
  it("aceita fixo com 10 dígitos", () => expect(normalizeWhatsApp("21 3333-4444")).toBe("552133334444"));
  it("rejeita lixo", () => expect(normalizeWhatsApp("abc")).toBeNull());
  it("rejeita número curto", () => expect(normalizeWhatsApp("97860-3899")).toBeNull());
});

describe("validateSettings", () => {
  it("ok com dados completos", () => expect(validateSettings(settings)).toBeNull());
  it("whatsapp inválido", () => expect(validateSettings({ ...settings, whatsapp: "abc" })).toMatch(/WhatsApp/));
  it("data sem aviso não faz sentido", () =>
    expect(validateSettings({ ...settings, special_hours_until: "2026-12-31" })).toBe("Escreva o aviso de horário especial ou apague a data"));
  it("data inválida", () =>
    expect(validateSettings({ ...settings, special_hours_text: "x", special_hours_until: "31/12" })).toBe("Data do aviso inválida"));
  it("campos obrigatórios", () => expect(validateSettings({ ...settings, address: " " })).toBe("Informe o endereço"));
  it("instagram precisa ser link", () => expect(validateSettings({ ...settings, instagram: "@casa" })).toMatch(/Instagram/));
});

describe("validateBanner", () => {
  const b = { image: "banners/x.webp", title: "T", subtitle: null, cta_label: "Ver", cta_href: "/verao", active: true };
  it("ok", () => expect(validateBanner(b)).toBeNull());
  it("exige imagem", () => expect(validateBanner({ ...b, image: "" })).toBe("Envie a imagem do banner"));
  it("botão precisa de texto e link juntos", () => expect(validateBanner({ ...b, cta_href: null })).toBe("Preencha o texto e o link do botão, ou deixe os dois vazios"));
  it("link interno ou https", () => expect(validateBanner({ ...b, cta_href: "javascript:alert(1)" })).toBe("O link deve começar com / ou https://"));
});

describe("validateTestimonial", () => {
  it("ok", () => expect(validateTestimonial({ name: "Ana", text: "Ótimo", rating: 5, active: true })).toBeNull());
  it("nota de 1 a 5", () => expect(validateTestimonial({ name: "Ana", text: "Ótimo", rating: 6, active: true })).toBe("A nota vai de 1 a 5"));
  it("exige nome e texto", () => expect(validateTestimonial({ name: "", text: "x", rating: 5, active: true })).toBe("Informe o nome"));
});

describe("reorder", () => {
  it("sobe um item", () => expect(reorder(["a", "b", "c"], "c", "up")).toEqual(["a", "c", "b"]));
  it("desce um item", () => expect(reorder(["a", "b", "c"], "a", "down")).toEqual(["b", "a", "c"]));
  it("no limite não muda", () => expect(reorder(["a", "b"], "a", "up")).toEqual(["a", "b"]));
  it("id inexistente não muda", () => expect(reorder(["a", "b"], "z", "up")).toEqual(["a", "b"]));
});

describe("formatWhatsApp", () => {
  it("celular", () => expect(formatWhatsApp("5521978603899")).toBe("(21) 97860-3899"));
  it("fixo", () => expect(formatWhatsApp("552133334444")).toBe("(21) 3333-4444"));
  it("formato desconhecido volta igual", () => expect(formatWhatsApp("123")).toBe("123"));
});
