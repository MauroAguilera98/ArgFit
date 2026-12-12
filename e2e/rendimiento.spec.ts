// REQ-F5-01 · TST-F5-106 · TASK-F5-23
// REQ-F5-15 · REQ-F5-03 · REQ-F4-16 · TST-F5-031 · TST-F5-032 · TASK-F5-03 · TASK-F4-06 · REQ-F5-26 · TST-F5-075 · TASK-F5-17 · REQ-F5-21 · TST-F5-078 · TASK-F5-18
import { expect, type Page, test } from "@playwright/test";
import { generarAnio, llegarAlPlan, sembrar } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

// DES-D1-06: con 1 año de datos (200 sesiones y 5.000 series), sin conexión y con la CPU 4 veces más lenta.
const PRESUPUESTO_MS = 1000;

// El reloj arranca con el toque de verdad: el primer `click` que recibe la página (decisión de Mauro, 2026-12-07). Si el
// botón todavía se está acomodando, Playwright espera antes de tocarlo, y esa espera es anterior al toque: no se cuenta.
// Las dos horas se leen con el reloj de la página, que corre al ritmo real desde la fecha que fija `llegarAlPlan`.
type ConToque = { toque: number | undefined };
const esperarToque = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as ConToque;
    w.toque = undefined;
    document.addEventListener("click", () => (w.toque = performance.now()), { capture: true, once: true });
  });
async function msDesdeElToque(page: Page): Promise<number> {
  const ms = await page.evaluate(() => {
    const toque = (window as unknown as ConToque).toque;
    return toque === undefined ? null : performance.now() - toque;
  });
  if (ms === null) throw new Error("la página no recibió el toque");
  return ms;
}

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

  // TST-F5-031: desde el toque (el del enlace) hasta ver la primera serie con la carga sugerida.
  // Mediana de 5 aperturas (decisión de Mauro, 2026-12-02): el presupuesto sigue en 1 s, pero un pico suelto del
  // servidor de la CI no hace fallar el test. La primera apertura crea la sesión (desde el plan entra directo, sin la
  // lista con "Empezar", REQ-F5-26); las otras retoman la sesión.
  // Con la sesión en curso (desde la 2.ª apertura) el enlace dice "Retomar" (REQ-F4-16).
  const enlace = page.getByRole("link", { name: /^(Empezar sesión|Retomar la sesión de hoy)$/ });
  const carga = page.getByLabel(/^Carga/).first();
  const tiempos: number[] = [];
  for (let i = 0; i < 5; i++) {
    if (i > 0) {
      await page.goBack();
      await expect(enlace).toBeVisible();
    }
    await esperarToque(page);
    await enlace.click();
    // La sesión abre en el calentamiento (TST-F5-078): la primera serie está un toque después, al saltearlo.
    await page.getByRole("button", { name: "Saltear el calentamiento" }).click();
    await expect(carga).toBeVisible();
    tiempos.push(Math.round(await msDesdeElToque(page)));
    expect(await carga.inputValue()).not.toBe("");
  }
  const mediana = [...tiempos].sort((a, b) => a - b)[2];
  expect(mediana, `aperturas: ${tiempos.join(", ")} ms`).toBeLessThan(PRESUPUESTO_MS);

  // TST-F5-032: desde "Hecha" hasta que la serie figura guardada. El RIR de la primera serie se elige antes (TASK-F5-23).
  await page.getByRole("button", { name: "RIR 2", exact: true }).click();
  await esperarToque(page);
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /)).toBeVisible();
  expect(await msDesdeElToque(page)).toBeLessThanOrEqual(PRESUPUESTO_MS);
});
