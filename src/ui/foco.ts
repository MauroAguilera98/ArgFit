// REQ-F5-16 · TST-F5-042 · TST-F5-043 · TASK-F5-06 · DES-D1-06 · TASK-F1-19
// Foco atrapado en un diálogo modal (DES-D1-06): mientras está activo, Tab y Mayús + Tab ciclan entre los controles
// habilitados del contenedor; al desactivarse devuelve el foco a lo que estaba enfocado al activarse. No mueve el foco al
// activarse: eso lo decide quien lo usa.
import { type RefObject, useEffect } from "react";

const ENFOCABLES = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/** Oculto por `hidden`, `inert` o `display: none` en él o en un ancestro: no recibe el foco. */
export function oculto(el: Element): boolean {
  for (let n: Element | null = el; n !== null; n = n.parentElement) {
    if (n.hasAttribute("hidden") || n.hasAttribute("inert")) return true;
    if (n instanceof HTMLElement && n.style.display === "none") return true;
  }
  return false;
}

/** Los controles a los que llega Tab dentro de `contenedor`, en orden: sin los deshabilitados, los ocultos ni los de un `details` cerrado. */
function enfocables(contenedor: HTMLElement): HTMLElement[] {
  return Array.from(contenedor.querySelectorAll<HTMLElement>(ENFOCABLES)).filter((el) => {
    if (el.hasAttribute("disabled") || oculto(el)) return false;
    const plegado = el.closest("details:not([open])");
    // Dentro de un `details` cerrado solo se llega a su propio `summary`.
    return plegado === null || (el.tagName === "SUMMARY" && el.parentElement === plegado);
  });
}

export function useFocoAtrapado(ref: RefObject<HTMLElement | null>, activo: boolean): void {
  useEffect(() => {
    if (!activo) return;
    const previo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const alTeclear = (e: KeyboardEvent) => {
      const contenedor = ref.current;
      // Un diálogo que quedó oculto (su sección no está a la vista) no atrapa nada: Tab sigue su camino normal.
      if (e.key !== "Tab" || contenedor === null || oculto(contenedor)) return;
      const lista = enfocables(contenedor);
      e.preventDefault();
      if (lista.length === 0) {
        contenedor.focus();
        return;
      }
      const actual = document.activeElement;
      const i = actual instanceof HTMLElement ? lista.indexOf(actual) : -1;
      // Afuera o en el contenedor mismo: Tab va al primero y Mayús + Tab al último.
      const siguiente =
        i === -1 ? (e.shiftKey ? lista.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + lista.length) % lista.length;
      lista[siguiente]?.focus();
    };
    document.addEventListener("keydown", alTeclear, true);
    return () => {
      document.removeEventListener("keydown", alTeclear, true);
      if (previo?.isConnected && !previo.hasAttribute("disabled")) previo.focus();
    };
  }, [ref, activo]);
}
