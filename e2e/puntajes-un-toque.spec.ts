// REQ-F3-01 · REQ-F3-02 · TST-F3-025 · TASK-F3-04
// Bug del grupo de prueba (Mauro, 2026-12-11): en el chequeo de postura, marcar un puntaje a veces pedía un toque y a veces dos.
// Entre tarjeta y tarjeta quedaba un hueco de 8 px que no era de ningún botón: un toque que caía ahí (o en el borde, con el
// botón corrido 1 px al apretarlo) no marcaba nada. Con el dedo en el teléfono (Pixel 7, táctil), cada toque sobre la columna
// de puntajes marca uno, también entre dos tarjetas y en sus bordes.
import { expect, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

async function cajasDePuntajes(page: Page) {
  const puntajes = page.locator(".medicion-puntaje");
  const n = await puntajes.count();
  expect(n).toBeGreaterThanOrEqual(2);
  await puntajes.last().scrollIntoViewIfNeeded();
  await puntajes.first().scrollIntoViewIfNeeded();
  const cajas = [];
  for (let i = 0; i < n; i++) {
    const caja = await puntajes.nth(i).boundingBox();
    if (caja === null) throw new Error(`Sin caja para el puntaje ${i}`);
    cajas.push(caja);
  }
  return { puntajes, cajas };
}

async function elegidos(page: Page): Promise<number[]> {
  return page
    .locator(".medicion-puntaje")
    .evaluateAll((botones) => botones.flatMap((b, i) => (b.getAttribute("aria-pressed") === "true" ? [i] : [])));
}

for (const caso of [
  { nombre: "el chequeo de postura", boton: "Hacer el chequeo de postura" },
  { nombre: "el test de movilidad", boton: "Hacer el test de movilidad" },
]) {
  test(`TST-F3-025 en ${caso.nombre}, un solo toque marca el puntaje aunque caiga entre dos tarjetas o en su borde`, async ({
    page,
  }) => {
    await llegarAlPlan(page);
    await page.goto("/evaluacion");
    await page.getByRole("button", { name: caso.boton }).click();
    await expect(page.getByText(/^Medición 1 de/)).toBeVisible();
    const { cajas } = await cajasDePuntajes(page);
    const x = cajas[0].x + cajas[0].width / 2;

    // Entre dos tarjetas: el toque marca una de las dos, nunca ninguna.
    for (let i = 0; i + 1 < cajas.length; i++) {
      const y = (cajas[i].y + cajas[i].height + cajas[i + 1].y) / 2;
      await page.touchscreen.tap(x, y);
      const marcado = await elegidos(page);
      expect(marcado, `toque entre el puntaje ${i} y el ${i + 1}`).toHaveLength(1);
      expect([i, i + 1]).toContain(marcado[0]);
    }

    // En el borde de arriba y en el de abajo de cada tarjeta: marca esa tarjeta con un toque.
    for (let i = 0; i < cajas.length; i++) {
      for (const y of [cajas[i].y + 1, cajas[i].y + cajas[i].height - 1]) {
        await page.touchscreen.tap(x, y);
        expect(await elegidos(page), `toque en el borde del puntaje ${i}`).toEqual([i]);
      }
    }
  });
}
