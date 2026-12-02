import { expect, test } from "@playwright/test";

test("the menu preserves category filters and bag quantity behavior", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "O cardápio" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Insalata dell’orto" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Massas" }).click();
  await expect(
    page.getByRole("heading", { name: "Tagliatelle al ragù" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Insalata dell’orto" }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Todos 8" }).click();
  await page.getByRole("button", { name: "Adicionar Insalata dell’orto à sacola" }).click();
  await expect(
    page.getByRole("button", { name: "Abrir sacola com 3 itens" }),
  ).toBeVisible();

  const saladCard = page
    .locator(".dish-card")
    .filter({ has: page.getByRole("heading", { name: "Insalata dell’orto" }) });
  await saladCard
    .getByRole("button", { name: "Adicionar uma unidade de Insalata dell’orto" })
    .click();
  await expect(
    page.getByRole("complementary", { name: "Resumo da sacola" }).locator(
      ".subtotal-row strong",
    ),
  ).toHaveText("R$ 190,00");
  await saladCard
    .getByRole("button", { name: "Remover uma unidade de Insalata dell’orto" })
    .click();
  await expect(
    page.getByRole("complementary", { name: "Resumo da sacola" }).locator(
      ".subtotal-row strong",
    ),
  ).toHaveText("R$ 148,00");
  await saladCard
    .getByRole("button", { name: "Remover uma unidade de Insalata dell’orto" })
    .click();
  await expect(
    saladCard.getByRole("button", {
      name: "Adicionar Insalata dell’orto à sacola",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("complementary", { name: "Resumo da sacola" }).locator(
      ".subtotal-row strong",
    ),
  ).toHaveText("R$ 106,00");
});

test("the bag can be dismissed and cleared", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir sacola com 2 itens" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir sacola com 2 itens" }).click();
  await page.getByTestId("bag-backdrop").click({ position: { x: 4, y: 200 } });
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir sacola com 2 itens" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Remover Tagliatelle al ragù da sacola" })
    .click();
  await expect(page.getByRole("dialog").locator(".drawer-total strong")).toHaveText(
    "R$ 32,00",
  );
  await page.getByRole("button", { name: "Esvaziar sacola" }).click();
  await expect(page.getByRole("dialog").locator(".drawer-total strong")).toHaveText(
    "R$ 0,00",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Abrir sacola com 0 itens" }),
  ).toBeVisible();
});

test("the mobile bottom sheet closes when dragged down", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".mobile-cart-bar").click();
  await expect(page.getByRole("dialog")).toBeVisible();

  const handle = page.locator(".bag-drag-handle");
  await handle.dispatchEvent("pointerdown", {
    pointerId: 1,
    pointerType: "touch",
    clientY: 100,
  });
  await handle.dispatchEvent("pointerup", {
    pointerId: 1,
    pointerType: "touch",
    clientY: 220,
  });
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
