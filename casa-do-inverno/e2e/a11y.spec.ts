import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/verao", "/fantasias?tema=halloween", "/produto/gorro-de-la", "/carrinho"]) {
  test(`sem violações graves de acessibilidade em ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).exclude('iframe[title="Mapa da Casa do Inverno"]').analyze();
    const graves = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
    expect(graves).toEqual([]);
  });
}
