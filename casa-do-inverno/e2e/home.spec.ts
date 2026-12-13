import { expect, test } from "@playwright/test";

test.describe("Página inicial", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("carrossel avança com o botão Próximo e pausa ao focar", async ({ page }) => {
    const carousel = page.locator('[aria-roledescription="carousel"]');
    await expect(carousel).toBeVisible();
    const current = carousel.locator('[aria-roledescription="slide"][aria-hidden="false"]');
    const first = await current.getAttribute("aria-label");
    await carousel.getByRole("button", { name: "Próximo" }).click();
    await expect(current).not.toHaveAttribute("aria-label", first!);
    await carousel.getByRole("button", { name: "Próximo" }).focus();
    await expect(carousel).toHaveAttribute("data-paused", "true");
  });

  test("tem as seções da página", async ({ page }) => {
    for (const name of ["Nossa história", "Destaques", "Depoimentos", "Onde estamos"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    }
  });

  test("mapa e como chegar", async ({ page }) => {
    await expect(page.locator('iframe[title="Mapa da Casa do Inverno"]')).toHaveAttribute("src", /24710-390/);
    await expect(page.getByRole("link", { name: "Como chegar" })).toHaveAttribute("href", "https://maps.app.goo.gl/RpJtyqahYvySQNmS7");
  });

  test("selo 5,0 no Google em Depoimentos", async ({ page }) => {
    const badge = page.getByRole("link", { name: /5,0 no Google/ });
    await expect(badge).toHaveAttribute("href", "https://maps.app.goo.gl/RpJtyqahYvySQNmS7");
  });

  test("destaques mostram produtos", async ({ page }) => {
    await expect(page.locator('section[aria-labelledby="destaques"] a[href^="/produto/"]').first()).toBeVisible();
  });
});
