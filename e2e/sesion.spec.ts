// REQ-F5-01 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F6-10 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F6-029 · TASK-F5-01 · TASK-F5-04 · REQ-F5-22 · TST-F5-068 · TASK-F5-14
import { expect, test } from "@playwright/test";
import { BIBLIOTECA } from "../src/catalogo/biblioteca";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F5-021 TST-F6-029 recorrido completo: inicio, plan y sesión con una serie con dolor 7 que corta y bloquea el ejercicio y ofrece una alternativa sin carga alta lumbar", async ({
  page,
}) => {
  await llegarAlPlan(page, { zonas: ["Lumbar"] });
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();

  // Chequeo de zonas (REQ-F6-10): con una zona, elegir el número es el único toque.
  await expect(page.getByRole("heading", { name: /zonas hoy/ })).toBeVisible();
  await page.getByRole("button", { name: "0", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();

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
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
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
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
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
