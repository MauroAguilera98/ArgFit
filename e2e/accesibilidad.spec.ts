// REQ-F5-01 · TST-F5-106 · TASK-F5-23
// REQ-F5-16 · REQ-F1-10 · TST-F5-033 · TST-F5-034 · TASK-F5-03 · REQ-F1-15 · TST-F1-041 · TASK-F5-06 · TST-F1-079 · TST-F1-080 · TASK-D4-49 · REQ-F5-26 · TST-F5-075 · TASK-F5-17 · DES-F5-07 · REQ-F5-21 · TST-F5-078 · TST-F5-079 · TASK-F5-18
// REQ-F5-12 · TST-F5-094 · DES-F5-02 · TASK-F5-21
// [SUPUESTO] No se puede instalar `axe-core`: la revisión automática de accesibilidad es un chequeo propio (roles, nombres
// accesibles, objetivos de 44 px, contraste AA de lo que se ve en pantalla, foco visible y recorrido solo con teclado).
import { expect, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

type Falla = string;

/** Revisa la pantalla actual: devuelve una lista de fallas (vacía si no hay). Corre dentro de la página. */
async function revisar(page: Page): Promise<Falla[]> {
  return page.evaluate(() => {
    const fallas: string[] = [];
    const oscuro = matchMedia("(prefers-color-scheme: dark)").matches;
    const luminancia = ([r, g, b]: number[]) => {
      const f = (c: number) => {
        const x = (c ?? 0) / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r ?? 0) + 0.7152 * f(g ?? 0) + 0.0722 * f(b ?? 0);
    };
    const canal = (css: string): number[] | null => {
      const m = /rgba?\(([^)]+)\)/.exec(css);
      if (m === null) return null;
      const p = (m[1] ?? "").split(/[ ,/]+/).map(Number);
      return (p[3] ?? 1) === 0 ? null : p.slice(0, 3);
    };
    const fondoDe = (el: Element): number[] => {
      for (let e: Element | null = el; e !== null; e = e.parentElement) {
        const c = canal(getComputedStyle(e).backgroundColor);
        if (c !== null) return c;
      }
      // `color-scheme: light dark`: el lienzo del navegador.
      return oscuro ? [18, 18, 18] : [255, 255, 255];
    };
    const nombreAccesible = (el: Element): string => {
      const aria = el.getAttribute("aria-label") ?? "";
      if (aria.trim() !== "") return aria;
      const por = el.getAttribute("aria-labelledby");
      if (por !== null)
        return por
          .split(" ")
          .map((i) => document.getElementById(i)?.textContent ?? "")
          .join(" ")
          .trim();
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
        return Array.from(el.labels ?? [])
          .map((l) => l.textContent ?? "")
          .join(" ")
          .trim();
      }
      return (el.textContent ?? "").trim();
    };
    if (document.documentElement.scrollWidth > window.innerWidth) fallas.push("scroll horizontal");
    for (const el of Array.from(document.querySelectorAll("button, a[href], input:not([type=hidden]), select"))) {
      const caja = el.getBoundingClientRect();
      if (caja.width === 0 && caja.height === 0) continue;
      const nombre = nombreAccesible(el);
      if (nombre === "") fallas.push(`sin nombre accesible: <${el.tagName.toLowerCase()}>`);
      const chico = caja.height < 44 || caja.width < 44;
      // Las casillas y opciones dentro de una etiqueta de 44 px de alto cuentan por la etiqueta.
      const etiqueta = el.closest("label");
      const alto = etiqueta === null ? caja.height : Math.max(caja.height, etiqueta.getBoundingClientRect().height);
      const ancho = etiqueta === null ? caja.width : Math.max(caja.width, etiqueta.getBoundingClientRect().width);
      if (chico && (alto < 44 || ancho < 44))
        fallas.push(`objetivo menor de 44 px: ${nombre} (${Math.round(ancho)}×${Math.round(alto)})`);
    }
    // Contraste AA (4,5) del texto visible, contra el fondo efectivo.
    const visitados = new Set<Element>();
    for (const nodo of Array.from(document.querySelectorAll("main *, header *, footer *"))) {
      const propio = Array.from(nodo.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? "").trim() !== "");
      if (!propio || visitados.has(nodo)) continue;
      visitados.add(nodo);
      const estilo = getComputedStyle(nodo);
      if (estilo.visibility === "hidden" || estilo.display === "none") continue;
      const texto = canal(estilo.color);
      if (texto === null) continue;
      const a = luminancia(texto);
      const b = luminancia(fondoDe(nodo));
      const contraste = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const grande =
        Number.parseFloat(estilo.fontSize) >= 24 ||
        (Number.parseFloat(estilo.fontSize) >= 18.66 && Number(estilo.fontWeight) >= 700);
      if (contraste < (grande ? 3 : 4.5))
        fallas.push(`contraste ${contraste.toFixed(2)}: ${(nodo.textContent ?? "").trim().slice(0, 30)}`);
    }
    return fallas;
  });
}

const foco = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (el === null || el === document.body) return null;
    const estilo = getComputedStyle(el);
    const visible = estilo.outlineStyle !== "none" && Number.parseFloat(estilo.outlineWidth) > 0;
    const nombre = el.getAttribute("aria-label") ?? (el.textContent ?? "").trim();
    return { nombre, visible };
  });

/** Tab hasta que el foco esté en un control con ese nombre; devuelve si el foco se veía. */
async function tabHasta(page: Page, nombre: RegExp): Promise<void> {
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const f = await foco(page);
    if (f !== null && nombre.test(f.nombre)) {
      expect(f.visible, `foco visible en ${f.nombre}`).toBe(true);
      return;
    }
  }
  throw new Error(`el foco no llegó a ${nombre}`);
}

for (const esquema of ["light", "dark"] as const) {
  test(`TST-F5-033 en 360 px y modo ${esquema === "dark" ? "oscuro" : "claro"} se registra una sesión solo con teclado, sin scroll horizontal ni fallas en la revisión`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: esquema });
    await llegarAlPlan(page);
    expect(await revisar(page), "plan").toEqual([]);
    // La previa (la lista con "Empezar") se ve al llegar a la sesión por su dirección (REQ-F5-26): desde ahí se sigue
    // solo con teclado. El camino directo desde el plan con teclado está en TST-F5-075, abajo.
    await page.goto("/sesion");
    await expect(page.getByRole("button", { name: "Empezar" })).toBeVisible();
    expect(await revisar(page), "previa").toEqual([]);
    await page.getByRole("button", { name: "Empezar" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
    // La sesión abre en el calentamiento, con el indicador de etapas (TST-F5-078).
    expect(await revisar(page), "sesión").toEqual([]);
    await tabHasta(page, /^Saltear el calentamiento$/);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Hecha" })).toBeVisible();
    expect(await revisar(page), "sesión en los ejercicios").toEqual([]);

    // Serie 1: el RIR arranca sin elegir (TASK-F5-23): se elige con Tab y Enter, y del foco al botón "Hecha".
    await tabHasta(page, /^RIR 2$/);
    await page.keyboard.press("Enter");
    await tabHasta(page, /^Hecha$/);
    await page.keyboard.press("Enter");
    await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
    expect(await revisar(page), "sesión con una serie").toEqual([]);

    // El descanso es una barra abajo, no una ventana (TST-F5-094): al aparecer no se lleva el foco, y con Tab se pasa
    // por sus botones hasta "Terminar sesión", que queda a la vista por encima de la barra.
    await expect(page.getByRole("region", { name: "Descanso" })).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.closest(".descanso-barra") ?? null)).toBeNull();

    // Terminar también con el teclado.
    await tabHasta(page, /^Terminar sesión$/);
    // Se espera a que termine un desplazamiento animado, si lo hubo (la página tiene `scroll-behavior: smooth`).
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const el = document.activeElement;
            if (el === null) return false;
            const c = el.getBoundingClientRect();
            const arriba = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
            return arriba !== null && el.contains(arriba);
          }),
        { message: "la barra del descanso no tapa 'Terminar sesión' con el foco", timeout: 2_000 },
      )
      .toBe(true);
    await page.keyboard.press("Space");
    // Quedan series sin hacer: pregunta antes, con el foco en "Seguir entrenando" (TST-F5-142).
    await expect(page.getByRole("button", { name: "Seguir entrenando" })).toBeFocused();
    expect(await revisar(page), "pregunta al terminar").toEqual([]);
    await tabHasta(page, /^Sí, terminar$/);
    await page.keyboard.press("Space");
    await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
    expect(await revisar(page), "resumen").toEqual([]);
  });
}

test("TST-F5-075 desde el plan, 'Empezar sesión' con Enter abre la sesión sin la previa y sin fallas en la revisión", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Empezar sesión" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar", exact: true })).toHaveCount(0);
  expect(await revisar(page), "sesión desde el plan").toEqual([]);
  // Sigue solo con teclado: se saltea el calentamiento (TST-F5-078) y del foco al botón "Hecha".
  await tabHasta(page, /^Saltear el calentamiento$/);
  await page.keyboard.press("Enter");
  await tabHasta(page, /^RIR 2$/);
  await page.keyboard.press("Enter");
  await tabHasta(page, /^Hecha$/);
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^Serie 1: /).first()).toBeVisible();
});

test("TST-F5-034 un valor inválido deja un aviso con el rango válido, ligado al campo para que el lector lo anuncie", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // REQ-F5-26: sin zonas declaradas, el toque del plan abre la sesión.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await page.getByRole("button", { name: "Saltear el calentamiento" }).click();
  const reps = page.getByLabel(/^Repeticiones/).first();
  const rir2 = page.getByRole("button", { name: "RIR 2", exact: true });
  await rir2.click();
  // TASK-F5-23: el elegido pasa al color del tema con la transición de 120 ms de los botones; la revisión de contraste
  // del final mide el color ya asentado, no uno a mitad de camino.
  await expect
    .poll(() =>
      rir2.evaluate((b) => {
        const prueba = document.createElement("span");
        prueba.style.color = "var(--acento)";
        document.body.append(prueba);
        const acento = getComputedStyle(prueba).color;
        prueba.remove();
        return getComputedStyle(b).backgroundColor === acento;
      }),
    )
    .toBe(true);
  await reps.fill("0");
  await page.getByRole("button", { name: "Hecha" }).first().click();
  const aviso = page.getByRole("alert").first();
  await expect(aviso).toContainText("1 a 100");
  await expect(reps).toHaveAttribute("aria-invalid", "true");
  const idAviso = await reps.getAttribute("aria-describedby");
  expect(idAviso).not.toBeNull();
  await expect(page.locator(`#${idAviso}`)).toContainText("1 a 100");
  // Nada se guardó con el valor inválido.
  await expect(page.getByText(/^Serie 1: /)).toHaveCount(0);
  expect(await revisar(page), "sesión con error").toEqual([]);
});

test("TST-F1-041 al pasar de una pantalla a otra con la navegación inferior, el foco queda en el título nuevo y la pestaña lo nombra", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const principal = page.getByRole("navigation", { name: "Principal" });
  const titulo = page.locator("main h1");
  await principal.getByRole("link", { name: "Biblioteca" }).click();
  const biblioteca = page.getByRole("heading", { level: 1, name: "Biblioteca" });
  await expect(biblioteca).toBeVisible();
  await expect(biblioteca).toBeFocused({ timeout: 1000 });
  await expect(page).toHaveTitle("Biblioteca · ArgFit");
  // De vuelta al plan: el título de esa pantalla recibe el foco y la pestaña cambia con ella.
  await principal.getByRole("link", { name: "Plan" }).click();
  await expect(titulo.first()).toBeFocused({ timeout: 1000 });
  const nombre = ((await titulo.first().textContent()) ?? "").trim();
  expect(nombre).not.toBe("");
  await expect(page).toHaveTitle(`${nombre} · ArgFit`);
});

test("TST-F1-079 al cambiar de pantalla el título recibe el foco sin recuadro de foco a la vista", async ({ page }) => {
  await llegarAlPlan(page);
  // Con el teclado es cuando el navegador más tiende a dibujar el recuadro: si acá no aparece, al tocar tampoco.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).focus();
  await page.keyboard.press("Enter");
  const titulo = page.getByRole("heading", { level: 1, name: "Biblioteca" });
  // Primero la pantalla (la Biblioteca se baja al entrar): el segundo es para el foco, no para la descarga.
  await expect(titulo).toBeVisible();
  await expect(titulo).toBeFocused({ timeout: 1000 });
  expect(await titulo.evaluate((h) => getComputedStyle(h).outlineStyle)).toBe("none");
});

test("TST-F1-080 un enlace de la navegación enfocado con el teclado sigue mostrando el recuadro de foco", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const enlace = page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" });
  await page.keyboard.press("Tab");
  await enlace.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(enlace).toBeFocused();
  const estilo = await enlace.evaluate((e) => [getComputedStyle(e).outlineStyle, getComputedStyle(e).outlineWidth]);
  expect(estilo[0]).not.toBe("none");
  expect(Number.parseFloat(estilo[1] ?? "0")).toBeGreaterThanOrEqual(2);
});

test("TST-F1-041 una dirección que no existe también tiene título: la pestaña no queda en 'ArgFit' a secas", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/esta-pantalla-no-existe");
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esa pantalla" })).toBeVisible();
  await expect(page).toHaveTitle("No encontramos esa pantalla · ArgFit");
  await expect(page.getByRole("link", { name: "Volver al inicio" })).toBeVisible();
});
