// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · REQ-F4-12 · REQ-F4-18 · TST-F4-047 · TASK-D4-15 · TST-F4-023 · TST-F4-024 · TST-F4-025 · TST-F4-026 · TST-F4-035 · TST-F4-030 · TASK-F4-02 · TST-F4-072 · TST-F4-073 · TASK-F4-12
// Días de la semana (DES-F4-03): los propuestos por defecto, qué sesión cae cada día, mover una sesión dentro de la misma
// semana y qué día es "hoy". Funciones puras: la hora entra como argumento. [SUPUESTO] los días de `Plan.diasSemana` son
// 1 = lunes … 7 = domingo (el fixture de la migración usa 1 a 7), uno por sesión y en el orden de las sesiones (D152).
import { inicioDeDia } from "./semana";
import { diaLogico, diasEntre, semanaDe, sumarDias } from "./tiempo";
import type { DiaLogico, Instante, Plan } from "./tipos";

export const NOMBRES_DIA = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;

export const ENTRENAMIENTO_PROPUESTO: Readonly<Record<number, readonly number[]>> = {
  1: [3],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

export const MENSAJE_MISMA_SEMANA = "Una sesión solo se mueve dentro de la misma semana (de lunes a domingo).";
export const MENSAJE_DESCANSO = "Hace falta al menos 1 día de descanso: elegí 6 días o menos.";

export type PlanDias = Pick<Plan, "diasSemana" | "movimientos"> &
  Partial<Pick<Plan, "diasMovilidad">> & {
    /** Cuerpo completo A, B y A (T3a): desde cuándo se cuenta la alternancia con B, A y B (`leerRutinaVigente`, D156). */
    alternaDesde?: Instante;
  };

/**
 * Con 4 días de cuerpo completo cada sesión repite los mismos músculos: se separan. Con 4 sesiones en 7 días siempre
 * quedan dos pegadas (contando el lunes que sigue al domingo): una sola vez es lo mínimo. `[SUPUESTO D154]` viernes y sábado.
 */
export const CUERPO_COMPLETO_4: readonly number[] = [1, 3, 5, 6];

/** Días de entrenamiento por defecto para esa cantidad de días (vacío si no va de 1 a 6). */
export function diasPropuestos(n: number, cuerpoCompleto = false): number[] {
  if (cuerpoCompleto && n === 4) return [...CUERPO_COMPLETO_4];
  return [...(ENTRENAMIENTO_PROPUESTO[n] ?? [])];
}

/**
 * Días de movilidad opcional (REQ-F4-11): de los de descanso, el primero de la semana y después el primero que no sea
 * vecino de ese. Con 6 días queda uno solo (el otro es un bloque al final de una sesión de fuerza). `hasta`: con el objetivo
 * "movilidad y postura", los primeros que haya (D156).
 */
export function diasDeMovilidad(entrenamiento: readonly number[], hasta?: number): number[] {
  const descanso = [1, 2, 3, 4, 5, 6, 7].filter((d) => !entrenamiento.includes(d));
  if (hasta !== undefined) return descanso.slice(0, hasta);
  const primero = descanso[0];
  if (primero === undefined) return [];
  const segundo = descanso.find((d) => Math.abs(d - primero) > 1);
  return segundo === undefined ? [primero] : [primero, segundo];
}

/** Días de movilidad del plan (REQ-F4-11, D61): los elegidos, o los propuestos si nunca eligió. */
export const diasDeMovilidadDelPlan = (plan: Pick<PlanDias, "diasSemana" | "diasMovilidad">): number[] =>
  Array.isArray(plan.diasMovilidad)
    ? [...new Set(plan.diasMovilidad.filter((d) => Number.isInteger(d) && d >= 1 && d <= 7))].sort((a, b) => a - b)
    : diasDeMovilidad(plan.diasSemana);

export type ResultadoDias = { ok: true } | { ok: false; motivo: string };

/** De 1 a 6 días distintos del 1 al 7 (siempre al menos 1 de descanso, PAR-58). */
export function validarDiasSemana(dias: readonly number[]): ResultadoDias {
  if (dias.some((d) => !Number.isInteger(d) || d < 1 || d > 7) || new Set(dias).size !== dias.length)
    return { ok: false, motivo: "Los días van de lunes (1) a domingo (7), sin repetir." };
  if (dias.length < 1) return { ok: false, motivo: "Elegí al menos 1 día de entrenamiento." };
  if (dias.length > 6) return { ok: false, motivo: MENSAJE_DESCANSO };
  return { ok: true };
}

export const MENSAJE_DIA_REPETIDO = "Cada sesión va en un día distinto.";

/**
 * Un día por sesión (REQ-F4-10, D61, D152): de 1 a 6, del 1 al 7, sin repetir y en cualquier orden. La posición es la
 * sesión: `[7, 4, 2]` pone la 1 el domingo, la 2 el jueves y la 3 el martes.
 */
export function validarDiasPorSesion(dias: readonly number[]): ResultadoDias {
  const validos = dias.every((d) => Number.isInteger(d) && d >= 1 && d <= 7);
  if (validos && new Set(dias).size !== dias.length) return { ok: false, motivo: MENSAJE_DIA_REPETIDO };
  return validarDiasSemana(dias);
}

/** Días de movilidad: de 0 a 7 días distintos del 1 al 7; pueden repetir los de fuerza (REQ-F4-11, D61). */
export function validarDiasMovilidad(dias: readonly number[]): ResultadoDias {
  if (dias.some((d) => !Number.isInteger(d) || d < 1 || d > 7) || new Set(dias).size !== dias.length)
    return { ok: false, motivo: "Los días van de lunes (1) a domingo (7), sin repetir." };
  return { ok: true };
}

const mismaSemana = (a: DiaLogico, b: DiaLogico) => semanaDe(inicioDeDia(a)) === semanaDe(inicioDeDia(b));

export type SesionDelDia = { diaLogico: DiaLogico; indice: number };

/**
 * Qué día de la rutina toca en la sesión `i` de esa semana (REQ-F4-10, DES-F4-03, D156). Es el mismo número, salvo en cuerpo
 * completo de 3 días, donde una semana es A, B y A y la siguiente B, A y B, contadas desde que empezó la rutina.
 */
export function diaDeRutinaDeSesion(i: number, semana: DiaLogico, plan: Pick<PlanDias, "alternaDesde">): number {
  if (plan.alternaDesde === undefined || semanasDesdeInicio(plan.alternaDesde, semana) % 2 === 0) return i;
  return i % 2 === 0 ? 1 : 0;
}

/**
 * Qué sesión (1.ª, 2.ª…, desde 0) cae en cada día lógico de la semana que abre el lunes `semana`, con los movimientos.
 * `diasSemana[i]` es el día de la sesión `i` (D152): no tienen que ir en orden. Sale ordenado por día.
 */
export function sesionesDeSemana(semana: DiaLogico, plan: PlanDias): SesionDelDia[] {
  const base = plan.diasSemana.map((d, i) => ({
    dia: sumarDias(semana, d - 1),
    indice: diaDeRutinaDeSesion(i, semana, plan),
  }));
  return base
    .map(({ dia, indice }) => {
      const mov = [...plan.movimientos].reverse().find((m) => m.de === dia && mismaSemana(m.a, semana));
      return { diaLogico: mov === undefined ? dia : mov.a, indice };
    })
    .sort((a, b) => (a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : 0));
}

/** La sesión de hoy: el día lógico de `ahora` (antes de las 04:00 todavía es el día anterior, TST-F4-025), o null si es descanso. */
export function sesionDeHoy(ahora: Instante, plan: PlanDias): SesionDelDia | null {
  const hoy = diaLogico(ahora);
  return sesionesDeSemana(semanaDe(ahora), plan).find((s) => s.diaLogico === hoy) ?? null;
}

export type ResultadoMover = { ok: true; movimientos: Plan["movimientos"] } | { ok: false; motivo: string };

/** Mueve la sesión de `de` a `a`: misma semana (lunes 04:00 a lunes 04:00), `de` con sesión y `a` de descanso. */
export function moverSesion(plan: PlanDias, de: DiaLogico, a: DiaLogico): ResultadoMover {
  if (!mismaSemana(de, a)) return { ok: false, motivo: MENSAJE_MISMA_SEMANA };
  const semana = semanaDe(inicioDeDia(de));
  const sesiones = sesionesDeSemana(semana, plan);
  if (!sesiones.some((s) => s.diaLogico === de)) return { ok: false, motivo: "Ese día no tiene sesión para mover." };
  if (sesiones.some((s) => s.diaLogico === a))
    return { ok: false, motivo: "Ese día ya tiene una sesión: elegí uno de descanso." };
  // El movimiento parte del día original (el que figura en `diasSemana`), así mover de nuevo no deja cadenas.
  const origen = [...plan.movimientos].reverse().find((m) => m.a === de && mismaSemana(m.de, semana))?.de ?? de;
  const sin = plan.movimientos.filter((m) => !(m.de === origen && mismaSemana(m.de, semana)));
  return { ok: true, movimientos: origen === a ? sin : [...sin, { de: origen, a }] };
}

/** Semanas enteras desde la que abrió el plan (para alternar A y B en T3a). */
export function semanasDesdeInicio(desde: Instante, semana: DiaLogico): number {
  return Math.max(0, Math.floor(diasEntre(semanaDe(desde), semana) / 7));
}

export type DiaDeLaSemana = {
  diaLogico: DiaLogico;
  /** 1 = lunes … 7 = domingo. */
  numero: number;
  fuerza: number | null;
  movilidad: boolean;
};

/** Los 7 días de la semana con su sesión de fuerza (índice) y si tienen movilidad opcional (puede ser el mismo día, D61). */
export function vistaSemana(semana: DiaLogico, plan: PlanDias, diasMovilidad: readonly number[]): DiaDeLaSemana[] {
  const fuerza = new Map(sesionesDeSemana(semana, plan).map((s) => [s.diaLogico, s.indice] as const));
  return [1, 2, 3, 4, 5, 6, 7].map((numero) => {
    const dia = sumarDias(semana, numero - 1);
    const f = fuerza.get(dia) ?? null;
    return { diaLogico: dia, numero, fuerza: f, movilidad: diasMovilidad.includes(numero) };
  });
}

export type EstadoDia = "hecha" | "hoy" | "pendiente" | "ya pasó" | "descanso" | "movilidad opcional";

/**
 * Estado de un día de la semana para la fila compacta (REQ-F4-18). Un día de fuerza con la sesión hecha es "hecha"; sin
 * hacer es "hoy", "pendiente" (futuro) o "ya pasó". Un día sin fuerza con una sesión de movilidad o postura hecha
 * (`hechosMovilidad`) es "hecha"; sin hacer, la movilidad opcional es "ya pasó" si el día es anterior a hoy y
 * "movilidad opcional" si es hoy o futuro (D71); los demás son descanso.
 */
export function estadoDeDia(
  dia: DiaDeLaSemana,
  hoy: DiaLogico,
  hechos: readonly DiaLogico[],
  hechosMovilidad: readonly DiaLogico[] = [],
): EstadoDia {
  if (dia.fuerza === null) {
    if (hechosMovilidad.includes(dia.diaLogico)) return "hecha";
    if (!dia.movilidad) return "descanso";
    return dia.diaLogico < hoy ? "ya pasó" : "movilidad opcional";
  }
  if (hechos.includes(dia.diaLogico)) return "hecha";
  if (dia.diaLogico === hoy) return "hoy";
  return dia.diaLogico < hoy ? "ya pasó" : "pendiente";
}
