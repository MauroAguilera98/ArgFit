// REQ-F7-16 · TST-F7-046 · DES-D4-21 · TASK-D1-09
// Un número que cuenta hacia arriba hasta su valor al aparecer (ideas originales, 2026-12-11: la XP del resumen de cierre se
// "carga"). Es solo dibujo: quien lo usa anuncia el valor final aparte. Con "reducir movimiento", o sin `matchMedia` ni
// `requestAnimationFrame` (pruebas), devuelve el valor final desde el principio.

import { useEffect, useState } from "react";

/** Duración de la cuenta en milisegundos. */
export const DURACION_CUENTA = 700;

function conMovimiento(): boolean {
  const ventana = globalThis as { matchMedia?: (q: string) => { matches: boolean }; requestAnimationFrame?: unknown };
  if (typeof ventana.matchMedia !== "function" || typeof ventana.requestAnimationFrame !== "function") return false;
  return !ventana.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** El valor que se dibuja en cada cuadro: de 0 a `final` con salida suave; enteros. */
export function useCuenta(final: number): number {
  const [valor, setValor] = useState(() => (conMovimiento() && final > 0 ? 0 : final));
  useEffect(() => {
    if (!conMovimiento() || final <= 0) {
      setValor(final);
      return;
    }
    let cuadro = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const avance = Math.min(1, (t - inicio) / DURACION_CUENTA);
      const suave = 1 - (1 - avance) ** 3;
      setValor(Math.round(final * suave));
      if (avance < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [final]);
  return valor;
}
