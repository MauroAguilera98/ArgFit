// REQ-F4-18 · TST-F4-166 · TASK-D4-87 · DES-D4-30
import { expect, type Locator, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

/** El nombre de 30 letras, el tope de un día propio (MAX_NOMBRE_DIA). */
const LARGO = "Piernas, glúteos y core pesado";

/** Escribe otro nombre de rutina en el título ya dibujado y mide sus dos lados y los renglones que ocupa cada uno. */
async function medir(titulo: Locator, nombre: string) {
  return titulo.evaluate((el, texto) => {
    const rotulo = el.querySelector(".titulo-sesion-rotulo") as HTMLElement;
    const lado = el.querySelector(".titulo-sesion-nombre") as HTMLElement;
    lado.textContent = texto;
    const renglones = (e: HTMLElement) => {
      const rango = document.createRange();
      rango.selectNodeContents(e);
      return [...rango.getClientRects()].filter((r) => r.width > 1);
    };
    const caja = el.getBoundingClientRect();
    const izquierda = renglones(rotulo);
    const derecha = renglones(lado);
    return {
      caja: { izquierda: caja.left, derecha: caja.right },
      rotulo: {
        izquierda: izquierda[0]?.left ?? 0,
        derecha: izquierda[0]?.right ?? 0,
        abajo: izquierda[0]?.bottom ?? 0,
      },
      nombre: {
        izquierda: Math.min(...derecha.map((r) => r.left)),
        derecha: Math.max(...derecha.map((r) => r.right)),
        arriba: derecha[0]?.top ?? 0,
        renglones: derecha.length,
      },
      desborda: document.documentElement.scrollWidth > window.innerWidth,
    };
  }, nombre);
}

test("TST-F4-166 a 360 px, 'Sesión de hoy' queda a la izquierda y el nombre de la rutina en la punta derecha del mismo renglón, en el plan y en la vista previa", async ({
  page,
}) => {
  await llegarAlPlan(page);
  for (const ruta of ["/", "/sesion"]) {
    await page.goto(ruta);
    const titulo = page.getByRole("heading", { name: /Sesión de hoy/ });
    await expect(titulo).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const nombre of ["Piernas A", "Cuerpo completo B", LARGO]) {
      const m = await medir(titulo, nombre);
      expect(m.rotulo.izquierda - m.caja.izquierda).toBeLessThanOrEqual(1);
      expect(Math.abs(m.caja.derecha - m.nombre.derecha)).toBeLessThanOrEqual(2);
      // El primer renglón del nombre arranca a la altura del rótulo, no debajo, y no se le encima.
      expect(m.nombre.arriba).toBeLessThan(m.rotulo.abajo);
      expect(m.nombre.izquierda).toBeGreaterThanOrEqual(m.rotulo.derecha);
      if (nombre !== LARGO) expect(m.nombre.renglones).toBe(1);
      expect(m.desborda).toBe(false);
    }
  }
});
