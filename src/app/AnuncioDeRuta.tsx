// REQ-F1-15 · TST-F1-039 · TST-F1-040 · TASK-F5-06 · DES-D1-06
// Cambio de pantalla anunciado (DES-D1-06): al cambiar de ruta lleva el foco al `h1` de la pantalla nueva y pone
// "<pantalla> · ArgFit" en el título de la pestaña. Si la pantalla ya enfocó uno de sus campos, no se lo saca. En la
// primera carga solo pone el título. Sin UI: se monta una vez dentro del `Router`.
import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

const NOMBRE_APP = "ArgFit";
/** REQ-F1-15: el foco llega al título en 1 s o menos; pasado ese tiempo se deja de esperar. */
const ESPERA_MS = 1000;

const tituloDeLaPantalla = (): HTMLElement | null => document.querySelector<HTMLElement>("main h1");

export function AnuncioDeRuta() {
  const [ruta] = useLocation();
  const primeraCarga = useRef(true);

  useEffect(() => {
    // `ruta` es la dependencia: el efecto corre en cada cambio de pantalla.
    void ruta;
    const moverFoco = !primeraCarga.current;
    primeraCarga.current = false;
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
      // La pantalla ya puso el foco en uno de sus campos (p. ej. el buscador): se respeta (TST-F1-040). Un link de la
      // navegación o del encabezado queda fuera de `main`, así que ahí sí se mueve.
      const activo = document.activeElement;
      if (activo !== null && activo !== document.body && activo.closest("main") !== null) return;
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
      observador.observe(document.body, { childList: true, subtree: true });
      limite = window.setTimeout(() => {
        dejarDeEsperar();
        document.title = NOMBRE_APP;
      }, ESPERA_MS);
    }
    return dejarDeEsperar;
  }, [ruta]);

  return null;
}
