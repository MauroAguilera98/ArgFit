// REQ-F3-02 · REQ-F3-04 · TST-F3-004 · TST-F3-010 · TST-F3-029 · TASK-F3-01 · TASK-F3-02 · TASK-F3-06 · TASK-F3-07 · TASK-D4-57 · TST-F3-041 · TASK-D4-64 · TST-F3-051 · TASK-D3-15
// REQ-F3-09 · TST-F3-042 · TASK-F3-09 · TST-F3-048 · TASK-F3-10
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

// Bug del grupo de prueba: abrir un test después de otro reusaba el id del primero y el guardado fallaba por tipo.
test("TST-F3-004 el chequeo de postura guarda después de abrir el resultado y el test de movilidad", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: "Hacer el test de movilidad" }).click();
  await page.getByRole("button", { name: /^4: / }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByText("Medición 2 de 10")).toBeVisible();
  for (let i = 2; i <= 10; i++) await page.getByRole("button", { name: "Saltear esta" }).click();
  // REQ-F3-09: al resolver la última se pasa solo al resultado, con la confirmación arriba.
  await expect(page.getByRole("heading", { name: "Resultado de tus tests" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("1 de 10 mediciones");
  await page.getByRole("button", { name: "Hacer el chequeo de postura" }).click();
  for (let i = 1; i <= 3; i++) {
    await page.getByRole("button", { name: /^3: / }).click();
    await page.getByRole("button", { name: "Seguir" }).click();
  }
  await expect(page.getByRole("heading", { name: "Resultado de tus tests" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Chequeo de postura guardado: 3 de 3 mediciones");
  await expect(page.getByRole("alert")).toHaveCount(0);
  // El festejo del rango nuevo sale unos segundos después de abrir la app y tapa la pantalla: se espera y se cierra. Antes
  // el test le ganaba en Chromium y no en WebKit.
  const festejo = page.getByRole("dialog", { name: "¡Buen trabajo!" });
  await festejo.getByRole("button", { name: "Cerrar" }).click();
  await expect(festejo).toHaveCount(0);
  // TST-F3-042: "Volver" desde el resultado no reabre el chequeo ni el test de movilidad.
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page).not.toHaveURL(/\/evaluacion/);
  await expect(page.getByRole("heading", { name: /Chequeo de postura|Test de movilidad/ })).toHaveCount(0);
});

test("TST-F3-010 las marcas de fuerza guardan después de abrir el resultado, con dominadas sin lastre", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  // Antes, un recorrido de postura en la misma visita: el id de la fila quedaba tomado por ese test.
  await page.getByRole("button", { name: "Hacer el chequeo de postura" }).click();
  await page.getByRole("button", { name: /^3: / }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  for (let i = 2; i <= 3; i++) await page.getByRole("button", { name: "Saltear esta" }).click();
  await expect(page.getByRole("heading", { name: "Resultado de tus tests" })).toBeVisible();
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  await page.getByLabel("Peso corporal").fill("75");
  await page.getByLabel("Carga de Sentadilla trasera con barra").fill("80");
  await page.getByLabel("Repeticiones de Sentadilla trasera con barra").fill("8");
  await page.getByLabel("Repeticiones de Dominadas").fill("10");
  await page.getByRole("button", { name: "Guardar marcas" }).click();
  // REQ-F3-09 (TST-F3-036): al guardar se pasa al resultado con la confirmación y las filas en la tarjeta de Fuerza.
  await expect(page.getByRole("heading", { name: "Resultado de tus tests" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Marcas guardadas.");
  // 75 kg sin lastre × 10 = 100 kg contando el peso corporal: se muestra como 25 kg de lastre (D132), en su fila (DES-D4-40).
  const fila = page.getByRole("listitem").filter({ hasText: "Dominadas" });
  await expect(fila).toContainText("1RM estimado con 25 kg de lastre (100 kg contando tu peso corporal)");
  await expect(fila.locator(".marcas-fila-valor")).toHaveText(/^25\s*kg$/);
});

test("TST-F3-041 a 360 px el aviso Cuándo parar de Marcas de fuerza se ve arriba del primer ejercicio, fuera de plegables", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  await expect(page.getByRole("heading", { name: /^Marcas de fuerza/ })).toBeVisible();
  const aviso = page.locator(".aviso-parar");
  await expect(aviso).toHaveCount(1);
  await expect(aviso).toBeVisible();
  await expect(aviso.getByText("Cuándo parar")).toBeVisible();
  // A la vista: no queda dentro de ningún plegable.
  expect(await aviso.evaluate((el) => el.closest("details") === null)).toBe(true);
  // Arriba del primer ejercicio.
  const cajaAviso = await aviso.boundingBox();
  const cajaPrimero = await page.getByRole("listitem").first().boundingBox();
  if (cajaAviso === null || cajaPrimero === null) throw new Error("Sin caja");
  expect(cajaAviso.y + cajaAviso.height).toBeLessThanOrEqual(cajaPrimero.y);
  // Sin scroll horizontal en la página.
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});

test("TST-F3-048 a 360 px, guardar marcas a medias pinta de rojo el borde de cada campo faltante y lleva al primero", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  await page.getByLabel("Peso corporal").fill("75");
  await page.getByLabel("Carga de Sentadilla trasera con barra").fill("80");
  await page.getByLabel("Repeticiones de Dominadas").fill("10");
  await page.getByLabel("Lastre de Dominadas").fill("cinco");
  await page.getByRole("button", { name: "Guardar marcas" }).click();
  const reps = page.getByLabel("Repeticiones de Sentadilla trasera con barra");
  const lastre = page.getByLabel("Lastre de Dominadas");
  await expect(reps).toHaveAttribute("aria-invalid", "true");
  await expect(lastre).toHaveAttribute("aria-invalid", "true");
  // El borde es el de error, con la cascada real del navegador (jsdom no la calcula), y no cambia de grosor.
  const peligro = await page.evaluate(() => {
    const p = document.createElement("span");
    p.style.color = "var(--peligro)";
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  });
  for (const campo of [reps, lastre]) {
    expect(await campo.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe(peligro);
  }
  const sano = page.getByLabel("Peso corporal");
  expect(await sano.evaluate((el) => getComputedStyle(el).borderTopColor)).not.toBe(peligro);
  expect(await reps.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe(
    await sano.evaluate((el) => getComputedStyle(el).borderTopWidth),
  );
  // Lleva al primero de arriba (las repeticiones de la sentadilla), con el foco ahí y a la vista.
  await expect(reps).toBeFocused();
  await expect(reps).toBeInViewport();
});

// Seguimiento de TASK-D3-15 (DES-D4-53, pedido de Mauro): la etiqueta de qué peso se anota quedaba como una píldora
// de varios renglones más ancha que el campo de carga, y corría el de repeticiones. Ahora los dos campos van en dos
// columnas iguales, a la misma altura, y la etiqueta ocupa justo el ancho de las dos, debajo.
test("TST-F3-051 a 360 px, en Marcas de fuerza la carga y las repeticiones quedan parejas y la etiqueta del peso va debajo a todo el ancho", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: /marcas de fuerza/i }).click();
  for (const [carga, reps] of [
    ["Carga de Sentadilla trasera con barra", "Repeticiones de Sentadilla trasera con barra"],
    ["Lastre de Dominadas", "Repeticiones de Dominadas"],
  ] as const) {
    // Las tres en una sola lectura: las ilustraciones de los otros ejercicios pueden estar llegando y corren la página.
    const [cajaCarga, cajaReps, cajaEtiqueta] = await page.getByLabel(carga).evaluate(
      (campo, otro) => {
        const etiqueta = document.getElementById(campo.getAttribute("aria-describedby") ?? "");
        return [campo, otro, etiqueta].map((el) => {
          if (el === null) throw new Error("Falta un campo o la etiqueta");
          const { x, y, width, height } = el.getBoundingClientRect();
          return { x, y, width, height };
        }) as [DOMRect, DOMRect, DOMRect];
      },
      await page.getByLabel(reps).elementHandle(),
    );
    // Los dos campos a la misma altura y del mismo ancho, aunque el rótulo de uno ocupe dos renglones.
    expect(Math.abs(cajaCarga.y - cajaReps.y), carga).toBeLessThanOrEqual(1);
    expect(Math.abs(cajaCarga.width - cajaReps.width), carga).toBeLessThanOrEqual(1);
    // La etiqueta debajo de los campos, alineada con el borde izquierdo de la carga y el derecho de las repeticiones.
    expect(cajaEtiqueta.y, carga).toBeGreaterThanOrEqual(cajaCarga.y + cajaCarga.height);
    expect(Math.abs(cajaEtiqueta.x - cajaCarga.x), carga).toBeLessThanOrEqual(1);
    expect(Math.abs(cajaEtiqueta.x + cajaEtiqueta.width - (cajaReps.x + cajaReps.width)), carga).toBeLessThanOrEqual(1);
  }
  const [ancho, visible] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(ancho).toBeLessThanOrEqual(visible);
});
