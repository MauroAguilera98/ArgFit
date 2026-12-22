// REQ-F5-30 · TST-F5-156 · TASK-F5-32
// REQ-F5-27 · TST-F5-112 · TST-F5-113 · TASK-F5-26
// REQ-F10-06 · TST-F5-107 · TASK-D2-07
// REQ-F5-01 · REQ-F5-02 · TST-F5-107 · TST-F5-108 · TST-F5-110 · TASK-F5-23
// REQ-F5-01 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F6-10 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F6-029 · TASK-F5-01 · TASK-F5-04 · REQ-F5-22 · TST-F5-068 · TASK-F5-14 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TASK-F5-17 · DES-F5-07 · REQ-F5-21 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · TASK-D4-62 · TASK-D4-64
// REQ-F5-12 · TST-F5-094 · DES-F5-02 · TASK-F5-21
import { expect, type Locator, type Page, test } from "@playwright/test";
import { BIBLIOTECA } from "../src/catalogo/biblioteca";
import { leerFilas, llegarAlPlan } from "./datos-generados";
import { irAPregunta, PREGUNTA_EMPEZAR } from "./preguntas";

/**
 * TST-F5-094: con la barra del descanso a la vista, el final de la sesión se lleva por encima de ella. Se va al fondo de
 * la página y lo que se ve en el centro de "Terminar sesión" es el botón, no la barra.
 */
async function terminarSinTapar(page: Page): Promise<void> {
  await expect(page.getByRole("region", { name: "Descanso" })).toBeVisible();
  // Sin animación: la página tiene `scroll-behavior: smooth`.
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  const terminar = page.getByRole("button", { name: "Terminar sesión" });
  const libre = await terminar.evaluate((el) => {
    const c = el.getBoundingClientRect();
    const arriba = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
    return arriba !== null && el.contains(arriba);
  });
  expect(libre, "la barra del descanso no tapa 'Terminar sesión'").toBe(true);
}

test.use({ viewport: { width: 360, height: 740 } });

/** Posición en la página (no en la ventana): no cambia si el navegador se desplaza para mostrar el botón tocado. */
async function enPagina(l: Locator): Promise<{ x: number; y: number; alto: number }> {
  return l.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX, y: r.top + window.scrollY, alto: r.height };
  });
}

/** La sesión abre en el calentamiento y sin sus ejercicios a la vista (TST-F5-078): se saltea para llegar a la serie. */
async function saltearCalentamiento(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  const saltear = page.getByRole("button", { name: "Saltear el calentamiento" });
  if ((await saltear.count()) > 0) await saltear.click();
  // Con la ilustración ya puesta: es lo último que cambia el alto de la tarjeta, y varios tests miden dónde quedan los botones.
  await expect(page.getByRole("img", { name: /posición de inicio/ }).first()).toBeVisible();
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
  // La primera serie de cada ejercicio arranca sin RIR (TASK-F5-23): 1 toque lo elige.
  await page.getByRole("button", { name: "RIR 2", exact: true }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText("Cortamos este ejercicio por el dolor.")).toBeVisible();
  await expect(page.getByText("¿Dónde te duele?")).toBeVisible();
  await expect(page.getByText(/consultá a un profesional de la salud antes de volver/i)).toBeVisible();
  await page.getByRole("button", { name: "lumbar", exact: true }).click();
  // Con 7 o más se propone terminar por hoy; la alternativa sale recién al elegir seguir (TST-F6-180).
  await expect(page.getByRole("button", { name: "Terminar por hoy" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Hacer esta alternativa" })).toHaveCount(0);
  await page.getByRole("button", { name: "Seguir con otro ejercicio" }).click();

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
  // La alternativa es otro ejercicio: su primera serie también arranca sin RIR (TST-F5-109).
  await page.getByRole("button", { name: "RIR 2", exact: true }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
  // El descanso es una barra abajo (TST-F5-094): no hace falta saltearlo para seguir y no tapa "Terminar sesión".
  await terminarSinTapar(page);

  // Terminar: incompleta, con el ejercicio cortado en el resumen y sin empujar a seguir.
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByRole("button", { name: "Sí, terminar" }).click();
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
  await page.getByRole("button", { name: "RIR 2", exact: true }).click();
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

test("TST-F5-068 el dolor va al lado de 'Hecha' y, con la escala abierta, los números quedan debajo sin mover 'Hecha'", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  const dolor = page.getByRole("button", { name: /^Marcar dolor/ }).first();
  const hecha = page.getByRole("button", { name: "Hecha" }).first();
  const [d, h] = [await enPagina(dolor), await enPagina(hecha)];
  // Cerrada: una sola fila.
  expect(Math.abs(d.y - h.y)).toBeLessThan(4);
  await dolor.click();
  await expect(dolor).toHaveAttribute("aria-expanded", "true");
  // Abierta: "Hecha" sigue exactamente en el mismo lugar (mismo x e y) y el dolor también.
  const hechaAbierta = await enPagina(hecha);
  expect(Math.abs(hechaAbierta.x - h.x)).toBeLessThan(0.5);
  expect(Math.abs(hechaAbierta.y - h.y)).toBeLessThan(0.5);
  expect(Math.abs((await enPagina(dolor)).y - d.y)).toBeLessThan(0.5);
  // Los números quedan debajo de la fila, en el orden del teclado (dolor, "Hecha", números).
  const cero = await enPagina(page.getByRole("button", { name: "Dolor 0", exact: true }));
  expect(cero.y).toBeGreaterThanOrEqual(hechaAbierta.y + hechaAbierta.alto);
  // Elegir 5 muestra el aviso de corte, también debajo, y "Hecha" no se mueve.
  await page.getByRole("button", { name: "Dolor 5", exact: true }).click();
  const aviso = page.getByText(/la app corta el ejercicio/).first();
  await expect(aviso).toBeVisible();
  expect((await enPagina(aviso)).y).toBeGreaterThanOrEqual(hechaAbierta.y + hechaAbierta.alto);
  expect(Math.abs((await enPagina(hecha)).y - h.y)).toBeLessThan(0.5);
});

test("TST-F5-021 a 360 px la escala de dolor abierta tiene botones de 44 px o más, 6 por fila, debajo de 'Hecha' sin moverla y sin scroll horizontal", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  const botonHecha = page.getByRole("button", { name: "Hecha" }).first();
  const hechaCerrada = await enPagina(botonHecha);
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
  // "Hecha" queda en el mismo lugar que con la escala cerrada, y todos los números debajo de ella.
  const hecha = await enPagina(botonHecha);
  expect(Math.abs(hecha.x - hechaCerrada.x)).toBeLessThan(0.5);
  expect(Math.abs(hecha.y - hechaCerrada.y)).toBeLessThan(0.5);
  // Las cajas de los números son de la ventana: se pasan a la página con el desplazamiento actual.
  const scrollY = await page.evaluate(() => window.scrollY);
  const techo = Math.min(...cajas.map((c) => c.y)) + scrollY;
  expect(techo).toBeGreaterThanOrEqual(hecha.y + hecha.alto);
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
  await page.getByRole("button", { name: "RIR 2", exact: true }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
  await terminarSinTapar(page);
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByRole("button", { name: "Sí, terminar" }).click();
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

test("TST-F5-107 TST-F5-110 TST-F5-108 a 360 px: 'Hecha' sin RIR no guarda y marca el RIR; elegido con 1 toque se guarda y la serie 2 lo repite", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  const rir = page.getByRole("group", { name: /^RIR/ }).first();
  // Seis números de 0 a 5 en una sola fila, de 44 px o más, y ninguno elegido.
  const cajas = [];
  for (let n = 0; n <= 5; n++) {
    const caja = await rir.getByRole("button", { name: `RIR ${n}`, exact: true }).boundingBox();
    expect(caja).not.toBeNull();
    if (caja) cajas.push(caja);
  }
  for (const caja of cajas) {
    expect(caja.width).toBeGreaterThanOrEqual(44);
    expect(caja.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(caja.y - (cajas[0]?.y ?? 0))).toBeLessThan(1);
  }
  await expect(rir.locator('button[aria-pressed="true"]')).toHaveCount(0);
  // "Hecha" tres veces sin mirar el RIR: nada se guarda y el RIR queda marcado, con el foco en él.
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Hecha" }).first().click();
  const aviso = rir.getByRole("alert");
  await expect(aviso).toContainText("Falta el RIR");
  await expect(rir).toHaveAttribute("data-error", "true");
  await expect(rir).toHaveAttribute("aria-describedby", (await aviso.getAttribute("id")) ?? "");
  await expect(rir.getByRole("button", { name: "RIR 0", exact: true })).toBeFocused();
  const peligro = await page.evaluate(() => {
    const p = document.createElement("p");
    p.style.color = "var(--peligro)";
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  });
  // El borde de error es el del tema (el color del borde de los botones tiene una transición corta: se espera).
  await expect
    .poll(() =>
      rir.getByRole("button", { name: "RIR 3", exact: true }).evaluate((b) => getComputedStyle(b).borderTopColor),
    )
    .toBe(peligro);
  expect(await leerFilas(page, "series")).toHaveLength(0);
  await expect(page.getByText(/^Serie 1: /)).toHaveCount(0);
  // Con 1 toque en el número se guarda; la serie 2 arranca con ese RIR.
  await rir.getByRole("button", { name: "RIR 1", exact: true }).click();
  await expect(aviso).toHaveCount(0);
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/^Serie 1: .*RIR 1/).first()).toBeVisible();
  // La serie sin dolor se ve hecha sin esperar lo guardado (REQ-F5-03, lote 149): se espera a que la escritura termine.
  await expect.poll(async () => (await leerFilas(page, "series"))[0]?.rir).toBe(1);
  expect(await leerFilas(page, "series")).toHaveLength(1);
  await page.getByRole("button", { name: "Saltear descanso" }).click();
  await expect(
    page.getByRole("group", { name: /^RIR/ }).first().getByRole("button", { name: "RIR 1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  // Sin scroll horizontal.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});

test("TST-F5-156 si el teléfono recarga la app con la serie a medio cargar, vuelve como estaba y nada se guardó solo", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
  const rir3 = () =>
    page.getByRole("group", { name: /^RIR/ }).first().getByRole("button", { name: "RIR 3", exact: true });
  await rir3().click();
  await expect(rir3()).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(rir3()).toHaveAttribute("aria-pressed", "true");
  expect(await leerFilas(page, "series")).toHaveLength(0);
});

/** Una rutina propia de 1 día (el miércoles, como HOY) con un ejercicio a un lado, y su sesión abierta en la serie. */
async function sesionConUnilateral(page: Page, ejercicio: string): Promise<void> {
  await llegarAlPlan(page);
  await page.goto("/plan/rutina");
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await page.getByLabel("Nombre de la rutina").fill("A un lado");
  await page.getByRole("button", { name: "Añadir ejercicios" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: `Añadir ${ejercicio}`, exact: true })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Listo" }).click();
  await page.getByRole("button", { name: "Guardar rutina" }).click();
  await expect(page.getByRole("heading", { name: "Rutina guardada" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await saltearCalentamiento(page);
}

/** El elemento entra entero en la pantalla y lo que se ve en su centro es él: nada lo tapa. */
async function libreEnPantalla(l: Locator): Promise<boolean> {
  return l.evaluate((el) => {
    const c = el.getBoundingClientRect();
    const arriba = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
    return c.left >= 0 && c.right <= window.innerWidth && arriba !== null && el.contains(arriba);
  });
}

const seCruzan = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test("TST-F5-112 TST-F5-113 a 360 px: 'por lado' se ve junto a la carga y las reps sin tapar nada; con 1 toque se anotan los dos lados y se guarda el peor", async ({
  page,
}) => {
  await sesionConUnilateral(page, "Sentadilla búlgara con mancuernas");
  const carga = page.getByLabel("Carga (kg)", { exact: true });
  const reps = page.getByLabel("Repeticiones", { exact: true });
  await expect(carga).toBeVisible();
  // La etiqueta va en la descripción del campo: el nombre sigue siendo "Carga (kg)" y "Repeticiones".
  await expect(carga).toHaveAccessibleDescription(/por lado/);
  await expect(reps).toHaveAccessibleDescription(/por lado/);
  const pildoras = page.locator(".serie-por-lado");
  await expect(pildoras).toHaveCount(2);
  const cajas = await Promise.all([carga.boundingBox(), reps.boundingBox()]);
  for (let i = 0; i < 2; i++) {
    const pildora = pildoras.nth(i);
    await pildora.scrollIntoViewIfNeeded();
    expect(await libreEnPantalla(pildora), "la etiqueta 'por lado' se ve entera").toBe(true);
    const caja = await pildora.boundingBox();
    expect(caja).not.toBeNull();
    for (const campo of cajas) if (caja && campo) expect(seCruzan(caja, campo)).toBe(false);
  }
  const anchos = async () =>
    page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  let [ancho, visible] = await anchos();
  expect(ancho).toBeLessThanOrEqual(visible ?? 0);

  // Un toque abre los dos lados, con botones de 44 px o más; las reps de antes quedan en los dos.
  const anotar = page.getByRole("button", { name: "Anotar cada lado" });
  await expect(anotar).toHaveAttribute("aria-expanded", "false");
  expect((await anotar.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  if ((await carga.inputValue()) === "") await carga.fill("10");
  await anotar.click();
  const lados = page.getByRole("group", { name: "Repeticiones de cada lado" });
  await expect(lados).toBeVisible();
  await expect(page.getByRole("button", { name: "Mismas reps en los dos lados" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  for (const lado of ["izquierdo", "derecho"]) {
    for (const accion of ["Menos", "Más"]) {
      const caja = await lados.getByRole("button", { name: `${accion} repeticiones del lado ${lado}` }).boundingBox();
      expect(caja?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect((caja?.x ?? 0) + (caja?.width ?? 0)).toBeLessThanOrEqual(360);
    }
  }
  [ancho, visible] = await anchos();
  expect(ancho).toBeLessThanOrEqual(visible ?? 0);

  await page.getByLabel("Izquierda (repeticiones)").fill("10");
  await page.getByLabel("Derecha (repeticiones)").fill("8");
  await page.getByRole("group", { name: /^RIR/ }).first().getByRole("button", { name: "RIR 2", exact: true }).click();
  await page.getByRole("button", { name: "Hecha" }).first().click();
  await expect(page.getByText(/izq\. 10 · der\. 8/).first()).toBeVisible();
  await expect.poll(async () => (await leerFilas(page, "series"))[0]?.porLado).toEqual({ izq: 10, der: 8 });
  expect((await leerFilas(page, "series"))[0]?.reps).toBe(8);
});
