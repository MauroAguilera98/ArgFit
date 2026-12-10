// REQ-F3-03 · TST-F3-007 · TASK-D4-74
// DES-D4-50: con la plancha en curso, "Paré" (fijo, de la mitad de la pantalla hasta la barra de pestañas) no tapa el
// tiempo ni "Me duele la zona lumbar". La persona toca "Empezar" desde la mitad de abajo de la pantalla y ya está en
// posición: no puede scrollear, así que los dos tienen que quedar a la vista por encima de "Paré" sin moverse.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

const caja = async (l: Locator) => {
  const c = await l.boundingBox();
  if (c === null) throw new Error("Sin caja");
  return c;
};

async function llegarALaPlancha(page: Page) {
  await llegarAlPlan(page);
  await page.goto("/evaluacion");
  await page.getByRole("button", { name: "Hacer la prueba de resistencia" }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByRole("heading", { name: "Plancha" })).toBeVisible();
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 360, height: 740 },
  { width: 1024, height: 768 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test("TST-F3-007 al tocar 'Empezar' desde la mitad de abajo, el tiempo y 'Me duele la zona lumbar' quedan arriba de 'Paré'", async ({
      page,
    }) => {
      await llegarALaPlancha(page);
      const empezar = page.getByRole("button", { name: "Empezar" });
      // Bajar lo justo para que "Empezar" quede en la mitad de abajo de la ventana (a tres cuartos del alto).
      const c = await caja(empezar);
      await page.evaluate((dy) => window.scrollBy(0, dy), c.y + c.height / 2 - viewport.height * 0.75);
      const ce = await caja(empezar);
      expect(ce.y).toBeGreaterThan(viewport.height / 2);
      expect(ce.y + ce.height).toBeLessThanOrEqual(viewport.height);
      await empezar.click();

      const pare = page.getByRole("button", { name: "Paré" });
      await expect(pare).toBeVisible();
      const tope = (await caja(pare)).y;
      const abajoDelEncabezado = await page
        .locator("header.encabezado")
        .evaluate((el) => el.getBoundingClientRect().bottom);
      for (const l of [page.getByRole("timer"), page.getByRole("button", { name: "Me duele la zona lumbar" })]) {
        const b = await caja(l);
        expect(b.y).toBeGreaterThanOrEqual(abajoDelEncabezado);
        expect(b.y + b.height).toBeLessThanOrEqual(tope);
        expect(b.y + b.height).toBeLessThanOrEqual(viewport.height);
      }
      // El foco no queda en un botón: un Enter no corta la plancha.
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BUTTON");
      await page.keyboard.press("Enter");
      await expect(pare).toBeVisible();
    });
  });
}
