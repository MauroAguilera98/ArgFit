// REQ-F4-38 · TST-F4-154 · TST-F4-155 · TST-F4-157 · TASK-F4-34
// Las preguntas del creador van de a una por tarjeta (REQ-F4-38): los e2e que tocan una pregunta llegan a su tarjeta con
// las flechas, como haría la persona.
import { expect, type Page } from "@playwright/test";

export const PREGUNTA_DONDE = "¿Dónde vas a hacer esta rutina?";
export const PREGUNTA_REFUERZO = "¿Querés sumar un refuerzo de postura?";
export const PREGUNTA_EMPEZAR = "¿Cómo querés empezar?";
export const RESPUESTAS = "Tus respuestas";

/** Va hasta la tarjeta de `pregunta`: primero hacia atrás y, si no estaba, hacia adelante. */
export async function irAPregunta(page: Page, pregunta: string): Promise<void> {
  const aLaVista = page.locator(".preguntas-pregunta");
  await expect(aLaVista).toBeVisible();
  for (const flecha of ["Anterior", "Siguiente"]) {
    for (let i = 0; i < 6; i++) {
      if ((await aLaVista.textContent()) === pregunta) return;
      const boton = page.getByRole("button", { name: flecha, exact: true });
      if ((await boton.count()) === 0) break;
      await boton.click();
    }
  }
  await expect(aLaVista).toHaveText(pregunta);
}
