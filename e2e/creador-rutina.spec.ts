// REQ-F4-19 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-054 · TST-F4-056 · TST-F4-060 · TST-F4-062 · TASK-F4-10
import { expect, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F4-056 TST-F4-060 TST-F4-062 crear una rutina desde una división, añadir 2 ejercicios, guardar, verla en Mis rutinas y volver a abrirla para editar", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await expect(page.getByRole("heading", { name: "Mis rutinas" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();

  // División: 3 días sin ejercicios; se quedan con el primero.
  await page.getByRole("button", { name: /^Empuje, tirón y pierna/ }).click();
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(3);
  await page.getByRole("button", { name: "Quitar el día Pierna" }).click();
  await page.getByRole("button", { name: "Quitar el día Tirón" }).click();
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(1);

  // Panel: dos ejercicios sin cerrarlo.
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog", { name: "Añadiendo a Empuje" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Añadir Press banca con barra" }).click();
  await panel.getByRole("button", { name: "Añadir Press militar de pie con barra" }).click();
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Listo" }).click();
  await expect(panel).toBeHidden();

  // Resumen fijo encima de la navegación inferior, sin scroll horizontal.
  const resumen = page.getByRole("region", { name: "Resumen de la rutina" });
  await expect(resumen).toContainText("1 día · 2 ejercicios");
  const [rr, nav] = await Promise.all([
    resumen.boundingBox(),
    page.getByRole("navigation", { name: "Principal" }).boundingBox(),
  ]);
  expect(rr).not.toBeNull();
  expect(nav).not.toBeNull();
  expect((rr?.y ?? 0) + (rr?.height ?? 0)).toBeLessThanOrEqual((nav?.y ?? 0) + 1);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);

  await page.getByLabel("Nombre de la rutina").fill("Mi empuje");
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ir a mi plan" })).toBeVisible();

  // Mis rutinas: aparece, es el plan activo y no ofrece "Empezar".
  await page.getByRole("link", { name: "Volver a Mis rutinas" }).click();
  const tarjeta = page.getByRole("listitem").filter({ hasText: "Mi empuje" });
  await expect(tarjeta).toContainText("1 día por semana");
  await expect(tarjeta).toContainText("Plan activo");
  await expect(tarjeta.getByRole("button", { name: /Empezar/ })).toHaveCount(0);

  // Volver a abrirla y editarla.
  await tarjeta.getByRole("link", { name: "Editar Mi empuje" }).click();
  await expect(page.getByRole("heading", { name: "Editar rutina" })).toBeVisible();
  await expect(page.getByLabel("Nombre de la rutina")).toHaveValue("Mi empuje");
  await expect(page.getByRole("region", { name: /^Día \d+$/ }).getByRole("listitem")).toHaveCount(2);
  await page.getByLabel("Nombre de la rutina").fill("Mi empuje B");
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await page.getByRole("link", { name: "Volver a Mis rutinas" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Mi empuje B" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(1);

  // Sigue después de recargar.
  await page.reload();
  await expect(page.getByRole("listitem").filter({ hasText: "Mi empuje B" })).toBeVisible();
  const rutinas = await leerFilas(page, "rutinas");
  expect(rutinas.filter((r) => r.origen === "propia")).toHaveLength(1);
});

test("TST-F4-054 'Empezar' en otra rutina la vuelve el plan activo y las sesiones no cambian", async ({ page }) => {
  await llegarAlPlan(page);
  const crear = async (nombre: string, ejercicio: string) => {
    await page.goto("/plan/rutina");
    await page.getByRole("button", { name: /^En blanco/ }).click();
    await page.getByLabel("Nombre de la rutina").fill(nombre);
    await page.getByRole("button", { name: "Añadir ejercicios" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: `Añadir ${ejercicio}` })
      .click();
    await page.getByRole("dialog").getByRole("button", { name: "Listo" }).click();
    await page.getByRole("button", { name: "Guardar rutina" }).click();
    await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  };
  await crear("Primera", "Press banca con barra");
  await crear("Segunda", "Sentadilla trasera con barra");
  const sesionesAntes = await leerFilas(page, "sesiones");

  await page.getByRole("link", { name: "Volver a Mis rutinas" }).click();
  const segunda = page.getByRole("listitem").filter({ hasText: "Segunda" });
  const primera = page.getByRole("listitem").filter({ hasText: "Primera" });
  await expect(segunda).toContainText("Plan activo");
  await expect(primera.getByRole("button", { name: "Empezar Primera" })).toBeVisible();
  await primera.getByRole("button", { name: "Empezar Primera" }).click();
  await expect(page.getByRole("status")).toContainText("Primera es tu plan activo");
  await expect(primera).toContainText("Plan activo");
  await expect(segunda.getByRole("button", { name: "Empezar Segunda" })).toBeVisible();
  expect(await leerFilas(page, "sesiones")).toEqual(sesionesAntes);
  // El id del plan es aleatorio: el plan vigente es el de `desde` más reciente, no el último por clave.
  const planes = (await leerFilas(page, "plan")).sort((a, b) => Number(a.desde) - Number(b.desde));
  expect(planes.at(-1)?.diasSemana).toEqual([3]);
  expect(planes.at(-1)?.diasMovilidad).toBeUndefined();
});
