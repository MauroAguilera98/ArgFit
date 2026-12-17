// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-051 · TASK-F4-07 · TST-F4-074 · TASK-F4-12 · TST-F4-092 · TASK-F4-15 · REQ-F4-32 · TST-F4-108 · TASK-F4-24 · TASK-D4-53
import { expect, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F4-049 TST-F4-051 el día de cada sesión y la movilidad se guardan y siguen después de recargar", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const seccion = page.getByRole("region", { name: "Días de tu rutina" });
  await expect(seccion).toBeVisible();
  // "Días de tu rutina" entra cerrado (REQ-F4-32): se abre antes de elegir los días y al guardar se cierra.
  const encabezadoDias = seccion.getByRole("button", { name: /^Días de tu rutina/ });
  await expect(encabezadoDias).toHaveAttribute("aria-expanded", "false");
  await encabezadoDias.click();
  const selectores = seccion.getByLabel(/^Sesión \d+:/);
  const n = await selectores.count();
  expect(n).toBeGreaterThan(0);
  // Al revés (D152): la última sesión el martes y cada una anterior un día más tarde, así la 1 queda después de la 2.
  for (let i = 0; i < n; i++) await selectores.nth(i).selectOption(String(1 + n - i));
  await seccion.getByRole("button", { name: "Guardar días de la rutina" }).click();
  await expect(seccion.getByText("Días de la rutina guardados.")).toBeVisible();
  await expect(encabezadoDias).toHaveAttribute("aria-expanded", "false");
  // La movilidad vive en el Plan (DES-D4-36), en su propio panel plegable debajo de "Días de tu rutina": repite el primer
  // día de fuerza (martes) y suma el domingo.
  const seccionMov = page.getByRole("region", { name: "Movilidad y postura" });
  // El panel de movilidad y postura entra cerrado (REQ-F4-11, D71): se abre antes de marcar los días.
  const encabezado = seccionMov.getByRole("button", { name: /^Movilidad y postura/ });
  await expect(encabezado).toHaveAttribute("aria-expanded", "false");
  await encabezado.click();
  const caja = seccionMov.getByRole("group", { name: "Días de movilidad y postura" });
  for (const dia of ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]) {
    const marca = caja.getByLabel(dia);
    if ((await marca.isChecked()) !== (dia === "martes" || dia === "domingo")) await marca.click();
  }
  await seccionMov.getByRole("button", { name: "Guardar movilidad y postura" }).click();
  await expect(page.getByText("Días de movilidad y postura guardados.")).toBeVisible();
  // Al guardar con éxito el panel se cierra y su título resume los días.
  await expect(encabezado).toHaveAttribute("aria-expanded", "false");
  await expect(encabezado).toContainText("martes y domingo");
  await page.reload();
  await page.getByRole("link", { name: "Plan", exact: true }).first().click();
  const seccionRecargada = page.getByRole("region", { name: "Días de tu rutina" });
  await expect(seccionRecargada.getByRole("button", { name: /^Días de tu rutina · martes/ })).toBeVisible();
  await seccionRecargada.getByRole("button", { name: /^Días de tu rutina/ }).click();
  await expect(seccionRecargada.getByLabel(/^Sesión 1:/)).toHaveValue(String(1 + n));
  await expect(seccionRecargada.getByLabel(new RegExp(`^Sesión ${n}:`))).toHaveValue("2");
  const planes = await leerFilas(page, "plan");
  expect(planes.at(-1)?.diasMovilidad).toEqual([2, 7]);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
});
