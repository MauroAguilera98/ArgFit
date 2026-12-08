// REQ-F1-10 · TST-F1-069 · TASK-D4-46 · DES-D4-33 · TASK-D4-52
import { expect, type Locator, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

type Caja = { x: number; y: number; ancho: number; alto: number };

/** Cajas de los hijos de una fila, sin la leyenda de un fieldset. */
async function cajas(fila: Locator): Promise<Caja[]> {
  return fila.evaluate((el) =>
    [...el.children]
      .filter((h) => h.tagName !== "LEGEND")
      .map((h) => {
        const r = h.getBoundingClientRect();
        return { x: r.x, y: r.y, ancho: r.width, alto: r.height };
      }),
  );
}

/** Mismo ancho, misma separación entre columnas y filas, y las filas de abajo alineadas con las columnas de arriba. */
async function esPareja(fila: Locator): Promise<void> {
  const c = await cajas(fila);
  expect(c.length).toBeGreaterThan(1);
  const ancho = c[0]?.ancho ?? 0;
  for (const x of c) expect(Math.abs(x.ancho - ancho)).toBeLessThanOrEqual(1);
  mismaSeparacion(c, ancho);
}

/** Una sola fila con la misma separación entre botones, sin que ninguno pase a un segundo renglón. */
async function unaFilaPareja(fila: Locator): Promise<void> {
  const c = await cajas(fila);
  expect(c.length).toBeGreaterThan(1);
  expect(new Set(c.map((x) => Math.round(x.y))).size).toBe(1);
  const alto = c[0]?.alto ?? 0;
  for (const x of c) expect(Math.abs(x.alto - alto)).toBeLessThanOrEqual(1);
  expect(alto).toBeLessThan(56); // un renglón: ningún texto partido en dos
  const huecos = c.slice(1).map((x, i) => x.x - ((c[i]?.x ?? 0) + (c[i]?.ancho ?? 0)));
  for (const h of huecos) expect(Math.abs(h - (huecos[0] ?? 0))).toBeLessThanOrEqual(1);
  for (const h of huecos) expect(h).toBeGreaterThanOrEqual(8);
}

function mismaSeparacion(c: Caja[], ancho: number): void {
  const filas = [...new Set(c.map((x) => Math.round(x.y)))].sort((a, b) => a - b);
  const columnas = [...new Set(c.map((x) => Math.round(x.x)))].sort((a, b) => a - b);
  const huecos: number[] = [];
  for (let i = 1; i < columnas.length; i++) huecos.push((columnas[i] ?? 0) - (columnas[i - 1] ?? 0) - ancho);
  for (const y of filas) {
    const enFila = c.filter((x) => Math.round(x.y) === y);
    for (const x of enFila) expect(columnas).toContain(Math.round(x.x));
  }
  for (const h of huecos) expect(Math.abs(h - (huecos[0] ?? 0))).toBeLessThanOrEqual(1);
  for (const h of huecos) expect(h).toBeGreaterThanOrEqual(8);
  for (const x of c) expect(x.alto).toBeGreaterThanOrEqual(44);
  // Sin ninguno suelto que se estire a todo el ancho mientras los demás comparten fila.
  if (filas.length > 1) expect(columnas.length).toBeGreaterThan(1);
}

async function ir(page: Page, enlace: string) {
  await page.getByRole("link", { name: enlace }).first().click();
}

test("TST-F1-069 las filas de botones de una misma elección tienen el mismo ancho y la misma separación en 360 px", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await unaFilaPareja(page.getByRole("navigation", { name: "Secciones del plan" }));

  await ir(page, "Evolución");
  await expect(page.getByRole("heading", { name: "Tu evolución" })).toBeVisible();
  await esPareja(page.getByRole("navigation", { name: "Qué ver" }));

  await ir(page, "Mi perfil");
  await esPareja(page.getByRole("navigation", { name: "Secciones de Mi perfil" }));

  await ir(page, "Biblioteca");
  await esPareja(page.getByRole("group", { name: "Tipo" }));

  await page.goto("/semana");
  await esPareja(page.getByRole("group", { name: "Empieza" }));

  // En la ficha, "−", el campo del salto de peso y "+" quedan en la misma fila, con la misma separación.
  await page.goto("/biblioteca/EJ-001");
  // "Salto de peso" arranca plegado (DES-D4-35).
  await page.getByRole("button", { name: /^Salto de peso ·/ }).click();
  const controles = [
    page.getByRole("button", { name: "Bajar el salto de peso" }),
    page.getByLabel("Salto de peso (kg)"),
    page.getByRole("button", { name: "Subir el salto de peso" }),
  ];
  const c: Caja[] = [];
  for (const l of controles) {
    const b = await l.boundingBox();
    if (b === null) throw new Error("control sin caja");
    c.push({ x: b.x, y: b.y, ancho: b.width, alto: b.height });
  }
  const centro = (x: Caja) => x.y + x.alto / 2;
  for (const x of c) expect(Math.abs(centro(x) - centro(c[0] as Caja))).toBeLessThanOrEqual(2);
  const huecos = c.slice(1).map((x, i) => x.x - ((c[i]?.x ?? 0) + (c[i]?.ancho ?? 0)));
  for (const h of huecos) expect(Math.abs(h - (huecos[0] ?? 0))).toBeLessThanOrEqual(1);
  for (const h of huecos) expect(h).toBeGreaterThanOrEqual(8);
});
