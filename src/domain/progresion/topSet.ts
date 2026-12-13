// REQ-F6-01 · REQ-F6-03 · TST-F6-091 · TST-F6-092 · TST-F6-093 · TST-F6-094 · TST-F6-098 · TASK-D3-17
// D141: qué sugerencia le toca a cada serie de un ejercicio. Con series de distinta carga en la última sesión, las series
// del top set (las más pesadas, en el orden del plan) usan la sugerencia del top set y las demás, la de las livianas.
// Módulo chico y sin dependencias: lo usa la pantalla de la sesión para la precarga, las aproximaciones y el aviso.
import type { Centesimas, Sugerencia } from "../tipos";

/** La serie `numero` (desde 1, en el orden del plan) es del top set de la última sesión (D141). */
export function esSerieTop(s: Sugerencia, numero: number): boolean {
  return s.topSet?.series.includes(numero) === true;
}

/** Carga sugerida para la serie `numero`: la del top set en sus series y la de las livianas en las demás. */
export function cargaDeSerie(s: Sugerencia, numero: number): Centesimas | null {
  return s.topSet !== undefined && esSerieTop(s, numero) ? s.topSet.carga : s.carga;
}

/** Tope semanal para avisar en la serie `numero` (REQ-F6-03): el del top set en sus series y el de las livianas en las demás. */
export function topeSemanaDeSerie(s: Sugerencia, numero: number): Centesimas | null {
  return s.topSet !== undefined && esSerieTop(s, numero) ? s.topSet.topeSemana : s.topeSemana;
}
