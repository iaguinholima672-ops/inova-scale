import { expect, test } from "@playwright/test";
import { londonDishes } from "../src/lib/demo/london-menu";

test("o cardápio London mantém os 48 itens com preço nas duas páginas", () => {
  expect(londonDishes).toHaveLength(48);
  expect(londonDishes.filter(item=>item.photoIllustrative)).toHaveLength(20);
  expect(new Set(londonDishes.map(item => item.id)).size).toBe(48);
  expect(londonDishes.find(x => x.id === "beer-cozumel")?.price).toBe(16.90);
  expect(londonDishes.find(x => x.id === "camaroes-empanados")?.name).toMatch(/6 un/);
  expect(londonDishes.find(x => x.id === "costelinha-suina")?.ingredients).toContain("batata frita ou macaxeira");
  expect(londonDishes.find(x => x.id === "panelinha-file")?.ingredients).toBeUndefined();
});

test("o catálogo London permite buscar ingrediente, conferir o prato e simular um pedido", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveTitle(/London Pub/);
  await expect(page.getByRole("link", { name: "London Pub", exact: true })).toBeVisible();
  await page.getByRole("searchbox", {name:"Buscar no cardápio"}).fill("costela suína desfiada");
  await page.getByRole("button", { name:"Ver detalhes de Beef’n Ribs" }).click();
  const item = page.getByRole("dialog", {name:"Beef’n Ribs"});
  await expect(item.getByText(/queijo mussarela, molho BBQ/)).toBeVisible();
  await expect(item.getByText("Imagem ilustrativa gerada.", {exact:false})).toBeVisible();
  await item.getByRole("button", {name:/Adicionar à sacola/}).click();
  await page.getByRole("button", {name:/Abrir sacola com 1 ite/}).click();
  await page.getByRole("button", {name:"Simular pedido"}).click();
  await expect(page.getByRole("status")).toHaveText("Simulação concluída. Nenhum pedido real foi enviado.");
});
