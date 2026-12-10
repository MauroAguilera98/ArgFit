// REQ-F2-14 · REQ-F2-18 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TST-F2-052 · TST-F2-053 · TST-F2-055 · TST-F2-057 · TST-F2-058 · TST-F2-059 · TASK-D4-27 · TASK-D4-59 · TASK-D4-65 · DES-D4-27 · DES-D4-42
import { expect, type Page, test } from "@playwright/test";
import { RUTAS_APARTE } from "../src/catalogo/ilustracionesAparte";
import { llegarAlPlan } from "./datos-generados";

const TRASERA = "Sentadilla trasera con barra"; // EJ-001
const FRONTAL = "Sentadilla frontal con barra"; // EJ-002
const COLGARSE = "Colgarse de la barra (suspensión pasiva)"; // EJ-098
const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";
const AVISO = "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos.";
const alt = (nombre: string) => `${nombre}: posición de inicio a la izquierda y posición final a la derecha`;

// Deja el service worker controlando la página, para que la app abra sin conexión.
async function instalarYControlar(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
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
  return { tarjeta, recuadro: tarjeta.locator(".tarjeta-imagen"), img: tarjeta.locator(".tarjeta-imagen img") };
}

test("TST-F2-036 y TST-F2-053 sin descargar la ficha muestra el dibujo incluido y la app no pide nada; TST-F2-035 y TST-F2-052 al descargar pide solo los archivos de la lista y la ficha nueva se ve sin conexión", async ({
  page,
  context,
}) => {
  await llegarAlPlan(page);
  await instalarYControlar(page);
  const sw = await (await page.request.get("/sw.js")).text();
  expect(sw).not.toContain("ilustraciones/");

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
  await expect(page.getByRole("img", { name: alt(FRONTAL) })).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(deLaDescarga()).toEqual([]);

  // TST-F2-035: la persona la pide en la Biblioteca.
  await irA(page, "/biblioteca");
  const recuadro = page.getByRole("region", { name: "Ilustraciones para descargar" });
  await expect(recuadro).toContainText("Hay 153 ilustraciones más para descargar (3,1 MB).");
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
  expect(RUTAS_APARTE).toHaveLength(153);

  // TST-F2-058: con la descarga hecha, las tarjetas a la vista pasan solas a la imagen nueva, entera y del mismo tamaño.
  const sentadilla = await imagenDeTarjeta(page, TRASERA);
  await expect(sentadilla.img).toHaveAttribute("src", /^blob:/);
  await expect.poll(() => sentadilla.img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(800);
  await expect(sentadilla.recuadro.locator("svg, .abierta-dibujo")).toHaveCount(0);
  await expect(sentadilla.img).toHaveAttribute("alt", "");
  expect((await sentadilla.recuadro.boundingBox())?.height).toBeCloseTo(alturaRecuadro, 0);
  expect((await sentadilla.tarjeta.boundingBox())?.height).toBeCloseTo(alturaTarjeta, 0);
  expect(await sentadilla.img.evaluate((e) => getComputedStyle(e).objectFit)).toBe("contain");
  const colgarse = await imagenDeTarjeta(page, COLGARSE);
  await expect(colgarse.img).toHaveAttribute("src", /^(blob:|\/assets\/EJ-098-.*\.webp$)/);
  // Recorrer toda la lista no pide ninguna ilustración a la red: las tarjetas leen la caché.
  const pedidasAntes = deLaDescarga().length;
  const alto = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 600) {
    await page.evaluate((arriba) => window.scrollTo(0, arriba), y);
    await page.waitForTimeout(15);
  }
  await page.waitForTimeout(300);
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
  const img = page.getByRole("img", { name: alt(TRASERA) });
  await expect(img).toBeVisible();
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
  await expect(page.getByRole("img", { name: alt(TRASERA) })).toBeVisible();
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
