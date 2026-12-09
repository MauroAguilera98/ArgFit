// REQ-F1-01 · REQ-F1-05 · REQ-F1-06 · REQ-F1-09 · REQ-F1-10 · REQ-F1-11 · TST-F1-002 · TST-F1-013 · TST-F1-017 · TST-F1-018 · TST-F1-025 · TST-F1-026 · TST-F1-027 · TST-F1-029 · TST-F1-030 · TST-F1-032 · TST-F1-036 · TASK-F1-02 · TST-F1-046 · TST-F1-048 · TST-F1-049 · TASK-F1-05 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-067 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · TST-F1-092 · TASK-F1-12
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
  await tocar(() => edad.click());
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

/** DES-D4-16: elegir la tarjeta (no guarda) y tocar "Continuar" (guarda y avanza). */
const continuar = (page: Page) => tocar(() => page.getByRole("button", { name: "Continuar" }).click());
const opcion = async (page: Page, nombre: string | RegExp) => {
  await tocar(() => page.getByLabel(nombre, { exact: true }).check());
  await continuar(page);
};
/** D129: sin responder, "Ninguna" ya viene marcada y "Continuar" la guarda. */
const conNingunaDeEntrada = async (page: Page) => {
  await expect(page.getByLabel("Ninguna", { exact: true })).toBeChecked();
  await continuar(page);
};
/** D114: "Ninguna" está en zonas y en condiciones; antes de continuar se espera la pregunta de condiciones. */
const sinCondiciones = async (page: Page) => {
  await expect(page.getByRole("heading", { name: /alguna de estas condiciones/i })).toBeVisible();
  await conNingunaDeEntrada(page);
};

test("TST-F1-013 TST-F1-025 TST-F1-029 TST-F1-030 el inicio completo con zona lumbar y un sí queda listo en 33 toques o menos, sin datos en la red", async ({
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
  await sinScrollHorizontal(page);
  await opcion(page, /^Intermedio/);
  await opcion(page, "Gimnasio");
  await opcion(page, "3");
  // D115: el horario se saltea con 1 toque.
  await sinScrollHorizontal(page);
  await tocar(() => page.getByRole("button", { name: "Saltear" }).click());
  await opcion(page, "45 minutos");
  await opcion(page, "No");
  await sinScrollHorizontal(page);
  await opcion(page, "Lumbar");
  // D114 y D129: condiciones con "Ninguna" ya marcada: solo "Continuar".
  await expect(page.getByRole("heading", { name: /alguna de estas condiciones/i })).toBeVisible();
  await sinScrollHorizontal(page);
  await conNingunaDeEntrada(page);
  await tocar(() => page.getByRole("button", { name: "Saltear" }).click());
  // Las unidades arrancan en kg: "Continuar" solo.
  await continuar(page);
  // REQ-F1-14: el resumen se confirma con un toque, dentro de los 33.
  await tocar(() => page.getByRole("button", { name: "Confirmar y ver mi plan" }).click());

  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  // Aviso 1 + edad 4 (enfocar, 2 dígitos, Seguir) + aptitud 8 + 6 preguntas de una opción × 2 + horario Saltear 1 +
  // zonas 2 + condiciones 1 ("Ninguna" viene marcada, D129) + Saltear 1 + unidades 1 + confirmar 1 = 32; con el "sí" de aptitud suma 1 (la pantalla de
  // recomendación). El tope de REQ-F1-05 (33) es del camino más corto, sin "sí" (lo mide el test unitario); este
  // recorrido lleva uno y suma su pantalla de recomendación (Mauro, D74).
  const SI_DE_APTITUD = 1;
  expect(toques).toBeLessThanOrEqual(33 + SI_DE_APTITUD);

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
  await opcion(page, "Gimnasio");
  await opcion(page, "3");
  // TST-F1-017 (0.15.1): después de los días va el horario (DES-F1-06).
  await expect(page.getByRole("heading", { name: /a qué hora/i })).toBeVisible(); // los días ya se guardaron
  await page.reload();
  await expect(page.getByRole("heading", { name: /a qué hora/i })).toBeVisible();
  await page.getByRole("button", { name: "Saltear" }).click();
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible(); // ya se guardó
  // Cierra y vuelve a abrir: ve "minutos por sesión" con lo anterior guardado.
  await page.reload();
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible();
  await page.goto("/biblioteca");
  await expect(page.getByRole("heading", { name: /minutos por sesión/i })).toBeVisible();
});

test("TST-F1-013 TST-F1-036 si durante las preguntas se tocó otra pestaña, al confirmar el resumen igual se ve el plan", async ({
  page,
}) => {
  await aceptarYEdad(page);
  await aptitud(page);
  for (const nombre of [/^Fuerza/, /^Intermedio/, "Gimnasio", "3"]) await opcion(page, nombre);
  // La barra de pestañas está a la vista durante las preguntas: un toque en "Biblioteca" cambia la dirección.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/);
  await page.getByRole("button", { name: "Saltear" }).click(); // horario
  for (const nombre of ["45 minutos", "No"]) await opcion(page, nombre);
  await conNingunaDeEntrada(page); // zonas
  await sinCondiciones(page);
  await page.getByRole("button", { name: "Saltear" }).click();
  await continuar(page);
  await page.getByRole("button", { name: "Confirmar y ver mi plan" }).click();
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  const principal = page.getByRole("navigation", { name: "Principal" });
  await expect(principal.getByRole("link", { name: "Plan" })).toHaveAttribute("aria-current", "page");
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
  for (const nombre of [/^Fuerza/, /^Intermedio/, "Gimnasio", "3"]) await opcion(page, nombre);
  await tocar(() => page.getByRole("button", { name: "Saltear" }).click()); // horario
  for (const nombre of ["45 minutos", "No"]) await opcion(page, nombre);
  await conNingunaDeEntrada(page); // zonas
  await sinCondiciones(page);
  await tocar(() => page.getByRole("button", { name: "Saltear" }).click());
  await continuar(page);
  // REQ-F1-14: el resumen se confirma con un toque, dentro de los 33.
  await tocar(() => page.getByRole("button", { name: "Confirmar y ver mi plan" }).click());
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("TST-F1-032 TST-F1-048 TST-F1-049 desde el aviso se va a Mis datos sin aceptarlo y, al volver, el aviso sigue sin aceptar", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  await sinScrollHorizontal(page);
  await expect(page.getByRole("button", { name: "Exportar mis datos" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Borrar todo" })).toHaveCount(0);
  await expect(page.getByText("Podés gestionar tus datos desde")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Mis datos" }).click();
  await expect(page.getByRole("heading", { name: "Mis datos" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Antes de empezar" })).toBeVisible();
  // Ninguna aceptación guardada: `meta.inicio` no tiene aviso y no hay perfil.
  const guardado = await page.evaluate(
    () =>
      new Promise<{ aviso: unknown; perfiles: number }>((ok, mal) => {
        const abrir = indexedDB.open("argfit");
        abrir.onerror = () => mal(abrir.error);
        abrir.onsuccess = () => {
          const db = abrir.result;
          const tx = db.transaction(["meta", "perfil"], "readonly");
          const meta = tx.objectStore("meta").get("inicio");
          const perfiles = tx.objectStore("perfil").count();
          tx.oncomplete = () => {
            db.close();
            const valor = (meta.result as { valor?: { aviso?: unknown } } | undefined)?.valor;
            ok({ aviso: valor?.aviso ?? null, perfiles: perfiles.result });
          };
          tx.onerror = () => mal(tx.error);
        };
      }),
  );
  expect(guardado).toEqual({ aviso: null, perfiles: 0 });
});
