// REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13 · TASK-D3-14
// Semana de descarga opcional (DES-D3-09, PAR-78). Funciones puras: la hora entra como argumento.
// La descarga se guarda como el lunes (día lógico) de la semana en que se declaró, en `meta.descargas`.
import { enPausa, inicioDeDia, sesionHecha } from "./semana";
import { semanaDe, sumarDias } from "./tiempo";
import type { DiaLogico, EjercicioDeRutina, Instante, Pausa, Serie, Sesion } from "./tipos";

/** PAR-78: semanas cerradas seguidas con fuerza para ofrecer la descarga. `[SUPUESTO]` 6. */
export const SEMANAS_PARA_DESCARGA = 6;

/** Para qué sirve, en una frase (REQ-F6-17, D121). Sin indicación médica: describe lo que cambia y para qué. */
export const TEXTO_PARA_QUE_SIRVE = "Una semana con menos series para que el cuerpo descanse; la carga sigue igual.";

/** El lunes de la semana de un día lógico (la semana abre el lunes 04:00, PAR-55). */
export const lunesDe = (dia: DiaLogico): DiaLogico => semanaDe(inicioDeDia(dia));

/** `dia` es un lunes con formato válido. */
export function esLunesValido(dia: unknown): dia is DiaLogico {
  if (typeof dia !== "string") return false;
  try {
    return lunesDe(dia) === dia;
  } catch {
    return false;
  }
}

/** PAR-78: la mitad de las series, redondeando hacia arriba (3 → 2, 4 → 2, 2 → 1, 1 → 1). */
export function seriesDeDescarga(series: number): number {
  return Math.ceil(series / 2);
}

/** La semana (lunes) es de descarga. */
export function esSemanaDeDescarga(semana: DiaLogico, descargas: readonly DiaLogico[]): boolean {
  return descargas.includes(semana);
}

/**
 * Los ejercicios del día tal como se hacen esta semana: en descarga, cada uno con la mitad de las series (mismo rango de
 * reps y mismo descanso). La rutina guardada no cambia: esto solo arma la sesión de hoy (D120).
 */
export function ejerciciosDeLaSemana<T extends Pick<EjercicioDeRutina, "series">>(
  ejercicios: readonly T[],
  enDescarga: boolean,
): T[] {
  return enDescarga ? ejercicios.map((e) => ({ ...e, series: seriesDeDescarga(e.series) })) : [...ejercicios];
}

/**
 * Hay una sesión de fuerza (en curso o terminada) en la semana `semana`. `[SUPUESTO]` Con una así la descarga no se
 * cancela (REQ-F6-17): si la sesión se empezó en la descarga, lleva la marca `descarga` y su foto tiene la mitad de las
 * series; cancelar después dejaría la semana como normal con esa sesión adentro. Una sesión de descarga guarda su día
 * lógico con la hora efectiva, la misma de la descarga, así cae en esta semana aunque el reloj esté atrasado (DES-D3-09).
 */
export function hayFuerzaEnSemana(sesiones: readonly Pick<Sesion, "tipo" | "diaLogico">[], semana: DiaLogico): boolean {
  const domingo = sumarDias(semana, 6);
  return sesiones.some((s) => s.tipo === "fuerza" && s.diaLogico >= semana && s.diaLogico <= domingo);
}

/** Las semanas (lunes) con al menos una sesión de fuerza hecha (D31, `sesionHecha`). */
function semanasConFuerza(sesiones: readonly Sesion[], series: readonly Serie[]): Set<DiaLogico> {
  const porSesion = new Map<string, Serie[]>();
  for (const s of series) {
    const lista = porSesion.get(s.sesionId);
    if (lista === undefined) porSesion.set(s.sesionId, [s]);
    else lista.push(s);
  }
  const semanas = new Set<DiaLogico>();
  for (const s of sesiones) {
    if (sesionHecha(s, porSesion.get(s.id) ?? [])) semanas.add(lunesDe(s.diaLogico));
  }
  return semanas;
}

/**
 * Semanas cerradas seguidas con al menos una sesión de fuerza hecha, contando hacia atrás desde la semana pasada. Corta
 * una semana sin fuerza, una en pausa o una de descarga (la cuenta vuelve a empezar después de cada descarga).
 * `tope` frena la cuenta: no hace falta recorrer más allá.
 */
export function semanasSeguidasConFuerza(
  sesiones: readonly Sesion[],
  series: readonly Serie[],
  pausas: readonly Pausa[],
  descargas: readonly DiaLogico[],
  ahora: Instante,
  tope: number = SEMANAS_PARA_DESCARGA,
): number {
  const conFuerza = semanasConFuerza(sesiones, series);
  let cuenta = 0;
  let semana = sumarDias(semanaDe(ahora), -7);
  while (cuenta < tope) {
    if (esSemanaDeDescarga(semana, descargas) || enPausa(semana, pausas) || !conFuerza.has(semana)) break;
    cuenta += 1;
    semana = sumarDias(semana, -7);
  }
  return cuenta;
}

/**
 * DES-D3-09: ofrece la descarga con 6 semanas cerradas seguidas con fuerza (PAR-78) desde la última descarga o el inicio,
 * y sin descarga en la semana actual. Ofrecer no la empieza: la persona decide.
 */
export function ofrecerDescarga(
  sesiones: readonly Sesion[],
  series: readonly Serie[],
  pausas: readonly Pausa[],
  descargas: readonly DiaLogico[],
  ahora: Instante,
): boolean {
  if (!Number.isFinite(ahora)) return false;
  if (esSemanaDeDescarga(semanaDe(ahora), descargas)) return false;
  return semanasSeguidasConFuerza(sesiones, series, pausas, descargas, ahora) >= SEMANAS_PARA_DESCARGA;
}

/**
 * Lee `meta.descargas`: una lista de lunes sin repetir. Cualquier otra cosa (un dato roto) se lee como lista vacía: sin
 * descarga, la sesión va con las series de la rutina y la progresión mira todas las sesiones, como siempre.
 */
export function descargasDe(valor: unknown): DiaLogico[] {
  if (!Array.isArray(valor)) return [];
  return [...new Set(valor.filter(esLunesValido))].sort();
}

/** El valor de `meta.descargas` de un archivo importado es válido: lista de lunes, sin repetir. */
export function descargasValidas(valor: unknown): boolean {
  return Array.isArray(valor) && valor.every(esLunesValido) && new Set(valor).size === valor.length;
}
