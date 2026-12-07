// REQ-F2-14 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TASK-D4-27 · DES-D4-27
import { expect, type Page, test } from "@playwright/test";
import { RUTAS_APARTE } from "../src/catalogo/ilustracionesAparte";
import { llegarAlPlan } from "./datos-generados";

const COLGARSE = "Colgarse de la barra (suspensión pasiva)";
const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";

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

test("TST-F2-036 sin descargar, la ficha no muestra ilustración y la app no pide nada; TST-F2-035 al descargar pide solo los archivos de la lista y la ficha se ve sin conexión", async ({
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

  // TST-F2-036: la ficha sin la descarga.
  await irA(page, "/biblioteca/EJ-098");
  await expect(page.getByRole("heading", { name: COLGARSE })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByText(CREDITO)).toHaveCount(0);
  expect(pedidos.filter((p) => p.includes("ilustraciones"))).toEqual([]);

  // TST-F2-035: la persona la pide en la Biblioteca.
  await irA(page, "/biblioteca");
  const recuadro = page.getByRole("region", { name: "Ilustraciones para descargar" });
  await expect(recuadro).toContainText(`Hay ${RUTAS_APARTE.length / 2} ilustraciones más para descargar`);
  await recuadro.getByRole("button", { name: "Descargar ilustraciones" }).click();
  await expect(page.getByText("Ilustraciones descargadas.")).toBeVisible();
  // Solo los archivos de la lista, del mismo origen, sin parámetros ni cuerpo.
  expect(pedidos.filter((p) => p.includes("ilustraciones")).sort()).toEqual([...RUTAS_APARTE].sort());

  await context.setOffline(true);
  const antes = pedidos.length;
  await irA(page, "/biblioteca/EJ-098");
  const img = page.getByRole("img", { name: `${COLGARSE}: posición de inicio y posición final` });
  await expect(img).toBeVisible();
  await expect(page.getByText(CREDITO)).toBeVisible();
  // El dibujo se pinta de verdad: la máscara cargó desde la caché (dirección local) y la política de contenido la deja pasar.
  const mascara = await img
    .locator(".abierta-dibujo")
    .first()
    .evaluate((e) => getComputedStyle(e).maskImage);
  expect(mascara).toMatch(/^url\("blob:/);
  expect(pedidos.slice(antes)).toEqual([]);

  // Sigue ahí al volver a abrir la app sin conexión, y el recuadro ya no se ofrece.
  await page.reload();
  await irA(page, "/biblioteca");
  await expect(page.getByRole("heading", { name: "Biblioteca" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Descargar ilustraciones" })).toHaveCount(0);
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
