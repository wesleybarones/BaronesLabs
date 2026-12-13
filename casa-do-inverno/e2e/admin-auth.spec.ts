import { expect, test } from "@playwright/test";
import { ADMIN, login, NON_ADMIN } from "./helpers";

test("sem sessão, o painel redireciona para o login", async ({ page }) => {
  await page.goto("/admin/produtos");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("senha errada mostra erro", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(ADMIN.email);
  await page.getByLabel("Senha").fill("senha-errada-123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("E-mail ou senha incorretos")).toBeVisible();
});

test("usuário que não é admin vê acesso não autorizado", async ({ page }) => {
  await login(page, NON_ADMIN);
  await expect(page.getByText("Acesso não autorizado")).toBeVisible();
});

test("admin entra no painel e sai", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/produtos/);
  for (const tab of ["Produtos", "Banners", "Depoimentos", "Loja"]) {
    await expect(page.getByRole("link", { name: tab, exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin/produtos");
  await expect(page).toHaveURL(/\/admin\/login/);
});
