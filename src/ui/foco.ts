// REQ-F5-16 · TST-F5-042 · TST-F5-043 · TASK-F5-06 · DES-D1-06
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

/** Los controles a los que llega Tab dentro de `contenedor`, en orden: sin los deshabilitados ni los de un `details` cerrado. */
function enfocables(contenedor: HTMLElement): HTMLElement[] {
  return Array.from(contenedor.querySelectorAll<HTMLElement>(ENFOCABLES)).filter((el) => {
    if (el.hasAttribute("disabled")) return false;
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
      if (e.key !== "Tab" || contenedor === null) return;
      const lista = enfocables(contenedor);
      e.preventDefault();
      if (lista.length === 0) return contenedor.focus();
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
