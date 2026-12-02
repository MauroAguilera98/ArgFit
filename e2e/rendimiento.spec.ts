// REQ-F5-15 · REQ-F5-03 · TST-F5-031 · TST-F5-032 · TASK-F5-03
import { expect, test } from "@playwright/test";
import { generarAnio, llegarAlPlan, sembrar } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

// DES-D1-06: con 1 año de datos (200 sesiones y 5.000 series), sin conexión y con la CPU 4 veces más lenta.
const PRESUPUESTO_MS = 1000;

test("TST-F5-031 TST-F5-032 con 200 sesiones y 5.000 series la sesión de hoy abre en menos de 1 s y una serie se guarda en 1 s o menos", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  const datos = generarAnio();
  expect(datos.sesiones).toHaveLength(200);
  expect(datos.series).toHaveLength(5000);
  await sembrar(page, datos);
  await page.reload();
  await expect(page.getByRole("link", { name: "Ir a la sesión de hoy" })).toBeVisible();
  await context.setOffline(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  // TST-F5-031: desde el toque hasta ver la primera serie con la carga sugerida.
  const desde = Date.now();
  await page.getByRole("link", { name: "Ir a la sesión de hoy" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
  const carga = page.getByLabel(/^Carga/).first();
  await expect(carga).toBeVisible();
  const abrio = Date.now() - desde;
  expect(await carga.inputValue()).not.toBe("");
  expect(abrio).toBeLessThan(PRESUPUESTO_MS);

  // TST-F5-032: desde "Hecha" hasta que la serie figura guardada.
  const antes = Date.now();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /)).toBeVisible();
  expect(Date.now() - antes).toBeLessThanOrEqual(PRESUPUESTO_MS);
});
