// REQ-F6-06 · REQ-F6-07 · REQ-F6-04 · REQ-F6-05 · REQ-F6-12 · TST-F6-016 · TST-F6-017 · TST-F6-018 · TST-F6-020 · TST-F6-021 · TST-F6-045 · TST-F6-010 · TASK-D3-04
// Bajadas de carga (DES-D3-03 paso 5) y freno por dolor (paso 6). Cada bajada se calcula sola y gana la más baja.
import { diaLogico, diasEntre } from "../tiempo";
import type { BajadaCarga, Centesimas, Instante, ModoCarga, ReglaCarga, Serie } from "../tipos";
import { dolorValido } from "../validacion";
import { bajarAlPaso } from "./topes";

/** PAR-37: −10 % de 14 a 27 días, −20 % de 28 a 55, −30 % de 56 en adelante. */
export function porcentajePorPausa(dias: number): number {
  if (dias >= 56) return 30;
  if (dias >= 28) return 20;
  if (dias >= 14) return 10;
  return 0;
}

export const PORCENTAJE_MALA_SESION = 10;
export const PORCENTAJE_DESBLOQUEO = 30;

/** Mala sesión (PAR-36): alguna serie de trabajo no llega al mínimo del rango, o termina con RIR 0. */
export function esMalaSesion(series: readonly Serie[], minimo: number | null, modo: ModoCarga): boolean {
  return series.some((s) => {
    if (s.calentamiento) return false;
    if (s.rir === 0) return true;
    if (minimo === null) return false;
    const valor = modo === "segundos" ? s.segundos : s.reps;
    return valor !== null && valor < minimo;
  });
}

/** Días sin registrar el patrón, contados con el día lógico de las 04:00 (PAR-55). */
export function diasSinEntrenar(ultimoDia: string, ahora: Instante): number {
  return diasEntre(ultimoDia, diaLogico(ahora));
}

/**
 * Carga de una bajada: `base − porcentaje`, hacia abajo al paso del equipo, sin pasar de la carga mínima del equipo
 * hacia abajo (si la base ya era la mínima, queda ahí) y nunca por encima de la base.
 */
export function cargaBajada(
  base: Centesimas,
  porcentaje: number,
  paso: Centesimas,
  cargaMinima: Centesimas,
): Centesimas {
  const bajada = bajarAlPaso(Math.floor((base * (100 - porcentaje)) / 100), paso);
  return Math.min(base, Math.max(cargaMinima, bajada));
}

export type EntradaBajadas = {
  base: Centesimas;
  paso: Centesimas;
  cargaMinima: Centesimas;
  /** Días sin registrar el patrón (null si no hay sesiones del patrón). */
  diasSinPatron: number | null;
  /** Las dos últimas sesiones del ejercicio, en orden, son malas. */
  dosMalas: boolean;
  /** Hay un desbloqueo posterior a la última sesión del ejercicio. */
  desbloqueoPendiente: boolean;
};

/** Todas las bajadas que aplican, cada una calculada sobre la base (no se acumulan, REQ-F6-12). */
export function bajadasDeCarga(e: EntradaBajadas): BajadaCarga[] {
  const out: BajadaCarga[] = [];
  const agregar = (regla: ReglaCarga, porcentaje: number) =>
    out.push({ regla, porcentaje, carga: cargaBajada(e.base, porcentaje, e.paso, e.cargaMinima) });
  if (e.desbloqueoPendiente) agregar("bajada-desbloqueo", PORCENTAJE_DESBLOQUEO);
  const pausa = e.diasSinPatron === null ? 0 : porcentajePorPausa(e.diasSinPatron);
  if (pausa > 0) agregar("bajada-pausa", pausa);
  if (e.dosMalas) agregar("bajada-mala-sesion", PORCENTAJE_MALA_SESION);
  return out;
}

/** La bajada que gana: la de carga más baja (con empate, la primera en el orden de arriba). */
export function bajadaGanadora(bajadas: readonly BajadaCarga[]): BajadaCarga | null {
  let mejor: BajadaCarga | null = null;
  for (const b of bajadas) if (mejor === null || b.carga < mejor.carga) mejor = b;
  return mejor;
}

/** Sin carga en kg (D29): −10 % → −1 rep (o −3 s), −20 % → −2 (−6 s), −30 % → −3 (−9 s) sobre el tope; nunca bajo el mínimo. */
export function rangoBajado(max: number, minimo: number, porcentaje: number, modo: ModoCarga): number {
  const descuento = (porcentaje / 10) * (modo === "segundos" ? 3 : 1);
  return Math.max(minimo, max - descuento);
}

/** Un corte por dolor (PAR-34): dolor de 4 o más, o punzante, en cualquier serie (calentamiento incluido). */
/** Un dolor que no es un entero de 0 a 10 (NaN, indefinido, fuera de rango) cuenta como corte: ante la duda, frena. */
export const hayCorteDolor = (s: Serie) => s.punzante === true || !dolorValido(s.dolor) || s.dolor >= 4;

/**
 * Freno por dolor del patrón: en las 2 últimas sesiones terminadas que incluyeron el patrón hubo un corte, o hay un corte
 * en una sesión que todavía no terminó (en curso o cargada después). Las listas traen solo las series que importan.
 */
export function frenoPorDolor(
  terminadas: readonly { series: readonly Serie[] }[],
  abiertas: readonly { series: readonly Serie[] }[] = [],
): boolean {
  return [...terminadas.slice(-2), ...abiertas].some((s) => s.series.some(hayCorteDolor));
}
