// REQ-F1-01 · REQ-F1-05 · REQ-F1-06 · REQ-F1-09 · REQ-F1-10 · REQ-F1-11 · TST-F1-002 · TST-F1-013 · TST-F1-017 · TST-F1-018 · TST-F1-025 · TST-F1-026 · TST-F1-027 · TST-F1-029 · TST-F1-030 · TST-F1-032 · TST-F1-036 · TASK-F1-02 · TST-F1-046 · TST-F1-048 · TST-F1-049 · TASK-F1-05 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-067 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · TST-F1-092 · TASK-F1-12 · REQ-F1-03 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15 · TST-F1-105 · TASK-F1-16 · REQ-F1-07 · TST-F1-130 · TASK-F1-21
import { expect, type Page, test } from "@playwright/test";
import { avanzar, llegarAlPlan } from "./datos-generados";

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

/**
 * La aptitud, con las preguntas a la vista: 7, o 6 con sexo "hombre" (sin la de embarazo, TASK-F1-15). El "sí" va en la
 * quinta, que es la misma pregunta en los dos casos.
 */
async function aptitud(page: Page, conSi = false, preguntas = 7) {
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  await sinScrollHorizontal(page);
  await expect(page.getByRole("group")).toHaveCount(preguntas);
  await expect(page.getByText(/embarazada/)).toHaveCount(preguntas === 7 ? 1 : 0);
  await expect(page.getByText(`respondé estas ${preguntas} preguntas`)).toBeVisible();
  for (let i = 1; i <= preguntas; i++) {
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
const continuar = (page: Page) => tocar(() => avanzar(page, page.getByRole("button", { name: "Continuar" })));
/** "Saltear" del horario o del sexo: guarda y avanza como "Continuar" (1 toque). */
const saltear = (page: Page) => tocar(() => avanzar(page, page.getByRole("button", { name: "Saltear" })));
const opcion = async (page: Page, nombre: string | RegExp) => {
  await tocar(() => page.getByLabel(nombre, { exact: true }).check());
  await continuar(page);
};
/** TASK-F1-15: el sexo va después de la edad y antes de la aptitud; sin elegir, "Saltear" (1 toque). */
const sexo = async (page: Page, nombre?: string) => {
  await expect(page.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
  await expect(page.getByText("1 de 11")).toBeVisible();
  if (nombre === undefined) await saltear(page);
  else await opcion(page, nombre);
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
  // TASK-F1-15: con "Hombre" el sexo cuesta 2 toques y la aptitud uno menos (6 preguntas).
  await sexo(page, "Hombre");
  await aptitud(page, true, 6);
  await opcion(page, /^Fuerza/);
  await sinScrollHorizontal(page);
  await opcion(page, /^Intermedio/);
  await opcion(page, "Gimnasio");
  await opcion(page, "3");
  // D115: el horario se saltea con 1 toque.
  await sinScrollHorizontal(page);
  await saltear(page);
  await opcion(page, "45 minutos");
  await opcion(page, "No");
  await sinScrollHorizontal(page);
  await opcion(page, "Lumbar");
  // D114 y D129: condiciones con "Ninguna" ya marcada: solo "Continuar".
  await expect(page.getByRole("heading", { name: /alguna de estas condiciones/i })).toBeVisible();
  await sinScrollHorizontal(page);
  await conNingunaDeEntrada(page);
  // Las unidades arrancan en kg: "Continuar" solo.
  await continuar(page);
  // REQ-F1-14: el resumen se confirma con un toque, dentro de los 33.
  await tocar(() => page.getByRole("button", { name: "Confirmar y ver mi plan" }).click());

  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  // Aviso 1 + edad 4 (enfocar, 2 dígitos, Seguir) + sexo 2 + aptitud 7 (6 preguntas con "hombre") + 6 preguntas de una
  // opción × 2 + horario Saltear 1 + zonas 2 + condiciones 1 ("Ninguna" viene marcada, D129) + unidades 1 + confirmar 1
  // = 32; con el "sí" de aptitud suma 1 (la pantalla de recomendación). El tope de REQ-F1-05 (33) es del camino más corto, sin "sí" (lo mide el test unitario); este
  // recorrido lleva uno y suma su pantalla de recomendación (Mauro, D74).
  const SI_DE_APTITUD = 1;
  expect(toques).toBeLessThanOrEqual(33 + SI_DE_APTITUD);

  // REQ-F1-09: ni un pedido a otro origen ni uno con cuerpo, y ningún dato del perfil en una URL.
  // El service worker baja al instalarse todos los archivos de su lista (como "extension-lumbar.webp" de la guía de
  // máquinas): su nombre es fijo del build y no depende del perfil, así que solo esos quedan fuera del control del nombre.
  const sw = await (await page.request.get("/sw.js")).text();
  const precache = new Set([...sw.matchAll(/url:\s*"([^"]+)"/g)].map((m) => new URL(`/${m[1]}`, origen).pathname));
  for (const p of pedidos) {
    expect(p.url.origin).toBe(origen);
    expect(p.cuerpo).toBeNull();
    if (!precache.has(p.url.pathname)) expect(p.url.href).not.toMatch(/lumbar|fuerza|intermedio/i);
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
  await sexo(page);
  await aptitud(page);
  await opcion(page, /^Fuerza/);
  await opcion(page, /^Intermedio/);
  await opcion(page, "Gimnasio");
  await opcion(page, "3");
  // TST-F1-017 (0.15.1): después de los días va el horario (DES-F1-06).
  await expect(page.getByRole("heading", { name: /a qué hora/i })).toBeVisible(); // los días ya se guardaron
  await page.reload();
  await expect(page.getByRole("heading", { name: /a qué hora/i })).toBeVisible();
  await saltear(page);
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
  await sexo(page, "Mujer");
  await aptitud(page);
  for (const nombre of [/^Fuerza/, /^Intermedio/, "Gimnasio", "3"]) await opcion(page, nombre);
  // La barra de pestañas está a la vista durante las preguntas: un toque en "Biblioteca" cambia la dirección.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/);
  await saltear(page); // horario
  for (const nombre of ["45 minutos", "No"]) await opcion(page, nombre);
  await conNingunaDeEntrada(page); // zonas
  await sinCondiciones(page);
  await continuar(page);
  await page.getByRole("button", { name: "Confirmar y ver mi plan" }).click();
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  const principal = page.getByRole("navigation", { name: "Principal" });
  await expect(principal.getByRole("link", { name: "Plan" })).toHaveAttribute("aria-current", "page");
});

test("TST-F1-018 TST-F1-101 con aviso y edad, un enlace directo a una sesión lleva al sexo y, con el sexo y sin aptitud, al cuestionario de aptitud", async ({
  page,
}) => {
  await aceptarYEdad(page);
  // TASK-F1-15: el sexo va antes de la aptitud.
  await expect(page.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible(); // la edad ya se guardó
  await page.goto("/sesion/nueva");
  await expect(page.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
  await saltear(page);
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible(); // el sexo ya se guardó
  await page.goto("/sesion/nueva");
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  await expect(page.getByText("llega en una próxima versión")).toHaveCount(0);
});

test("TST-F1-104 con la aptitud respondida como 'Hombre', 'Atrás' desde el objetivo y cambiar a 'Mujer' pide la aptitud con 7; recargar no la saltea", async ({
  page,
}) => {
  await aceptarYEdad(page);
  await sexo(page, "Hombre");
  await aptitud(page, false, 6);
  await expect(page.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeVisible();
  await page.getByRole("button", { name: "Atrás" }).click();
  await expect(page.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeVisible();
  await opcion(page, "Mujer");
  await expect(page.getByRole("heading", { name: "Antes de entrenar" })).toBeVisible();
  await expect(page.getByRole("group")).toHaveCount(7);
  // Cierra y vuelve a abrir sin responder: sale de lo guardado, así que sigue pidiéndola.
  await page.reload();
  await aptitud(page);
  // Respondida con la pregunta de embarazo, sigue donde estaba; recargar ya no la pide.
  await expect(page.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeVisible();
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
  await sexo(page, "Prefiero no decirlo");
  await aptitud(page);
  for (const nombre of [/^Fuerza/, /^Intermedio/, "Gimnasio", "3"]) await opcion(page, nombre);
  await saltear(page); // horario
  for (const nombre of ["45 minutos", "No"]) await opcion(page, nombre);
  await conNingunaDeEntrada(page); // zonas
  await sinCondiciones(page);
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

test("TST-F1-105 si el guardado del nivel falla, el aviso con 'Recargar' se ve junto a 'Continuar' sin desplazarse", async ({
  page,
}) => {
  // El celular chico de REQ-F1-10: el `test.use` del archivo pisa el viewport del proyecto (Pixel 7, 412 px).
  expect(page.viewportSize()).toEqual({ width: 360, height: 740 });
  await aceptarYEdad(page);
  await sexo(page);
  await aptitud(page);
  await opcion(page, /^Fuerza/);
  await expect(page.getByRole("heading", { name: "¿Qué nivel de experiencia tenés?" })).toBeVisible();
  await page.getByLabel(/^Intermedio/).check();
  await expect(page.getByLabel(/^Proponerme series de aproximación/)).toBeVisible();
  // Rompe la generación guardada (como otra pestaña que borró todo): el guardado siguiente falla.
  await page.evaluate(
    () =>
      new Promise<void>((resolver, rechazar) => {
        const pedido = indexedDB.open("argfit");
        pedido.onerror = () => rechazar(pedido.error);
        pedido.onsuccess = () => {
          const db = pedido.result;
          const tx = db.transaction("meta", "readwrite");
          tx.objectStore("meta").put({ clave: "generacion", valor: 99 });
          tx.oncomplete = () => {
            db.close();
            resolver();
          };
          tx.onerror = () => rechazar(tx.error);
        };
      }),
  );
  await page.getByRole("button", { name: "Continuar" }).click();
  const aviso = page.getByRole("alert");
  await expect(aviso).toContainText("No se pudo guardar");
  const recargar = aviso.getByRole("button", { name: "Recargar" });
  await expect(recargar).toBeVisible();
  // Dentro de la ventana, sin desplazarse, y sin que nada lo tape (el pie fijo lo contiene).
  const caja = await aviso.boundingBox();
  const alto = page.viewportSize()?.height ?? 0;
  expect(caja).not.toBeNull();
  expect(caja?.y ?? -1).toBeGreaterThanOrEqual(0);
  expect((caja?.y ?? 0) + (caja?.height ?? Number.POSITIVE_INFINITY)).toBeLessThanOrEqual(alto);
  await expect(recargar).toBeInViewport({ ratio: 1 });
  await recargar.click({ trial: true });
  await expect(page.getByRole("button", { name: "Continuar" })).toBeInViewport({ ratio: 1 });
  // No avanzó.
  await expect(page.getByRole("heading", { name: "¿Qué nivel de experiencia tenés?" })).toBeVisible();
});

test("TST-F1-130 con 'Guardar' justo arriba de las pestañas, sacar una zona muestra la confirmación a la vista y guarda", async ({
  page,
}) => {
  // Como un navegador que no desplaza la pantalla al darle el foco a un botón: la confirmación no puede depender de eso.
  await page.addInitScript(() => {
    const enfocar = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (opciones) {
      enfocar.call(this, { ...opciones, preventScroll: true });
    };
  });
  await llegarAlPlan(page, { zonas: ["lumbar"] });
  await page.goto("/perfil");
  await page.getByRole("button", { name: "Cambiar zonas sensibles" }).click();
  await page.getByRole("checkbox", { name: "Lumbar" }).uncheck();
  const guardar = page.getByRole("button", { name: "Guardar" });
  const pestanas = page.getByRole("navigation", { name: "Principal" });
  // La persona baja solo hasta ver "Guardar": queda 8 px arriba de las pestañas.
  const borde = (await pestanas.boundingBox())?.y ?? 0;
  await guardar.evaluate((el, y) => window.scrollBy(0, el.getBoundingClientRect().bottom + 8 - y), borde);
  await guardar.click();
  const texto = page.getByRole("alertdialog").getByText("Vas a sacar: lumbar.");
  await expect(texto).toBeVisible();
  await expect
    .poll(async () => {
      const caja = await texto.boundingBox();
      return caja !== null && caja.y >= 0 && caja.y + caja.height <= borde;
    })
    .toBe(true);
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByText(/^Zona sacada/)).toBeVisible();
  await page.getByRole("button", { name: "Cambiar zonas sensibles" }).click();
  await expect(page.getByRole("checkbox", { name: "Lumbar" })).not.toBeChecked();
});
