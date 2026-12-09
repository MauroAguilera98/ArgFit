// REQ-F4-20 · TST-F4-056 · TASK-F4-21 · REQ-F4-33 · TST-F4-115 · TASK-F4-26
// REQ-F4-19 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-054 · TST-F4-056 · TST-F4-060 · TST-F4-062 · TASK-F4-10 · REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TST-F4-083 · TASK-F4-13 · REQ-F4-27 · TST-F4-093 · TASK-F4-17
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
    await page.getByRole("button", { name: /^Personalizado/ }).click();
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

test("TST-F4-080 TST-F4-081 TST-F4-082 TST-F4-083 duplicar una rutina y eliminar la copia con confirmación sin tocar sesiones ni el plan activo", async ({
  page,
}) => {
  await llegarAlPlan(page);
  for (const [nombre, ejercicio] of [
    ["Primera", "Press banca con barra"],
    ["Segunda", "Sentadilla trasera con barra"],
  ] as const) {
    await page.goto("/plan/rutina");
    await page.getByRole("button", { name: /^Personalizado/ }).click();
    await page.getByLabel("Nombre de la rutina").fill(nombre);
    await page.getByRole("button", { name: "Añadir ejercicios" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: `Añadir ${ejercicio}` })
      .click();
    await page.getByRole("dialog").getByRole("button", { name: "Listo" }).click();
    await page.getByRole("button", { name: "Guardar rutina" }).click();
    await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  }
  await page.getByRole("link", { name: "Volver a Mis rutinas" }).click();
  const tarjeta = (nombre: string) =>
    page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: nombre, exact: true }) });
  const sesionesAntes = await leerFilas(page, "sesiones");
  const planesAntes = await leerFilas(page, "plan");

  // La activa ("Segunda") ofrece "Duplicar" y no "Eliminar"; Escape cierra el menú.
  const masSegunda = page.getByRole("button", { name: "Más acciones de Segunda" });
  const caja = await masSegunda.boundingBox();
  expect(Math.min(caja?.width ?? 0, caja?.height ?? 0)).toBeGreaterThanOrEqual(44);
  await masSegunda.click();
  await expect(page.getByRole("menuitem", { name: "Duplicar" })).toBeFocused();
  await expect(page.getByRole("menuitem", { name: "Eliminar" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(masSegunda).toBeFocused();

  // Duplicar "Primera": la copia aparece, no es la activa, y el plan no cambia.
  await page.getByRole("button", { name: "Más acciones de Primera" }).click();
  await page.getByRole("menuitem", { name: "Duplicar" }).click();
  await expect(page.getByRole("status")).toContainText("Se creó Primera (copia)");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(tarjeta("Primera (copia)")).toContainText("1 día por semana");
  await expect(tarjeta("Primera (copia)")).not.toContainText("Plan activo");
  await expect(tarjeta("Segunda")).toContainText("Plan activo");
  expect(await leerFilas(page, "plan")).toEqual(planesAntes);

  // Eliminar la copia: Cancelar no borra nada; confirmar la saca y el foco vuelve al título.
  await page.getByRole("button", { name: "Más acciones de Primera (copia)" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  const aviso = page.getByRole("alertdialog", { name: "¿Eliminar Primera (copia)?" });
  await expect(aviso).toContainText("Tus sesiones ya registradas no cambian.");
  await expect(aviso.getByRole("button", { name: "Cancelar" })).toBeFocused();
  // Con el aviso abierto, el resto queda inerte: un toque en "Empezar" de esa misma rutina no llega y no se enfoca.
  const empezarCopia = page.getByRole("button", { name: "Empezar Primera (copia)", exact: true });
  await empezarCopia.click({ force: true });
  await expect(aviso).toBeVisible();
  // Abrir el aviso borró el anuncio de la copia: un "Empezar" que llegara anunciaría el plan nuevo.
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await leerFilas(page, "plan")).toEqual(planesAntes);
  expect(await empezarCopia.evaluate((b) => (b as HTMLElement).focus() ?? document.activeElement === b)).toBe(false);
  await aviso.getByRole("button", { name: "Cancelar" }).click();
  await expect(aviso).toHaveCount(0);
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await page.getByRole("button", { name: "Más acciones de Primera (copia)" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar rutina" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByRole("heading", { level: 1, name: "Mis rutinas" })).toBeFocused();
  await expect(tarjeta("Primera")).toBeVisible();
  await expect(tarjeta("Segunda")).toContainText("Plan activo");

  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
  expect(await leerFilas(page, "sesiones")).toEqual(sesionesAntes);
  expect(await leerFilas(page, "plan")).toEqual(planesAntes);
  expect((await leerFilas(page, "rutinas")).filter((r) => r.origen === "propia")).toHaveLength(2);
});

test("TST-F4-093 'Armar al azar' llena los días del perfil, no guarda nada hasta 'Guardar rutina' y la rutina aparece en Mis rutinas", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();
  const planesAntes = await leerFilas(page, "plan");

  await page.getByRole("button", { name: "Armar al azar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Rutina al azar armada: 3 días." })).toBeVisible();
  const dias = page.getByRole("region", { name: /^Día \d+$/ });
  await expect(dias).toHaveCount(3);
  for (let i = 0; i < 3; i++) expect(await dias.nth(i).getByRole("listitem").count()).toBeGreaterThan(0);
  await expect(page.getByLabel("Nombre de la rutina")).toHaveValue("Rutina al azar");
  // Nada se guardó todavía: ni rutinas propias ni plan nuevo.
  expect((await leerFilas(page, "rutinas")).filter((r) => r.origen === "propia")).toHaveLength(0);
  expect(await leerFilas(page, "plan")).toEqual(planesAntes);

  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  await page.getByRole("link", { name: "Volver a Mis rutinas" }).click();
  const tarjeta = page.getByRole("listitem").filter({ hasText: "Rutina al azar" });
  await expect(tarjeta).toContainText("3 días por semana");
  await expect(tarjeta).toContainText("Plan activo");
  expect((await leerFilas(page, "rutinas")).filter((r) => r.origen === "propia")).toHaveLength(1);
});

test("TST-F4-115 en 360 px 'Casa' cambia el filtro del panel sin desbordar la pantalla", async ({ page }) => {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  const gimnasio = page.getByRole("button", { name: "Gimnasio", exact: true });
  const casa = page.getByRole("button", { name: "Casa", exact: true });
  await casa.click();
  await expect(casa).toHaveAttribute("aria-pressed", "true");
  await expect(gimnasio).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Sin equipo marcado se usan solo ejercicios de peso corporal.")).toBeVisible();
  // Los dos botones quedan parejos, uno al lado del otro, dentro de la pantalla.
  const [g, c] = await Promise.all([gimnasio.boundingBox(), casa.boundingBox()]);
  expect(g?.y).toBe(c?.y);
  expect(g?.width).toBeCloseTo(c?.width ?? 0, 0);
  expect(g?.height).toBeGreaterThanOrEqual(44);
  expect((c?.x ?? 0) + (c?.width ?? 0)).toBeLessThanOrEqual(360);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);

  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByText("Ejercicios para hacer en casa sin equipo.")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Añadir Press banca con barra" })).toHaveCount(0);
});
