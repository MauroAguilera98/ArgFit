// REQ-F1-15 · TST-F1-041 · TST-F1-042 · TASK-F5-06 · DES-D1-06 · TASK-F1-19
// Cambio de pantalla anunciado (DES-D1-06): al cambiar de ruta lleva el foco al `h1` de la pantalla nueva y pone
// "<pantalla> · ArgFit" en el título de la pestaña. Si la pantalla ya enfocó uno de sus campos, no se lo saca. En la
// primera carga solo pone el título. Sin UI: se monta una vez dentro del `Router`.
import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

const NOMBRE_APP = "ArgFit";
/** REQ-F1-15: el foco llega al título en 1 s o menos; pasado ese tiempo se deja de esperar. */
const ESPERA_MS = 1000;

/** Oculto por `hidden` o por `display: none` en él o en un ancestro (así deja `Suspense` la pantalla anterior mientras baja la nueva). */
function oculto(el: Element): boolean {
  for (let n: Element | null = el; n !== null; n = n.parentElement) {
    if (n.hasAttribute("hidden") || (n instanceof HTMLElement && n.style.display === "none")) return true;
  }
  return false;
}

/** El `h1` a la vista: el de una pantalla oculta no cuenta. */
const tituloDeLaPantalla = (): HTMLElement | null =>
  Array.from(document.querySelectorAll<HTMLElement>("main h1")).find((h) => !oculto(h)) ?? null;

export function AnuncioDeRuta() {
  const [ruta] = useLocation();
  const anterior = useRef<string | null>(null);

  useEffect(() => {
    // El foco se mueve solo si la ruta cambió de verdad: ni en la primera carga ni cuando el efecto se repite con la misma.
    let moverFoco = anterior.current !== null && anterior.current !== ruta;
    anterior.current = ruta;
    let observador: MutationObserver | null = null;
    let limite: number | undefined;
    const dejarDeEsperar = () => {
      observador?.disconnect();
      observador = null;
      window.clearTimeout(limite);
    };
    const anunciar = (h1: HTMLElement) => {
      dejarDeEsperar();
      document.title = `${(h1.textContent ?? "").trim()} · ${NOMBRE_APP}`;
      if (!moverFoco) return;
      // La pantalla ya puso el foco en uno de sus campos (p. ej. el buscador): se respeta (TST-F1-042). Un link de la
      // navegación o del encabezado queda fuera de `main`, así que ahí sí se mueve.
      const activo = document.activeElement;
      if (activo !== null && activo !== document.body && activo.closest("main") !== null && !oculto(activo)) return;
      // Un diálogo a la vista (el recorrido que cambia de pantalla, TASK-F1-19) se queda con el foco.
      const dialogos = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
      if (Array.from(dialogos).some((d) => !oculto(d))) return;
      h1.setAttribute("tabindex", "-1");
      h1.focus();
    };

    const ya = tituloDeLaPantalla();
    if (ya !== null) anunciar(ya);
    else {
      // Pantallas que se bajan aparte o esperan sus datos: el título aparece después.
      observador = new MutationObserver(() => {
        const h1 = tituloDeLaPantalla();
        if (h1 !== null) anunciar(h1);
      });
      observador.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "hidden"],
      });
      // Pasado el límite ya no se mueve el foco (la persona pudo seguir con otra cosa), pero se sigue esperando el título
      // para nombrar la pestaña cuando la pantalla llegue.
      limite = window.setTimeout(() => {
        moverFoco = false;
        document.title = NOMBRE_APP;
      }, ESPERA_MS);
    }
    return dejarDeEsperar;
  }, [ruta]);

  return null;
}
