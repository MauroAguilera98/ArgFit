// REQ-F4-18 · TST-F4-166 · TASK-D4-87
// Temporal: escribe las capturas en el registro de la CI para mirarlas. Se borra antes de dejar el PR listo.
import { test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

test("TST-F4-166 capturas", async ({ page }) => {
  await llegarAlPlan(page);
  for (const ruta of ["/", "/sesion"]) {
    await page.goto(ruta);
    const titulo = page.getByRole("heading", { name: /Sesión de hoy/ });
    await titulo.waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [i, nombre] of ["Piernas A", "Cuerpo completo B", "Piernas, glúteos y core pesado"].entries()) {
      await titulo.locator(".titulo-sesion-nombre").evaluate((el, n) => {
        el.textContent = n;
      }, nombre);
      const foto = await page.screenshot({ type: "jpeg", quality: 75 });
      const texto = foto.toString("base64");
      const id = `${ruta === "/" ? "plan" : "previa"}-${i}`;
      for (let d = 0; d < texto.length; d += 4000) console.log(`CAPTURA ${id} ${texto.slice(d, d + 4000)}`);
    }
  }
});
