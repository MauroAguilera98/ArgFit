// REQ-F2-19 · REQ-F2-21 · TST-F2-065 · TST-F2-069 · TASK-F2-18 · TASK-F2-19 · TASK-F2-20 · TASK-F2-23 · TASK-F2-26 · DES-F2-08
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F2-065 el libro con el signo de pregunta abre la guía, de ahí las máquinas, y 'Volver' deja la búsqueda como estaba", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
  await page.getByRole("searchbox", { name: /buscar/i }).fill("prensa");

  // El botón está a la derecha del título, a su altura, y mide al menos 44 px.
  const titulo = page.getByRole("heading", { level: 1, name: "Biblioteca" });
  const boton = page.getByRole("link", { name: "Guía para empezar" });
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
  // El borde del botón no toca el del buscador: quedan al menos 8 px entre los dos (pedido de Mauro).
  const cajaBuscador = await page.getByRole("searchbox", { name: /buscar/i }).boundingBox();
  expect(cajaBuscador).not.toBeNull();
  if (cajaBoton && cajaBuscador) expect(cajaBuscador.y - (cajaBoton.y + cajaBoton.height)).toBeGreaterThanOrEqual(8);

  // El libro abre el índice de la guía (REQ-F2-21) y "Máquinas" es su primera fila.
  await boton.click();
  await expect(page).toHaveURL(/\/biblioteca\/guia$/);
  await expect(page.getByRole("heading", { level: 1, name: "Guía para empezar" })).toBeVisible();
  await page.getByRole("link", { name: /^Máquinas/ }).click();
  await expect(page).toHaveURL(/\/biblioteca\/maquinas$/);
  await expect(page.getByRole("heading", { level: 1, name: "Guía de máquinas" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Prensa de piernas" })).toBeVisible();
  // A 360 px no hay desplazamiento de costado.
  const anchos = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(anchos[0]).toBeLessThanOrEqual(anchos[1] ?? 0);

  // Solo para reconocerla: la tarjeta no tiene ejercicios plegados ni repite el filtro, que va una vez en el encabezado.
  const tarjeta = page.locator("li.guia-maquina").filter({ hasText: "Prensa de piernas" });
  await expect(tarjeta.locator("details")).toHaveCount(0);
  await expect(tarjeta.getByText(/Equipo:/)).toHaveCount(0);
  const grupo = page
    .locator(".guia-grupo-encabezado")
    .filter({ has: page.getByRole("heading", { level: 2, name: "Máquinas", exact: true }) });
  await expect(grupo.getByText("Equipo: Máquina")).toBeVisible();

  // Debajo de las máquinas, las barras con cuánto pesan (TST-F2-069).
  const olimpica = page
    .locator("li.guia-maquina")
    .filter({ has: page.getByRole("heading", { name: "Barra olímpica", exact: true }) });
  await olimpica.scrollIntoViewIfNeeded();
  await expect(olimpica.getByText("Pesa: 20 kg")).toBeVisible();
  const barras = page
    .locator(".guia-grupo-encabezado")
    .filter({ has: page.getByRole("heading", { level: 2, name: "Barras", exact: true }) });
  await expect(barras.getByText("Equipo: Barra")).toBeVisible();

  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Guía para empezar" })).toBeVisible();
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("prensa");
});
