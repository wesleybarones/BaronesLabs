import { expect, test } from "@playwright/test";

test("home responds and shows the logo", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("banner").getByRole("link", { name: "Casa do Inverno", exact: true })).toBeVisible();
});
