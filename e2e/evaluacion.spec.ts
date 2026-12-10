// REQ-F3-02 · REQ-F3-04 · TST-F3-004 · TST-F3-010 · TST-F3-029 · TASK-F3-01 · TASK-F3-02 · TASK-F3-06 · TASK-F3-07 · TASK-D4-57 · TST-F3-041 · TASK-D4-64
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

// Bug del grupo de prueba: abrir un test después de otro reusaba el id del primero y el guardado fallaba por tipo.
test("TST-F3-004 el chequeo de postura guarda después de abrir el resultado y el test de movilidad", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: "Hacer el test de movilidad" }).click();
  await page.getByRole("button", { name: /^4: / }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByText("Medición 2 de 10")).toBeVisible();
  for (let i = 2; i <= 10; i++) await page.getByRole("button", { name: "Saltear esta" }).click();
  await page.getByRole("button", { name: "Ver resultado" }).click();
  await page.getByRole("button", { name: "Hacer el chequeo de postura" }).click();
  for (let i = 1; i <= 3; i++) {
    await page.getByRole("button", { name: /^3: / }).click();
    await page.getByRole("button", { name: "Seguir" }).click();
  }
  await expect(page.getByRole("status")).toContainText("3 de 3 mediciones guardadas");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("TST-F3-010 las marcas de fuerza guardan después de abrir el resultado, con dominadas sin lastre", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  // Antes, un recorrido de postura en la misma visita: el id de la fila quedaba tomado por ese test.
  await page.getByRole("button", { name: "Hacer el chequeo de postura" }).click();
  await page.getByRole("button", { name: /^3: / }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  for (let i = 2; i <= 3; i++) await page.getByRole("button", { name: "Saltear esta" }).click();
  await page.getByRole("button", { name: "Ver resultado" }).click();
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  await page.getByLabel("Peso corporal").fill("75");
  await page.getByLabel("Carga de Sentadilla trasera con barra").fill("80");
  await page.getByLabel("Repeticiones de Sentadilla trasera con barra").fill("8");
  await page.getByLabel("Repeticiones de Dominadas").fill("10");
  await page.getByRole("button", { name: "Guardar marcas" }).click();
  // 75 kg sin lastre × 10 = 100 kg contando el peso corporal: se muestra como 25 kg de lastre (D132), en su fila (DES-D4-40).
  const fila = page.getByRole("listitem").filter({ hasText: "Dominadas" });
  await expect(fila).toContainText("1RM estimado con 25 kg de lastre (100 kg contando tu peso corporal)");
  await expect(fila.locator(".marcas-fila-valor")).toHaveText(/^25\s*kg$/);
});

test("TST-F3-041 a 360 px el aviso Cuándo parar de Marcas de fuerza se ve arriba del primer ejercicio, fuera de plegables", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  await expect(page.getByRole("heading", { name: /^Marcas de fuerza/ })).toBeVisible();
  const aviso = page.locator(".aviso-parar");
  await expect(aviso).toHaveCount(1);
  await expect(aviso).toBeVisible();
  await expect(aviso.getByText("Cuándo parar")).toBeVisible();
  // A la vista: no queda dentro de ningún plegable.
  expect(await aviso.evaluate((el) => el.closest("details") === null)).toBe(true);
  // Arriba del primer ejercicio.
  const cajaAviso = await aviso.boundingBox();
  const cajaPrimero = await page.getByRole("listitem").first().boundingBox();
  if (cajaAviso === null || cajaPrimero === null) throw new Error("Sin caja");
  expect(cajaAviso.y + cajaAviso.height).toBeLessThanOrEqual(cajaPrimero.y);
  // Sin scroll horizontal en la página.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});
