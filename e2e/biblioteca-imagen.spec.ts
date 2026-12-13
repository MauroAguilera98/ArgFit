// REQ-F2-11 · TST-F2-070 · TASK-F2-22
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

async function abrirBiblioteca(page: import("@playwright/test").Page, zonas: string[] = []) {
  await llegarAlPlan(page, { zonas });
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
}

test("TST-F2-070 tocar la imagen de la tarjeta abre la ficha, igual que el nombre", async ({ page }) => {
  await abrirBiblioteca(page);
  await page.getByRole("searchbox", { name: /buscar/i }).fill("Sentadilla trasera con barra");
  const tarjeta = page.locator("li.tarjeta-ejercicio").filter({ hasText: "Sentadilla trasera con barra" }).first();
  const imagen = tarjeta.locator(".tarjeta-imagen");
  await imagen.scrollIntoViewIfNeeded();
  const caja = await imagen.boundingBox();
  expect(caja).not.toBeNull();
  if (!caja) return;
  // Un toque real en el centro de la imagen (locator.click choca con el chequeo de intercepción: la imagen no es el objetivo).
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await expect(page).toHaveURL(/\/biblioteca\/EJ-\d+$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sentadilla trasera con barra" })).toBeVisible();
});

test("TST-F2-070 un control debajo de la imagen sigue respondiendo y no navega", async ({ page }) => {
  await abrirBiblioteca(page, ["Lumbar"]);
  await page.getByRole("searchbox", { name: /buscar/i }).fill("Peso muerto");
  const tarjeta = page
    .locator("li.tarjeta-ejercicio")
    .filter({ has: page.getByRole("button", { name: "Ver alternativa" }) })
    .first();
  const url = page.url();
  const boton = tarjeta.getByRole("button", { name: "Ver alternativa" });
  await boton.scrollIntoViewIfNeeded();
  await boton.click();
  await expect(boton).toHaveAttribute("aria-expanded", "true");
  await expect(tarjeta.getByText(/Alternativa:|No hay una alternativa/)).toBeVisible();
  expect(page.url()).toBe(url);
});
