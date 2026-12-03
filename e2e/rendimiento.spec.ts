// REQ-F5-15 · REQ-F5-03 · REQ-F4-16 · TST-F5-031 · TST-F5-032 · TASK-F5-03 · TASK-F4-06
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
  await expect(page.getByRole("link", { name: /^Empezar sesión$/ })).toBeVisible();
  await context.setOffline(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  // TST-F5-031: desde el toque hasta ver la primera serie con la carga sugerida.
  // Mediana de 5 aperturas (decisión de Mauro, 2026-12-02): el presupuesto sigue en 1 s, pero un pico suelto del
  // servidor de la CI no hace fallar el test. La primera apertura incluye "Empezar"; las otras retoman la sesión.
  // Con la sesión en curso (desde la 2.ª apertura) el enlace dice "Retomar" (REQ-F4-16).
  const enlace = page.getByRole("link", { name: /^(Empezar sesión|Retomar la sesión de hoy)$/ });
  const carga = page.getByLabel(/^Carga/).first();
  const tiempos: number[] = [];
  for (let i = 0; i < 5; i++) {
    if (i > 0) {
      await page.goBack();
      await expect(enlace).toBeVisible();
    }
    const desde = Date.now();
    await enlace.click();
    if (i === 0) await page.getByRole("button", { name: "Empezar" }).click();
    await expect(carga).toBeVisible();
    tiempos.push(Date.now() - desde);
    expect(await carga.inputValue()).not.toBe("");
  }
  const mediana = [...tiempos].sort((a, b) => a - b)[2];
  expect(mediana, `aperturas: ${tiempos.join(", ")} ms`).toBeLessThan(PRESUPUESTO_MS);

  // TST-F5-032: desde "Hecha" hasta que la serie figura guardada.
  const antes = Date.now();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /)).toBeVisible();
  expect(Date.now() - antes).toBeLessThanOrEqual(PRESUPUESTO_MS);
});
