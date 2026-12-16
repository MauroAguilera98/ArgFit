// REQ-F9-07 · REQ-F2-14 · TST-F9-016 · TST-F2-035 · TST-F2-036 · TASK-D1-08 · DES-D1-01
// Esperas por condición para los e2e (TASK-D1-08): en vez de dormir un tiempo fijo antes de comprobar que algo NO pasó
// (ningún pedido de red, ninguna descarga), se espera a que la página termine lo que estaba haciendo.
import { type BrowserContext, expect, type Page, type Request } from "@playwright/test";

/** Lleva la cuenta de los pedidos de red en curso del contexto, también los del service worker. */
export function pedidosEnCurso(context: BrowserContext): () => number {
  const abiertos = new Set<Request>();
  context.on("request", (r) => abiertos.add(r));
  context.on("requestfinished", (r) => abiertos.delete(r));
  context.on("requestfailed", (r) => abiertos.delete(r));
  return () => abiertos.size;
}

/** Deja pasar dos cuadros pintados: lo que la página dispara al dibujar (imágenes a la vista, observadores) ya arrancó. */
export async function dosCuadros(page: Page): Promise<void> {
  await page.evaluate(() => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
}

/** Espera a que la página quede quieta: dos cuadros pintados, todas sus imágenes cargadas y ningún pedido en curso. */
export async function esperarQuieta(page: Page, enCurso: () => number): Promise<void> {
  await expect
    .poll(async () => {
      await dosCuadros(page);
      const imagenesListas = await page.evaluate(() => Array.from(document.images).every((i) => i.complete));
      return imagenesListas && enCurso() === 0;
    })
    .toBe(true);
}
