// REQ-F1-08 · TST-F1-023 · TST-F1-024 · TASK-F1-03
// Unidades kg o lb (DES-F1-04, DES-D2-01): todo se guarda en kg (centésimas, enteras) con 1 lb = 0,45359237 kg, más lo
// escrito y su unidad. Aritmética entera: nada de coma flotante en la conversión. Cambiar de unidad no reescribe nada.
import { kgTexto } from "./progresion/topes";
import type { Centesimas, Serie, Unidad } from "./tipos";

/** 1 lb = 45 359 237 cienmillonésimas de kg (0,45359237 kg). */
const KG_POR_LB_E8 = 45_359_237;
const E8 = 100_000_000;

/** Paso de visualización: 0,25 kg (25 centésimas de kg) o 0,5 lb (50 centésimas de lb). */
export const PASO_VISTA: Readonly<Record<Unidad, number>> = { kg: 25, lb: 50 };

const redondear = (numerador: number, divisor: number): number => Math.floor((2 * numerador + divisor) / (2 * divisor));

/**
 * Libras escritas (en centésimas de libra) → centésimas de kg, al entero más cercano. 100 lb = 10 000 → 4536 (45,36 kg).
 * `[NECESITA ACLARACIÓN: DES-D2-01 dice "redondeando hacia abajo" (45,35) y TST-F1-023 pide 45,36; se sigue el TST]`
 */
export function lbACentesimas(libraCentesimas: number): Centesimas {
  if (!Number.isSafeInteger(libraCentesimas) || libraCentesimas < 0) throw new RangeError("ARGFIT-F1-UNIDAD");
  return redondear(libraCentesimas * KG_POR_LB_E8, E8);
}

/** Centésimas de kg → centésimas de libra, al entero más cercano. */
export function centesimasALb(centesimasKg: Centesimas): number {
  if (!Number.isSafeInteger(centesimasKg) || centesimasKg < 0) throw new RangeError("ARGFIT-F1-UNIDAD");
  return redondear(centesimasKg * E8, KG_POR_LB_E8);
}

/** Un número escrito ("82,5", "100") en centésimas de la unidad; null si no es un número simple de hasta 2 decimales. */
export function parsearCentesimas(texto: string): number | null {
  const m = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(texto.trim());
  if (m === null) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

/** Lo que escribió la persona → lo que se guarda: centésimas de kg y el número tal como lo escribió. */
export function cargaEscrita(texto: string, unidad: Unidad): { centesimas: Centesimas; ingresada: number } | null {
  const c = parsearCentesimas(texto);
  if (c === null) return null;
  return { centesimas: unidad === "kg" ? c : lbACentesimas(c), ingresada: c / 100 };
}

const texto = (centesimas: number) => kgTexto(centesimas);

/**
 * Cómo se muestra la carga de una serie en la unidad elegida: lo escrito si la unidad coincide y, si no, la conversión
 * redondeada al paso de visualización (0,25 kg o 0,5 lb). No modifica ningún valor guardado.
 */
export function mostrarCarga(serie: Pick<Serie, "carga" | "cargaIngresada" | "unidad">, actual: Unidad): string {
  if (serie.unidad === actual) return texto(Math.round(serie.cargaIngresada * 100));
  const paso = PASO_VISTA[actual];
  const base = actual === "lb" ? centesimasALb(serie.carga) : serie.carga;
  return texto(redondear(base, paso) * paso);
}

/** Sufijo de la unidad. */
export const etiquetaUnidad = (u: Unidad): string => (u === "kg" ? "kg" : "lb");
