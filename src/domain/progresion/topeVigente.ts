// REQ-F6-02 · TST-F6-110 · TASK-D3-18
// D142 `[SUPUESTO D142]` (DES-D3-03): el tope vigente de los ejercicios por segundos queda en la foto del plan al empezar
// la sesión. Así la subida que dijo la sesión anterior ("el tope del rango sube de 45 a 50 s") es la que usa la siguiente,
// y la cadena avanza 45 → 50 → 55 → 60 → variante, de a una subida por sesión que cumple.
import type { ModoCarga, Sugerencia } from "../tipos";

/**
 * El tope que guarda la foto del plan para un ejercicio al empezar la sesión. Por segundos es el tope sugerido para esta
 * sesión (`segMax`): el de la sesión anterior, +5 s si la sesión anterior cumplió, o bajado por pausa o malas sesiones
 * (D29). Sin sugerencia de segundos, o con reps y kg, el del plan, como siempre. El mínimo del rango no cambia.
 */
export function topeDeLaFoto(modo: ModoCarga, repsMax: number, sugerencia: Pick<Sugerencia, "segMax">): number {
  if (modo !== "segundos" || sugerencia.segMax === null || !Number.isInteger(sugerencia.segMax)) return repsMax;
  return sugerencia.segMax;
}
