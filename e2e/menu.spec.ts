import { expect, test } from "@playwright/test";

test("o menu filtra categorias e busca por nome sem exigir acentos", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Massas" }).click();
  await expect(page.getByRole("heading", { name: "Tagliatelle al ragù" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Insalata dell’orto" })).toHaveCount(0);

  const search = page.getByRole("searchbox", { name: "Buscar no cardápio" });
  await search.fill("ragu");
  await expect(page.getByRole("heading", { name: "Tagliatelle al ragù" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Farfalle al pesto" })).toHaveCount(0);
  await search.fill("sem resultados");
  await expect(page.getByRole("status")).toHaveText("Nenhum prato encontrado.");
});

test("o detalhe do prato atualiza o valor e adiciona a quantidade escolhida", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Ver detalhes de Insalata dell’orto" });
  await trigger.click();
  const details = page.getByRole("dialog", { name: "Insalata dell’orto" });
  await expect(details).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(details).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await details.getByRole("button", { name: "Aumentar quantidade" }).click();
  await details.getByRole("button", { name: /Adicionar à sacola.*84,00/ }).click();
  await expect(details).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir sacola com 4 itens" }).click();
  const bag = page.getByRole("dialog");
  await expect(bag.locator(".drawer-total strong")).toHaveText("R$ 190,00");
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

test("o catálogo móvel alterna a faixa de pratos e respeita movimento reduzido", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const rail = page.locator(".menu-dish-rail");
  await expect(rail).toBeVisible();
  await expect.poll(() => rail.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  await page.getByRole("button", { name: "Ver todos" }).click();
  await expect(rail).toHaveCount(0);

  await page.getByRole("button", { name: "Ver prato", exact: true }).click();
  const detail = page.getByRole("dialog", { name: "Pizza della casa" });
  await expect(detail).toBeVisible();
  await expect(detail).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Fechar detalhes do prato" }).click();
  await expect(detail).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ver prato", exact: true })).toBeFocused();
});
