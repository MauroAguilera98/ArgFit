// REQ-F4-38 · TST-F4-154 · TST-F4-155 · TST-F4-157 · TASK-F4-34
// Solo para tests: lleva el creador a la tarjeta de una pregunta con las flechas, como haría la persona, para que los
// tests de cada pregunta (lugar, refuerzo, división, al azar) sigan probando lo suyo sin repetir la navegación.
import { fireEvent, screen } from "@testing-library/react";

export const PREGUNTA_DONDE = "¿Dónde vas a hacer esta rutina?";
export const PREGUNTA_REFUERZO = "¿Querés sumar un refuerzo de postura?";
export const PREGUNTA_EMPEZAR = "¿Cómo querés empezar?";
export const RESPUESTAS = "Tus respuestas";

const aLaVista = () => document.querySelector(".preguntas-pregunta")?.textContent ?? "";

/** Va hasta la tarjeta de `pregunta`: primero hacia atrás y, si no estaba, hacia adelante. Falla si no llega. */
export function irAPregunta(pregunta: string): void {
  for (const flecha of ["Anterior", "Siguiente"]) {
    for (let i = 0; i < 6 && aLaVista() !== pregunta; i++) {
      const boton = screen.queryByRole("button", { name: flecha });
      if (boton === null) break;
      fireEvent.click(boton);
    }
    if (aLaVista() === pregunta) return;
  }
  throw new Error(`No se llega a la tarjeta "${pregunta}"; a la vista está "${aLaVista()}"`);
}
