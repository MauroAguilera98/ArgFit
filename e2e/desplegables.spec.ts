// REQ-F1-10 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49
// Plegables de explicación con signo de pregunta en un círculo (DES-D4-49), a 360 px: el círculo se dibuja, el plegable
// mide 44 px o más, abre y cierra con teclado y el círculo cambia al abrir; uno de contenido sigue con la flecha.
import { expect, type Page, test } from "@playwright/test";
import { generarAnio, llegarAlPlan, sembrar } from "./datos-generados";

test.use({ viewport: { width: 360, height: 800 } });

const sinScrollHorizontal = async (page: Page) => {
  const [ancho, ventana] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho).toBeLessThanOrEqual(ventana ?? 0);
};

/** Repite la primera sesión (y sus series) dos horas después, el mismo día: la segunda no suma XP y la explicación lo dice. */
function conDobleSesion(datos: ReturnType<typeof generarAnio>): ReturnType<typeof generarAnio> {
  const [base] = datos.sesiones;
  if (base === undefined) throw new Error("sin sesiones generadas");
  const id = `${base.id}-bis`;
  const inicio = base.inicio + 7_200_000;
  const copias = datos.series
    .filter((x) => x.sesionId === base.id)
    .map((x) => ({ ...x, id: `${x.id}-bis`, sesionId: id, confirmadaEn: x.confirmadaEn + 7_200_000 }));
  return {
    sesiones: [...datos.sesiones, { ...base, id, inicio, fin: inicio + 3_600_000, creadaEn: inicio }],
    series: [...datos.series, ...copias],
  };
}

test("TST-F1-099 y TST-F1-100 el plegable de explicación lleva el signo en un círculo y el de contenido, la flecha", async ({
  page,
}) => {
  await llegarAlPlan(page);

  // Un plegable de contenido ("Ver todos los ejercicios", en la sesión): con flecha y sin signo de pregunta.
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  const saltear = page.getByRole("button", { name: "Saltear el calentamiento" });
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  if ((await saltear.count()) > 0) await saltear.click();
  const contenido = page.getByText("Ver todos los ejercicios", { exact: true });
  await expect(contenido).toBeVisible();
  const signoContenido = await contenido.evaluate((el) => getComputedStyle(el, "::before").content);
  expect(signoContenido).not.toContain("?");
  const flecha = await contenido.evaluate((el) => getComputedStyle(el, "::after").content);
  expect(flecha).not.toBe("none");

  // Mi perfil (Personaje): "¿De dónde sale tu XP?".
  // Un año de sesiones inventadas y una segunda sesión de fuerza el mismo día: así hay XP que explicar.
  await sembrar(page, conDobleSesion(generarAnio()));
  await page.goto("/personaje");
  await page.reload();
  const resumen = page.getByText("¿De dónde sale tu XP?", { exact: true });
  await resumen.scrollIntoViewIfNeeded();
  await expect(resumen).toBeVisible();
  const circulo = () =>
    resumen.evaluate((el) => {
      const e = getComputedStyle(el, "::before");
      return { content: e.content, ancho: e.width, alto: e.height, fondo: e.backgroundColor, borde: e.borderTopColor };
    });
  const cerrado = await circulo();
  expect(cerrado.content).toContain("?");
  expect(cerrado.ancho).toBe("22px");
  expect(cerrado.alto).toBe("22px");
  expect(await resumen.evaluate((el) => getComputedStyle(el, "::after").content)).toBe("none");
  const caja = await resumen.boundingBox();
  expect(caja?.height ?? 0).toBeGreaterThanOrEqual(44);
  await sinScrollHorizontal(page);

  // Teclado: Enter abre y Enter cierra; abierto, el círculo va relleno (otro fondo).
  const detalles = page.locator("details", { has: resumen });
  await resumen.focus();
  await page.keyboard.press("Enter");
  await expect(detalles).toHaveAttribute("open", "");
  const abierto = await circulo();
  expect(abierto.fondo).not.toBe(cerrado.fondo);
  expect(abierto.ancho).toBe("22px");
  await sinScrollHorizontal(page);
  await page.keyboard.press("Enter");
  await expect(detalles).not.toHaveAttribute("open");
  expect((await circulo()).fondo).toBe(cerrado.fondo);
});
