// REQ-F4-39 · TASK-F4-36 · DES-F4-17
// Qué cambia en la rutina según el objetivo del perfil (D156). Una tabla de reglas que usa el armador: "equilibrado" (y
// cualquier valor que no esté en la tabla, como un perfil sin objetivo) arma lo de siempre. `[SUPUESTO D156]` los valores;
// entran en la revisión profesional (PAR-45).

import { type Rango, rangoPropio } from "../catalogo/medida";
import {
  type ClaseHueco,
  DESCANSO_ACCESORIO_CON_BARRA_SEG,
  descansoDe,
  PRINCIPALES_CON_BARRA,
  rangoEnHueco,
} from "../catalogo/plantillas";
import type { OBJETIVOS } from "./puedeEntrenar";

export type Objetivo = (typeof OBJETIVOS)[number];
export const OBJETIVO_BASE: Objetivo = "equilibrado";

/** 4 series en los principales para intermedio y avanzado; 3 en todo lo demás (PAR-77). */
export const SERIES_POR_DEFECTO = 3;
export const SERIES_PRINCIPAL_ENTRENADO = 4;
const entrenado = (nivel: string): boolean => nivel === "intermedio" || nivel === "avanzado";
/** Series que propone el armador sin mirar el objetivo (PAR-77, DES-F4-10). */
export const seriesDe = (clase: ClaseHueco, nivel: string): number =>
  clase === "P" && entrenado(nivel) ? SERIES_PRINCIPAL_ENTRENADO : SERIES_POR_DEFECTO;

/** Con menos de estos minutos la sesión es corta: menos series y menos descanso (PAR-88, D159). */
export const MINUTOS_SESION_CORTA = 45;
export const SERIES_CORTA_MIN = 2;
export const esCorta = (minutos: number): boolean => minutos < MINUTOS_SESION_CORTA;

/** Fuerza: cargas altas en los principales con barra, desde intermedio, con el descanso más largo que aprobó Mauro (D111). */
export const RANGO_FUERZA: Rango = { repsMin: 3, repsMax: 6 };
export const DESCANSO_FUERZA_SEG = 180;
/** Hipertrofia y perder grasa: más repeticiones en los accesorios. */
export const RANGO_ACCESORIO_LARGO: Rango = { repsMin: 12, repsMax: 20 };
/** Los de acondicionamiento que cierran la sesión de "perder grasa", en orden de preferencia: caminar antes que remar. */
export const AEROBICOS: readonly string[] = ["EJ-203", "EJ-063", "EJ-204", "EJ-205", "EJ-206"];

/** Con "movilidad y postura", movilidad en hasta 3 días libres en lugar de 2; se cambia en Mi perfil como siempre. */
export const DIAS_MOVILIDAD_CON_OBJETIVO = 3;

type Reglas = {
  series: (clase: ClaseHueco, nivel: string) => number;
  /** Rango y descanso de un ejercicio que se cuenta en repeticiones; `null`, los de siempre. */
  rango?: (id: string, clase: ClaseHueco, nivel: string) => Rango | null;
  descanso?: (id: string, clase: ClaseHueco, nivel: string) => number | null;
  /** Qué parte de los minutos va a la fuerza. */
  parteDeFuerza?: number;
  aerobico?: boolean;
  /** Los minutos que sobran van a una serie más por ejercicio, hasta 4. */
  completa?: boolean;
};

const conBarra = (id: string): boolean => PRINCIPALES_CON_BARRA.has(id);
/** Accesorios con más series y más repeticiones; el core cede una serie, para que esos minutos vayan a los demás músculos. */
const HIPERTROFIA: Reglas = {
  series: (clase, nivel) => (clase === "C" ? 2 : entrenado(nivel) ? SERIES_PRINCIPAL_ENTRENADO : SERIES_POR_DEFECTO),
  rango: (_id, clase) => (clase === "A" ? RANGO_ACCESORIO_LARGO : null),
  // Más de 90 s no suma para hipertrofia (Singer 2024): los de barra bajan al mínimo aprobado y dejan lugar a más series.
  descanso: (id, clase) => (clase === "P" && conBarra(id) ? DESCANSO_ACCESORIO_CON_BARRA_SEG : null),
  completa: true,
};

const REGLAS: Readonly<Record<Objetivo, Reglas>> = {
  equilibrado: { series: seriesDe },
  fuerza: {
    series: seriesDe,
    rango: (id, clase, nivel) => (clase === "P" && conBarra(id) && entrenado(nivel) ? RANGO_FUERZA : null),
    descanso: (id, clase, nivel) => (clase === "P" && conBarra(id) && entrenado(nivel) ? DESCANSO_FUERZA_SEG : null),
  },
  "movilidad y postura": {
    series: (clase, nivel) => (clase === "P" ? seriesDe(clase, nivel) : 2),
    parteDeFuerza: 2 / 3,
  },
  hipertrofia: HIPERTROFIA,
  "perder grasa": { ...HIPERTROFIA, aerobico: true },
};

const reglasDe = (objetivo: string | undefined): Reglas =>
  objetivo !== undefined && Object.hasOwn(REGLAS, objetivo) ? REGLAS[objetivo as Objetivo] : REGLAS[OBJETIVO_BASE];

/** Series, rango y descanso con que un ejercicio entra en un hueco, según el objetivo y el nivel. */
export function dosisDe(
  id: string,
  clase: ClaseHueco,
  nivel: string,
  objetivo: string | undefined,
  porSegundos: boolean,
  corta = false,
): Rango & { series: number; descansoSeg: number } {
  const r = reglasDe(objetivo);
  // Lo que se cuenta en segundos, minutos o pasos conserva su rango.
  const propio = rangoPropio(id, porSegundos) !== null;
  const rango = (propio ? null : r.rango?.(id, clase, nivel)) ?? rangoEnHueco(id, clase, porSegundos);
  const series = r.series(clase, nivel);
  const descansoSeg = r.descanso?.(id, clase, nivel) ?? descansoDe(id, clase);
  return {
    series: corta ? Math.min(series, SERIES_POR_DEFECTO) : series,
    repsMin: rango.repsMin,
    repsMax: rango.repsMax,
    descansoSeg: corta ? Math.min(descansoSeg, DESCANSO_ACCESORIO_CON_BARRA_SEG) : descansoSeg,
  };
}

/** Los minutos de la sesión que van a la fuerza: con "movilidad y postura", dos tercios. */
export const minutosDeFuerza = (minutos: number, objetivo: string | undefined): number =>
  Math.round(minutos * (reglasDe(objetivo).parteDeFuerza ?? 1));

export const cierraConAerobico = (objetivo: string | undefined): boolean => reglasDe(objetivo).aerobico === true;
export const completaConSeries = (objetivo: string | undefined): boolean => reglasDe(objetivo).completa === true;

/**
 * El objetivo con que se arma: en modo prudente (PAR-47) la fuerza va con las repeticiones de siempre, porque las cargas
 * altas esperan el visto bueno médico.
 */
export const objetivoParaArmar = (objetivo: string, prudente: boolean): string =>
  prudente && objetivo === "fuerza" ? OBJETIVO_BASE : objetivo;

export const esObjetivo = (x: unknown): x is Objetivo => typeof x === "string" && Object.hasOwn(REGLAS, x);
/** Con qué objetivo se armó una rutina guardada: sin el campo (las de antes de D156), equilibrado. */
export const objetivoGuardado = (x: unknown): Objetivo => (esObjetivo(x) ? x : OBJETIVO_BASE);
