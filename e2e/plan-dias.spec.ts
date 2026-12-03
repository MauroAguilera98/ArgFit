// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-051 · TASK-F4-07
import { expect, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F4-049 TST-F4-051 el día de cada sesión y la movilidad se guardan y siguen después de recargar", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const seccion = page.getByRole("region", { name: "Días de tu rutina" });
  await expect(seccion).toBeVisible();
  const selectores = seccion.getByLabel(/^Sesión \d+:/);
  const n = await selectores.count();
  expect(n).toBeGreaterThan(0);
  // Cada sesión, un día más tarde que la anterior (martes, miércoles, …).
  for (let i = 0; i < n; i++) await selectores.nth(i).selectOption(String(2 + i));
  await seccion.getByRole("button", { name: "Guardar días de la rutina" }).click();
  await expect(seccion.getByText("Días de la rutina guardados.")).toBeVisible();
  // La movilidad repite el primer día de fuerza (martes) y suma el domingo.
  const caja = seccion.getByRole("group", { name: /Movilidad y postura/ });
  for (const dia of ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]) {
    const marca = caja.getByLabel(dia);
    if ((await marca.isChecked()) !== (dia === "martes" || dia === "domingo")) await marca.click();
  }
  await seccion.getByRole("button", { name: "Guardar movilidad y postura" }).click();
  await expect(seccion.getByText("Días de movilidad y postura guardados.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "Días de tu rutina" }).getByLabel(/^Sesión 1:/)).toHaveValue("2");
  const planes = await leerFilas(page, "plan");
  expect(planes.at(-1)?.diasMovilidad).toEqual([2, 7]);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
});
