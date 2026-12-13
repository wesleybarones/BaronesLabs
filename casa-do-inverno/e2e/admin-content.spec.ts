import { expect, type Page, test } from "@playwright/test";
import path from "node:path";
import { login } from "./helpers";

const spDate = (offsetDays: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(Date.now() + offsetDays * 86_400_000));

test.describe.configure({ mode: "serial" });

test("banner novo movido para o primeiro lugar aparece primeiro na home", async ({ page }) => {
  test.setTimeout(120_000);
  const title = `Banner Teste ${Date.now()}`;
  await login(page);
  await page.goto("/admin/banners");
  await page.getByRole("button", { name: "Novo banner" }).click();
  const form = page.getByRole("form", { name: "Novo banner" });
  await form.getByLabel("Adicionar fotos").setInputFiles(path.join(__dirname, "fixtures/foto-grande.png"));
  await expect(form.getByRole("img", { name: "Foto 1" })).toBeVisible({ timeout: 30_000 });
  await form.getByLabel("Título", { exact: true }).fill(title);
  await form.getByLabel("Subtítulo").fill("Teste automático");
  await form.getByLabel("Texto do botão").fill("Ver verão");
  await form.getByLabel("Link do botão").fill("/verao");
  await form.getByRole("button", { name: "Salvar banner" }).click();

  const row = page.locator("li", { hasText: title });
  await expect(row).toBeVisible();
  const first = page.locator("ol > li").first();
  for (let i = 0; i < 10 && !((await first.textContent()) ?? "").includes(title); i++) {
    const up = row.getByRole("button", { name: "Mover para cima" });
    await expect(up).toBeEnabled();
    await up.click();
    await expect(page.getByRole("status")).toHaveText("Ordem atualizada");
    // fora do estado pendente, só o último "descer" fica desabilitado
    await expect(page.locator('button[aria-label="Mover para baixo"]:disabled')).toHaveCount(1);
  }
  await expect(page.locator("ol > li").first()).toContainText(title);

  await page.goto("/");
  await expect(page.getByRole("group", { name: /^1 de / })).toContainText(title);

  await page.goto("/admin/banners");
  page.once("dialog", (d) => d.accept());
  await page.locator("li", { hasText: title }).getByRole("button", { name: "Excluir" }).click();
  await expect(page.locator("li", { hasText: title })).toHaveCount(0);
});

test("depoimento oculto some da home", async ({ page }) => {
  const name = `Cliente ${Date.now()}`;
  await login(page);
  await page.goto("/admin/depoimentos");
  await page.getByRole("button", { name: "Novo depoimento" }).click();
  const form = page.getByRole("form", { name: "Novo depoimento" });
  await form.getByLabel("Nome").fill(name);
  await form.getByLabel("Depoimento").fill("Atendimento ótimo & rápido!");
  await form.getByLabel("Nota").selectOption("5");
  await form.getByRole("button", { name: "Salvar depoimento" }).click();
  const row = page.locator("li", { hasText: name });
  await expect(row).toBeVisible();

  await page.goto("/");
  await expect(page.getByText(name)).toBeVisible();

  await page.goto("/admin/depoimentos");
  await page.locator("li", { hasText: name }).getByRole("button", { name: "Ocultar" }).click();
  await expect(page.locator("li", { hasText: name }).getByText("Oculto")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(name)).toHaveCount(0);

  await page.goto("/admin/depoimentos");
  page.once("dialog", (d) => d.accept());
  await page.locator("li", { hasText: name }).getByRole("button", { name: "Excluir" }).click();
  await expect(page.locator("li", { hasText: name })).toHaveCount(0);
});

async function saveSettings(page: Page, fields: Record<string, string>) {
  await page.goto("/admin/loja");
  for (const [label, value] of Object.entries(fields)) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Salvar informações" }).click();
  await expect(page.getByRole("status")).toHaveText("Informações salvas");
}

test("aviso especial aparece até a data de fim e o WhatsApp da loja vale no site todo", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/admin/loja");
  const original = {
    "Aviso de horário especial": await page.getByLabel("Aviso de horário especial", { exact: true }).inputValue(),
    "Aviso válido até (opcional)": await page.getByLabel("Aviso válido até (opcional)", { exact: true }).inputValue(),
    "WhatsApp (com DDD)": await page.getByLabel("WhatsApp (com DDD)", { exact: true }).inputValue(),
  };
  const aviso = `Aviso teste ${Date.now()}`;
  await page.getByLabel("WhatsApp (com DDD)", { exact: true }).fill("abc");
  await page.getByRole("button", { name: "Salvar informações" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("WhatsApp");
  try {
    await saveSettings(page, {
      "Aviso de horário especial": aviso,
      "Aviso válido até (opcional)": spDate(1),
      "WhatsApp (com DDD)": "(21) 90000-0000",
    });
    await page.goto("/");
    await expect(page.locator("footer").getByText(aviso)).toBeVisible();
    await expect(page.getByRole("region", { name: "Onde estamos" }).getByText(aviso)).toBeVisible();
    await expect(page.locator('a[href*="wa.me/5521900000000"]')).not.toHaveCount(0);
    await page.goto("/produto/gorro-de-la");
    await expect(page.locator('a[href*="wa.me/5521978603899"]')).toHaveCount(0);

    await saveSettings(page, { "Aviso válido até (opcional)": spDate(-1) });
    await page.goto("/");
    await expect(page.getByText(aviso)).toHaveCount(0);
  } finally {
    await saveSettings(page, original);
  }
  await page.goto("/");
  await expect(page.locator('a[href*="wa.me/5521900000000"]')).toHaveCount(0);
});
