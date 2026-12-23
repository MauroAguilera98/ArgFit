// REQ-F6-02 · REQ-F6-03 · REQ-F6-09 · REQ-F6-11 · TST-F6-005 · TST-F6-007 · TST-F6-008 · TST-F6-040 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TASK-D3-03 · TASK-D3-12 · TST-F6-071 · TST-F6-077 · TST-F6-078 · TST-F6-079 · TASK-D3-15
// Topes de aumento en aritmética entera (DES-D3, reglas comunes): cargas en centésimas de kg y porcentajes en milésimas.
// Un tope se compara como `nueva × 1000 ≤ base × (1000 + tope)`: así 100 kg con 2,5 % deja exactamente 102,5 kg.
import type { Centesimas } from "../tipos";

/** Topes de PAR-32 y PAR-33 (normal) y de PAR-44 (estricto), en milésimas, y el RIR mínimo para subir. */
export const TOPES = {
  normal: { sesion: 50, semana: 100, rir: 2 },
  estricto: { sesion: 25, semana: 50, rir: 3 },
} as const;

/**
 * Tope del menor salto del equipo (PAR-32, D108), en milésimas: con todas las series planificadas en 15 reps y el RIR
 * exigido, la propuesta base + paso puede subir hasta 10 % sobre la base, siempre dentro del tope semanal (PAR-33). En modo
 * estricto (PAR-44) vale lo mismo que el tope por sesión: el menor salto no habilita nada más.
 */
export const TOPE_SALTO_MINIMO = { normal: 100, estricto: TOPES.estricto.sesion } as const;

/** Tope del rango de repeticiones (REQ-F6-02) y de segundos (D25). */
export const TOPE_REPS = 15;
export const TOPE_SEGUNDOS = 60;
export const SALTO_REPS = 2;
export const SALTO_SEGUNDOS = 5;

/** Carga máxima que deja un tope sobre una base (hacia abajo, centésimas enteras). */
export function maximoPorTope(base: Centesimas, tope: number): Centesimas {
  return Math.floor((base * (1000 + tope)) / 1000);
}

/** `nueva` pasa el tope sobre `base`: `nueva × 1000 > base × (1000 + tope)`. */
export function superaTope(nueva: Centesimas, base: Centesimas, tope: number): boolean {
  return nueva * 1000 > base * (1000 + tope);
}

/** Aviso de REQ-F6-03: una carga escrita a mano sobre el tope semanal pide confirmar. */
export function superaTopeSemanal(carga: Centesimas, referencia: Centesimas, estricto: boolean): boolean {
  return superaTope(carga, referencia, estricto ? TOPES.estricto.semana : TOPES.normal.semana);
}

/**
 * Aviso de REQ-F6-03 con el tope de la semana que da el motor (`Sugerencia.topeSemana`, DES-D3-03 paso 8): después de un
 * salto con menos reps ese tope es la carga del salto (D138), así que se compara directo, sin multiplicar. Sin tope, no avisa.
 */
export function superaTopeDeSemana(carga: Centesimas, topeSemana: Centesimas | null): boolean {
  return topeSemana !== null && carga > topeSemana;
}

/** Tope de 50 % sobre la base para el salto con menos reps (D138), en milésimas: `propuesta × 1000 ≤ base × 1500`. */
export const TOPE_SALTO_MENOS_REPS = 500;

/**
 * D157: repeticiones en reserva desde las que una carga quedó liviana: el aumento deja de mirar los topes de PAR-32 y
 * PAR-33 y mira si con la carga nueva todavía salen las repeticiones. Nunca en modo estricto. `[SUPUESTO D157]`
 */
export const RIR_HOLGURA = 4;

/**
 * D157: con `hechas` repeticiones contando las de reserva, ¿con la carga nueva salen `pedidas`? Con la cuenta de 1RM de
 * PAR-24 (Epley) en enteros: `nueva × (30 + pedidas) ≤ base × (30 + hechas)`.
 */
export function aguanta(nueva: Centesimas, base: Centesimas, hechas: number, pedidas: number): boolean {
  return nueva * (30 + pedidas) <= base * (30 + hechas);
}

/** Redondea hacia abajo al paso del equipo (múltiplos del paso). Con paso no positivo no redondea. */
export function bajarAlPaso(carga: Centesimas, paso: Centesimas): Centesimas {
  return paso > 0 ? Math.floor(carga / paso) * paso : carga;
}

/**
 * Paso 8 de DES-D3-03: toda salida se acota a `⌊referencia × (1 + tope semanal)⌋`. El tope se redondea hacia abajo al
 * paso; si la carga ya era menor o igual al tope queda como está aunque no caiga en la grilla (19 kg con paso 2 sigue en 19).
 */
export function acotarSemanal(
  carga: Centesimas,
  referencia: Centesimas,
  tope: number,
  paso: Centesimas,
  cargaSalto: Centesimas | null = null,
): { carga: Centesimas; acotada: boolean } {
  // D138: después de un salto con menos reps en la semana, el tope es `máx(⌊referencia × (1 + tope)⌋, carga del salto)`;
  // la carga del salto vale exacta (no se baja a la grilla del paso).
  const maximo = Math.max(maximoPorTope(referencia, tope), cargaSalto ?? 0);
  if (carga <= maximo) return { carga, acotada: false };
  return { carga: Math.max(bajarAlPaso(maximoPorTope(referencia, tope), paso), cargaSalto ?? 0), acotada: true };
}

/** Kilos con coma y sin ceros de más ("82,5", "80"). */
export function kgTexto(carga: Centesimas): string {
  const entero = Math.trunc(carga / 100);
  const resto = Math.abs(carga % 100);
  if (resto === 0) return String(entero);
  const decimales = String(resto).padStart(2, "0").replace(/0$/, "");
  return `${entero},${decimales}`;
}
