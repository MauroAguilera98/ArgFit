// REQ-F6-02 · TST-F6-110 · TST-F6-114 · TST-F6-118 · TST-F6-120 · TASK-D3-18
// D142 `[SUPUESTO D142]` (DES-D3-03): el tope vigente de los ejercicios por segundos queda en la foto del plan al empezar
// la sesión. Así la subida que dijo la sesión anterior ("el tope del rango sube de 45 a 50 s") es la que usa la siguiente,
// y la cadena avanza 45 → 50 → 55 → 60 → variante, de a una subida por sesión que cumple.
import type { ModoCarga, Sesion, Sugerencia } from "../tipos";

/**
 * D142 (REQ-F4-03): lo más que admite una rutina en un ejercicio por segundos (1 a 600 s). Es también el rango de un
 * objetivo por segundos guardado con la sesión (`objetivosAlternativa`), al elegirlo y al importarlo: un tope que la rutina
 * admite nunca deja de poder guardarse.
 */
export const SEGUNDOS_MAX_RUTINA = 600;

/**
 * El tope que guarda la foto del plan para un ejercicio al empezar la sesión. Por segundos es el tope sugerido para esta
 * sesión (`segMax`): el de la sesión anterior, +5 s si la sesión anterior cumplió, o bajado por pausa o malas sesiones
 * (D29). Sin sugerencia de segundos, o con reps y kg, el del plan, como siempre. El mínimo del rango no cambia.
 */
export function topeDeLaFoto(modo: ModoCarga, repsMax: number, sugerencia: Pick<Sugerencia, "segMax">): number {
  if (modo !== "segundos" || sugerencia.segMax === null || !Number.isInteger(sugerencia.segMax)) return repsMax;
  return sugerencia.segMax;
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): el rango que guarda la foto del plan. Por segundos el tope es el vigente
 * (`topeDeLaFoto`) y el mínimo nunca pasa de ese tope: el mismo ejercicio en otro día con un mínimo más alto (40 a 50 s
 * con el tope en 35) guarda 35 a 35, porque una bajada nunca baja del mínimo y con 40 de mínimo subía el tope a 40. Con
 * reps o kg, el rango del plan.
 */
export function rangoDeLaFoto(
  modo: ModoCarga,
  plan: { repsMin: number; repsMax: number },
  sugerencia: Pick<Sugerencia, "segMax">,
): { repsMin: number; repsMax: number } {
  if (modo !== "segundos") return { repsMin: plan.repsMin, repsMax: plan.repsMax };
  const repsMax = topeDeLaFoto(modo, plan.repsMax, sugerencia);
  return { repsMin: Math.min(plan.repsMin, repsMax), repsMax };
}

type Rango = { repsMin: number; repsMax: number };

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): un solo objetivo por segundos por ejercicio en la sesión. Si ya había uno fijado (el
 * de la foto, si el ejercicio está en el plan, o el de una elección anterior como alternativa) y el nuevo es distinto,
 * queda el menor: la opción que sube menos. El mínimo nunca pasa del tope.
 */
export function objetivoComun(...rangos: readonly (Rango | null | undefined)[]): Rango | null {
  let menor: Rango | null = null;
  for (const r of rangos) if (r != null && (menor === null || r.repsMax < menor.repsMax)) menor = r;
  return menor === null ? null : { repsMin: Math.min(menor.repsMin, menor.repsMax), repsMax: menor.repsMax };
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F5-01): el objetivo mostrado de cada ejercicio por segundos de una sesión (ejercicioId →
 * segundos): el menor entre su tope en la foto del plan y el guardado al elegirlo como alternativa. Es lo que muestra el
 * detalle del día mientras la sesión de hoy está en curso o después de terminarla, no el tope de una sesión nueva.
 */
export function objetivosDeLaSesion(
  sesion: Pick<Sesion, "fotoPlan" | "objetivosAlternativa">,
  porSegundos: (ejercicioId: string) => boolean,
): Record<string, number> {
  const objetivos: Record<string, number> = {};
  const fijar = (id: string, tope: number) => {
    if (!porSegundos(id)) return;
    const previo = objetivos[id];
    objetivos[id] = previo === undefined ? tope : Math.min(previo, tope);
  };
  for (const f of sesion.fotoPlan) fijar(f.ejercicioId, f.repsMax);
  for (const o of sesion.objetivosAlternativa ?? []) fijar(o.ejercicioId, o.repsMax);
  return objetivos;
}
