// REQ-F2-21 · TST-F2-080 · TST-F2-081 · TST-F2-082 · TST-F2-084 · TASK-F2-23 · DES-F2-10
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

const APARTADOS = [
  "Palabras de la app",
  "Patrones de movimiento",
  "Primeros pasos en el gimnasio",
  "Dolor y cuándo parar",
  "Cómo sube la carga",
  "Los tests",
];

test("TST-F2-080 el libro abre el índice de la guía y cada apartado se lee a 360 px sin desplazarse de costado", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await page.getByRole("link", { name: "Guía para empezar" }).click();
  await expect(page).toHaveURL(/\/biblioteca\/guia$/);
  await expect(page.getByRole("heading", { level: 1, name: "Guía para empezar" })).toBeVisible();

  const indice = page.getByRole("list", { name: "Apartados de la guía" });
  await expect(indice.getByRole("link")).toHaveCount(1 + APARTADOS.length);
  for (const titulo of APARTADOS) {
    const fila = indice.getByRole("link", { name: new RegExp(`^${titulo}`) });
    const caja = await fila.boundingBox();
    expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44);
    await fila.click();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    const anchos = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(anchos[0]).toBeLessThanOrEqual(anchos[1] ?? 0);
    await page.getByRole("link", { name: /Volver/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Guía para empezar" })).toBeVisible();
  }
});

test("TST-F2-082 un ejemplo de Patrones abre la ficha del ejercicio y 'Volver' vuelve al apartado", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await page.getByRole("link", { name: "Guía para empezar" }).click();
  await page.getByRole("link", { name: /^Patrones de movimiento/ }).click();
  await page
    .getByRole("list", { name: "Ejemplos de piernas" })
    .getByRole("link", { name: "Sentadilla goblet con mancuerna" })
    .click();
  await expect(page).toHaveURL(/\/biblioteca\/EJ-003$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sentadilla goblet con mancuerna" })).toBeVisible();
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Patrones de movimiento" })).toBeVisible();
});

test("TST-F2-084 el aviso de cuándo parar se ve sin abrir nada en Dolor y cuándo parar", async ({ page }) => {
  await llegarAlPlan(page);
  await page.goto("/biblioteca/guia/dolor");
  await expect(page.getByRole("heading", { level: 1, name: "Dolor y cuándo parar" })).toBeVisible();
  await expect(page.getByText(/Cortá el ejercicio si el dolor llega a 4 de 10 o más/)).toBeVisible();
  await expect(page.locator("main details")).toHaveCount(0);
});

test("TST-F2-081 la dirección de un apartado que no existe muestra que no está la pantalla", async ({ page }) => {
  await llegarAlPlan(page);
  await page.goto("/biblioteca/guia/no-existe");
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esa pantalla" })).toBeVisible();
});
