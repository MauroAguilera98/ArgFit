// REQ-F2-19 · TST-F2-065 · TASK-F2-18 · DES-F2-08
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F2-065 el libro con el signo de pregunta abre la guía de máquinas y 'Volver' deja la búsqueda como estaba", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
  await page.getByRole("searchbox", { name: /buscar/i }).fill("prensa");

  // El botón está a la derecha del título, a su altura, y mide al menos 44 px.
  const titulo = page.getByRole("heading", { level: 1, name: "Biblioteca" });
  const boton = page.getByRole("link", { name: "Guía de máquinas" });
  const cajaTitulo = await titulo.boundingBox();
  const cajaBoton = await boton.boundingBox();
  expect(cajaTitulo).not.toBeNull();
  expect(cajaBoton).not.toBeNull();
  if (cajaTitulo && cajaBoton) {
    expect(cajaBoton.x).toBeGreaterThanOrEqual(cajaTitulo.x + cajaTitulo.width);
    expect(cajaBoton.width).toBeGreaterThanOrEqual(44);
    expect(cajaBoton.height).toBeGreaterThanOrEqual(44);
    const centroTitulo = cajaTitulo.y + cajaTitulo.height / 2;
    expect(Math.abs(cajaBoton.y + cajaBoton.height / 2 - centroTitulo)).toBeLessThan(12);
  }

  await boton.click();
  await expect(page).toHaveURL(/\/biblioteca\/maquinas$/);
  await expect(page.getByRole("heading", { level: 1, name: "Guía de máquinas" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Prensa de piernas" })).toBeVisible();
  // A 360 px no hay desplazamiento de costado.
  const anchos = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(anchos[0]).toBeLessThanOrEqual(anchos[1] ?? 0);

  // Los ejercicios de una máquina arrancan plegados y se abren al tocar.
  const tarjeta = page.locator("li.guia-maquina").filter({ hasText: "Prensa de piernas" });
  await expect(tarjeta.locator("details")).not.toHaveAttribute("open", "");
  await tarjeta.getByText("Ejercicios (1)").click();
  await expect(tarjeta.getByText("Prensa de piernas", { exact: true }).last()).toBeVisible();

  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("prensa");
});
