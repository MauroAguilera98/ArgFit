// REQ-F4-11 · REQ-F5-11 · TST-F4-143 · TST-F5-085 · TASK-D4-68 · DES-D4-45
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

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
