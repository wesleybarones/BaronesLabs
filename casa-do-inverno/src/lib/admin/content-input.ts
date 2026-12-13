import type { Banner, StoreSettings, Testimonial } from "../types";

export type BannerInput = Pick<Banner, "image" | "title" | "subtitle" | "cta_label" | "cta_href" | "active"> & { id?: string };
export type TestimonialInput = Pick<Testimonial, "name" | "text" | "rating" | "active"> & { id?: string };

/** "(21) 97860-3899" → "5521978603899". Devolve null se não for um número brasileiro válido. */
export function normalizeWhatsApp(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) d = `55${d}`;
  return /^55\d{10,11}$/.test(d) ? d : null;
}

const isLink = (href: string) => href.startsWith("/") ? !href.startsWith("//") : /^https:\/\/\S+$/.test(href);

export function validateSettings(s: StoreSettings): string | null {
  if (!normalizeWhatsApp(s.whatsapp)) return "WhatsApp inválido. Use DDD + número, por exemplo (21) 97860-3899";
  if (!s.address.trim()) return "Informe o endereço";
  if (!s.hours.trim()) return "Informe o horário normal";
  if (!/^https:\/\/(www\.)?instagram\.com\/\S+$/.test(s.instagram.trim())) return "O Instagram deve ser o link do perfil (https://www.instagram.com/…)";
  if (!s.about_text.trim()) return "Escreva o texto do Sobre";
  if (s.special_hours_until) {
    if (!s.special_hours_text?.trim()) return "Escreva o aviso de horário especial ou apague a data";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.special_hours_until) || Number.isNaN(Date.parse(s.special_hours_until))) return "Data do aviso inválida";
  }
  return null;
}

export function validateBanner(b: BannerInput): string | null {
  if (!b.image) return "Envie a imagem do banner";
  const label = b.cta_label?.trim(), href = b.cta_href?.trim();
  if (Boolean(label) !== Boolean(href)) return "Preencha o texto e o link do botão, ou deixe os dois vazios";
  if (href && !isLink(href)) return "O link deve começar com / ou https://";
  return null;
}

export function validateTestimonial(t: TestimonialInput): string | null {
  if (!t.name.trim()) return "Informe o nome";
  if (!t.text.trim()) return "Escreva o depoimento";
  if (!Number.isInteger(t.rating) || t.rating < 1 || t.rating > 5) return "A nota vai de 1 a 5";
  return null;
}

/** Move `id` uma posição para cima ou para baixo, devolvendo a nova ordem. */
export function reorder(ids: string[], id: string, dir: "up" | "down"): string[] {
  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return ids.slice();
  const next = ids.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** "5521978603899" → "(21) 97860-3899" para mostrar no formulário. */
export function formatWhatsApp(digits: string): string {
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : digits;
}
