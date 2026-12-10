// REQ-F10-05 · REQ-F10-06 · TST-F10-010 · TST-F10-011 · TST-F10-012 · TASK-F10-02 · TASK-D4-63
import { expect, test } from "@playwright/test";
import { generarAnio, llegarAlPlan, sembrar } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

// DES-F10-02: con 1 año de datos (200 sesiones y 5.000 series), sin conexión y con la CPU 4 veces más lenta, cada gráfico abre
// en menos de 1 s y la página no tiene scroll horizontal en 360 px.
const PRESUPUESTO_MS = 1000;

test("TST-F10-010 TST-F10-011 TST-F10-012 la carga de 1 año y la XP por semana abren en menos de 1 s, sin conexión y sin scroll horizontal", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  const datos = generarAnio();
  expect(datos.series).toHaveLength(5000);
  await sembrar(page, datos);
  await page.reload();
  await expect(page.getByRole("link", { name: "Empezar sesión" })).toBeVisible();
  await context.setOffline(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  await page.getByRole("link", { name: "Evolución" }).first().click();
  await expect(page.getByRole("heading", { name: "Tu evolución" })).toBeVisible();
  await page.getByRole("combobox", { name: "Período" }).selectOption({ label: "1 año" });

  // TST-F10-011: desde el toque hasta ver el gráfico de la carga de un ejercicio de 1 año.
  const desde = Date.now();
  await page.getByRole("button", { name: "Carga por ejercicio" }).click();
  await expect(page.getByRole("img", { name: /Peso máximo estimado/ })).toBeVisible();
  expect(Date.now() - desde).toBeLessThan(PRESUPUESTO_MS);

  // TST-F10-010: ninguna parte de la página se sale de los 360 px.
  const ancho = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    visible: document.documentElement.clientWidth,
  }));
  expect(ancho.scroll).toBeLessThanOrEqual(ancho.visible);

  // TST-F10-012: la XP por semana aparece igual sin conexión.
  const antes = Date.now();
  await page.getByRole("button", { name: "XP por semana" }).click();
  await expect(page.getByRole("img", { name: /XP por semana/ })).toBeVisible();
  expect(Date.now() - antes).toBeLessThan(PRESUPUESTO_MS);
  await page.getByRole("region", { name: "XP por semana" }).getByRole("button", { name: "Ver como tabla" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  const tabla = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(tabla).toBe(true);
});
