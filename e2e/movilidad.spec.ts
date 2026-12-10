// REQ-F4-11 · REQ-F5-11 · TST-F4-143 · TST-F5-085 · TASK-D4-68 · DES-D4-45 · TST-F5-087 · TST-F5-088 · TASK-D4-70 · DES-D4-47
import { expect, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

/** Marca la movilidad del miércoles en el plan y la empieza con "Empezar movilidad". */
async function empezarMovilidad(page: Page) {
  await llegarAlPlan(page);
  const panel = page.getByRole("region", { name: "Movilidad y postura" });
  await panel.getByRole("button", { name: /^Movilidad y postura/ }).click();
  await panel.getByRole("group", { name: "Días de movilidad y postura" }).getByLabel("miércoles").check();
  await panel.getByRole("button", { name: "Guardar movilidad y postura" }).click();
  await expect(page.getByText("Días de movilidad y postura guardados.")).toBeVisible();
  await page.getByRole("region", { name: "Movilidad de hoy" }).getByRole("link", { name: "Empezar movilidad" }).click();
  await expect(page.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toBeVisible();
}

test("TST-F5-087 el último ejercicio tiene 'Terminar' en la tarjeta, sin pantalla final y sin scroll horizontal", async ({
  page,
}) => {
  await empezarMovilidad(page);
  const listo = page.getByRole("button", { name: /^Listo:/ });
  // Con "Listo" hasta que la tarjeta pase a "Terminar"; mientras tanto el de abajo está y es uno solo.
  for (let i = 0; i < 60 && (await listo.count()) > 0; i++) {
    await expect(page.getByRole("button", { name: "Terminar" })).toHaveCount(1);
    await listo.click();
  }
  const tarjeta = page.getByRole("article", { name: "Ejercicio actual: Ejercicios" });
  await expect(tarjeta.getByRole("button", { name: "Terminar" })).toBeVisible();
  await expect(tarjeta.getByRole("button", { name: /^Pasar:/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Terminar" })).toHaveCount(1);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);

  await tarjeta.getByRole("button", { name: "Terminar" }).click();
  await expect(page.getByText(/Sesión completa: \d+ de \d+ ejercicios/)).toBeVisible();
  await expect(page.getByText(/Listo: hiciste/)).toHaveCount(0);
  const anchoFinal = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(anchoFinal[0]).toBeLessThanOrEqual(anchoFinal[1] ?? 0);
});

test("TST-F5-088 'Pasar' en el último ejercicio termina la sesión incompleta y muestra el resumen", async ({
  page,
}) => {
  await empezarMovilidad(page);
  const listo = page.getByRole("button", { name: /^Listo:/ });
  for (let i = 0; i < 60 && (await listo.count()) > 0; i++) await listo.click();
  await page.getByRole("button", { name: /^Pasar:/ }).click();
  await expect(page.getByText(/Sesión incompleta: \d+ de \d+ ejercicios/)).toBeVisible();
});

test("TST-F4-143 TST-F5-085 desde el plan se empieza la movilidad con un toque y la sesión no tiene la lista de ejercicios", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // Hoy es miércoles: se marca la movilidad de ese día en su panel (que arranca cerrado) y se guarda.
  const panel = page.getByRole("region", { name: "Movilidad y postura" });
  await panel.getByRole("button", { name: /^Movilidad y postura/ }).click();
  await panel.getByRole("group", { name: "Días de movilidad y postura" }).getByLabel("miércoles").check();
  await panel.getByRole("button", { name: "Guardar movilidad y postura" }).click();
  await expect(page.getByText("Días de movilidad y postura guardados.")).toBeVisible();

  // La tarjeta se ve sin abrir ningún panel, después de la de fuerza y sin salirse del ancho.
  const tarjeta = page.getByRole("region", { name: "Movilidad de hoy" });
  await expect(tarjeta).toBeVisible();
  const boton = tarjeta.getByRole("link", { name: "Empezar movilidad" });
  await expect(boton).toBeVisible();
  const cajaFuerza = await page.getByRole("link", { name: "Empezar sesión" }).boundingBox();
  const cajaMov = await boton.boundingBox();
  expect(cajaFuerza && cajaMov && cajaMov.y > cajaFuerza.y).toBe(true);
  expect(cajaMov?.height ?? 0).toBeGreaterThanOrEqual(44);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);

  await boton.click();
  await expect(page.getByRole("heading", { name: /movilidad/i }).first()).toBeVisible();
  await expect(page.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toBeVisible();
  await expect(page.getByText("Ejercicio 1 de", { exact: false })).toBeVisible();
  await expect(page.getByText("Ver todos los ejercicios")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Listo:/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Pasar:/ })).toBeVisible();
});
