import { expect, test } from "@playwright/test";
import path from "node:path";
import { login } from "./helpers";

test("cadastrar, duplicar, ocultar e excluir um produto", async ({ page }) => {
  test.setTimeout(120_000);
  const stamp = Date.now();
  const name = `Teste Maiô ${stamp}`;
  const slug = `teste-maio-${stamp}`;

  await login(page);
  await page.getByRole("link", { name: "Novo produto" }).click();
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Categoria").selectOption("verao");
  await expect(page.getByLabel("Tema")).toHaveCount(0);
  await page.getByRole("radio", { name: "Adulto" }).check({ force: true });
  await page.getByLabel("Preço", { exact: true }).fill("79,90");
  await page.getByRole("button", { name: "Adicionar tamanho P", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar tamanho M" }).click();
  await page.getByRole("checkbox", { name: "M disponível", exact: true }).uncheck();

  await page.getByLabel("Adicionar fotos").setInputFiles(path.join(__dirname, "fixtures/nota.pdf"));
  await expect(page.getByText("Formato de imagem não suportado")).toBeVisible();
  await page.getByLabel("Adicionar fotos").setInputFiles(path.join(__dirname, "fixtures/foto-grande.png"));
  await expect(page.getByRole("img", { name: "Foto 1" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("img", { name: "Foto 1" })).toHaveAttribute("src", /\.webp/);

  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByText("Produto salvo")).toBeVisible({ timeout: 20_000 });

  await page.goto("/verao");
  await expect(page.locator(`a[href="/produto/${slug}"]`)).toBeVisible();
  await page.goto(`/produto/${slug}`);
  await expect(page.getByRole("radio", { name: "M (esgotado)" })).toBeDisabled();
  await expect(page.locator("main img").first()).toHaveAttribute("src", /\.webp/);

  await page.goto("/admin/produtos");
  const row = page.locator(`li[data-slug="${slug}"]`);
  await row.getByRole("button", { name: "Duplicar" }).click();
  await expect(page.getByText(`Cópia criada: ${slug}-2`)).toBeVisible();

  await row.getByRole("button", { name: "Ocultar" }).click();
  await expect(row.getByText("Oculto")).toBeVisible();
  await page.goto("/verao");
  await expect(page.locator(`a[href="/produto/${slug}"]`)).toHaveCount(0);

  await page.goto("/admin/produtos");
  page.on("dialog", (d) => d.accept());
  for (const s of [slug, `${slug}-2`]) {
    await page.locator(`li[data-slug="${s}"]`).getByRole("button", { name: "Excluir" }).click();
    await expect(page.locator(`[data-slug="${s}"]`)).toHaveCount(0);
  }
});

test("o campo Tema só aparece em Fantasias e é obrigatório", async ({ page }) => {
  await login(page);
  await page.goto("/admin/produtos/novo");
  await page.getByLabel("Nome").fill("Fantasia sem tema");
  await page.getByLabel("Preço", { exact: true }).fill("10");
  await page.getByLabel("Categoria").selectOption("fantasias");
  await expect(page.getByLabel("Tema")).toBeVisible();
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await expect(page.getByText("Escolha o tema: Carnaval ou Halloween")).toBeVisible();
});
