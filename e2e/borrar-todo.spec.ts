// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-007 · TST-F9-008 · TASK-D2-04 · TASK-D2-05 · REQ-F1-01 · TST-F1-032 · TST-F1-043 · TASK-F1-05
import { type Download, expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

/** Acepta el aviso y la edad: queda un perfil guardado. */
async function conPerfil(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Acepto" }).click();
  await page.getByLabel("Tu edad").fill("30");
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
}

/** El texto de un archivo descargado. */
async function textoDe(descarga: Download): Promise<string> {
  const flujo = await descarga.createReadStream();
  let texto = "";
  for await (const trozo of flujo) texto += String(trozo);
  return texto;
}

/** Cuántas filas tiene cada tabla de la base (menos `meta`), leyendo IndexedDB directamente. */
const filasPorTabla = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<Record<string, number>>((ok, mal) => {
        const req = indexedDB.open("argfit");
        req.onerror = () => mal(req.error);
        req.onsuccess = () => {
          const base = req.result;
          const nombres = [...base.objectStoreNames].filter((n) => n !== "meta");
          const tx = base.transaction(nombres, "readonly");
          const cuentas: Record<string, number> = {};
          for (const n of nombres) {
            tx.objectStore(n).count().onsuccess = (e) => {
              cuentas[n] = (e.target as IDBRequest<number>).result;
            };
          }
          tx.oncomplete = () => {
            base.close();
            ok(cuentas);
          };
          tx.onerror = () => mal(tx.error);
        };
      }),
  );

test("TST-F9-001 TST-F9-002 exportar son 3 toques desde la pantalla principal, con el aviso de datos de salud, y cancelar no genera archivo", async ({
  page,
}) => {
  await conPerfil(page);
  let descargas = 0;
  page.on("download", () => descargas++);
  await page.getByRole("link", { name: "Mis datos" }).click(); // toque 1: el menú
  await page.getByRole("button", { name: "Exportar mis datos" }).click(); // toque 2
  await expect(page.getByRole("alertdialog")).toContainText("datos de salud");
  await page.getByRole("button", { name: "Cancelar" }).click();
  await page.waitForTimeout(300);
  expect(descargas).toBe(0);

  await page.getByRole("button", { name: "Exportar mis datos" }).click();
  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar", exact: true }).click(); // toque 3
  const archivo = await descarga;
  expect(archivo.suggestedFilename()).toMatch(/^argfit-datos-e1-\d{4}-\d{2}-\d{2}\.json$/);
  const contenido = JSON.parse(await textoDe(archivo)) as {
    formato: string;
    esquema: number;
    datos: Record<string, unknown[]>;
  };
  expect(contenido).toMatchObject({ formato: "argfit", esquema: 1 });
  expect(contenido.datos.perfil).toHaveLength(1);
  await expect(page.getByRole("status")).toContainText("Listo");
});

test("TST-F9-003 importar el propio archivo reemplaza todo con una confirmación y deja los mismos datos", async ({
  page,
}) => {
  await conPerfil(page);
  await page.getByRole("link", { name: "Mis datos" }).click();
  await page.getByRole("button", { name: "Exportar mis datos" }).click();
  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const ruta = await (await descarga).path();
  const antes = await filasPorTabla(page);

  await page.getByLabel("Importar un archivo de ArgFit").setInputFiles(ruta);
  await expect(page.getByRole("alertdialog")).toContainText("reemplaza todos tus datos");
  // Cancelar no cambia nada.
  await page.getByRole("button", { name: "Cancelar" }).click();
  expect(await filasPorTabla(page)).toEqual(antes);
  await page.getByLabel("Importar un archivo de ArgFit").setInputFiles(ruta);
  await page.getByRole("button", { name: "Reemplazar mis datos" }).click();
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  expect(await filasPorTabla(page)).toEqual(antes);
});

test("TST-F9-008 con 'borra' o cancelando no se borra nada", async ({ page }) => {
  await conPerfil(page);
  await page.getByRole("link", { name: "Mis datos" }).click();
  await page.getByRole("button", { name: "Borrar todo" }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await page.getByLabel("Palabra de confirmación").fill("borra");
  await expect(page.getByRole("button", { name: "Borrar todo" })).toBeDisabled();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  expect((await filasPorTabla(page)).perfil).toBe(1);
});

test("TST-F9-007 borrar todo deja 0 registros, limpia el almacenamiento del navegador, deja solo el precache y vuelve al aviso de salud", async ({
  page,
}) => {
  await conPerfil(page);
  await page.evaluate(() => {
    localStorage.setItem("prueba", "1");
    sessionStorage.setItem("prueba", "1");
  });
  expect((await filasPorTabla(page)).perfil).toBe(1);

  await page.getByRole("link", { name: "Mis datos" }).click();
  await page.getByRole("button", { name: "Borrar todo" }).click();
  await expect(page.getByRole("button", { name: "Exportar antes de borrar" })).toBeVisible();
  await page.getByRole("button", { name: "Seguir" }).click();
  await page.getByLabel("Palabra de confirmación").fill("BORRAR");
  await page.getByRole("button", { name: "Borrar todo" }).click();

  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  const cuentas = await filasPorTabla(page);
  expect(Object.values(cuentas).every((n) => n === 0)).toBe(true);
  expect(Object.keys(cuentas).length).toBeGreaterThan(10);
  const almacen = await page.evaluate(async () => ({
    local: localStorage.getItem("prueba"),
    sesion: sessionStorage.getItem("prueba"),
    caches: await caches.keys(),
  }));
  expect(almacen.local).toBeNull();
  expect(almacen.sesion).toBeNull();
  // El service worker no guarda datos de la persona: solo el precache.
  for (const nombre of almacen.caches) expect(nombre).toMatch(/precache/);
});

test("TST-F9-007 TST-F1-032 TST-F1-043 desde el aviso de salud, sin aceptarlo, el enlace a Mis datos ofrece exportar y borrar (D39)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Borrar todo" })).toHaveCount(0);
  await page.getByRole("main").getByRole("link", { name: "Mis datos" }).click();
  await expect(page.getByRole("button", { name: "Exportar mis datos" })).toBeVisible();
  await page.getByRole("button", { name: "Borrar todo" }).click();
  await expect(page.getByRole("heading", { name: "Borrar todos mis datos" })).toBeVisible();
});
