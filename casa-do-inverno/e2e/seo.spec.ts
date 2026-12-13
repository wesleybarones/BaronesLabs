import { createClient } from "@supabase/supabase-js";
import { expect, type Page, test } from "@playwright/test";

async function jsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((b) => JSON.parse(b));
}

test("home tem JSON-LD de loja com endereço, telefone e horário", async ({ page }) => {
  await page.goto("/");
  const store = (await jsonLd(page)).find((d) => d["@type"] === "ClothingStore");
  expect(store).toBeTruthy();
  expect(store.address.postalCode).toBe("24710-390");
  expect(store.telephone).toBe("+5521978603899");
  expect(store.openingHoursSpecification).toEqual([
    expect.objectContaining({
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "19:00",
    }),
  ]);
});

test("produto tem JSON-LD Product em BRL e Open Graph com a capa", async ({ page }) => {
  await page.goto("/produto/gorro-de-la");
  const product = (await jsonLd(page)).find((d) => d["@type"] === "Product");
  expect(product.name).toBeTruthy();
  expect(product.offers.priceCurrency).toBe("BRL");
  expect(Number(product.offers.price)).toBeGreaterThan(0);
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /\.webp/);
});

test("sitemap lista as 4 páginas e os produtos visíveis, e não o oculto", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of ["", "/inverno", "/verao", "/fantasias"]) expect(xml).toMatch(new RegExp(`<loc>https?://[^<]+${p}</loc>`));
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data } = await supabase.from("products").select("slug").eq("visible", true);
  expect(data!.length).toBeGreaterThan(0);
  for (const { slug } of data!) expect(xml).toContain(`/produto/${slug}</loc>`);
  expect(xml).not.toContain("produto-oculto-teste");
});

test("robots aponta o sitemap e bloqueia o admin", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  expect(txt).toMatch(/Disallow: \/admin/);
  expect(txt).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
});

test("keepalive exige o segredo do cron", async ({ request }) => {
  expect((await request.get("/api/keepalive")).status()).toBe(401);
  expect((await request.get("/api/keepalive", { headers: { Authorization: "Bearer errado" } })).status()).toBe(401);
  test.skip(!process.env.CRON_SECRET, "sem CRON_SECRET no ambiente");
  const ok = await request.get("/api/keepalive", { headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(ok.status()).toBe(200);
  expect(await ok.json()).toEqual({ ok: true });
});
