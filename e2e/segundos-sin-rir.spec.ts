// REQ-F5-01 · REQ-F5-17 · TST-F5-111 · TASK-D3-18
// D142: a 360 px, en un ejercicio por segundos (uno propio "Por segundos" en una rutina propia) no aparece el RIR y la
// serie se guarda con 1 toque en "Hecha", sin RIR.
import { expect, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F5-111 a 360 px una serie por segundos no muestra el RIR y se guarda con 1 toque en 'Hecha'", async ({
  page,
}) => {
  await llegarAlPlan(page);

  // Un ejercicio propio por segundos.
  await page.goto("/biblioteca/nuevo");
  await expect(page.getByRole("heading", { name: "Ejercicio propio" })).toBeVisible();
  await page.getByLabel("Nombre", { exact: true }).fill("Isométrico de prueba");
  await page.getByLabel("Por segundos").check();
  await page.getByLabel(/^Salto de peso/).fill("1");
  await page.getByLabel("Ninguna", { exact: true }).check();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/);

  // Una rutina propia de un día con ese ejercicio: queda como plan activo y hoy toca.
  await page.goto("/plan/rutina");
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await page.getByLabel("Nombre de la rutina").fill("Core");
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog");
  await panel.getByLabel(/^Buscar ejercicio/).fill("Isométrico");
  await panel.getByRole("button", { name: "Añadir Isométrico de prueba" }).click();
  await panel.getByRole("button", { name: "Listo" }).click();
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  const guardada = page.getByRole("dialog", { name: "Rutina guardada" });
  await guardada.getByRole("button", { name: "Aceptar" }).click();
  await expect(guardada).toBeHidden();

  await page.goto("/");
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  const saltear = page.getByRole("button", { name: "Saltear el calentamiento" });
  if ((await saltear.count()) > 0) await saltear.click();

  // Los segundos son el valor principal; ni el RIR ni su explicación.
  await expect(page.getByLabel("Segundos", { exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: /^RIR/ })).toHaveCount(0);
  await expect(page.getByText("¿Qué es el RIR?")).toHaveCount(0);

  // 1 toque en "Hecha" y la serie queda guardada sin RIR.
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: \d+ s · dolor 0/)).toBeVisible();
  await expect(page.getByText("Falta el RIR")).toHaveCount(0);
  await expect.poll(async () => (await leerFilas(page, "series")).length).toBe(1);
  const [serie] = await leerFilas(page, "series");
  expect(serie?.rir).toBeNull();
  expect(serie?.reps).toBeNull();
  expect(typeof serie?.segundos).toBe("number");

  // Sin scroll horizontal.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});
