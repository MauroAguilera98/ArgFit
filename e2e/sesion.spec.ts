// REQ-F5-01 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F6-10 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F6-029 · TASK-F5-01 · TASK-F5-04 · REQ-F5-22 · TST-F5-068 · TASK-F5-14 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TASK-F5-17 · DES-F5-07 · REQ-F5-21 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · TASK-D4-62
import { expect, type Page, test } from "@playwright/test";
import { BIBLIOTECA } from "../src/catalogo/biblioteca";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

/** La sesión abre en el calentamiento y sin sus ejercicios a la vista (TST-F5-078): se saltea para llegar a la serie. */
async function saltearCalentamiento(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  const saltear = page.getByRole("button", { name: "Saltear el calentamiento" });
  if ((await saltear.count()) > 0) await saltear.click();
}

test("TST-F5-021 TST-F6-029 recorrido completo: inicio, plan y sesión con una serie con dolor 7 que corta y bloquea el ejercicio y ofrece una alternativa sin carga alta lumbar", async ({
  page,
}) => {
  await llegarAlPlan(page, { zonas: ["Lumbar"] });
  // REQ-F5-26: desde el plan se pasa directo al chequeo, sin la lista con un segundo "Empezar".
  await page.getByRole("link", { name: "Empezar sesión" }).click();

  // Chequeo de zonas (REQ-F6-10): con una zona, elegir el número es el único toque.
  await expect(page.getByRole("heading", { name: /zonas hoy/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar", exact: true })).toHaveCount(0);
  expect(await leerFilas(page, "sesiones")).toHaveLength(0);
  await page.getByRole("button", { name: "0", exact: true }).click();
  await saltearCalentamiento(page);

  // Una serie con dolor 7: 2 toques para marcarlo y 1 para confirmar. Con 7 o más se bloquea el ejercicio (PAR-35).
  await page
    .getByRole("button", { name: /^Marcar dolor/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Dolor 7" }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText("Cortamos este ejercicio por el dolor.")).toBeVisible();
  await expect(page.getByText("¿Dónde te duele?")).toBeVisible();
  await expect(page.getByText(/consultá a un profesional de la salud antes de volver/i)).toBeVisible();
  await page.getByRole("button", { name: "lumbar", exact: true }).click();

  // La alternativa va en la misma posición y no carga alto la zona lumbar. El bloqueo quedó escrito.
  const alternativa = page.getByRole("button", { name: "Hacer esta alternativa" });
  await expect(alternativa).toBeVisible();
  const textoAlternativa = ((await page.getByText(/^Alternativa: /).textContent()) ?? "").replace(/^Alternativa: /, "");
  const ficha = BIBLIOTECA.find((e) => textoAlternativa.startsWith(e.nombre));
  expect(ficha).toBeDefined();
  expect(ficha?.cargaAltaPara ?? ["lumbar"]).not.toContain("lumbar");
  expect(await leerFilas(page, "bloqueos")).toHaveLength(1);
  await alternativa.click();
  await expect(page.getByRole("button", { name: "Hecha" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
  // El descanso es una ventana: se saltea para seguir (D102).
  await page.getByRole("button", { name: "Saltear descanso" }).click();

  // Terminar: incompleta, con el ejercicio cortado en el resumen y sin empujar a seguir.
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
  await expect(page.getByText(/Sesión incompleta/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ejercicios cortados por dolor" })).toBeVisible();
});

test("TST-F5-014 TST-F5-015 con una sesión real, dos pestañas: una registra y la otra queda de solo lectura hasta que pide seguir", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /)).toBeVisible();

  const b = await context.newPage();
  await b.goto("/sesion");
  // B ve la sesión y lo que A registró, pero no puede registrar nada.
  await expect(b.getByText("Esta sesión está abierta en otra pestaña")).toBeVisible();
  await expect(b.getByText(/^Serie 1: /)).toBeVisible();
  await expect(b.getByRole("button", { name: "Hecha" })).toHaveCount(0);

  // B pide seguir acá: A suelta y pasa a solo lectura.
  await b.getByRole("button", { name: "Seguir en esta pestaña" }).click();
  await expect(b.getByRole("button", { name: "Hecha" }).first()).toBeVisible();
  await expect(page.getByText("Esta sesión está abierta en otra pestaña")).toBeVisible();
  await expect(page.getByRole("button", { name: "Hecha" })).toHaveCount(0);
  await b.getByRole("button", { name: "Hecha" }).first().click();
  await expect(b.getByText(/^Serie 2: /)).toBeVisible();
  await expect(page.getByText(/^Serie 2: /)).toBeVisible();
});

test("TST-F5-068 el dolor va al lado de 'Hecha' y, con la escala abierta, los números quedan antes de 'Hecha' en pantalla", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  const dolor = page.getByRole("button", { name: /^Marcar dolor/ }).first();
  const hecha = page.getByRole("button", { name: "Hecha" }).first();
  const [d, h] = [await dolor.boundingBox(), await hecha.boundingBox()];
  // Cerrada: una sola fila.
  expect(Math.abs((d?.y ?? 0) - (h?.y ?? 100))).toBeLessThan(4);
  await dolor.click();
  const diez = await page.getByRole("button", { name: "Dolor 10" }).boundingBox();
  const hechaAbierta = await hecha.boundingBox();
  // Abierta: el orden en pantalla es el del teclado (dolor, números, "Hecha").
  expect((hechaAbierta?.y ?? 0) > (diez?.y ?? 0)).toBe(true);
});

test("TST-F5-021 a 360 px la escala de dolor abierta tiene botones de 44 px o más, 6 por fila, 'Hecha' debajo y sin scroll horizontal", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  await page
    .getByRole("button", { name: /^Marcar dolor/ })
    .first()
    .click();
  const cajas = [];
  for (let valor = 0; valor <= 10; valor++) {
    const caja = await page.getByRole("button", { name: `Dolor ${valor}`, exact: true }).boundingBox();
    expect(caja).not.toBeNull();
    if (caja) cajas.push(caja);
  }
  for (const caja of cajas) {
    expect(caja.width).toBeGreaterThanOrEqual(44);
    expect(caja.height).toBeGreaterThanOrEqual(44);
  }
  // La primera fila: los botones con la misma `y` que el 0 son 6 (0 a 5), y el 6 ya baja.
  const y0 = cajas[0]?.y ?? 0;
  expect(cajas.filter((c) => Math.abs(c.y - y0) < 1)).toHaveLength(6);
  expect(cajas[6]?.y ?? 0).toBeGreaterThan(y0);
  // "Hecha" queda debajo de todos los números.
  const hecha = await page.getByRole("button", { name: "Hecha" }).first().boundingBox();
  const fondo = Math.max(...cajas.map((c) => c.y + c.height));
  expect(hecha?.y ?? 0).toBeGreaterThanOrEqual(fondo);
  // Sin scroll horizontal en la página.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});

test("TST-F5-076 TST-F5-075 el toque del plan vale una sola vez: recargar o volver con atrás a la sesión no crea otra", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  await expect(page).toHaveURL(/\/sesion$/);
  expect(await leerFilas(page, "sesiones")).toHaveLength(1);
  await saltearCalentamiento(page);
  // El permiso ya no está en la entrada del historial.
  expect(await page.evaluate(() => history.state)).toBeNull();

  // Se termina la sesión: si el permiso siguiera en el historial, volver a esta pantalla abriría una segunda.
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
  await page.getByRole("button", { name: "Saltear descanso" }).click();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
  const [terminada] = await leerFilas(page, "sesiones");
  expect(terminada?.estado).not.toBe("en curso");

  // Recargar la pantalla de la sesión: la lista con "Empezar" y ninguna sesión nueva.
  await page.reload();
  await expect(page.getByRole("button", { name: "Empezar", exact: true })).toBeVisible();
  expect(await leerFilas(page, "sesiones")).toHaveLength(1);

  // Ir al plan y volver con atrás a la pantalla de la sesión: lo mismo.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Plan" }).click();
  await expect(page.getByRole("heading", { name: /Sesión de hoy/ })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/sesion$/);
  await expect(page.getByRole("button", { name: "Empezar", exact: true })).toBeVisible();
  expect(await leerFilas(page, "sesiones")).toHaveLength(1);
});
