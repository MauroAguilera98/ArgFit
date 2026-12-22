// REQ-F4-23 · TST-F4-084 · TST-F4-146 · TST-F4-147 · TASK-D4-69 · REQ-F4-38 · TST-F4-154 · TST-F4-155 · TASK-F4-34
// REQ-F4-36 · TST-F4-135 · TASK-F4-30
// REQ-F4-35 · TST-F4-126 · TST-F4-127 · REQ-F4-20 · TST-F4-056 · TASK-F4-21 · REQ-F4-33 · TST-F4-115 · TASK-F4-26 · REQ-F4-34 · TST-F4-120 · TST-F4-121 · TST-F4-122 · TST-F4-124 · TST-F4-125 · TASK-F4-27
// REQ-F4-19 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-054 · TST-F4-056 · TST-F4-057 · TASK-F4-33 · TST-F4-060 · TST-F4-062 · TASK-F4-10 · REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TST-F4-083 · TASK-F4-13 · REQ-F4-27 · TST-F4-093 · TASK-F4-17 · TST-F4-129 · TST-F4-130 · TST-F4-131 · TASK-F4-28
import { expect, type Page, test } from "@playwright/test";
import { leerFilas, llegarAlPlan } from "./datos-generados";
import { irAPregunta, PREGUNTA_DONDE, PREGUNTA_EMPEZAR, PREGUNTA_REFUERZO, RESPUESTAS } from "./preguntas";

/** "Aceptar" en la ventana "Rutina guardada" de Mis rutinas (DES-D4-46): la cierra y queda la lista. */
async function aceptarGuardada(page: Page) {
  await page.getByRole("dialog", { name: "Rutina guardada" }).getByRole("button", { name: "Aceptar" }).click();
  await expect(page.getByRole("dialog", { name: "Rutina guardada" })).toBeHidden();
}

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F4-056 TST-F4-057 TST-F4-060 TST-F4-062 crear una rutina desde una división, pasar a personalizada, añadir 2 ejercicios, guardar, verla en Mis rutinas y volver a abrirla para editar", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await expect(page.getByRole("heading", { name: "Mis rutinas" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();

  // División: 3 días prearmados, plegados con su cuenta (REQ-F4-20, REQ-F4-35).
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Empuje, tirón y pierna/ }).click();
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(3);
  await expect(page.getByRole("button", { name: /^Ejercicios \(\d+\)$/ }).first()).toBeVisible();
  // Pasar a "Personalizado" reemplaza lo cargado: pide confirmar y deja 1 día vacío.
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  const cambio = page.getByRole("alertdialog", { name: "Cambiar de división" });
  await expect(cambio).toContainText("se reemplazan");
  await cambio.getByRole("button", { name: "Cambiar de división" }).click();
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(1);

  // Panel: dos ejercicios sin cerrarlo.
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog", { name: "Añadiendo a Día 1" });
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
  // DES-D4-46: la ventana está sobre Mis rutinas (la lista se ve detrás), con dos botones parejos en una fila.
  const ventana = page.getByRole("dialog", { name: "Rutina guardada" });
  await expect(ventana).toBeVisible();
  await expect(page).toHaveURL(/\/plan\/rutinas$/);
  await expect(page.getByRole("heading", { level: 1, name: "Mis rutinas" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Mi empuje" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ir a mi plan" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Volver a Mis rutinas" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Empezar esta rutina" })).toHaveCount(0);
  const [seguirCaja, aceptarCaja, ventanaCaja] = await Promise.all([
    ventana.getByRole("button", { name: "Seguir editando" }).boundingBox(),
    ventana.getByRole("button", { name: "Aceptar" }).boundingBox(),
    ventana.boundingBox(),
  ]);
  expect(Math.abs((seguirCaja?.y ?? 0) - (aceptarCaja?.y ?? 1))).toBeLessThanOrEqual(1);
  expect(Math.abs((seguirCaja?.width ?? 0) - (aceptarCaja?.width ?? 1))).toBeLessThanOrEqual(1);
  expect(Math.abs((seguirCaja?.height ?? 0) - (aceptarCaja?.height ?? 1))).toBeLessThanOrEqual(1);
  expect((seguirCaja?.x ?? 0) + (seguirCaja?.width ?? 0)).toBeLessThanOrEqual((aceptarCaja?.x ?? 0) + 1);
  expect((aceptarCaja?.x ?? 0) + (aceptarCaja?.width ?? 0)).toBeLessThanOrEqual(
    (ventanaCaja?.x ?? 0) + (ventanaCaja?.width ?? 0) + 1,
  );
  const anchoVentana = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(anchoVentana[0]).toBeLessThanOrEqual(anchoVentana[1] ?? 0);

  // Recargar con la ventana abierta no la vuelve a mostrar (DES-D4-46, TST-F4-147): queda la lista.
  await page.reload();
  await expect(page.getByRole("heading", { level: 2, name: "Mi empuje" })).toBeVisible();
  await expect(ventana).toBeHidden();
  // Se edita la rutina desde la tarjeta y se guarda de nuevo para llegar a "Seguir editando".
  await page.getByRole("link", { name: "Editar Mi empuje" }).click();
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(ventana).toBeVisible();

  // "Seguir editando" abre el editor de esa rutina con lo guardado.
  await ventana.getByRole("button", { name: "Seguir editando" }).click();
  await expect(page.getByRole("heading", { name: "Editar rutina" })).toBeVisible();
  await expect(page.getByLabel("Nombre de la rutina")).toHaveValue("Mi empuje");
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(ventana).toBeVisible();

  // Mis rutinas: aparece, es el plan activo y no ofrece "Empezar". "Aceptar" deja la lista.
  await aceptarGuardada(page);
  await expect(page.getByRole("heading", { level: 1, name: "Mis rutinas" })).toBeFocused();
  const tarjeta = page.getByRole("listitem").filter({ hasText: "Mi empuje" });
  await expect(tarjeta).toContainText("1 día por semana");
  await expect(tarjeta).toContainText("Plan activo");
  await expect(tarjeta.getByRole("button", { name: /Empezar/ })).toHaveCount(0);

  // Volver a abrirla y editarla.
  await tarjeta.getByRole("link", { name: "Editar Mi empuje" }).click();
  await expect(page.getByRole("heading", { name: "Editar rutina" })).toBeVisible();
  await expect(page.getByLabel("Nombre de la rutina")).toHaveValue("Mi empuje");
  // Al editar, el día arranca plegado: se toca "Ejercicios (2)" para ver sus ejercicios (REQ-F4-35).
  await page.getByRole("button", { name: "Ejercicios (2)" }).click();
  await expect(page.getByRole("region", { name: /^Día \d+$/ }).getByRole("listitem")).toHaveCount(2);
  await page.getByLabel("Nombre de la rutina").fill("Mi empuje B");
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await aceptarGuardada(page);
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
    await irAPregunta(page, PREGUNTA_EMPEZAR);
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

  await aceptarGuardada(page);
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
    await irAPregunta(page, PREGUNTA_EMPEZAR);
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
  await aceptarGuardada(page);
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

  await irAPregunta(page, PREGUNTA_EMPEZAR);

  await page.getByRole("button", { name: "Armar al azar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Rutina al azar armada: 3 días." })).toBeVisible();
  const dias = page.getByRole("region", { name: /^Día \d+$/ });
  await expect(dias).toHaveCount(3);
  // Armada al azar, cada día queda plegado; se despliegan para ver los ejercicios (REQ-F4-35).
  for (let i = 0; i < 3; i++)
    await dias
      .nth(i)
      .getByRole("button", { name: /^Ejercicios \(\d+\)$/ })
      .click();
  for (let i = 0; i < 3; i++) expect(await dias.nth(i).getByRole("listitem").count()).toBeGreaterThan(0);
  await expect(page.getByLabel("Nombre de la rutina")).toHaveValue("Rutina al azar");
  // Nada se guardó todavía: ni rutinas propias ni plan nuevo.
  expect((await leerFilas(page, "rutinas")).filter((r) => r.origen === "propia")).toHaveLength(0);
  expect(await leerFilas(page, "plan")).toEqual(planesAntes);

  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  await aceptarGuardada(page);
  const tarjeta = page.getByRole("listitem").filter({ hasText: "Rutina al azar" });
  await expect(tarjeta).toContainText("3 días por semana");
  await expect(tarjeta).toContainText("Plan activo");
  expect((await leerFilas(page, "rutinas")).filter((r) => r.origen === "propia")).toHaveLength(1);
});

test("TST-F4-115 en 360 px 'Casa' cambia el filtro del panel sin desbordar la pantalla", async ({ page }) => {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await irAPregunta(page, PREGUNTA_DONDE);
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

/** Creador personalizado con un día y los ejercicios dados cargados desde el panel (360 px). */
async function crearConEjercicios(page: import("@playwright/test").Page, ejercicios: string[]) {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog");
  for (const e of ejercicios) await panel.getByRole("button", { name: `Añadir ${e}`, exact: true }).click();
  await panel.getByRole("button", { name: "Listo" }).click();
  await expect(panel).toBeHidden();
}

test("TST-F4-125 en 360 px 'Cambiar ejercicio' abierto no ensancha la pantalla ni se sale de la fila", async ({
  page,
}) => {
  await crearConEjercicios(page, ["Press banca con barra", "Sentadilla trasera con barra"]);
  const fila = page.getByRole("listitem").filter({ hasText: "Press banca con barra" }).first();
  await fila.getByText("Cambiar ejercicio").click();
  const select = fila.getByLabel("Ejercicio", { exact: false }).first();
  await expect(select).toBeVisible();
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
  const [cs, cf] = await Promise.all([select.boundingBox(), fila.boundingBox()]);
  expect((cs?.x ?? 0) + (cs?.width ?? 0)).toBeLessThanOrEqual((cf?.x ?? 0) + (cf?.width ?? 0) + 0.5);
  expect((cf?.x ?? 0) + (cf?.width ?? 0)).toBeLessThanOrEqual(360);
});

test("TST-F4-120 en 360 px los 4 equipos de casa van en 2 × 2 parejos y la nota del perfil se va al tocar el lugar", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await irAPregunta(page, PREGUNTA_DONDE);
  const nota = page.getByText("Arranca con lo que dice tu perfil.");
  await expect(nota).toBeVisible();
  await page.getByRole("button", { name: "Casa", exact: true }).click();
  await expect(nota).toHaveCount(0);
  // "Gimnasio" responde y pasa a la tarjeta siguiente; al volver, la nota sigue sin estar.
  await page.getByRole("button", { name: "Gimnasio", exact: true }).click();
  await irAPregunta(page, PREGUNTA_DONDE);
  await expect(nota).toHaveCount(0);
  await page.getByRole("button", { name: "Casa", exact: true }).click();
  const chips = page.getByRole("group", { name: "Equipo en casa" }).getByRole("button");
  // Los 4 equipos y, abajo, el banco (D154).
  await expect(chips).toHaveCount(5);
  const todas = await chips.evaluateAll((bs) =>
    bs.map((b) => {
      const r = b.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    }),
  );
  const cajas = todas.slice(0, 4);
  for (const c of cajas) {
    expect(c.w).toBeCloseTo(cajas[0]?.w ?? 0, 0);
    expect(c.h).toBeCloseTo(cajas[0]?.h ?? 0, 0);
    expect(c.h).toBeGreaterThanOrEqual(44);
    expect(c.x + c.w).toBeLessThanOrEqual(360);
  }
  expect(new Set(cajas.map((c) => Math.round(c.y))).size).toBe(2);
  expect(new Set(cajas.map((c) => Math.round(c.x))).size).toBe(2);
  // El banco, en su fila y a todo el ancho de las otras dos.
  const banco = todas[4] ?? { x: 0, y: 0, w: 0, h: 0 };
  expect(banco.y).toBeGreaterThan(Math.max(...cajas.map((c) => c.y)));
  expect(banco.x).toBeCloseTo(Math.min(...cajas.map((c) => c.x)), 0);
  expect(banco.x + banco.w).toBeCloseTo(Math.max(...cajas.map((c) => c.x + c.w)), 0);
  expect(banco.h).toBeGreaterThanOrEqual(44);
});

test("TST-F4-121 TST-F4-122 la imagen del ejercicio se abre y se cierra en el panel y en el día sin añadir nada", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog");
  const nombre = panel.getByRole("button", { name: "Press banca con barra", exact: true });
  await expect(nombre).toHaveAttribute("aria-expanded", "false");
  await expect(panel.locator("li svg[role='img'], li img").first()).toHaveCount(0);
  await nombre.click();
  await expect(nombre).toHaveAttribute("aria-expanded", "true");
  const region = panel.getByRole("region", { name: "Ilustración de Press banca con barra" });
  await expect(region.locator("svg, img").first()).toBeVisible();
  await nombre.click();
  await expect(region).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Añadir Press banca con barra", exact: true })).toBeVisible();
  await panel.getByRole("button", { name: "Añadir Press banca con barra", exact: true }).click();
  await panel.getByRole("button", { name: "Listo" }).click();

  const fila = page.getByRole("listitem").filter({ hasText: "Press banca con barra" }).first();
  const enDia = fila.getByRole("button", { name: "Press banca con barra", exact: true });
  await expect(enDia).toHaveAttribute("aria-expanded", "false");
  await enDia.click();
  await expect(
    fila.getByRole("region", { name: "Ilustración de Press banca con barra" }).locator("svg, img").first(),
  ).toBeVisible();
  await enDia.click();
  await expect(fila.getByRole("region", { name: "Ilustración de Press banca con barra" })).toHaveCount(0);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
});

test("TST-F4-124 en 360 px el grupo muscular queda arriba a la derecha de la fila, cerrada y abierta la imagen", async ({
  page,
}) => {
  await crearConEjercicios(page, ["Press banca con barra"]);
  const fila = page.getByRole("listitem").filter({ hasText: "Press banca con barra" }).first();
  const nombre = fila.getByRole("button", { name: "Press banca con barra", exact: true });
  const grupo = fila.locator(".creador-ejercicio-grupo");
  const medir = async () => {
    const [f, n, g] = await Promise.all([fila.boundingBox(), nombre.boundingBox(), grupo.boundingBox()]);
    expect(f && n && g).toBeTruthy();
    // Borde derecho del grupo pegado al interior de la fila (padding de 12 px + borde de 1 px).
    expect((f?.x ?? 0) + (f?.width ?? 0) - ((g?.x ?? 0) + (g?.width ?? 0))).toBeLessThanOrEqual(16);
    expect((g?.x ?? 0) + (g?.width ?? 0)).toBeLessThanOrEqual(360);
    expect(Math.abs((g?.y ?? 0) - (n?.y ?? 0))).toBeLessThanOrEqual(16);
    expect((n?.x ?? 0) + (n?.width ?? 0)).toBeLessThanOrEqual((g?.x ?? 0) + 0.5);
  };
  await medir();
  await nombre.click();
  await expect(fila.getByRole("region").locator("svg, img").first()).toBeVisible();
  await medir();
});

test("TST-F4-126 TST-F4-127 en 360 px los ejercicios del día se pliegan y se despliegan con su cuenta, el botón ocupa todo el ancho y 'Armar al azar' los deja plegados", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: "Personalizado" }).click();
  const dia = page.getByRole("region", { name: "Día 1" });
  // Un día sin ejercicios no muestra el desplegable.
  await expect(page.getByRole("button", { name: /^Ejercicios \(/ })).toHaveCount(0);
  await dia.getByRole("button", { name: "Añadir ejercicios" }).click();
  const panel = page.getByRole("dialog");
  await panel.getByRole("button", { name: "Añadir Press banca con barra" }).click();
  await panel.getByRole("button", { name: "Añadir Press militar de pie con barra" }).click();
  await panel.getByRole("button", { name: "Listo" }).click();

  // Añadir deja el día desplegado, con el botón a todo el ancho y sin desbordar.
  const boton = dia.getByRole("button", { name: "Ejercicios (2)" });
  await expect(boton).toHaveAttribute("aria-expanded", "true");
  await expect(dia.getByRole("listitem")).toHaveCount(2);
  const [caja, cajaDia] = await Promise.all([boton.boundingBox(), dia.boundingBox()]);
  expect(caja).not.toBeNull();
  expect(cajaDia).not.toBeNull();
  expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44);
  expect(caja?.width ?? 0).toBeGreaterThan((cajaDia?.width ?? 0) - 40);
  const ancho = async () => page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect((await ancho())[0]).toBeLessThanOrEqual((await ancho())[1] ?? 0);

  // Plegar saca la lista; "Añadir ejercicios" sigue a la vista; desplegar la devuelve.
  await boton.click();
  await expect(boton).toHaveAttribute("aria-expanded", "false");
  await expect(dia.getByRole("listitem")).toHaveCount(0);
  await expect(dia.getByRole("button", { name: "Añadir ejercicios" })).toBeVisible();
  await boton.click();
  await expect(dia.getByRole("listitem")).toHaveCount(2);

  // "Armar al azar" deja todos los días plegados con su cuenta.
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: "Armar al azar" }).click();
  await page.getByRole("button", { name: "Reemplazar y armar" }).click();
  const dias = page.getByRole("region", { name: /^Día \d+$/ });
  await expect(dias).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(dias.nth(i).getByRole("button", { name: /^Ejercicios \(\d+\)$/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(dias.nth(i).getByRole("listitem")).toHaveCount(0);
  }
  expect((await ancho())[0]).toBeLessThanOrEqual((await ancho())[1] ?? 0);
});

// Menú de la tarjeta siempre a la vista (REQ-F4-25, DES-D4-18): se comprueba por invariantes, no por el lado elegido.
type Pagina = import("@playwright/test").Page;

async function crearRutinas(page: Pagina, nombres: string[]) {
  await llegarAlPlan(page);
  for (const nombre of nombres) {
    await page.goto("/plan/rutina");
    await irAPregunta(page, PREGUNTA_EMPEZAR);
    await page.getByRole("button", { name: /^Personalizado/ }).click();
    await page.getByLabel("Nombre de la rutina").fill(nombre);
    await page.getByRole("button", { name: "Añadir ejercicios" }).click();
    const panel = page.getByRole("dialog");
    await panel.getByRole("button", { name: "Añadir Press banca con barra" }).click();
    await panel.getByRole("button", { name: "Listo" }).click();
    await page.getByRole("button", { name: "Guardar rutina" }).click();
    await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  }
  // La ventana de la última queda abierta sobre Mis rutinas: se acepta (la última queda como aviso local de la pantalla).
  await aceptarGuardada(page);
  await expect(page.getByRole("heading", { name: "Mis rutinas" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(nombres.length);
}

/** La zona libre: del borde de abajo de la última barra fija de arriba al borde de arriba de las pestañas. */
async function zonaLibre(page: Pagina) {
  return page.evaluate(() => {
    const abajoDe = (sel: string) => document.querySelector(sel)?.getBoundingClientRect().bottom ?? 0;
    return {
      arriba: Math.max(abajoDe(".encabezado"), abajoDe(".secciones")),
      abajo: document.querySelector(".nav-inferior")?.getBoundingClientRect().top ?? window.innerHeight,
    };
  });
}

async function cajasDelMenu(page: Pagina) {
  const items = page.getByRole("menuitem");
  const cajas = [];
  for (let i = 0; i < (await items.count()); i++) cajas.push(await items.nth(i).boundingBox());
  return cajas;
}

const NOMBRES = ["Rutina A", "Rutina B", "Rutina C", "Rutina D", "Rutina E"];

test("TST-F4-129 en un celular, el menú de la última tarjeta queda entero entre las barras y 'Eliminar' se puede tocar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await crearRutinas(page, NOMBRES);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.getByRole("button", { name: "Más acciones de Rutina A" }).click();
  await expect(page.getByRole("menuitem", { name: "Eliminar" })).toBeVisible();

  const zona = await zonaLibre(page);
  const cajas = await cajasDelMenu(page);
  expect(cajas.length).toBe(3);
  for (const c of cajas) {
    expect(c).not.toBeNull();
    expect(c?.y ?? 0).toBeGreaterThanOrEqual(zona.arriba);
    expect((c?.y ?? 0) + (c?.height ?? 0)).toBeLessThanOrEqual(zona.abajo);
  }
  // Nadie tapa a "Eliminar": el elemento que está en su centro es el botón mismo.
  const tapado = await page.getByRole("menuitem", { name: "Eliminar" }).evaluate((b) => {
    const r = b.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return el !== b && !b.contains(el);
  });
  expect(tapado).toBe(false);
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
});

test("TST-F4-130 con la página arriba de todo, el menú de la primera tarjeta se abre hacia abajo y entero en la zona libre", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await crearRutinas(page, NOMBRES);
  await page.evaluate(() => window.scrollTo(0, 0));
  const mas = page.getByRole("button", { name: "Más acciones de Rutina E" });
  const boton = await mas.boundingBox();
  await mas.click();
  await expect(page.getByRole("menuitem", { name: "Duplicar" })).toBeVisible();
  const zona = await zonaLibre(page);
  const cajas = await cajasDelMenu(page);
  const primera = cajas[0];
  expect(primera?.y ?? 0).toBeGreaterThanOrEqual((boton?.y ?? 0) + (boton?.height ?? 0));
  for (const c of cajas) {
    expect(c?.y ?? 0).toBeGreaterThanOrEqual(zona.arriba);
    expect((c?.y ?? 0) + (c?.height ?? 0)).toBeLessThanOrEqual(zona.abajo);
  }
});

test("TST-F4-131 con una ventana muy baja, el menú no pasa de las barras y 'Eliminar' se alcanza deslizando adentro", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 300 });
  await crearRutinas(page, NOMBRES.slice(0, 3));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.getByRole("button", { name: "Más acciones de Rutina A" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const zona = await zonaLibre(page);
  const caja = await menu.boundingBox();
  expect(caja?.y ?? 0).toBeGreaterThanOrEqual(zona.arriba);
  expect((caja?.y ?? 0) + (caja?.height ?? 0)).toBeLessThanOrEqual(zona.abajo);
  await page.getByRole("menuitem", { name: "Eliminar" }).scrollIntoViewIfNeeded();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
});

test("TST-F4-135 sin trabajo sentado, crear una rutina con 'Sí, sumarlo' suma el refuerzo de postura al plan", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // La plantilla del cuestionario sigue la regla anterior: sin trabajo sentado ni test de postura, sin refuerzo.
  const hoy = page.getByRole("region", { name: /Sesión de hoy/ });
  await expect(hoy.getByRole("heading", { name: /^Refuerzo de postura/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();

  const pregunta = page.getByRole("group", { name: PREGUNTA_REFUERZO });
  await irAPregunta(page, PREGUNTA_REFUERZO);
  // Arranca con la regla anterior: "No".
  await expect(pregunta.getByRole("button", { name: "No" })).toHaveAttribute("aria-pressed", "true");
  await pregunta.getByRole("button", { name: "Sí, sumarlo" }).click();
  // Responder pasa a la tarjeta siguiente (REQ-F4-38); al volver, el sí sigue marcado.
  await expect(page.locator(".preguntas-pregunta")).toHaveText(PREGUNTA_EMPEZAR);
  await irAPregunta(page, PREGUNTA_REFUERZO);
  await expect(pregunta.getByRole("button", { name: "Sí, sumarlo" })).toHaveAttribute("aria-pressed", "true");
  // Los dos botones, uno al lado del otro y del mismo ancho, sin desbordar los 360 px.
  const [si, no] = await Promise.all([
    pregunta.getByRole("button", { name: "Sí, sumarlo" }).boundingBox(),
    pregunta.getByRole("button", { name: "No" }).boundingBox(),
  ]);
  expect(Math.abs((si?.y ?? 0) - (no?.y ?? 1))).toBeLessThanOrEqual(1);
  expect(Math.abs((si?.width ?? 0) - (no?.width ?? 1))).toBeLessThanOrEqual(1);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);

  // "Armar al azar" (3 días: lunes, miércoles y viernes; HOY es miércoles) no cambia la respuesta.
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: "Armar al azar" }).click();
  await irAPregunta(page, PREGUNTA_REFUERZO);
  await expect(pregunta.getByRole("button", { name: "Sí, sumarlo" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  const versiones = await leerFilas(page, "versionesRutina");
  expect(versiones.some((v) => v.refuerzoPostura === true)).toBe(true);

  await aceptarGuardada(page);
  await page.goto("/");
  // La rutina de hoy arranca plegada bajo "Ver la sesión" (REQ-F4-16): se abre para ver el refuerzo.
  await hoy.getByText("Ver la sesión").click();
  await expect(hoy.getByRole("heading", { name: /^Refuerzo de postura/ })).toBeVisible();
  await expect(hoy.getByRole("list", { name: "Incluye" })).toContainText("Postura");
});

/** Desliza el dedo de costado sobre la tarjeta a la vista, con toques de verdad (el proyecto emula un Pixel 7). */
async function deslizar(page: Page, hacia: "derecha" | "izquierda") {
  const caja = await page.locator(".preguntas-tarjeta").boundingBox();
  if (caja === null) throw new Error("No hay tarjeta a la vista");
  const y = caja.y + Math.min(caja.height / 2, 40);
  const [desde, hasta] =
    hacia === "derecha" ? [caja.x + 16, caja.x + caja.width - 16] : [caja.x + caja.width - 16, caja.x + 16];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: desde, y }] });
  for (let i = 1; i <= 6; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: desde + ((hasta - desde) * i) / 6, y }],
    });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

test("TST-F4-154 TST-F4-155 en un celular las preguntas van de a una tarjeta: se responden con un toque, se vuelve deslizando y el resumen lleva a cada pregunta", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  const aLaVista = page.locator(".preguntas-pregunta");
  await expect(aLaVista).toHaveText(PREGUNTA_DONDE);
  await expect(page.getByRole("button", { name: "Anterior", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Gimnasio", exact: true }).click();
  await expect(aLaVista).toHaveText(PREGUNTA_REFUERZO);
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(aLaVista).toHaveText(PREGUNTA_EMPEZAR);
  // Sin división elegida no hay flecha para seguir.
  await expect(page.getByRole("button", { name: "Siguiente", exact: true })).toHaveCount(0);
  // La tarjeta y sus dos flechas entran en los 360 px.
  for (const parte of [
    page.locator(".preguntas-tarjeta"),
    page.getByRole("button", { name: "Anterior", exact: true }),
  ]) {
    const c = await parte.boundingBox();
    expect((c?.x ?? 0) + (c?.width ?? 0)).toBeLessThanOrEqual(360);
  }
  await page.getByRole("button", { name: /^Torso y pierna/ }).click();
  await expect(aLaVista).toHaveText(RESPUESTAS);
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(4);

  // Deslizar hacia la derecha vuelve a la pregunta anterior con la respuesta marcada; hacia la izquierda sigue.
  await deslizar(page, "derecha");
  await expect(aLaVista).toHaveText(PREGUNTA_EMPEZAR);
  await expect(page.getByRole("button", { name: /^Torso y pierna/ })).toHaveAttribute("aria-pressed", "true");
  await deslizar(page, "izquierda");
  await expect(aLaVista).toHaveText(RESPUESTAS);

  // Tocar una respuesta del resumen lleva a su pregunta y, al responder, vuelve al resumen.
  await page.getByRole("button", { name: "Cambiar Refuerzo de postura: No" }).click();
  await expect(aLaVista).toHaveText(PREGUNTA_REFUERZO);
  await page.getByRole("button", { name: "Sí, sumarlo" }).click();
  await expect(aLaVista).toHaveText(RESPUESTAS);
  await expect(page.getByRole("button", { name: "Cambiar Refuerzo de postura: Sí" })).toBeVisible();
  await expect(page.getByRole("region", { name: /^Día \d+$/ })).toHaveCount(4);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1] ?? 0);
});
