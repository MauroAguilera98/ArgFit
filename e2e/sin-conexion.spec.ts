// REQ-F5-06 · TST-F5-012 · TST-F5-013 · TASK-D1-02
import { expect, test } from "@playwright/test";

// Entra una vez con conexión para que el service worker precachee y recarga para que ya controle la página.
async function instalarYControlar(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
}

test("TST-F5-012 (parcial: sesión completa llega con las TASK de registro) la app instalada abre sin conexión", async ({
  page,
  context,
}) => {
  await instalarYControlar(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  await page.goto("/no-existe");
  await expect(page.getByRole("link", { name: "Volver al inicio" })).toBeVisible();
});

test("TST-F5-013 (parcial: sin series todavía) cortar la conexión a mitad de uso no muestra ningún error", async ({
  page,
  context,
}) => {
  await instalarYControlar(page);
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  await context.setOffline(true); // la conexión se corta con la app abierta
  await page.goto("/no-existe");
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(errores).toEqual([]);
});

test("TST-F5-012 la app es instalable: manifiesto con nombre, modo independiente e íconos", async ({ page }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).not.toBeNull();
  const manifiesto = await (await page.request.get(href ?? "")).json();
  expect(manifiesto.name).toBeTruthy();
  expect(manifiesto.display).toBe("standalone");
  expect(manifiesto.start_url).toBeTruthy();
  expect(manifiesto.icons.length).toBeGreaterThan(0);
  for (const icono of manifiesto.icons) expect((await page.request.get(icono.src)).ok()).toBe(true);
});

test("TST-F5-013 sin caché en tiempo de ejecución: Cache Storage solo tiene el precache", async ({ page }) => {
  await instalarYControlar(page);
  const sw = await (await page.request.get("/sw.js")).text();
  const precache = [...sw.matchAll(/url:\s*"([^"]+)"/g)].map((m) => new URL(`/${m[1]}`, page.url()).pathname);
  const guardado = await page.evaluate(async () => {
    const salida: { cache: string; ruta: string }[] = [];
    for (const nombre of await caches.keys()) {
      const cache = await caches.open(nombre);
      for (const pedido of await cache.keys()) salida.push({ cache: nombre, ruta: new URL(pedido.url).pathname });
    }
    return salida;
  });
  expect(guardado.length).toBeGreaterThan(0);
  expect([...new Set(guardado.map((g) => g.cache))].every((c) => c.startsWith("workbox-precache"))).toBe(true);
  for (const { ruta } of guardado) expect(precache).toContain(ruta);
});

test("TST-F5-012 modo prompt: el service worker nuevo espera, no se activa solo", async ({ page }) => {
  await page.goto("/");
  const sw = await (await page.request.get("/sw.js")).text();
  expect(sw).toMatch(/SKIP_WAITING/);
  // `skipWaiting()` aparece una sola vez y justo después de revisar el mensaje (no hay activación incondicional).
  const llamadas = [...sw.matchAll(/skipWaiting\(\)/g)];
  expect(llamadas).toHaveLength(1);
  const posicion = llamadas[0]?.index ?? 0;
  expect(posicion - sw.lastIndexOf("SKIP_WAITING", posicion)).toBeLessThan(80);
  expect(sw).not.toMatch(/clientsClaim/);
});
