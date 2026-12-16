// REQ-F5-07 · REQ-F9-02 · REQ-F9-03 · REQ-F9-06 · TST-F5-014 · TST-F5-015 · TST-F9-006 · TST-F9-015 · TASK-D2-02 · TASK-D2-04 · TASK-D2-05 · TASK-D4-53 · DES-D4-36 · REQ-F1-06 · TST-F1-101 · TASK-F1-15 · TASK-D1-08
import { expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

async function conPerfil(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Acepto" }).click();
  await page.getByLabel("Tu edad").fill("30");
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
}

test("TST-F5-014 el navegador ofrece Web Locks y BroadcastChannel, y el candado es de una sola pestaña a la vez", async ({
  context,
}) => {
  const a = await context.newPage();
  const b = await context.newPage();
  await a.goto("/");
  await b.goto("/");
  // Mismas llamadas que usa `data/candado.ts`: `ifAvailable` y un canal por nombre.
  const tomar = (p: Page) =>
    p.evaluate(
      () =>
        new Promise<boolean>((ok) => {
          navigator.locks.request("argfit-prueba", { mode: "exclusive", ifAvailable: true }, (lock) => {
            ok(lock !== null);
            return lock === null ? undefined : new Promise<void>(() => undefined); // la dueña no suelta
          });
        }),
    );
  expect(await tomar(a)).toBe(true);
  expect(await tomar(b)).toBe(false);
  // B abre el canal y recién cuando ya escucha, A manda: sin esperar un tiempo fijo a que B esté lista.
  type ConMensaje = { mensaje: Promise<unknown> };
  await b.evaluate(() => {
    const canal = new BroadcastChannel("argfit-prueba");
    (window as unknown as ConMensaje).mensaje = new Promise<unknown>((ok) => {
      canal.onmessage = (e) => ok(e.data);
      setTimeout(() => ok("sin mensaje"), 3000);
    });
  });
  await a.evaluate(() => new BroadcastChannel("argfit-prueba").postMessage({ t: "seguir" }));
  expect(await b.evaluate(() => (window as unknown as ConMensaje).mensaje)).toEqual({ t: "seguir" });
});

test("TST-F5-015 TST-F9-006 una pestaña que quedó abierta cuando otra borra todo no puede escribir y pide recargar", async ({
  context,
}) => {
  const a = await context.newPage();
  await conPerfil(a);
  const b = await context.newPage();
  await b.goto("/");
  await expect(b.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();

  await a.getByRole("link", { name: "Ajustes" }).click();
  await a.getByRole("button", { name: "Borrar todo" }).click();
  await a.getByRole("button", { name: "Seguir" }).click();
  await a.getByLabel("Palabra de confirmación").fill("BORRAR");
  await a.getByRole("button", { name: "Borrar todo" }).click();
  await expect(a.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();

  // La pestaña B tenía los datos viejos: cerró su conexión y ya no muestra nada que se pueda guardar.
  await expect(b.getByRole("alert")).toContainText("Tus datos cambiaron en otra pestaña");
  await expect(b.getByRole("button", { name: "Continuar" })).toHaveCount(0);
  await b.getByRole("button", { name: "Recargar" }).click();
  await expect(b.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
});

test("TST-F5-015 TST-F9-006 lo mismo cuando otra pestaña importa un archivo", async ({ context }) => {
  const a = await context.newPage();
  await conPerfil(a);
  await a.getByRole("link", { name: "Ajustes" }).click();
  await a.getByRole("button", { name: "Exportar mis datos" }).click();
  const descarga = a.waitForEvent("download");
  await a.getByRole("button", { name: "Exportar", exact: true }).click();
  const ruta = await (await descarga).path();

  const b = await context.newPage();
  await b.goto("/");
  await expect(b.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();

  await a.getByLabel("Importar un archivo de ArgFit").setInputFiles(ruta);
  await a.getByRole("button", { name: "Reemplazar mis datos" }).click();
  await expect(a.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
  await expect(b.getByRole("alert")).toContainText("Tus datos cambiaron en otra pestaña");
});

test("TST-F9-015 una pestaña con la versión vieja de la base cierra su conexión y pide recargar cuando otra actualiza", async ({
  context,
}) => {
  const a = await context.newPage();
  await conPerfil(a);
  const b = await context.newPage();
  await b.goto("/");
  await expect(b.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
  // La pestaña A "actualiza": abre la base con una versión más alta, como haría una versión nueva de la app.
  await a.evaluate(
    () =>
      new Promise<void>((ok, mal) => {
        const req = indexedDB.open("argfit", 100);
        req.onsuccess = () => {
          req.result.close();
          ok();
        };
        req.onerror = () => mal(req.error);
      }),
  );
  await expect(b.getByRole("alert")).toContainText("recargá");
});
