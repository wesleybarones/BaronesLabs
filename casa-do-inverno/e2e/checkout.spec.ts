import { expect, test } from "@playwright/test";

test("monta o carrinho e gera o pedido no WhatsApp", async ({ page, context }) => {
  await context.route(/wa\.me/, (route) => route.fulfill({ status: 200, body: "ok" }));

  await page.goto("/produto/sunga-infantil");
  await page.getByRole("radio", { name: "6", exact: true }).check({ force: true });
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  const drawer = page.getByRole("dialog", { name: "Seu carrinho" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "Continuar comprando" }).click();

  await page.goto("/produto/luva-longa");
  await page.getByRole("radio", { name: "Preto" }).check({ force: true });
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(drawer).toBeVisible();
  await expect(page.getByRole("button", { name: "Carrinho, 2 itens" })).toBeVisible();

  await drawer.getByLabel("Seu nome").fill("Ana & Cia #1");
  await drawer.getByRole("radio", { name: /Entrega por moto/ }).check({ force: true });
  const send = drawer.getByRole("link", { name: "Enviar pedido pelo WhatsApp" });
  await send.click();
  await expect(drawer.getByText("Informe o endereço para entrega")).toBeVisible();

  await drawer.getByLabel("Endereço para entrega").fill("Rua das Flores, 10 — apto 2");
  const href = await send.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/5521978603899\?text=/);
  const text = decodeURIComponent(href!.split("?text=")[1]);
  expect(text).toContain("1x Sunga Infantil: Tam. 6");
  expect(text).toContain("1x Luva Longa: Cor Preto");
  expect(text).toContain("frete a combinar");
  expect(text).toContain("Nome: Ana & Cia #1");
  expect(text).toContain("Endereço: Rua das Flores, 10 — apto 2");

  const popup = context.waitForEvent("page");
  await send.click();
  await (await popup).close();
  await drawer.getByRole("button", { name: "Pedido enviado? Limpar carrinho" }).click();
  await expect(page.getByRole("button", { name: "Carrinho, 0 itens" })).toBeVisible();
});

test("carrinho antigo é corrigido ao abrir", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("cdi-cart-v1", JSON.stringify([
      { productId: "00000000-0000-0000-0000-000000000000", slug: "x", name: "Maiô Antigo", image: "", unitPrice: 10, size: null, color: null, qty: 1 },
    ]));
  });
  await page.goto("/carrinho");
  await expect(page.getByText("Maiô Antigo não está mais disponível")).toBeVisible();
  await expect(page.getByText("Seu carrinho está vazio")).toBeVisible();
});
