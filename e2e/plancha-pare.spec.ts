// REQ-F3-03 · TST-F3-007 · TASK-D4-74 · REQ-F3-09 · TST-F3-043 · TASK-F3-09 · TASK-F2-23
// DES-D4-50: con la plancha en curso, "Paré" (fijo, de la mitad de la pantalla hasta la barra de pestañas) no tapa el
// tiempo ni "Me duele la zona lumbar". La persona toca "Empezar" desde la mitad de abajo de la pantalla y ya está en
// posición: no puede scrollear, así que los dos tienen que quedar a la vista por encima de "Paré" sin moverse, en vertical,
// apaisado y si gira el teléfono con la plancha en curso.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

type Ventana = { width: number; height: number };

const caja = async (l: Locator) => {
  const c = await l.boundingBox();
  if (c === null) throw new Error("Sin caja");
  return c;
};

/** Letra grande: la raíz a `px` píxeles (lo que hace la configuración de tamaño de letra del teléfono). Por el CSSOM:
 * la política de contenido de la app no deja agregar una hoja en línea. */
const letraGrande = (page: Page, px: number) =>
  page.evaluate((tam) => document.documentElement.style.setProperty("font-size", `${tam}px`, "important"), px);

async function llegarALaPlancha(page: Page) {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: "Hacer la prueba de resistencia" }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByRole("heading", { name: "Plancha" })).toBeVisible();
}

/** Baja lo justo para que "Empezar" quede en la mitad de abajo de la ventana (a tres cuartos del alto) y lo toca. */
async function empezarDesdeAbajo(page: Page, ventana: Ventana) {
  const empezar = page.getByRole("button", { name: "Empezar" });
  const c = await caja(empezar);
  await page.evaluate((dy) => window.scrollBy(0, dy), c.y + c.height / 2 - ventana.height * 0.75);
  const ce = await caja(empezar);
  expect(ce.y + ce.height / 2).toBeGreaterThan(ventana.height / 2);
  expect(ce.y + ce.height).toBeLessThanOrEqual(ventana.height);
  await empezar.click();
}

/** Dos cuadros: los cambios de tamaño ya se acomodaron. */
const esperarCuadros = (page: Page) =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** El scroll quieto: con `scroll-behavior: smooth`, el foco de Tab baja la página en varios cuadros. Espera a que la
 * posición no cambie en dos cuadros seguidos, así se mide donde quedó y no a mitad de camino. */
const esperarScrollQuieto = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((r) => {
        let antes = Number.NaN;
        let quietos = 0;
        const mirar = () => {
          const ahora = window.scrollY;
          quietos = ahora === antes ? quietos + 1 : 0;
          antes = ahora;
          if (quietos >= 2) r();
          else requestAnimationFrame(mirar);
        };
        requestAnimationFrame(mirar);
      }),
  );

/** "Paré" con su palabra entera (PV-11): el contenido no se sale de la caja, fijo o en la página. Si va fijo, la caja
 * entra entera en la ventana. */
async function pareEntero(page: Page, ventana: Ventana) {
  const pare = page.getByRole("button", { name: "Paré" });
  const { alto, caben, fijo } = await pare.evaluate((el) => ({
    alto: el.scrollHeight,
    caben: el.clientHeight,
    fijo: getComputedStyle(el).position === "fixed",
  }));
  expect(alto, "la palabra 'Paré' se corta").toBeLessThanOrEqual(caben + 1);
  if (fijo) {
    const cp = await caja(pare);
    expect(cp.y).toBeGreaterThanOrEqual(-0.5);
    expect(cp.y + cp.height).toBeLessThanOrEqual(ventana.height + 0.5);
  }
}

/** El tiempo y "Me duele" completos a la vista, debajo del encabezado y arriba de "Paré"; "Paré" grande y arriba de la barra. */
async function comprobar(page: Page, ventana: Ventana) {
  const pare = page.getByRole("button", { name: "Paré" });
  const meDuele = page.getByRole("button", { name: "Me duele la zona lumbar" });
  await expect(pare).toBeVisible();
  await pareEntero(page, ventana);
  const cp = await caja(pare);
  expect(cp.height).toBeGreaterThanOrEqual(44);
  // La barra de pestañas va abajo en el teléfono y a la izquierda en escritorio: "Paré" termina arriba de ella o del borde.
  const nav = await page.locator(".nav-inferior").evaluate((el) => el.getBoundingClientRect().toJSON() as DOMRect);
  const piso = nav.top > ventana.height / 2 ? nav.top : ventana.height;
  expect(cp.y + cp.height).toBeLessThanOrEqual(piso + 0.5);
  const abajoDelEncabezado = await page
    .locator("header.encabezado")
    .evaluate((el) => el.getBoundingClientRect().bottom);
  for (const l of [page.getByRole("timer"), meDuele]) {
    const b = await caja(l);
    expect(b.y).toBeGreaterThanOrEqual(abajoDelEncabezado);
    expect(b.y + b.height).toBeLessThanOrEqual(cp.y);
    expect(b.y + b.height).toBeLessThanOrEqual(ventana.height);
  }
  // Un toque en el centro o en el borde de abajo de "Me duele" llega a "Me duele", no a "Paré".
  const cm = await caja(meDuele);
  for (const y of [cm.y + cm.height / 2, cm.y + cm.height - 1]) {
    const tocado = await page.evaluate(
      ([x, yy]) => document.elementFromPoint(x, yy)?.closest("button")?.textContent ?? null,
      [cm.x + cm.width / 2, y] as const,
    );
    expect(tocado).toBe("Me duele la zona lumbar");
  }
}

/** Si "Paré" va en la página (no fijo), está justo debajo de "Me duele" y, llevado a la vista, queda arriba de la barra. */
async function comprobarPare(page: Page, ventana: Ventana) {
  const pare = page.getByRole("button", { name: "Paré" });
  const fijo = await pare.evaluate((el) => getComputedStyle(el).position === "fixed");
  if (fijo) return comprobar(page, ventana);
  await pareEntero(page, ventana);
  // En la página: sigue a "Me duele" (el orden de foco es tiempo, "Me duele", "Paré").
  const siguiente = await page
    .getByRole("button", { name: "Me duele la zona lumbar" })
    .evaluate((el) => el.parentElement?.nextElementSibling?.textContent ?? null);
  expect(siguiente).toBe("Paré");
  const meDuele = page.getByRole("button", { name: "Me duele la zona lumbar" });
  const cm = await caja(meDuele);
  const abajoDelEncabezado = await page
    .locator("header.encabezado")
    .evaluate((el) => el.getBoundingClientRect().bottom);
  // Arriba de la barra de pestañas (abajo en el teléfono) o del piso de la ventana.
  const nav = await page.locator(".nav-inferior").evaluate((el) => el.getBoundingClientRect().toJSON() as DOMRect);
  const piso = nav.top > ventana.height / 2 ? nav.top : ventana.height;
  for (const l of [page.getByRole("timer"), meDuele]) {
    const b = await caja(l);
    expect(b.y).toBeGreaterThanOrEqual(abajoDelEncabezado);
    expect(b.y + b.height).toBeLessThanOrEqual(piso);
  }
  for (const y of [cm.y + cm.height / 2, cm.y + cm.height - 1]) {
    const tocado = await page.evaluate(
      ([x, yy]) => document.elementFromPoint(x, yy)?.closest("button")?.textContent ?? null,
      [cm.x + cm.width / 2, y] as const,
    );
    expect(tocado).toBe("Me duele la zona lumbar");
  }
  const cp = await caja(pare);
  expect(cp.y).toBeGreaterThanOrEqual(cm.y + cm.height);
  expect(cp.height).toBeGreaterThanOrEqual(44);
  await pare.scrollIntoViewIfNeeded();
  const cv = await caja(pare);
  expect(cv.y + cv.height).toBeLessThanOrEqual(piso + 0.5);
  expect(cv.y).toBeGreaterThanOrEqual(0);
  const tocado = await page.evaluate(
    ([x, yy]) => document.elementFromPoint(x, yy)?.closest("button")?.textContent ?? null,
    [cv.x + cv.width / 2, cv.y + cv.height / 2] as const,
  );
  expect(tocado).toBe("Paré");
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 360, height: 740 },
  { width: 1024, height: 768 },
  { width: 640, height: 360 },
  { width: 740, height: 320 },
  { width: 568, height: 320 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test("TST-F3-007 al tocar 'Empezar' desde la mitad de abajo, el tiempo y 'Me duele la zona lumbar' quedan arriba de 'Paré'", async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      await empezarDesdeAbajo(page, viewport);
      await comprobar(page, viewport);
      // El foco no queda en un botón: un Enter no corta la plancha.
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BUTTON");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("button", { name: "Paré" })).toBeVisible();
    });
  });
}

test.describe("girar con la plancha en curso", () => {
  const vertical = { width: 360, height: 640 };
  const apaisado = { width: 640, height: 360 };
  test.use({ viewport: vertical });

  test("TST-F3-007 al pasar de 360×640 a 640×360 con la plancha en curso, el tiempo y 'Me duele la zona lumbar' siguen arriba de 'Paré'", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, vertical);
    await comprobar(page, vertical);
    const bloque = page.locator(".plancha-curso");
    const enfocado = () => page.evaluate(() => document.activeElement?.className ?? "");
    expect(await enfocado()).toBe(await bloque.getAttribute("class"));
    await page.setViewportSize(apaisado);
    await esperarCuadros(page);
    await comprobar(page, apaisado);
    // Girar no mueve el foco.
    expect(await enfocado()).toBe(await bloque.getAttribute("class"));
    // Y de vuelta a vertical, sigue igual que al empezar.
    await page.setViewportSize(vertical);
    await esperarCuadros(page);
    await comprobar(page, vertical);
  });
});

// F1: ventanas más bajas que ~300 px (teléfono acostado con la barra del navegador) o letra grande. Si no hay lugar para
// "Paré" fijo de 44 px sin pisar el bloque, va en la página, debajo de "Me duele" (nunca se superponen).
for (const { viewport, raiz } of [
  { viewport: { width: 640, height: 270 }, raiz: 0 },
  { viewport: { width: 740, height: 280 }, raiz: 0 },
  { viewport: { width: 568, height: 250 }, raiz: 0 },
  { viewport: { width: 740, height: 320 }, raiz: 32 },
  { viewport: { width: 480, height: 320 }, raiz: 32 },
]) {
  test.describe(`${viewport.width}×${viewport.height}${raiz ? ` con letra de ${raiz} px` : ""}`, () => {
    test.use({ viewport });

    test("TST-F3-007 en una ventana baja, 'Paré' no tapa el tiempo ni 'Me duele la zona lumbar' y un toque en 'Me duele' llega a 'Me duele'", async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      if (raiz) await letraGrande(page, raiz);
      await empezarDesdeAbajo(page, viewport);
      await comprobarPare(page, viewport);
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BUTTON");
    });
  });
}

// F2: un cambio de tamaño (la barra del navegador que aparece al subir) no devuelve al bloque a quien subió a leer.
test.describe("cambio de alto con la plancha en curso", () => {
  const vertical = { width: 360, height: 640 };
  const conBarra = { width: 360, height: 584 };
  test.use({ viewport: vertical });

  test("TST-F3-007 si la persona subió al principio y el alto baja 56 px, el scroll no vuelve al bloque", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, vertical);
    await comprobar(page, vertical);
    await page.evaluate(() => window.scrollTo(0, 0));
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.setViewportSize(conBarra);
    await esperarCuadros(page);
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("TST-F3-007 con el bloque a la vista, si el alto baja 56 px el tiempo y 'Me duele' siguen arriba de 'Paré'", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, vertical);
    await comprobar(page, vertical);
    const antes = await page.evaluate(() => window.scrollY);
    await page.setViewportSize(conBarra);
    await esperarCuadros(page);
    // Si el bloque quedó tapado por "Paré" (que sigue a la mitad de la ventana), vuelve arriba; si no, el scroll no se mueve.
    await comprobar(page, conBarra);
    const despues = await page.evaluate(() => window.scrollY);
    if (despues !== antes) expect(despues).toBeGreaterThan(antes);
  });
});

// DES-D4-50 (0.62.2): mientras corre la plancha la barra de pestañas de abajo se oculta (decisión de Mauro, 2026-12-10) y
// vuelve al terminar o cortar. En escritorio la navegación va a la izquierda y queda.

/** La barra de pestañas de abajo no se ve ni se puede tocar. */
const barraOculta = async (page: Page) => {
  await expect(page.locator(".nav-inferior")).toBeHidden();
  expect(await page.getByRole("link", { name: "Plan", exact: true }).count()).toBe(0);
};

/** Un toque en el centro de "Paré" llega a "Paré" y el botón entra entero en la ventana, con su texto sin cortar. */
async function pareTocable(page: Page, ventana: Ventana) {
  const pare = page.getByRole("button", { name: "Paré" });
  await pare.scrollIntoViewIfNeeded();
  const cp = await caja(pare);
  expect(cp.height).toBeGreaterThanOrEqual(44);
  expect(cp.y).toBeGreaterThanOrEqual(0);
  expect(cp.y + cp.height).toBeLessThanOrEqual(ventana.height + 0.5);
  const tocado = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.textContent ?? null,
    [cp.x + cp.width / 2, cp.y + cp.height / 2] as const,
  );
  expect(tocado).toBe("Paré");
  expect(await pare.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
}

for (const { viewport, raiz } of [
  { viewport: { width: 360, height: 640 }, raiz: 32 },
  { viewport: { width: 360, height: 800 }, raiz: 32 },
  { viewport: { width: 360, height: 640 }, raiz: 24 },
  { viewport: { width: 412, height: 915 }, raiz: 0 },
  { viewport: { width: 390, height: 844 }, raiz: 0 },
]) {
  test.describe(`barra oculta a ${viewport.width}×${viewport.height}${raiz ? ` con letra de ${raiz} px` : ""}`, () => {
    test.use({ viewport });

    test("TST-F3-007 con la plancha en curso la barra de pestañas no está, 'Paré' y 'Me duele' entran enteros y se tocan; al tocar 'Paré' la barra vuelve", async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      if (raiz) await letraGrande(page, raiz);
      await expect(page.locator(".nav-inferior")).toBeVisible();
      await empezarDesdeAbajo(page, viewport);
      await barraOculta(page);
      await comprobarPare(page, viewport);
      await pareTocable(page, viewport);
      // Primero van los 5 segundos para acomodarse, y el primer segundo no cuenta: un toque sin querer no guarda 0
      // (TST-F3-055, TST-F3-058).
      await expect(page.getByRole("timer")).toHaveText(/^[1-9]/, { timeout: 15_000 });
      await page.getByRole("button", { name: "Paré" }).click();
      // REQ-F3-09 (TST-F3-043): sin dolor, al guardar se pasa directo al resultado, sin "Ver resultado".
      await expect(page.getByRole("heading", { name: "Resultado de tus tests" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Ver resultado" })).toHaveCount(0);
      await expect(page.locator(".nav-inferior")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.dataset.plancha ?? null)).toBeNull();
    });
  });
}

// DES-D4-50 (0.62.3): con letra grande en pantallas bajas, "Paré" fijo se acorta hasta 44 px pero nunca más que lo que pide
// su palabra; si no entra entera, va en la página debajo de "Me duele". Barrido a 360 de ancho, de 250 a 350 px de alto.
for (const raiz of [20, 24, 28, 32]) {
  test.describe(`barrido a 360 de ancho con letra de ${raiz} px`, () => {
    const primera = { width: 360, height: 250 };
    test.use({ viewport: primera });

    test("TST-F3-007 de 250 a 350 px de alto, 'Paré' queda entero y, si va fijo, dentro de la ventana sin tapar 'Me duele'", async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await llegarALaPlancha(page);
      await letraGrande(page, raiz);
      await empezarDesdeAbajo(page, primera);
      for (let alto = 250; alto <= 350; alto += 10) {
        const ventana = { width: 360, height: alto };
        await test.step(`360×${alto}`, async () => {
          await page.setViewportSize(ventana);
          await esperarCuadros(page);
          await esperarCuadros(page);
          await comprobarPare(page, ventana);
          // Comprobar "Paré" en la página lo lleva a la vista: el bloque vuelve arriba, como lo deja la pantalla.
          await page
            .locator(".plancha-curso")
            .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
          await esperarCuadros(page);
        });
      }
    });
  });
}

test.describe("barra a la izquierda en escritorio", () => {
  const ventana = { width: 1024, height: 768 };
  test.use({ viewport: ventana });

  test("TST-F3-007 en escritorio la navegación de la izquierda queda a la vista durante la plancha y 'Paré' no la pisa", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, ventana);
    const nav = page.locator(".nav-inferior");
    await expect(nav).toBeVisible();
    const cn = await caja(nav);
    const cp = await caja(page.getByRole("button", { name: "Paré" }));
    expect(cp.x).toBeGreaterThanOrEqual(cn.x + cn.width - 0.5);
    await comprobar(page, ventana);
  });
});

test.describe("568×250 con el teclado", () => {
  const ventana = { width: 568, height: 250 };
  test.use({ viewport: ventana });

  test("TST-F3-007 con 'Paré' en la página, el foco de teclado llega a 'Me duele' y a 'Paré' y cada uno queda a la vista, sin barra encima", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, ventana);
    await barraOculta(page);
    const abajoDelEncabezado = await page
      .locator("header.encabezado")
      .evaluate((el) => el.getBoundingClientRect().bottom);
    for (const nombre of ["Me duele la zona lumbar", "Paré"]) {
      await page.keyboard.press("Tab");
      const boton = page.getByRole("button", { name: nombre });
      await expect(boton).toBeFocused();
      expect(await boton.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
      await esperarScrollQuieto(page);
      const c = await caja(boton);
      expect(c.y).toBeGreaterThanOrEqual(abajoDelEncabezado - 0.5);
      expect(c.y + c.height).toBeLessThanOrEqual(ventana.height + 0.5);
      const tocado = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.textContent ?? null,
        [c.x + c.width / 2, c.y + c.height / 2] as const,
      );
      expect(tocado).toBe(nombre);
    }
  });
});

// F3: el dibujo de la plancha termina de cargar después de "Empezar" y corre el bloque hacia abajo sin cambio de tamaño de
// la ventana ni scroll. Se retiene el chunk de la ilustración hasta después de tocar "Empezar".
for (const viewport of [
  { width: 360, height: 850 },
  { width: 360, height: 640 },
]) {
  test.describe(`dibujo que carga tarde a ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, serviceWorkers: "block" });

    test("TST-F3-007 si el dibujo carga después de 'Empezar', el tiempo y 'Me duele' vuelven a quedar arriba de 'Paré'", async ({
      page,
    }) => {
      let soltar = () => {};
      const retenido = new Promise<void>((r) => {
        soltar = r;
      });
      await page.route("**/assets/IlustracionFicha-*.js", async (ruta) => {
        await retenido;
        await ruta.continue();
      });
      await llegarALaPlancha(page);
      await expect(page.locator(".referencia-ejercicio figure")).toHaveCount(0);
      await empezarDesdeAbajo(page, viewport);
      await comprobar(page, viewport);
      const antes = await caja(page.getByRole("timer"));
      soltar();
      await expect(page.locator(".referencia-ejercicio figure").first()).toBeVisible();
      await page.waitForFunction(() =>
        Array.from(document.querySelectorAll(".referencia-ejercicio img")).every(
          (i) => (i as HTMLImageElement).complete,
        ),
      );
      await esperarCuadros(page);
      await esperarCuadros(page);
      // El dibujo sí corrió la página (si no, la prueba no prueba nada) y el bloque volvió arriba.
      const altoDibujo = await page
        .locator(".referencia-ejercicio")
        .first()
        .evaluate((el) => el.getBoundingClientRect().height);
      expect(altoDibujo).toBeGreaterThan(100);
      await comprobar(page, viewport);
      const despues = await caja(page.getByRole("timer"));
      expect(Math.abs(despues.y - antes.y)).toBeLessThanOrEqual(1);
    });

    test("TST-F3-007 si la persona subió a leer y después carga el dibujo, el scroll no la devuelve al bloque", async ({
      page,
    }) => {
      let soltar = () => {};
      const retenido = new Promise<void>((r) => {
        soltar = r;
      });
      await page.route("**/assets/IlustracionFicha-*.js", async (ruta) => {
        await retenido;
        await ruta.continue();
      });
      await llegarALaPlancha(page);
      await empezarDesdeAbajo(page, viewport);
      await comprobar(page, viewport);
      await page.evaluate(() => window.scrollTo(0, 0));
      await esperarCuadros(page);
      soltar();
      await expect(page.locator(".referencia-ejercicio figure").first()).toBeVisible();
      await esperarCuadros(page);
      await esperarCuadros(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

// Escritorio con la ventana baja (revisión crítica): en 960 o más de ancho la barra va a la izquierda y no hay nada abajo.
// Llevado arriba, el bloque no queda "tapado" por un margen de abajo que reserva una barra que no está, y un cambio de
// tamaño (o el scroll que el navegador ajusta solo al cambiar el alto) no apaga la regla de volver a llevarlo arriba: sin
// scroll de la persona, "Paré" fijo nunca queda encima de "Me duele" ni del tiempo, también al cruzar los 960 de ancho.
for (const { nombre, raiz, pasos } of [
  {
    nombre: "letra de 20 px, de 1280×260 a 1280×700",
    raiz: 20,
    pasos: [
      { width: 1280, height: 260 },
      { width: 1280, height: 700 },
    ],
  },
  {
    nombre: "de 1280×230 a 1280×300 y a 700×300",
    raiz: 0,
    pasos: [
      { width: 1280, height: 230 },
      { width: 1280, height: 300 },
      { width: 700, height: 300 },
    ],
  },
  {
    nombre: "letra de 24 px, de 1280×330 a 1280×250 y de vuelta a 1280×330",
    raiz: 24,
    pasos: [
      { width: 1280, height: 330 },
      { width: 1280, height: 250 },
      { width: 1280, height: 330 },
    ],
  },
  {
    nombre: "de 700×300 a 1280×300 y a 1280×700",
    raiz: 20,
    pasos: [
      { width: 700, height: 300 },
      { width: 1280, height: 300 },
      { width: 1280, height: 700 },
    ],
  },
]) {
  test.describe(`escritorio bajo, ${nombre}`, () => {
    // `pasos` nunca está vacío: la primera ventana es la del arranque.
    const primera = pasos[0] ?? { width: 1280, height: 700 };
    const resto = pasos.slice(1);
    test.use({ viewport: primera });

    test("TST-F3-007 sin scroll de la persona, al cambiar el tamaño 'Paré' fijo no queda encima del tiempo ni de 'Me duele'", async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      if (raiz) await letraGrande(page, raiz);
      await empezarDesdeAbajo(page, primera);
      await esperarCuadros(page);
      for (const ventana of resto) {
        await page.setViewportSize(ventana);
        await esperarCuadros(page);
        await esperarCuadros(page);
        await esperarCuadros(page);
      }
      const ultima = resto.at(-1) ?? primera;
      // Sin tocar el scroll (comprobarPare solo lo mueve si "Paré" va en la página, después de comprobar el bloque).
      await comprobarPare(page, ultima);
    });
  });
}

test.describe("escritorio bajo, la persona subió a leer", () => {
  const baja = { width: 1280, height: 330 };
  const alta = { width: 1280, height: 700 };
  test.use({ viewport: baja });

  test("TST-F3-007 en escritorio, si la persona subió al principio y la ventana crece, el scroll no vuelve al bloque", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await letraGrande(page, 20);
    await empezarDesdeAbajo(page, baja);
    await esperarCuadros(page);
    await esperarCuadros(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await esperarCuadros(page);
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 290 });
    await esperarCuadros(page);
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.setViewportSize(alta);
    await esperarCuadros(page);
    await esperarCuadros(page);
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

// Revisión crítica (H1): la persona sube a leer, la ventana cambia de alto en el medio (en Chrome Android la barra del
// navegador aparece al subir y dispara un cambio de tamaño) y la inercia sigue subiendo. DES-D4-50: si la persona subió a
// leer, no se la mueve: el scroll termina donde lo dejó ella, sin volver al bloque.
for (const { inicio, primero, ventana, segundo } of [
  { inicio: { width: 360, height: 640 }, primero: 60, ventana: { width: 360, height: 584 }, segundo: 30 },
  { inicio: { width: 360, height: 640 }, primero: 120, ventana: { width: 360, height: 696 }, segundo: 40 },
  { inicio: { width: 1280, height: 700 }, primero: 80, ventana: { width: 1280, height: 650 }, segundo: 30 },
]) {
  test.describe(`subir a leer con cambio de alto en el medio, ${inicio.width}×${inicio.height} a ${ventana.width}×${ventana.height}`, () => {
    test.use({ viewport: inicio });

    test(`TST-F3-007 si la persona sube ${primero} px, la ventana cambia de alto y sigue subiendo ${segundo} px, el scroll no vuelve al bloque`, async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      await empezarDesdeAbajo(page, inicio);
      await esperarCuadros(page);
      await esperarCuadros(page);
      const antes = await page.evaluate(() => window.scrollY);
      // Sin lugar para subir, la prueba no prueba nada.
      expect(antes).toBeGreaterThan(primero + segundo);
      // "instant": como la rueda o el dedo, sin la animación del `scroll-behavior: smooth` del `html`.
      await page.evaluate((dy) => window.scrollBy({ top: -dy, behavior: "instant" }), primero);
      await esperarCuadros(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(antes - primero);
      // La inercia sigue: un cuadro después del cambio de tamaño (el que avisa la ventana), la persona sube un poco más.
      // La escucha se deja puesta antes de cambiar la ventana; la de la pantalla ya estaba y corre primero.
      await page.evaluate((dy) => {
        const w = window as unknown as { siguio?: Promise<void> };
        w.siguio = new Promise<void>((r) =>
          window.addEventListener(
            "resize",
            () =>
              requestAnimationFrame(() => {
                window.scrollBy({ top: -dy, behavior: "instant" });
                r();
              }),
            { once: true },
          ),
        );
      }, segundo);
      await page.setViewportSize(ventana);
      await page.evaluate(() => (window as unknown as { siguio?: Promise<void> }).siguio);
      await esperarCuadros(page);
      await esperarCuadros(page);
      await esperarCuadros(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(antes - primero - segundo);
    });
  });
}

// Un cambio de tamaño nunca es la persona que vuelve: si subió a leer y una ventana más alta deja el bloque a la vista
// por un momento, al volver al alto de antes el scroll tampoco la devuelve al bloque.
test.describe("subir a leer, la ventana crece y vuelve, 360×640 a 360×740 y a 360×640", () => {
  const vertical = { width: 360, height: 640 };
  test.use({ viewport: vertical });

  test("TST-F3-007 si la persona sube 60 px y la ventana crece y vuelve a su alto, el scroll no vuelve al bloque", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await empezarDesdeAbajo(page, vertical);
    await esperarCuadros(page);
    await esperarCuadros(page);
    const antes = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => window.scrollBy({ top: -60, behavior: "instant" }));
    await esperarCuadros(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(antes - 60);
    for (const ventana of [{ width: 360, height: 740 }, vertical]) {
      await page.setViewportSize(ventana);
      await esperarCuadros(page);
      await esperarCuadros(page);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(antes - 60);
  });
});

// Revisión crítica (H2): "Paré" fijo no pisa ni una fracción de píxel de "Me duele". Con letra de 28 px, de 360×270 a
// 900×500 y a 961×400, "Me duele" terminaba en 234,28 y "Paré" empezaba en 234: el último píxel respondía como "Paré".
test.describe("sin solape de menos de un píxel, letra de 28 px de 360×270 a 900×500 y a 961×400", () => {
  const primera = { width: 360, height: 270 };
  const ultima = { width: 961, height: 400 };
  test.use({ viewport: primera });

  test("TST-F3-007 el último píxel de 'Me duele' responde como 'Me duele' y 'Paré' fijo empieza donde termina o más abajo", async ({
    page,
  }) => {
    await llegarALaPlancha(page);
    await letraGrande(page, 28);
    await empezarDesdeAbajo(page, primera);
    await esperarCuadros(page);
    for (const ventana of [{ width: 900, height: 500 }, ultima]) {
      await page.setViewportSize(ventana);
      await esperarCuadros(page);
      await esperarCuadros(page);
      await esperarCuadros(page);
    }
    const meDuele = page.getByRole("button", { name: "Me duele la zona lumbar" });
    const pare = page.getByRole("button", { name: "Paré" });
    const cm = await meDuele.evaluate((el) => el.getBoundingClientRect().toJSON() as DOMRect);
    // El borde de abajo menos un píxel, contado desde el píxel entero donde termina (el último que pinta "Me duele").
    for (const y of [cm.bottom - 1, Math.ceil(cm.bottom) - 1]) {
      const tocado = await page.evaluate(
        ([x, yy]) => document.elementFromPoint(x, yy)?.closest("button")?.textContent ?? null,
        [cm.left + cm.width / 2, y] as const,
      );
      expect(tocado, `a ${y} px`).toBe("Me duele la zona lumbar");
    }
    const { fijo, arriba } = await pare.evaluate((el) => ({
      fijo: getComputedStyle(el).position === "fixed",
      arriba: el.getBoundingClientRect().top,
    }));
    if (fijo) expect(arriba).toBeGreaterThanOrEqual(cm.bottom);
    await comprobarPare(page, ultima);
  });
});
