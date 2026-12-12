// REQ-F7-06 · REQ-F10-03 · TST-F7-052 · TST-F7-053 · TASK-F7-06 · DES-D3-02
// 1RM estimado (PAR-24): la única fórmula de la app. Epley con las repeticiones en reserva: 1RM = carga × (30 + reps +
// RIR) ÷ 30, con 1 a 10 repeticiones efectivas (reps + RIR). Sin RIR anotado cuenta 0, igual que una serie al fallo.
// [SUPUESTO] la fórmula, el tope de 10 repeticiones efectivas y que las marcas del test se estimen con RIR 0.
// La usan Fuerza (sin redondear), Evolución, la planilla, la marca nueva (`unoRmEstimado`) y las marcas del test.

/** Tope de repeticiones efectivas (reps + RIR) para estimar el 1RM: arriba de 10, la fórmula es poco precisa. */
export const REPS_EFECTIVAS_MAX = 10;

/** Repeticiones efectivas de una serie: reps + RIR (sin RIR, 0); null si no sirven para estimar el 1RM. */
export function repsEfectivas(reps: number | null, rir: number | null): number | null {
  if (reps === null || !Number.isInteger(reps) || reps < 1) return null;
  if (rir !== null && (!Number.isInteger(rir) || rir < 0)) return null;
  const efectivas = reps + (rir ?? 0);
  return efectivas > REPS_EFECTIVAS_MAX ? null : efectivas;
}

/**
 * 1RM estimado en la misma unidad que la carga, sin redondear: carga × (30 + reps + RIR) ÷ 30. null si la carga no es
 * mayor que 0 o las repeticiones efectivas no van de 1 a 10.
 */
export function unoRm(carga: number, reps: number | null, rir: number | null): number | null {
  if (!Number.isFinite(carga) || carga <= 0) return null;
  const efectivas = repsEfectivas(reps, rir);
  return efectivas === null ? null : (carga * (30 + efectivas)) / 30;
}
