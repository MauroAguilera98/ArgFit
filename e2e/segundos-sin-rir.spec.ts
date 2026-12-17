// REQ-F5-01 · REQ-F5-02 · REQ-F5-17 · TST-F5-111 · TST-F5-128 · TST-F5-129 · TST-F5-132 · TASK-D3-18 · TASK-D1-08 · REQ-F2-07 · TST-F2-078 · TASK-D4-78
// D142: a 360 px, en un ejercicio por segundos (uno propio "Por segundos" en una rutina propia) no aparece el RIR y la
// tarjeta muestra el objetivo de hoy. La primera serie arranca sin segundos (Mauro, 2026-12-13: "Primera serie vacía"):
// "Hecha" sin escribir no guarda y avisa; con los segundos escritos se guarda sin RIR, y la segunda arranca con ellos y se
// guarda sin RIR con 1 toque en "Hecha".
import { expect, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";
import { irAPregunta, PREGUNTA_EMPEZAR } from "./preguntas";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F5-111 a 360 px la primera serie por segundos arranca vacía, se guarda al escribir los segundos y sigue sin RIR", async ({
  page,
}) => {
  await llegarAlPlan(page);

  // Un ejercicio propio por segundos.
  await page.goto("/biblioteca/nuevo");
  await expect(page.getByRole("heading", { name: "Ejercicio propio" })).toBeVisible();
  await page.getByLabel("Nombre", { exact: true }).fill("Isométrico de prueba");
  await page.getByLabel("Por segundos").check();
  // REQ-F2-07 (hallazgo A3): con peso corporal y por segundos no hay salto de peso en kg para llenar.
  await expect(page.getByLabel(/^Salto de peso/)).toHaveCount(0);
  await page.getByLabel("Ninguna", { exact: true }).check();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/);

  // Una rutina propia de un día con ese ejercicio: queda como plan activo y hoy toca.
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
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

  // El objetivo de hoy (el tope vigente) está a la vista, pero no se precarga.
  await expect(page.getByText(/^Objetivo de hoy: llegar a \d+ s en cada serie, sin dolor\.$/)).toBeVisible();

  // Los segundos son el valor principal, vacíos en la primera serie; ni el RIR ni su explicación.
  const segundos = page.getByLabel("Segundos", { exact: true });
  await expect(segundos).toBeVisible();
  await expect(segundos).toHaveValue("");
  await expect(page.getByRole("group", { name: /^RIR/ })).toHaveCount(0);
  await expect(page.getByText("¿Qué es el RIR?")).toHaveCount(0);

  // "Hecha" sin escribir no guarda: avisa en el campo y le lleva el foco.
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText("Faltan los segundos: escribí de 0 a 600.")).toBeVisible();
  await expect(segundos).toHaveAttribute("aria-invalid", "true");
  await expect(segundos).toBeFocused();
  expect(await leerFilas(page, "series")).toHaveLength(0);

  // Con los segundos escritos, 1 toque en "Hecha" y la serie queda guardada sin RIR.
  await segundos.fill("25");
  await page.getByRole("button", { name: "Hecha" }).first().click();
  // La hora de la página justo después del toque: el antirrebote compara con la hora del toque, que es anterior.
  const tocadaEn = await page.evaluate(() => Date.now());
  await expect(page.getByText(/^Serie 1: 25 s · dolor 0/)).toBeVisible();
  await expect(page.getByText("Falta el RIR")).toHaveCount(0);
  await expect.poll(async () => (await leerFilas(page, "series")).length).toBe(1);
  const [serie] = await leerFilas(page, "series");
  expect(serie?.rir).toBeNull();
  expect(serie?.reps).toBeNull();
  expect(serie?.segundos).toBe(25);

  // La segunda arranca con lo anotado en la primera, no con el tope, y se guarda con 1 toque en "Hecha", sin RIR.
  await expect(page.getByRole("form", { name: /^Serie 2 de/ })).toBeVisible();
  await expect(page.getByLabel("Segundos", { exact: true })).toHaveValue("25");
  await expect(page.getByRole("group", { name: /^RIR/ })).toHaveCount(0);
  // Un toque a menos de 1 s del anterior en el mismo puesto, sin cambiar nada, se toma como doble toque (TASK-F5-22):
  // se espera a que el reloj de la página pase ese segundo, no un tiempo fijo.
  await page.waitForFunction((desde) => Date.now() - desde > 1000, tocadaEn);
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 2: 25 s · dolor 0/)).toBeVisible();
  await expect(page.getByText("Falta el RIR")).toHaveCount(0);
  await expect.poll(async () => (await leerFilas(page, "series")).length).toBe(2);
  const guardadas = await leerFilas(page, "series");
  expect(guardadas.map((s) => [s?.segundos, s?.rir, s?.reps])).toEqual([
    [25, null, null],
    [25, null, null],
  ]);

  // Sin scroll horizontal.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});
