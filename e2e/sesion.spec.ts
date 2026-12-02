// REQ-F5-01 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F6-10 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F6-029 · TASK-F5-01 · TASK-F5-04
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F5-021 TST-F6-029 recorrido completo: inicio, plan y sesión con una serie con dolor 5 que corta el ejercicio y ofrece alternativa", async ({
  page,
}) => {
  await llegarAlPlan(page, { zonas: ["Lumbar"] });
  await page.getByRole("link", { name: "Ir a la sesión de hoy" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();

  // Chequeo de zonas (REQ-F6-10): con una zona, elegir el número es el único toque.
  await expect(page.getByRole("heading", { name: /zonas hoy/ })).toBeVisible();
  await page.getByRole("button", { name: "0", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();

  // Una serie con dolor 5: 2 toques para marcarlo y 1 para confirmar.
  await page
    .getByRole("button", { name: /^Marcar dolor/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Dolor 5" }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText("Cortamos este ejercicio por el dolor.")).toBeVisible();
  await expect(page.getByText("¿Dónde te duele?")).toBeVisible();
  await page.getByRole("button", { name: "lumbar", exact: true }).click();

  // La alternativa va en la misma posición; si no hay, la pantalla lo dice y sigue con el próximo.
  const alternativa = page.getByRole("button", { name: "Hacer esta alternativa" });
  const sinAlternativa = page.getByText(/No hay una alternativa/);
  await expect(alternativa.or(sinAlternativa)).toBeVisible();
  if (await alternativa.isVisible()) {
    await alternativa.click();
    await expect(page.getByRole("button", { name: "Hecha" }).first()).toBeVisible();
    await page.getByRole("button", { name: "Hecha" }).first().click();
    await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
  }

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
  await page.getByRole("link", { name: "Ir a la sesión de hoy" }).click();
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
