import { expect, test } from "@playwright/test";

for (const route of ["/inova", "/inova/lojas/nova", "/inova/lojas/11111111-1111-4111-8111-111111111111"]) {
  test(`a área da plataforma exige login em ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page).toHaveURL(/\/entrar(?:\?|$)/);
    await expect(page.getByRole("heading", { name: "Acesse sua operação" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Criar estabelecimento", exact: true })).toHaveCount(0);
  });
}
