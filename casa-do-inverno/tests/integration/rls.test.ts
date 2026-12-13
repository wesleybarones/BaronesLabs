import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const anon = createClient(url, key, { auth: { persistSession: false } });

describe("RLS para visitantes (anon)", () => {
  it("lê somente produtos visíveis", async () => {
    const { data, error } = await anon.from("products").select("slug, visible");
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((p) => p.visible)).toBe(true);
    expect(data!.some((p) => p.slug === "produto-oculto-teste")).toBe(false);
  });

  const validRows: Record<string, object> = {
    products: { slug: `x-${Date.now()}`, name: "x", category: "verao", price: 1 },
    banners: { image: "/x.webp" },
    testimonials: { name: "x", text: "x" },
  };
  it.each(Object.keys(validRows))("RLS bloqueia inserção em %s", async (table) => {
    const { error } = await anon.from(table).insert(validRows[table]);
    expect(error?.code).toBe("42501");
  });

  it("não consegue alterar store_settings", async () => {
    const { data } = await anon.from("store_settings").update({ whatsapp: "0" }).eq("id", 1).select();
    expect(data ?? []).toHaveLength(0);
  });

  it("não vê a tabela admins", async () => {
    const { data } = await anon.from("admins").select("*");
    expect(data ?? []).toHaveLength(0);
  });

  it("não consegue enviar imagem ao bucket", async () => {
    const { error } = await anon.storage.from("product-images").upload(`teste-${Date.now()}.txt`, new Blob(["x"]));
    expect(error).not.toBeNull();
  });
});
