// REQ-F9-07 · TST-F9-016 · TST-F9-017 · TASK-D1-01 · TASK-D1-08
import { expect, type Request, test } from "@playwright/test";
import { esperarQuieta, pedidosEnCurso } from "./esperas";

// DES-D1-05: 0 pedidos a otro origen y 0 pedidos de cualquier tipo después de la carga inicial, salvo los
// archivos del precache y la revisión de versión del service worker (sw.js y el manifiesto, sin parámetros ni cuerpo).
const REVISION_DE_VERSION = ["/sw.js", "/manifest.webmanifest"];

test("TST-F9-016 el recorrido del esqueleto no hace pedidos a otro origen ni después de la carga", async ({
  page,
  context,
  baseURL,
}) => {
  const origen = new URL(baseURL ?? "http://localhost:4173").origin;
  const enCurso = pedidosEnCurso(context);
  const pedidos: { url: URL; request: Request; despuesDeCarga: boolean }[] = [];
  let despuesDeCarga = false;
  context.on("request", (request) => {
    pedidos.push({ url: new URL(request.url()), request, despuesDeCarga });
  });
  const violacionesCsp: string[] = [];
  page.on("console", (m) => {
    if (/content security policy/i.test(m.text())) violacionesCsp.push(m.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  // Con la app cargada, el service worker termina de precachear y recién ahí se marca "después de la carga".
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForLoadState("networkidle");
  const sw = await (await page.request.get("/sw.js")).text();
  const precache = [...sw.matchAll(/url:\s*"([^"]+)"/g)].map((m) => `/${(m[1] ?? "").replace(/^\//, "")}`);
  expect(precache.length).toBeGreaterThan(0);
  despuesDeCarga = true;
  const antes = pedidos.length;

  // Recorrido posible hoy: ir a una ruta que no existe y volver al inicio.
  await page.goto("/no-existe");
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  // Lo que la vuelta al inicio dispare (imágenes, chunks, el service worker) termina antes de contar.
  await esperarQuieta(page, enCurso);

  // El recorrido (ir a /no-existe y volver) hizo al menos dos navegaciones: si el registro de pedidos no anda, esto falla.
  expect(pedidos.length - antes).toBeGreaterThanOrEqual(2);
  expect(pedidos.some((p) => p.despuesDeCarga && p.request.isNavigationRequest())).toBe(true);
  expect(violacionesCsp).toEqual([]);

  // 0 pedidos a otro origen, en toda la corrida.
  expect(pedidos.filter((p) => p.url.origin !== origen).map((p) => p.url.href)).toEqual([]);

  // Después de la carga: solo precache o revisión de versión, sin parámetros ni cuerpo.
  const permitidos = new Set([...precache, ...REVISION_DE_VERSION, "/", "/no-existe"]);
  const sobrantes = pedidos
    .filter((p) => p.despuesDeCarga)
    // Las navegaciones del propio recorrido (`page.goto`) son documentos de la app, no datos que salen.
    .filter((p) => !(p.request.isNavigationRequest() && p.url.search === ""))
    .filter((p) => !permitidos.has(p.url.pathname) || p.url.search !== "" || p.request.postData() !== null)
    .map((p) => `${p.request.method()} ${p.url.pathname}${p.url.search}`);
  expect(sobrantes).toEqual([]);
});

// TASK-D1-08 (DES-D1-05): `vite preview` sirve las cabeceras de `public/_headers`, las mismas que publica Cloudflare.
test("TST-F9-016 cada respuesta llega con las cabeceras de seguridad, la app y su service worker andan con ellas y otra página no la puede enmarcar", async ({
  page,
  baseURL,
}) => {
  const violacionesCsp: string[] = [];
  page.on("console", (m) => {
    if (/content security policy/i.test(m.text())) violacionesCsp.push(m.text());
  });
  const documento = await page.goto("/");
  const sw = await page.request.get("/sw.js");
  for (const cabeceras of [documento?.headers() ?? {}, sw.headers()]) {
    expect(cabeceras["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(cabeceras["x-frame-options"]).toBe("DENY");
    expect(cabeceras["x-content-type-options"]).toBe("nosniff");
    expect(cabeceras["referrer-policy"]).toBe("no-referrer");
  }
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  expect(violacionesCsp).toEqual([]);

  // Una página de otro origen que la mete en un marco: el navegador no carga la app ahí (frame-ancestors) y en su lugar
  // queda su página de error. `setContent` espera el `load`, que incluye el del marco.
  await page.goto("about:blank");
  await page.setContent(`<iframe title="marco ajeno" src="${baseURL ?? "http://localhost:4173"}/"></iframe>`);
  const marco = page.frames().find((f) => f !== page.mainFrame());
  expect(marco).toBeDefined();
  await expect.poll(() => marco?.url()).toMatch(/^chrome-error:/);
  await expect(page.frameLocator("iframe").getByRole("heading", { name: "ArgFit" })).toHaveCount(0);
});

// [SUPUESTO] TST-F9-017 completo (exportar, importar y borrar todo sin conexión) depende de TASK-D2-04 y D2-05.
// Hoy se cubre la parte que existe: el esqueleto abre y navega sin conexión y no hace ningún pedido de red.
test("TST-F9-017 (parcial: el esqueleto abre y navega sin conexión; exportar, importar y borrar llegan con D2-04 y D2-05)", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload(); // la primera vez el service worker no controla la página; después sí
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("/no-existe");
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("heading", { name: "ArgFit" })).toBeVisible();
  expect(errores).toEqual([]);
});
