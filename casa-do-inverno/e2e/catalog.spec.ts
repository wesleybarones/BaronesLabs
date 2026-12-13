import { expect, test } from "@playwright/test";

test("verão filtrado por infantil mostra só infantis", async ({ page }) => {
  await page.goto("/verao?publico=infantil");
  const cards = page.locator('[data-testid="catalog-grid"] a[href^="/produto/"]');
  await expect(cards.first()).toBeVisible();
  const hrefs = await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toContain("/produto/sunga-infantil");
  expect(hrefs).not.toContain("/produto/biquini-tomara-que-caia-cortininha");
});

test("filtro Halloween muda a cor da página", async ({ page }) => {
  await page.goto("/fantasias");
  await expect(page.locator("main")).toHaveAttribute("data-theme", "fantasias");
  await page.getByRole("link", { name: "Halloween", exact: true }).click();
  await expect(page).toHaveURL(/tema=halloween/);
  await expect(page.locator("main")).toHaveAttribute("data-theme", "halloween");
  await expect(page.locator('[data-testid="catalog-grid"] a[href="/produto/fantasia-bruxinha"]')).toBeVisible();
  await expect(page.locator('[data-testid="catalog-grid"] a[href="/produto/fantasia-moana-completa"]')).toHaveCount(0);
});

test("categoria inexistente dá 404", async ({ page }) => {
  const res = await page.goto("/xyz");
  expect(res?.status()).toBe(404);
});

test("produto oculto dá 404", async ({ page }) => {
  const res = await page.goto("/produto/produto-oculto-teste");
  expect(res?.status()).toBe(404);
});

test("página de produto mostra tamanho esgotado desabilitado e relacionados", async ({ page }) => {
  await page.goto("/produto/biquini-cauda-de-sereia");
  await expect(page.getByRole("heading", { level: 1, name: "Biquíni + Cauda de Sereia" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "10 (esgotado)" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "Você também pode gostar" })).toBeVisible();
});
