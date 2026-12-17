// REQ-F2-14 · REQ-F2-18 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TST-F2-052 · TST-F2-053 · TST-F2-055 · TST-F2-057 · TST-F2-058 · TST-F2-059 · TST-F2-060 · TST-F2-061 · TST-F2-062 · TASK-D4-27 · TASK-D4-59 · TASK-D4-65 · TASK-D4-66 · TASK-D4-80 · DES-D4-27 · DES-D4-42 · TASK-D1-08
import { expect, type Locator, type Page, test } from "@playwright/test";
import { RUTAS_APARTE } from "../src/catalogo/ilustracionesAparte";
import { llegarAlPlan } from "./datos-generados";
import { dosCuadros, esperarQuieta, pedidosEnCurso } from "./esperas";

const TRASERA = "Sentadilla trasera con barra"; // EJ-001
const FRONTAL = "Sentadilla frontal con barra"; // EJ-002
const COLGARSE = "Colgarse de la barra (suspensión pasiva)"; // EJ-098
const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";
const AVISO = "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos.";
// Quieta y entera (reducir movimiento, o un ejercicio sin recorte) y con movimiento (dos capas de la misma imagen).
const alt = (nombre: string) => `${nombre}: posición de inicio a la izquierda y posición final a la derecha`;
const altMov = (nombre: string) => `${nombre}: posición de inicio y posición final`;

// Deja el service worker controlando la página, para que la app abra sin conexión.
async function instalarYControlar(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
}

/** La ventana del recorte entra entera y centrada en el recuadro, con la proporción de su recorte (`w / h`), sin deformar. */
async function expectVentanaDentro(recuadro: Locator, proporcion: number) {
  const marco = await recuadro.boundingBox();
  const ventana = await recuadro.locator(".nueva-ventana").boundingBox();
  if (marco === null || ventana === null) throw new Error("falta el recuadro o la ventana");
  expect(ventana.width / ventana.height).toBeCloseTo(proporcion, 1);
  expect(ventana.width).toBeLessThanOrEqual(marco.width + 1);
  expect(ventana.height).toBeLessThanOrEqual(marco.height + 1);
  // Centrada.
  expect(ventana.x + ventana.width / 2).toBeCloseTo(marco.x + marco.width / 2, 0);
  expect(ventana.y + ventana.height / 2).toBeCloseTo(marco.y + marco.height / 2, 0);
  // Se apoya en el ancho o en el alto del recuadro (la que limita), nunca queda chica en las dos.
  const apoyada = Math.abs(ventana.width - marco.width) < 1.5 || Math.abs(ventana.height - marco.height) < 1.5;
  expect(apoyada).toBe(true);
}

/** Navega dentro de la app, sin recargar (como la persona con la barra de navegación). */
async function irA(page: Page, ruta: string) {
  await page.evaluate((r) => {
    history.pushState(null, "", r);
    dispatchEvent(new PopStateEvent("popstate"));
  }, ruta);
}

/** El recuadro de la imagen de la tarjeta de un ejercicio en la lista de la Biblioteca, ya a la vista. */
async function imagenDeTarjeta(page: Page, nombre: string) {
  const tarjeta = page.locator("li.tarjeta-ejercicio", { has: page.getByRole("link", { name: nombre, exact: true }) });
  await tarjeta.scrollIntoViewIfNeeded();
  const capas = tarjeta.locator(".tarjeta-imagen img");
  return { tarjeta, recuadro: tarjeta.locator(".tarjeta-imagen"), img: capas.first(), capas };
}

test("TST-F2-036 y TST-F2-053 sin descargar la ficha muestra el dibujo incluido y la app no pide nada; TST-F2-035 y TST-F2-052 al descargar pide solo los archivos de la lista y la ficha nueva se ve sin conexión", async ({
  page,
  context,
}) => {
  // Recorre toda la lista de tarjetas y baja 185 imágenes: con el movimiento de cada tarjeta pasaba cerca de los 30 s.
  test.setTimeout(90_000);
  await llegarAlPlan(page);
  await instalarYControlar(page);
  const sw = await (await page.request.get("/sw.js")).text();
  expect(sw).not.toContain("ilustraciones/");

  const enCurso = pedidosEnCurso(context);
  const pedidos: string[] = [];
  context.on("request", (r) => {
    const url = new URL(r.url());
    // Una dirección `blob:` es local del navegador: no sale a la red.
    if (url.protocol === "blob:") return;
    if (url.pathname !== "/sw.js" && url.pathname !== "/manifest.webmanifest") pedidos.push(url.pathname + url.search);
  });
  const deLaDescarga = () => pedidos.filter((p) => p.startsWith("/ilustraciones/"));

  // TST-F2-036: la ficha sin la descarga muestra el dibujo incluido, con su crédito.
  await irA(page, "/biblioteca/EJ-002");
  await expect(page.getByRole("heading", { name: FRONTAL })).toBeVisible();
  await expect(page.getByRole("img", { name: `${FRONTAL}: posición de inicio y posición final` })).toBeVisible();
  await expect(page.getByText(CREDITO)).toBeVisible();
  await expect(page.locator(".ilustracion-nueva")).toHaveCount(0);
  await esperarQuieta(page, enCurso);
  expect(deLaDescarga()).toEqual([]);

  // TST-F2-035: la persona la pide en la Biblioteca.
  await irA(page, "/biblioteca");
  const recuadro = page.getByRole("region", { name: "Ilustraciones para descargar" });
  await expect(recuadro).toContainText("Hay 185 ilustraciones más para descargar (3,9 MB).");
  await expect(recuadro).toContainText(AVISO);
  expect(deLaDescarga()).toEqual([]);

  // TST-F2-059: sin la descarga, la tarjeta de la sentadilla muestra el dibujo de siempre y la de colgarse de la barra, la incluida.
  const sentadillaAntes = await imagenDeTarjeta(page, TRASERA);
  await expect(sentadillaAntes.recuadro.locator("svg, .abierta-dibujo").first()).toBeVisible();
  await expect(sentadillaAntes.img).toHaveCount(0);
  const alturaRecuadro = (await sentadillaAntes.recuadro.boundingBox())?.height ?? 0;
  const alturaTarjeta = (await sentadillaAntes.tarjeta.boundingBox())?.height ?? 0;
  const colgarseAntes = await imagenDeTarjeta(page, COLGARSE);
  await expect(colgarseAntes.img).toHaveAttribute("src", /^\/assets\/EJ-098-.*\.webp$/);
  await expect.poll(() => colgarseAntes.img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(deLaDescarga()).toEqual([]);

  await recuadro.getByRole("button", { name: "Descargar ilustraciones" }).click();
  await expect(page.getByText("Ilustraciones descargadas.")).toBeVisible();
  // Solo los archivos de la lista, del mismo origen, sin parámetros ni cuerpo.
  expect(deLaDescarga().sort()).toEqual([...RUTAS_APARTE].sort());
  expect(RUTAS_APARTE).toHaveLength(185);

  // TST-F2-058: con la descarga hecha, las tarjetas a la vista pasan solas a la imagen nueva, entera y del mismo tamaño.
  const sentadilla = await imagenDeTarjeta(page, TRASERA);
  await expect(sentadilla.img).toHaveAttribute("src", /^blob:/);
  await expect.poll(() => sentadilla.img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expect(sentadilla.recuadro.locator("svg, .abierta-dibujo")).toHaveCount(0);
  await expect(sentadilla.img).toHaveAttribute("alt", "");
  expect((await sentadilla.recuadro.boundingBox())?.height).toBeCloseTo(alturaRecuadro, 0);
  expect((await sentadilla.tarjeta.boundingBox())?.height).toBeCloseTo(alturaTarjeta, 0);
  // TST-F2-060: con movimiento son dos capas de la misma imagen dentro de una ventana que entra entera en el recuadro.
  await expect(sentadilla.capas).toHaveCount(2);
  const srcs = await sentadilla.capas.evaluateAll((l) => l.map((e) => e.getAttribute("src")));
  expect(srcs[0]).toBe(srcs[1]);
  await expectVentanaDentro(sentadilla.recuadro, 164 / 458);
  const colgarse = await imagenDeTarjeta(page, COLGARSE);
  await expect(colgarse.img).toHaveAttribute("src", /^(blob:|\/assets\/EJ-098-.*\.webp$)/);
  // Recorrer toda la lista no pide ninguna ilustración a la red: las tarjetas leen la caché.
  const pedidasAntes = deLaDescarga().length;
  const alto = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 600) {
    await page.evaluate((arriba) => window.scrollTo(0, arriba), y);
    await dosCuadros(page);
  }
  await esperarQuieta(page, enCurso);
  expect(deLaDescarga()).toHaveLength(pedidasAntes);
  // Ninguna imagen de la lista apunta a la carpeta de la descarga: solo `blob:` o el empaquetado.
  const direcciones = await page
    .locator(".tarjeta-imagen img")
    .evaluateAll((l) => l.map((e) => e.getAttribute("src") ?? ""));
  expect(direcciones.length).toBeGreaterThan(14);
  for (const d of direcciones) expect(d).toMatch(/^(blob:|\/assets\/)/);

  await context.setOffline(true);
  const antes = pedidos.length;
  // TST-F2-052: una sola imagen nueva, desde la caché, con el aviso debajo, y sin el dibujo de antes.
  await irA(page, "/biblioteca/EJ-001");
  await expect(page.getByRole("heading", { name: TRASERA })).toBeVisible();
  const ficha = page.getByRole("img", { name: altMov(TRASERA) });
  await expect(ficha).toBeVisible();
  // Un solo texto alternativo; las dos capas son decorativas.
  await expect(ficha.locator("img")).toHaveCount(2);
  const img = ficha.locator("img").first();
  await expect(page.getByText(AVISO)).toBeVisible();
  await expect(page.getByText(CREDITO)).toHaveCount(0);
  // Se pinta de verdad: la imagen cargó desde la caché (dirección local) y la política de contenido la deja pasar.
  expect(await img.getAttribute("src")).toMatch(/^blob:/);
  await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  expect(pedidos.slice(antes)).toEqual([]);

  // Sigue ahí al volver a abrir la app sin conexión, y el recuadro ya no se ofrece.
  await page.reload();
  await irA(page, "/biblioteca");
  await expect(page.getByRole("heading", { name: "Biblioteca" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Descargar ilustraciones" })).toHaveCount(0);
  await irA(page, "/biblioteca/EJ-001");
  await expect(page.getByRole("img", { name: altMov(TRASERA) })).toBeVisible();
});

test("TST-F2-057 recién instalada, sin descargar y sin conexión, la ficha de colgarse de la barra muestra su ilustración nueva con el aviso", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  await instalarYControlar(page);
  await context.setOffline(true);
  await irA(page, "/biblioteca/EJ-098");
  await expect(page.getByRole("heading", { name: COLGARSE })).toBeVisible();
  const img = page.getByRole("img", { name: alt(COLGARSE) });
  await expect(img).toBeVisible();
  // Viene del empaquetado (guardado por el service worker), no de la descarga.
  expect(await img.getAttribute("src")).toMatch(/^\/assets\/EJ-098-.*\.webp$/);
  await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expect(page.getByText(AVISO)).toBeVisible();
  // TST-F2-055: "Sobre la app" dice cómo se hicieron.
  await irA(page, "/mis-datos");
  await page.getByRole("button", { name: /^Sobre la app/ }).click();
  await page.getByText("Créditos de las ilustraciones").click();
  await expect(
    page.getByText("Las ilustraciones que se descargan se hicieron con un generador de imágenes"),
  ).toBeVisible();
});

test("TST-F2-037 sin conexión la descarga avisa, no deja nada a medias y se puede reintentar", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  await instalarYControlar(page);
  await irA(page, "/biblioteca");
  const boton = page.getByRole("button", { name: "Descargar ilustraciones" });
  await context.setOffline(true);
  await boton.click();
  await expect(page.getByRole("alert")).toHaveText("No se pudieron descargar. Revisá tu conexión y probá de nuevo.");
  const guardadas = await page.evaluate(async () => (await (await caches.open("argfit-ilustraciones")).keys()).length);
  expect(guardadas).toBe(0);

  await context.setOffline(false);
  await boton.click();
  await expect(page.getByText("Ilustraciones descargadas.")).toBeVisible();
});

test("TST-F2-060 sin pedir reducir el movimiento, la ficha y la tarjeta de una incluida alternan dos capas; TST-F2-061 si se pide, una sola imagen entera; TST-F2-062 sin recorte, quieta y entera", async ({
  page,
}) => {
  const ABDUCCION = "Abducción de cadera en máquina"; // EJ-014, incluida con recorte [380, 510, …]
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await llegarAlPlan(page);
  await instalarYControlar(page);

  // TST-F2-060: ficha con movimiento.
  await irA(page, "/biblioteca/EJ-014");
  const ficha = page.getByRole("img", { name: altMov(ABDUCCION) });
  await expect(ficha).toBeVisible();
  const capas = ficha.locator("img");
  await expect(capas).toHaveCount(2);
  await expect.poll(() => capas.first().evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  // Las dos capas alternan con un fundido: a lo largo de un ciclo cada una pasa por opaca y por transparente. Transparente es
  // por debajo de 0,01: la que se va baja a 0,001 y no a 0, para que Safari de iPhone no tome su vuelta como contenido nuevo
  // y se guarde el clic de un toque (TASK-F3-04, 2026-12-11).
  const opacidades = async () => capas.evaluateAll((l) => l.map((e) => Number(getComputedStyle(e).opacity)));
  const nivel = (o: number | undefined) => (o === 1 ? "1" : o !== undefined && o < 0.01 ? "0" : "m");
  const vistas = new Set<string>();
  // Se mira hasta ver las dos y que la animación haya dado al menos una vuelta entera (2,4 s en su propio reloj), así
  // "nunca las dos opacas a la vez" se comprueba sobre un ciclo completo sin dormir un tiempo fijo.
  const tiempoDeLaAnimacion = () =>
    capas.first().evaluate((e) => Number(e.getAnimations()[0]?.currentTime ?? Number.NaN));
  const desde = await tiempoDeLaAnimacion();
  expect(desde).not.toBeNaN();
  await expect
    .poll(
      async () => {
        const [a, b] = await opacidades();
        vistas.add(`${nivel(a)}${nivel(b)}`);
        return vistas.has("10") && vistas.has("01") && (await tiempoDeLaAnimacion()) - desde >= 2400;
      },
      { intervals: [100], timeout: 15_000 },
    )
    .toBe(true);
  expect(vistas.has("11")).toBe(false);
  await expectVentanaDentro(ficha, 380 / 510);
  await expect(page.getByText(AVISO)).toBeVisible();

  // La tarjeta alterna igual (decorativa).
  await irA(page, "/biblioteca");
  const tarjeta = await imagenDeTarjeta(page, ABDUCCION);
  await expect(tarjeta.capas).toHaveCount(2);
  await expect.poll(() => tarjeta.img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expectVentanaDentro(tarjeta.recuadro, 380 / 510);

  // TST-F2-062: sin recorte (colgarse de la barra) queda entera aunque no se pida reducir el movimiento.
  await irA(page, "/biblioteca/EJ-098");
  const entera = page.getByRole("img", { name: alt(COLGARSE) });
  await expect(entera).toBeVisible();
  expect(await entera.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expect(page.locator(".nueva-ventana")).toHaveCount(0);

  // TST-F2-061: con el movimiento reducido, una sola imagen entera, sin capas.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await irA(page, "/biblioteca/EJ-014");
  const quieta = page.getByRole("img", { name: alt(ABDUCCION) });
  await expect(quieta).toBeVisible();
  await expect.poll(() => quieta.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expect(page.locator(".nueva-ventana, .nueva-capa")).toHaveCount(0);
  expect(await quieta.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  await irA(page, "/biblioteca");
  const tarjetaQuieta = await imagenDeTarjeta(page, ABDUCCION);
  await expect(tarjetaQuieta.capas).toHaveCount(1);
  await expect(page.locator(".nueva-ventana")).toHaveCount(0);
});
