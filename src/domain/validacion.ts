// REQ-F5-27 · TST-F5-115 · TST-F5-120 · TASK-F5-25
// REQ-F6-16 · TST-F6-042 · TST-F6-043 · TST-F6-039 · TASK-D3-04
// Rangos válidos de entrada (PAR-40) y reloj atrasado (REQ-F6-16). Funciones puras.
import type { Instante, ModoCarga, RepsPorLado, Serie } from "./tipos";

/** PAR-40. La carga va en centésimas de kg (0 a 500 kg). */
export const RANGOS = {
  cargaMax: 50_000,
  repsMin: 1,
  repsMax: 100,
  rirMin: 0,
  rirMax: 5,
  planchaMax: 600,
  dolorMin: 0,
  dolorMax: 10,
  pesoMin: 30,
  pesoMax: 250,
  /** Paso de la carga escrita, en kg. */
  pasoKg: 0.25,
} as const;

const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);

/** Dolor válido: entero de 0 a 10 (PAR-40). Cualquier otra cosa se trata como corte en el freno por dolor. */
export const dolorValido = (d: unknown): d is number => entero(d) && d >= RANGOS.dolorMin && d <= RANGOS.dolorMax;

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
  if (!dolorValido(s.dolor)) motivos.push("dolor");
  if (s.porLado !== undefined && !ladosCoherentes(s, modo)) motivos.push("porLado");
  return motivos;
}

/** Una cantidad de repeticiones de un lado dentro de PAR-40 (1 a 100). */
export const repsDeLadoValidas = (n: unknown): n is number => entero(n) && n >= RANGOS.repsMin && n <= RANGOS.repsMax;

/** El lado peor (REQ-F5-27, D140): el de menos repeticiones. Es el que cuenta como reps de la serie. */
export const ladoPeor = (l: RepsPorLado): number => Math.min(l.izq, l.der);

/**
 * Las reps de cada lado de una serie dicen lo mismo que `reps` (REQ-F5-27): solo en una serie por repeticiones, los dos
 * lados de 1 a 100 y `reps` igual al lado peor. Así una serie con lados nunca cuenta más que su lado más flojo.
 */
function ladosCoherentes(s: Serie, modo: ModoCarga): boolean {
  const l: unknown = s.porLado;
  if (modo === "segundos" || s.segundos !== null || typeof l !== "object" || l === null) return false;
  const { izq, der } = l as Record<string, unknown>;
  return repsDeLadoValidas(izq) && repsDeLadoValidas(der) && s.reps === Math.min(izq, der);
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
  const pasos = carga / RANGOS.pasoKg;
  if (Math.abs(pasos - Math.round(pasos)) > 1e-9) return { ok: false, motivo: "La carga va de a 0,25 kg." };
  return { ok: true };
}

/** Reloj atrasado: `ahora` es anterior al instante de la última sesión registrada (inicio o última serie), DES-D2-07. */
export function relojAtrasado(ahora: Instante, ultimoInstante: Instante | null): boolean {
  return ultimoInstante !== null && ahora < ultimoInstante;
}
