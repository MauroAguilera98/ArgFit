// REQ-F2-04 · TST-F2-063 · TASK-F2-17
// REQ-F2-17 · TST-F2-050 · TST-F2-051 · TASK-F2-16 · REQ-F4-22 · TST-F4-141 · TASK-F4-31
import { expect, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";
import { irAPregunta, PREGUNTA_EMPEZAR } from "./preguntas";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F2-050 TST-F2-051 la búsqueda de la Biblioteca vuelve con 'Volver' desde una ficha y se borra al tocar una pestaña", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const barra = page.getByRole("navigation", { name: "Principal" });
  await barra.getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("heading", { name: "Biblioteca" })).toBeVisible();
  const total = await page
    .getByRole("status")
    .filter({ hasText: /ejercicios?$/ })
    .first()
    .textContent();

  // Filtra por tipo y texto y abre la ficha de un resultado.
  await page.getByRole("radio", { name: /Fuerza/ }).check({ force: true });
  await page.getByRole("searchbox", { name: /buscar/i }).fill("press");
  const cuenta = page.locator(".biblioteca-cuenta");
  const filtrada = await cuenta.textContent();
  expect(filtrada).not.toBe(total);
  const primero = page.locator(".tarjeta-nombre").first();
  const nombresAntes = await page.locator(".tarjeta-nombre").allTextContents();
  await primero.click();
  await expect(page.getByRole("link", { name: /Volver/ })).toBeVisible();

  // "← Volver": la misma lista filtrada.
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("press");
  await expect(page.getByRole("radio", { name: /Fuerza/ })).toBeChecked();
  await expect(cuenta).toHaveText(filtrada ?? "");
  expect(await page.locator(".tarjeta-nombre").allTextContents()).toEqual(nombresAntes);

  // Otra pestaña de la barra de abajo y de vuelta a la Biblioteca por la suya: sin filtros.
  await barra.getByRole("link", { name: "Evolución" }).click();
  await barra.getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
  await expect(page.getByRole("radio", { name: /Todos/ })).toBeChecked();
  await expect(cuenta).toHaveText(total ?? "");

  // Con la lista filtrada a la vista, tocar la pestaña de la Biblioteca también la deja limpia.
  await page.getByRole("searchbox", { name: /buscar/i }).fill("press");
  await expect(cuenta).not.toHaveText(total ?? "");
  await barra.getByRole("link", { name: "Biblioteca" }).click();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
  await expect(cuenta).toHaveText(total ?? "");
});

test("TST-F4-141 'Ya elegidos' arranca cerrado al abrir el panel de ejercicios del creador y sigue así al añadir", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("link", { name: "Mis rutinas" }).click();
  await page.getByRole("link", { name: "Crear mi primera rutina" }).click();
  await irAPregunta(page, PREGUNTA_EMPEZAR);
  await page.getByRole("button", { name: /^Personalizado/ }).click();
  await page.getByRole("button", { name: "Añadir ejercicios" }).first().click();
  const panel = page.getByRole("dialog", { name: "Añadiendo a Día 1" });
  const elegidos = panel.locator("details.creador-elegidos");
  await expect(elegidos).toContainText("Ya elegidos (0)");
  await expect(elegidos).not.toHaveAttribute("open", "");
  await panel.getByRole("button", { name: "Añadir Press banca con barra" }).click();
  await expect(elegidos).toContainText("Ya elegidos (1)");
  await expect(elegidos).not.toHaveAttribute("open", "");
  // La persona lo abre y, al añadir otro, sigue abierto.
  await elegidos.locator("summary").click();
  await expect(elegidos).toHaveAttribute("open", "");
  await panel.getByRole("button", { name: "Añadir Press militar de pie con barra" }).click();
  await expect(elegidos).toContainText("Ya elegidos (2)");
  await expect(elegidos).toHaveAttribute("open", "");
  // Cerrar el panel y abrirlo de nuevo: cerrado otra vez.
  await panel.getByRole("button", { name: "Listo" }).click();
  await page.getByRole("button", { name: "Añadir ejercicios" }).first().click();
  await expect(elegidos).toContainText("Ya elegidos (2)");
  await expect(elegidos).not.toHaveAttribute("open", "");
});

test("Seguimiento de TASK-F2-16: el texto del buscador de la Biblioteca empieza después de la lupa y termina antes de la '×'", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  const campo = page.getByRole("searchbox", { name: /buscar/i });
  await campo.fill("press");
  const lupa = await page.locator(".buscador > svg").boundingBox();
  const limpiar = await page.getByRole("button", { name: "Limpiar búsqueda" }).boundingBox();
  const caja = await campo.boundingBox();
  const [izquierda, derecha] = await campo.evaluate((el) => {
    const estilo = getComputedStyle(el);
    return [Number.parseFloat(estilo.paddingLeft), Number.parseFloat(estilo.paddingRight)];
  });
  if (!lupa || !limpiar || !caja) throw new Error("Falta la lupa, la '×' o el campo");
  // El texto arranca donde termina el relleno izquierdo: tiene que quedar a la derecha de la lupa.
  expect(caja.x + izquierda).toBeGreaterThanOrEqual(lupa.x + lupa.width);
  expect(caja.x + caja.width - derecha).toBeLessThanOrEqual(limpiar.x + 4);
});

test("TST-F2-063 escribir 'polea' en la Biblioteca encuentra ejercicios de polea por equipo y la búsqueda vuelve con 'Volver'", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Biblioteca" }).click();
  await page.getByRole("searchbox", { name: /buscar/i }).fill("polea");
  const nombres = page.locator(".tarjeta-nombre");
  const antes = await nombres.allTextContents();
  const sinPolea = antes.find((n) => !n.toLowerCase().includes("polea"));
  if (sinPolea === undefined) throw new Error("ningún resultado de polea sin 'polea' en el nombre");
  // Los que dicen "polea" en el nombre van primero.
  const conNombre = antes.map((n) => n.toLowerCase().includes("polea"));
  expect(conNombre.indexOf(false)).toBeGreaterThan(conNombre.lastIndexOf(true));

  await nombres.filter({ hasText: sinPolea }).first().click();
  await expect(page.getByRole("link", { name: /Volver/ })).toBeVisible();
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("searchbox", { name: /buscar/i })).toHaveValue("polea");
  expect(await nombres.allTextContents()).toEqual(antes);
  await expect(nombres.filter({ hasText: sinPolea }).first()).toBeVisible();
});
