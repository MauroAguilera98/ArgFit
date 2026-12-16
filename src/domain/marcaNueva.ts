// DES-D4-10 · DES-D4-21 · REQ-F10-03 · TASK-D1-09
// Marca nueva (ideas originales que eligió Mauro): una serie de trabajo supera el mejor 1RM estimado (PAR-24) que ese
// ejercicio tenía antes de la sesión. Solo con datos reales: la primera vez que se hace un ejercicio no hay marca que
// superar, y las series de calentamiento, por segundos, sin carga o fuera de rango no cuentan. Funciones puras.
import { unoRmEstimado } from "./evolucion";
import type { Serie } from "./tipos";
import { motivosInvalidos } from "./validacion";

/** El 1RM estimado de una serie que cuenta para las marcas, en centésimas de kg; null si no cuenta. */
function unoRmDeMarca(s: Serie): number | null {
  if (s.calentamiento || motivosInvalidos(s, "kg").length > 0) return null;
  return unoRmEstimado(s, "kg");
}

/**
 * El mejor 1RM estimado de un ejercicio en su historial, sin las series de la sesión `fuera` (la que está en curso), en
 * centésimas de kg. null si no hay ninguna serie que cuente.
 */
export function mejorUnoRm(series: readonly Serie[], ejercicioId: string, fuera?: string): number | null {
  let mejor: number | null = null;
  for (const s of series) {
    if (s.ejercicioId !== ejercicioId || s.sesionId === fuera) continue;
    const v = unoRmDeMarca(s);
    if (v !== null && (mejor === null || v > mejor)) mejor = v;
  }
  return mejor;
}

/**
 * Las series que marcan una marca nueva, en el orden en que se confirmaron: cada marca sube la vara para las que siguen,
 * así repetir el mismo número no vuelve a sellar. Sin marca previa (`previo` null) no hay ninguna.
 */
export function seriesConMarca(series: readonly Serie[], previo: number | null): Set<string> {
  const marcas = new Set<string>();
  if (previo === null) return marcas;
  let vara = previo;
  for (const s of [...series].sort((a, b) => a.confirmadaEn - b.confirmadaEn)) {
    const v = unoRmDeMarca(s);
    if (v !== null && v > vara) {
      marcas.add(s.id);
      vara = v;
    }
  }
  return marcas;
}

/** Los ejercicios de la sesión con al menos una marca nueva, en el orden en que se hicieron. */
export function ejerciciosConMarca(series: readonly Serie[], sesionId: string): string[] {
  const delaSesion = series
    .filter((s) => s.sesionId === sesionId && !s.calentamiento)
    .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
  const ids = [...new Set(delaSesion.map((s) => s.ejercicioId))];
  return ids.filter((id) => {
    const previo = mejorUnoRm(series, id, sesionId);
    const propias = delaSesion.filter((s) => s.ejercicioId === id);
    return seriesConMarca(propias, previo).size > 0;
  });
}
