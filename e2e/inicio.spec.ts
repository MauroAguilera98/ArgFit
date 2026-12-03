// REQ-F1-01 · REQ-F1-05 · REQ-F1-06 · REQ-F1-09 · REQ-F1-10 · REQ-F1-11 · TST-F1-002 · TST-F1-013 · TST-F1-017 · TST-F1-018 · TST-F1-025 · TST-F1-026 · TST-F1-027 · TST-F1-029 · TST-F1-030 · TASK-F1-02
import { expect, type Page, test } from "@playwright/test";

// 360 px de ancho: el celular chico de REQ-F1-10.
test.use({ viewport: { width: 360, height: 740 } });

let toques = 0;
const tocar = async (accion: () => Promise<unknown>) => {
  toques++;
  await accion();
};

async function sinScrollHorizontal(page: Page) {
  const ancho = await page.evaluate(() => ({
    cuerpo: document.documentElement.scrollWidth,
    ventana: window.innerWidth,
  }));
  expect(ancho.cuerpo).toBeLessThanOrEqual(ancho.ventana);
}

async function aceptarYEdad(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  await sinScrollHorizontal(page);
  await tocar(() => page.getByRole("button", { name: "Acepto" }).click());
  const edad = page.getByLabel("Tu edad");
  await edad.click();
  for (const digito of "30") await tocar(() => page.keyboard.press(digito));
  await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
}

async function aptitud(page: Page, conSi = false) {
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  await sinScrollHorizontal(page);
  for (let i = 1; i <= 7; i++) {
    const respuesta = conSi && i === 5 ? "Sí" : "No";
    await tocar(() =>
      page
        .getByRole("group", { name: new RegExp(`^${i}\\. `) })
        .getByLabel(respuesta, { exact: true })
        .check(),
    );
  }
  await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
  if (conSi) {
    await expect(page.getByRole("status")).toContainText("consultar a un médico");
    await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
  }
}

const opcion = (page: Page, nombre: RegExp) => tocar(() => page.getByRole("button", { name: nombre }).click());

test("TST-F1-013 TST-F1-025 TST-F1-029 TST-F1-030 el inicio completo con zona lumbar y un sí queda listo en 25 toques o menos, sin datos en la red", async ({
  page,
  context,
  baseURL,
}) => {
  toques = 0;
  const origen = new URL(baseURL ?? "http://localhost:4173").origin;
  const pedidos: { url: URL; cuerpo: string | null }[] = [];
  context.on("request", (r) => pedidos.push({ url: new URL(r.url()), cuerpo: r.postData() }));

  await aceptarYEdad(page);
  await aptitud(page, true);
  await opcion(page, /^Fuerza/);
  await opcion(page, /^Intermedio/);
  await opcion(page, /^Gimnasio/);
  await opcion(page, /^3$/);
  await opcion(page, /^45 minutos/);
  await opcion(page, /^No$/);
  await sinScrollHorizontal(page);
  await tocar(() => page.getByLabel("Lumbar").check());
  await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
  await opcion(page, /^Prefiero no decirlo/);
  await tocar(() => page.getByRole("button", { name: "Listo" }).click());
  // REQ-F1-14: el resumen se confirma con un toque, dentro de los 25.
  await tocar(() => page.getByRole("button", { name: "Confirmar y ver mi plan" }).click());

  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  // El camino más corto son 23 toques (con el de confirmar el resumen); con el "sí" de aptitud suma 1 (la pantalla de recomendación) y 1 la elección del sí.
  expect(toques).toBeLessThanOrEqual(25);

  // REQ-F1-09: ni un pedido a otro origen ni uno con cuerpo, y ningún dato del perfil en una URL.
  for (const p of pedidos) {
    expect(p.url.origin).toBe(origen);
    expect(p.cuerpo).toBeNull();
    expect(p.url.href).not.toMatch(/lumbar|fuerza|intermedio/i);
  }

  // REQ-F1-11: con el perfil listo, abrir la app o la dirección del inicio lleva al plan.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await page.goto("/inicio");
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("TST-F1-002 TST-F1-017 sin aceptar el aviso no se ve otra pantalla; después, al cerrar a mitad se retoma en la pregunta que sigue", async ({
  page,
}) => {
  await page.goto("/biblioteca");
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  await page.goto("/sesion/nueva");
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  // Los términos sí se ven, y se vuelve con 1 toque.
  await page.getByRole("link", { name: "Términos y privacidad" }).first().click();
  await expect(page.getByRole("heading", { name: "Términos y privacidad" })).toBeVisible();
  await page.getByRole("link", { name: "Volver" }).click();
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();

  await aceptarYEdad(page);
  await aptitud(page);
  await opcion(page, /^Fuerza/);
  await opcion(page, /^Intermedio/);
  await opcion(page, /^Gimnasio/);
  await opcion(page, /^3$/);
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible(); // ya se guardó
  // Cierra y vuelve a abrir: ve "minutos por sesión" con lo anterior guardado.
  await page.reload();
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible();
  await page.goto("/biblioteca");
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible();
});

test("TST-F1-018 con aviso y edad pero sin aptitud, un enlace directo a una sesión lleva al cuestionario de aptitud", async ({
  page,
}) => {
  await aceptarYEdad(page);
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible(); // la edad ya se guardó
  await page.goto("/sesion/nueva");
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  await expect(page.getByText("llega en una próxima versión")).toHaveCount(0);
});

test("TST-F1-026 sin conexión el inicio se completa igual y no aparece ningún error de red", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  toques = 0;
  await tocar(() => page.getByRole("button", { name: "Acepto" }).click());
  await page.getByLabel("Tu edad").fill("30");
  await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
  await aptitud(page);
  for (const nombre of [/^Fuerza/, /^Intermedio/, /^Gimnasio/, /^3$/, /^45 minutos/, /^No$/])
    await opcion(page, nombre);
  await tocar(() => page.getByLabel("Ninguna").check());
  await tocar(() => page.getByRole("button", { name: "Seguir" }).click());
  await opcion(page, /^Saltear/);
  await tocar(() => page.getByRole("button", { name: "Listo" }).click());
  // REQ-F1-14: el resumen se confirma con un toque, dentro de los 25.
  await tocar(() => page.getByRole("button", { name: "Confirmar y ver mi plan" }).click());
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
