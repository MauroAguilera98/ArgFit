// REQ-F6-02 · REQ-F6-14 · TST-F6-196 · TST-F6-197 · TST-F6-198 · TST-F6-199 · TST-F6-200 · TASK-D3-32 · DES-D3-03
// Un ejercicio que va en dos días con repeticiones distintas (3 a 6 y 10 a 15) lleva un peso y un avance por rango (D160).
// Funciones puras.
import type { Centesimas, ContextoCarga, EjercicioCarga, RangoReps, Serie, Sesion } from "../tipos";
import { cargaPara } from "../unoRm";
import { RANGOS } from "../validacion";
import { bajarAlPaso } from "./topes";

type Historial = { sesiones: readonly Sesion[]; series: readonly Serie[] };

const mismo = (a: RangoReps, b: RangoReps): boolean => a.repsMin === b.repsMin && a.repsMax === b.repsMax;

/** El id con que el historial de los otros rangos entra a las reglas: otro ejercicio del mismo patrón. */
const idDeOtroRango = (id: string): string => `${id}#otro-rango`;

export type HistorialPorRango = {
  /** Las sesiones de los otros rangos llevan el ejercicio con otro id: frenan por dolor y cuentan para el patrón, nada más. */
  historial: Historial;
  patrones: Record<string, string>;
  /** Solo las sesiones de los otros rangos, tal como se guardaron. */
  otros: Historial;
};

/**
 * Separa el historial del ejercicio según el rango que tenía en la foto de cada sesión. `null` si no hay nada que separar: por
 * segundos (tiene un solo tope, D142), sin rutina, como alternativa por dolor o con un solo rango en la rutina. Una sesión con un
 * rango que la rutina ya no tiene, o sin el ejercicio en la foto, cuenta para todos, como siempre.
 */
export function separarPorRango(
  ejercicio: EjercicioCarga,
  historial: Historial,
  contexto: ContextoCarga,
): HistorialPorRango | null {
  const { rutina, otrosRangos = [] } = contexto;
  if (ejercicio.modo === "segundos" || rutina === null || contexto.rutinaPropia === false) return null;
  const distintos = otrosRangos.filter((r) => !mismo(r, rutina));
  if (distintos.length === 0) return null;
  const deOtro = new Set(
    historial.sesiones
      .filter((s) => {
        const suyas = s.fotoPlan.filter((e) => e.ejercicioId === ejercicio.id);
        return suyas.length > 0 && suyas.every((e) => distintos.some((r) => mismo(e, r)));
      })
      .map((s) => s.id),
  );
  if (deOtro.size === 0) return null;
  const otroId = idDeOtroRango(ejercicio.id);
  const conOtroId = <T extends { ejercicioId: string }>(x: T): T =>
    x.ejercicioId === ejercicio.id ? { ...x, ejercicioId: otroId } : x;
  return {
    historial: {
      sesiones: historial.sesiones.map((s) => (deOtro.has(s.id) ? { ...s, fotoPlan: s.fotoPlan.map(conOtroId) } : s)),
      series: historial.series.map((s) => (deOtro.has(s.sesionId) ? conOtroId(s) : s)),
    },
    patrones: { ...contexto.patrones, [otroId]: ejercicio.patron },
    otros: {
      sesiones: historial.sesiones.filter((s) => deOtro.has(s.id)),
      series: historial.series.filter((s) => deOtro.has(s.sesionId)),
    },
  };
}

/** Reserva que pide la primera vez (PAR-59), y tope de repeticiones que cuentan: con más, la cuenta exagera. `[SUPUESTO D160]` */
const RIR_PRIMERA_VEZ = 3;
const REPS_CONFIABLES = 15;

/**
 * El peso para empezar un rango, sacado del otro: con `hechas` repeticiones (las de reserva incluidas) a `carga`, el que deja llegar
 * a `repsMax` con 3 en reserva. La misma fórmula del 1RM (PAR-24), hacia abajo al paso y nunca menos que la carga mínima.
 */
export function cargaDeOtroRango(
  ejercicio: EjercicioCarga,
  carga: Centesimas,
  hechas: number,
  repsMax: number,
): Centesimas {
  const reps = Math.max(1, Math.min(REPS_CONFIABLES, hechas));
  const estimada = cargaPara(carga, reps, repsMax + RIR_PRIMERA_VEZ);
  return Math.min(RANGOS.cargaMax, Math.max(ejercicio.cargaMinima, bajarAlPaso(estimada, ejercicio.paso)));
}
