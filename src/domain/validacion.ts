// REQ-F6-16 · TST-F6-042 · TST-F6-043 · TST-F6-039 · TASK-D3-04
// Rangos válidos de entrada (PAR-40) y reloj atrasado (REQ-F6-16). Funciones puras.
import { diaLogico } from "./tiempo";
import type { DiaLogico, Instante, ModoCarga, Serie } from "./tipos";

/** PAR-40. La carga va en centésimas de kg (0 a 500 kg). */
export const RANGOS = {
  cargaMax: 50_000,
  repsMin: 1,
  repsMax: 100,
  rirMin: 0,
  rirMax: 5,
  planchaMax: 600,
} as const;

const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);

/** Por qué una serie queda fuera de PAR-40 (vacío si es válida). Solo mira lo que entra en el cálculo de la carga. */
export function motivosInvalidos(s: Serie, modo: ModoCarga): string[] {
  const motivos: string[] = [];
  if (!entero(s.carga) || s.carga < 0 || s.carga > RANGOS.cargaMax) motivos.push("carga");
  if (modo === "segundos") {
    if (!entero(s.segundos) || s.segundos < 0 || s.segundos > RANGOS.planchaMax) motivos.push("segundos");
  } else if (!entero(s.reps) || s.reps < RANGOS.repsMin || s.reps > RANGOS.repsMax) {
    motivos.push("reps");
  }
  if (s.rir !== null && (!entero(s.rir) || s.rir < RANGOS.rirMin || s.rir > RANGOS.rirMax)) motivos.push("rir");
  return motivos;
}

/** Separa las series que sirven para calcular de las que quedan marcadas para revisión (sus ids, en orden). */
export function separarSeries(series: readonly Serie[], modo: ModoCarga): { validas: Serie[]; marcadas: string[] } {
  const validas: Serie[] = [];
  const marcadas: string[] = [];
  for (const s of series) {
    if (motivosInvalidos(s, modo).length === 0) validas.push(s);
    else marcadas.push(s.id);
  }
  return { validas, marcadas: marcadas.sort() };
}

/** Carga escrita a mano en kg: vacía, NaN o fuera de 0–500 no se puede confirmar (la UI pide la carga). */
export function validarCargaEscrita(carga: number | null | undefined): { ok: true } | { ok: false; motivo: string } {
  if (typeof carga !== "number" || !Number.isFinite(carga)) return { ok: false, motivo: "Falta la carga." };
  if (carga < 0 || carga * 100 > RANGOS.cargaMax + 1e-6) return { ok: false, motivo: "La carga va de 0 a 500 kg." };
  return { ok: true };
}

/** Reloj atrasado: el día lógico de `ahora` es anterior al de la última sesión registrada (DES-D2-07). */
export function relojAtrasado(ahora: Instante, ultimoDia: DiaLogico | null): boolean {
  return ultimoDia !== null && diaLogico(ahora) < ultimoDia;
}
