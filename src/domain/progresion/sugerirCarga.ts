// REQ-F6-02 · TST-F6-101 · TST-F6-106 · TST-F6-160 · TST-F6-161 · TST-F6-162 · TST-F6-163 · TST-F6-164 · TASK-D3-23
// REQ-F6-02 · TST-F6-127 · TST-F6-128 · TST-F6-129 · TST-F6-130 · TASK-D3-19
// REQ-F6-01 · REQ-F6-02 · REQ-F6-03 · REQ-F6-12 · REQ-F6-15 · TST-F6-001 · TST-F6-002 · TST-F6-003 · TST-F6-004 · TST-F6-005 · TST-F6-006 · TST-F6-052 · TST-F6-007 · TST-F6-008 · TST-F6-009 · TST-F6-051 · TST-F6-034 · TST-F6-035 · TST-F6-040 · TST-F6-041 · TST-F6-018 · TST-F6-053 · TST-F6-054 · TST-F6-055 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TST-F6-064 · TASK-D3-03 · TASK-D3-09 · TASK-D3-12 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13 · TASK-D3-14 · REQ-F6-13 · TST-F6-068 · TST-F6-069 · TST-F6-070 · TST-F6-071 · TST-F6-072 · TASK-D3-15 · TST-F6-077 · TST-F6-078 · TST-F6-079 · TST-F6-080 · TST-F6-081 · TST-F6-082 · TST-F6-083 · TST-F6-084 · TST-F6-085 · TST-F6-086 · TST-F6-087 · TST-F6-088 · TST-F6-089 · TST-F6-090 · TASK-D3-16
// REQ-F6-02 · TST-F6-109 · TST-F6-101 · TST-F6-102 · TST-F6-103 · TST-F6-104 · TST-F6-105 · TST-F6-114 · TST-F6-115 · TST-F6-116 · TST-F6-118 · TST-F6-119 · TST-F6-120 · TASK-D3-18
// REQ-F6-01 · REQ-F6-15 · TST-F6-091 · TST-F6-099 · TASK-D3-17
// Sugerencia de carga (DES-D3-03). Función pura: la hora entra como argumento y el resultado no depende del orden de carga.

import { EN_MINUTOS } from "../../catalogo/medida";
import { diasEntre, semanaDe } from "../tiempo";
import type {
  BajadaCarga,
  Centesimas,
  ContextoCarga,
  EjercicioCarga,
  Instante,
  ReglaCarga,
  Serie,
  Sesion,
  Sugerencia,
} from "../tipos";
import { compararSesiones, ordenarSeries, ordenarSesiones, posicionYNumero } from "../tipos";
import { deTransicion, fotoEnSegundos, PASARON_A_SEGUNDOS, sesionEnSegundosPara } from "../unidadesCatalogo";
import { aguanta } from "../unoRm";
import { dolorValido, motivosInvalidos, RANGOS, relojAtrasado, separarSeries } from "../validacion";
import {
  bajadaGanadora,
  bajadasDeCarga,
  diasSinEntrenar,
  esMalaSesion,
  frenoPorDolor,
  hayCorteDolor,
  noDejaSubir,
  PORCENTAJE_DESBLOQUEO,
  PORCENTAJE_MALA_SESION,
  porcentajePorPausa,
  rangoBajado,
} from "./bajadas";
import { cargaInicial, datosIniciales } from "./inicial";
import { cargaDeOtroRango, type HistorialPorRango, separarPorRango } from "./porRango";
import {
  acotarSemanal,
  kgTexto,
  maximoPorTope,
  RIR_HOLGURA,
  SALTO_DE_TANTEO,
  SALTO_REPS,
  SALTO_SEGUNDOS,
  superaTope,
  TOPE_REPS,
  TOPE_SALTO_MENOS_REPS,
  TOPE_SALTO_MINIMO,
  TOPE_SEGUNDOS,
  TOPES,
} from "./topes";
import { esModoEstricto } from "./zonas";

export type HistorialPatron = { sesiones: readonly Sesion[]; series: readonly Serie[] };

/** Una sesión terminada con las series de trabajo de este ejercicio, en el orden fijo. */
type RegistroEjercicio = {
  sesion: Sesion;
  trabajo: Serie[];
  /** Series planificadas válidas: las primeras N de la sesión en el orden fijo, sin reemplazar las inválidas por extras. */
  plan: Serie[];
  /** Las primeras N series de trabajo en el orden fijo, válidas o no: su lugar en esta lista es su número en el plan (D141). */
  ordenPlan: Serie[];
  /** Alguna de las series planificadas está fuera de PAR-40: no se sube. */
  planInvalida: boolean;
  /** Series planificadas de la foto del plan, o null si el ejercicio no estaba en la foto. */
  planificadas: number | null;
  rango: { min: number; max: number } | null;
  /**
   * D142 (REQ-F6-02): todas las series de este ejercicio en la sesión, también las de calentamiento, las extras y las
   * fuera de PAR-40. Por segundos, dolor en cualquiera de ellas frena la suba del tope.
   */
  todas: Serie[];
  /**
   * D142 `[SUPUESTO D142]` (REQ-F6-02): por segundos, alguna serie de trabajo del ejercicio se hizo en un puesto de la foto
   * que tenía otro ejercicio (como alternativa por dolor). Usarlo como alternativa no le sube el tope: no sube.
   */
  comoAlternativa: boolean;
  /** D157: la primera sesión del ejercicio fue para encontrar el peso: la carga de trabajo que dejó (`pesoDeTanteo`). */
  tanteo?: Centesimas;
};

const terminada = (s: Sesion) => s.estado === "completa" || s.estado === "incompleta";

/** Las series de cada sesión, cada lista en el orden de entrada: una pasada en vez de una por sesión (REQ-F5-15). */
function agruparPorSesion(series: readonly Serie[]): Map<string, Serie[]> {
  const porSesion = new Map<string, Serie[]>();
  for (const s of series) {
    const lista = porSesion.get(s.sesionId);
    if (lista === undefined) porSesion.set(s.sesionId, [s]);
    else lista.push(s);
  }
  return porSesion;
}

/**
 * D143 (REQ-F6-02): las series de un ejercicio por segundos sin las de las sesiones donde ese ejercicio era por
 * repeticiones (`sesionEnSegundosPara`: un ejercicio que pasó a segundos, en una sesión guardada antes del cambio).
 */
function enSegundos(id: string, sesiones: readonly Sesion[], series: Serie[]): Serie[] {
  if (!PASARON_A_SEGUNDOS.has(id)) return series;
  const porSesion = agruparPorSesion(series);
  const fuera = new Set(
    sesiones.filter((x) => !sesionEnSegundosPara(x, id, porSesion.get(x.id) ?? [])).map((x) => x.id),
  );
  return series.filter((s) => !fuera.has(s.sesionId));
}

/** Una sesión terminada con alguna serie de este ejercicio (de trabajo, de calentamiento o fuera de PAR-40). */
type ConSeries = { sesion: Sesion; todas: Serie[] };

function registros(
  ejercicio: EjercicioCarga,
  h: HistorialPatron,
): {
  regs: RegistroEjercicio[];
  marcadas: string[];
  conSeries: ConSeries[];
  propiasDeSesion: Map<string, Serie[]>;
  validasIds: ReadonlySet<string>;
} {
  const sesiones = ordenarSesiones(h.sesiones.filter(terminada));
  // D143 (REQ-F6-02): las series de un ejercicio que pasó a segundos guardadas en repeticiones (en una sesión de antes) no
  // cuentan para él: la primera sesión por segundos es su primera vez, y las reps viejas nunca se leen como segundos.
  const delEjercicio = ordenarSeries(h.series, h.sesiones).filter((s) => s.ejercicioId === ejercicio.id);
  const propias = ejercicio.modo === "segundos" ? enSegundos(ejercicio.id, h.sesiones, delEjercicio) : delEjercicio;
  // Paso 1: se ignoran las series fuera de PAR-40 y quedan marcadas para revisión (también las de calentamiento).
  const { validas, marcadas } = separarSeries(propias, ejercicio.modo);
  const validasIds = new Set(validas.map((s) => s.id));
  const regs: RegistroEjercicio[] = [];
  const conSeries: ConSeries[] = [];
  const propiasDeSesion = agruparPorSesion(propias);
  for (const sesion of sesiones) {
    const todas = propiasDeSesion.get(sesion.id) ?? [];
    if (todas.length > 0) conSeries.push({ sesion, todas });
    const trabajoTodas = todas.filter((s) => !s.calentamiento);
    if (ejercicio.modo === "segundos") {
      // D143 `[SUPUESTO D143]`: en una sesión de transición la foto de una plancha está en reps: vale el rango por defecto.
      const reg = registroSegundos(ejercicio.id, fotoEnSegundos(sesion), todas, trabajoTodas, validasIds);
      if (reg !== null) regs.push(reg);
      continue;
    }
    const foto = sesion.fotoPlan.find((e) => e.ejercicioId === ejercicio.id);
    const planificadas = foto === undefined ? null : foto.series;
    // Las planificadas son las primeras N tal como se cargaron; una inválida no se reemplaza por una extra.
    const planTodas = planificadas === null ? trabajoTodas : trabajoTodas.slice(0, planificadas);
    const plan = planTodas.filter((s) => validasIds.has(s.id));
    if (plan.length === 0) continue;
    regs.push({
      sesion,
      trabajo: trabajoTodas.filter((s) => validasIds.has(s.id)),
      plan,
      ordenPlan: planTodas,
      planInvalida: plan.length < planTodas.length,
      planificadas,
      rango: foto === undefined ? null : { min: foto.repsMin, max: foto.repsMax },
      todas,
      comoAlternativa: false,
    });
  }
  return { regs, marcadas, conSeries, propiasDeSesion, validasIds };
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): el registro de una sesión de un ejercicio por segundos.
 * - Las planificadas son las de todos los puestos de la foto con este ejercicio: en cada puesto, las primeras N series de
 *   trabajo de ese puesto (N = las series de ese puesto). Para subir, todas tienen que llegar al tope con dolor leve: con el
 *   ejercicio dos veces en el día, el segundo puesto también cuenta.
 * - El tope es el de la foto (uno solo por ejercicio, `fotoDelPlan`), o el objetivo guardado al elegirlo como alternativa
 *   (`objetivosAlternativa`) si es menor: un solo objetivo por ejercicio en la sesión, el menor.
 * - Sin el ejercicio en la foto (lo hizo solo como alternativa), el tope es el objetivo guardado al elegirlo, sin
 *   reconstruirlo; sin objetivo guardado (una sesión de antes de guardarlo), `null` (vale el de la rutina, como antes).
 * - Con alguna serie de trabajo en un puesto que tenía otro ejercicio, se usó como alternativa: no sube (`comoAlternativa`).
 */
function registroSegundos(
  id: string,
  sesion: Sesion,
  todas: Serie[],
  trabajoTodas: Serie[],
  validasIds: ReadonlySet<string>,
): RegistroEjercicio | null {
  const puestos = sesion.fotoPlan.flatMap((e, i) => (e.ejercicioId === id ? [i] : []));
  const objetivo = sesion.objetivosAlternativa?.find((o) => o.ejercicioId === id);
  const enPuesto = (i: number) => trabajoTodas.filter((s) => posicionYNumero(s).posicion === i);
  const planTodas =
    puestos.length === 0 ? trabajoTodas : puestos.flatMap((i) => enPuesto(i).slice(0, sesion.fotoPlan[i]?.series ?? 0));
  const plan = planTodas.filter((s) => validasIds.has(s.id));
  if (plan.length === 0) return null;
  const primera = puestos.length === 0 ? undefined : sesion.fotoPlan[puestos[0] as number];
  let rango = primera === undefined ? null : { min: primera.repsMin, max: primera.repsMax };
  if (objetivo !== undefined && (rango === null || objetivo.repsMax < rango.max))
    rango = { min: objetivo.repsMin, max: objetivo.repsMax };
  return {
    sesion,
    trabajo: trabajoTodas.filter((s) => validasIds.has(s.id)),
    plan,
    ordenPlan: planTodas,
    planInvalida: plan.length < planTodas.length,
    planificadas: puestos.length === 0 ? null : puestos.reduce((n, i) => n + (sesion.fotoPlan[i]?.series ?? 0), 0),
    // El mínimo nunca pasa del tope (`minimoAlTope`), también en una foto guardada antes de este arreglo: un cálculo que
    // acota al mínimo (las bajadas) no puede subir el tope.
    rango: rango === null ? null : minimoAlTope("segundos", rango),
    todas,
    comoAlternativa: trabajoTodas.some((s) => !puestos.includes(posicionYNumero(s).posicion)),
  };
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): por qué la última sesión con un ejercicio por segundos deja subir su tope o no.
 * `sube`: estaba en el plan, no se usó como alternativa, la sesión terminó, no fue de descarga y todas las series
 * planificadas de todos sus puestos (válidas) llegaron al objetivo con dolor leve (0 a 3, sin punzante) en toda serie del ejercicio. Si no, el
 * motivo por el que no sube (para el texto).
 */
export type MotivoCota =
  | "sube"
  | "en-curso"
  | "descarga"
  | "alternativa-fuera"
  | "alternativa"
  | "dolor"
  | "plan-invalido"
  | "no-llega"
  | "transicion";

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): la garantía única de los ejercicios por segundos. `objetivo` es el último objetivo
 * mostrado del ejercicio (el de la última sesión donde apareció, con series o sin ellas) y `tope`, lo más que puede
 * sugerirse ahora: `objetivo + 5` si esa sesión deja subir (`motivo` "sube"), si no `objetivo`.
 */
export type CotaSegundos = {
  sesionId: string;
  objetivo: number;
  tope: number;
  motivo: MotivoCota;
  /** Series planificadas del ejercicio en esa sesión, sumando sus puestos (para el texto). */
  planificadas: number;
};

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): la cota de un ejercicio por segundos, desde la sesión más nueva (de cualquier
 * estado, también la en curso) donde el ejercicio apareció con un objetivo:
 * - el objetivo mostrado es el menor entre su tope en la foto del plan (uno por ejercicio) y el objetivo guardado al
 *   elegirlo como alternativa (`objetivosAlternativa`);
 * - una sesión vieja o de un respaldo sin objetivo guardado usa lo que hay: la foto; si se hizo como alternativa sin dato,
 *   el máximo de segundos (válidos) que hizo en esa sesión, ya terminada; si no hizo series, sigue con la anterior;
 * - nunca sale del tope de la rutina: si la rutina se editó después de esa sesión, no hay cota (D142: editar la rutina
 *   vuelve al rango de la rutina, lo decide Mauro). Sin ninguna sesión con el ejercicio, tampoco.
 */
function cotaDe(
  id: string,
  sesiones: readonly Sesion[],
  propiasDeSesion: ReadonlyMap<string, readonly Serie[]>,
  validasIds: ReadonlySet<string>,
  rutina: ContextoCarga["rutina"],
  /** Solo las sesiones con el ejercicio en el plan (su propio puesto): la cadena desde su propio rango. */
  soloConPuesto = false,
): CotaSegundos | null {
  for (let k = sesiones.length - 1; k >= 0; k--) {
    const c = cotaDeSesion(id, sesiones[k] as Sesion, propiasDeSesion, validasIds, soloConPuesto);
    if (c === null) continue;
    if (rutina !== null && rutina.creadaEn > c.sesion.inicio) return null;
    const { sesion, objetivo, motivo, planificadas } = c;
    // D149 (REQ-F6-02, REQ-F6-17), decisión de Mauro ("Mantener la subida"): si la última sesión con el ejercicio fue de
    // descarga y la descarga mantuvo la subida de la última sesión normal, la cota es ese mismo objetivo + 5 s.
    const mantiene = motivo === "descarga" && subidaMantenida(id, sesiones, k, c, propiasDeSesion, validasIds, rutina);
    return {
      sesionId: sesion.id,
      objetivo,
      tope: motivo === "sube" || mantiene ? objetivo + SALTO_SEGUNDOS : objetivo,
      motivo: mantiene ? "sube" : motivo,
      planificadas,
    };
  }
  return null;
}

/** El objetivo mostrado de un ejercicio por segundos en una sesión y por qué esa sesión deja subir o no (`cotaDe`). */
type CotaDeSesion = {
  sesion: Sesion;
  objetivo: number;
  motivo: MotivoCota;
  /** El motivo sin mirar si la sesión fue de descarga (D149). */
  motivoSinDescarga: MotivoCota;
  /** Todas las series planificadas de todos sus puestos se hicieron y son válidas. */
  completa: boolean;
  planificadas: number;
};

function cotaDeSesion(
  id: string,
  original: Sesion,
  propiasDeSesion: ReadonlyMap<string, readonly Serie[]>,
  validasIds: ReadonlySet<string>,
  soloConPuesto: boolean,
): CotaDeSesion | null {
  // D143 `[SUPUESTO D143]`: en una sesión de transición la foto de una plancha está en reps (50 a 90 no es "90 s"): su
  // objetivo es el rango por defecto en segundos (`fotoEnSegundos`) y no deja subir, así que su cota nunca pasa de 45 s.
  const sesion = fotoEnSegundos(original);
  // #246: solo una sesión de fuerza fija la cota; la foto de una de movilidad o de postura no es un objetivo por segundos.
  if (sesion.tipo !== "fuerza") return null;
  const todas = propiasDeSesion.get(sesion.id) ?? [];
  // D143: una sesión de antes con el ejercicio en repeticiones no fija la cota (su foto está en reps): primera vez.
  if (!sesionEnSegundosPara(sesion, id, todas)) return null;
  const trabajo = todas.filter((s) => !s.calentamiento);
  const puestos = sesion.fotoPlan.flatMap((e, i) => (e.ejercicioId === id ? [i] : []));
  if (soloConPuesto && puestos.length === 0) return null;
  const guardado = sesion.objetivosAlternativa?.find((o) => o.ejercicioId === id);
  const enOtroPuesto = trabajo.some((s) => !puestos.includes(posicionYNumero(s).posicion));
  const enLaFoto = puestos.length === 0 ? null : Math.min(...puestos.map((i) => sesion.fotoPlan[i]?.repsMax ?? 0));
  const hechos = trabajo.flatMap((s) => (validasIds.has(s.id) && s.segundos !== null ? [s.segundos] : []));
  // Sin objetivo guardado, el máximo hecho solo vale con la sesión terminada: en la sesión en curso (retomada) es un
  // dato a medias, y la tarjeta sigue con lo que mostró al elegirla.
  const comoAlternativa =
    guardado !== undefined
      ? guardado.repsMax
      : enOtroPuesto && hechos.length > 0 && terminada(sesion)
        ? Math.max(...hechos)
        : null;
  const candidatos = [enLaFoto, comoAlternativa].filter((x): x is number => x !== null && Number.isInteger(x));
  if (candidatos.length === 0) return null;
  const objetivo = Math.min(...candidatos);
  const enPuesto = (i: number) => trabajo.filter((s) => posicionYNumero(s).posicion === i);
  const planificadas = puestos.reduce((n, i) => n + (sesion.fotoPlan[i]?.series ?? 0), 0);
  const planes = puestos.map((i) => ({ n: sesion.fotoPlan[i]?.series ?? 0, plan: enPuesto(i) }));
  const completas = planificadas > 0 && planes.every((p) => p.plan.length >= p.n);
  const planTodas = planes.flatMap((p) => p.plan.slice(0, p.n));
  const validas = planTodas.every((s) => validasIds.has(s.id));
  let motivoSinDescarga: MotivoCota;
  if (deTransicion(sesion, id)) motivoSinDescarga = "transicion";
  else if (puestos.length === 0) motivoSinDescarga = "alternativa-fuera";
  else if (guardado !== undefined || enOtroPuesto) motivoSinDescarga = "alternativa";
  else if (!todas.every(dolorLeve)) motivoSinDescarga = "dolor";
  else if (completas && !validas) motivoSinDescarga = "plan-invalido";
  else if (completas && planTodas.every((s) => s.segundos !== null && s.segundos >= objetivo))
    motivoSinDescarga = "sube";
  else motivoSinDescarga = "no-llega";
  const motivo: MotivoCota = !terminada(sesion)
    ? "en-curso"
    : sesion.descarga === true
      ? "descarga"
      : motivoSinDescarga;
  return { sesion, objetivo, motivo, motivoSinDescarga, completa: completas && validas, planificadas };
}

/**
 * D149 (REQ-F6-02, REQ-F6-17), decisión de Mauro ("Mantener la subida"): la garantía única por segundos deja +5 s después
 * de una o más sesiones de descarga solo si, yendo hacia atrás desde la de descarga en `k`, todas las sesiones con el
 * ejercicio hasta la última normal son de descarga, terminadas, con el ejercicio en su puesto del plan, el mismo objetivo,
 * todas las series planificadas hechas y válidas y dolor leve (0 a 3, sin punzante) en todas sus series, y esa última
 * normal deja subir (`sube`) con el mismo objetivo. Es solo la cota: lo demás que pide mantener la subida (bajadas, dolor
 * del patrón, sesión mala, reloj) lo decide `subidaTrasDescarga` en la sugerencia, que nunca pasa la cota.
 */
function subidaMantenida(
  id: string,
  sesiones: readonly Sesion[],
  k: number,
  ultimaDescarga: CotaDeSesion,
  propiasDeSesion: ReadonlyMap<string, readonly Serie[]>,
  validasIds: ReadonlySet<string>,
  rutina: ContextoCarga["rutina"],
): boolean {
  const descargaSirve = (c: CotaDeSesion) =>
    c.objetivo === ultimaDescarga.objetivo &&
    c.completa &&
    (c.motivoSinDescarga === "sube" || c.motivoSinDescarga === "no-llega");
  if (!descargaSirve(ultimaDescarga)) return false;
  for (let j = k - 1; j >= 0; j--) {
    const c = cotaDeSesion(id, sesiones[j] as Sesion, propiasDeSesion, validasIds, false);
    if (c === null) continue;
    if (rutina !== null && rutina.creadaEn > c.sesion.inicio) return false;
    if (c.motivo === "descarga") {
      if (!descargaSirve(c)) return false;
      continue;
    }
    return c.motivo === "sube" && c.objetivo === ultimaDescarga.objetivo;
  }
  return false;
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): la cota de un ejercicio por segundos con su historial (`cotaDe`), para quien la
 * necesita fuera de la sugerencia (los tests y el oráculo). `sugerirCarga` la aplica siempre: ninguna sugerencia por
 * segundos la pasa.
 */
export function cotaSegundos(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  rutina: ContextoCarga["rutina"],
): CotaSegundos | null {
  if (ejercicio.modo !== "segundos") return null;
  const { propiasDeSesion, validasIds } = registros(ejercicio, historial);
  return cotaDe(ejercicio.id, ordenarSesiones(historial.sesiones), propiasDeSesion, validasIds, rutina);
}

const TEXTO_POR_MINUTOS =
  "mismo tiempo: si te quedó fácil, subí un poco la resistencia o la velocidad, mientras puedas hablar.";

/** D142: el texto de "mismo tope" cuando la cota manda, con el motivo de la última sesión con el ejercicio. */
function textoCota(c: CotaSegundos): string {
  switch (c.motivo) {
    case "en-curso":
      return `mismo tope: en esta sesión este ejercicio ya tiene el objetivo de ${c.objetivo} s, y es uno solo por ejercicio.`;
    case "descarga":
      return "mismo tope: la última sesión fue de descarga, y una sesión de descarga no sube la carga.";
    case "alternativa-fuera":
      return "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube.";
    case "alternativa":
      return "mismo tope: en tu última sesión también hiciste este ejercicio como alternativa en otro puesto, y una sesión así no sube el tope.";
    case "dolor":
      return `mismo tope: en tu última sesión hubo dolor de más de ${DOLOR_LEVE_SEGUNDOS}, o punzante, en una serie de este ejercicio; para subir no puede haber ${DOLOR_QUE_FRENA} en ninguna.`;
    case "transicion":
      return `mismo tope: tu última sesión con este ejercicio empezó cuando todavía se medía por repeticiones, así que no sube de ${c.objetivo} s.`;
    case "plan-invalido":
      return "mismo tope: en tu última sesión una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas.";
    default:
      return `mismo tope: todavía no hiciste ${c.planificadas === 1 ? "la serie" : `las ${c.planificadas} series`} al tope (${c.objetivo} s) sin ${DOLOR_QUE_FRENA} en ninguna serie de este ejercicio.`;
  }
}

const baseDe = (r: RegistroEjercicio): Centesimas => r.tanteo ?? Math.min(...r.plan.map((s) => s.carga));

/**
 * D139 `[SUPUESTO D139]` (REQ-F6-01): dos cargas cuentan como la misma si difieren menos que la mitad del paso del
 * ejercicio (o menos que 0,5 kg si el paso es 0), para que una serie en kg y otra en lb (100 kg y 220,5 lb = 100,02 kg)
 * no pasen por series de distinta carga. Ante la duda, la opción que sube menos.
 */
const toleranciaCarga = (ejercicio: EjercicioCarga): Centesimas => (ejercicio.paso > 0 ? ejercicio.paso / 2 : 50);

/**
 * Las series planificadas con la carga más alta de la sesión (D139); con series rectas, todas. Se baja desde la carga
 * más alta mientras la siguiente carga difiera de la anterior menos que la tolerancia (en cadena): así el grupo de las
 * más pesadas es el más grande posible y todas tienen que llegar al tope (la opción que sube menos).
 */
function masPesadas(ejercicio: EjercicioCarga, r: RegistroEjercicio): Serie[] {
  const tol = toleranciaCarga(ejercicio);
  const distintas = [...new Set(r.plan.map((s) => s.carga))].sort((a, b) => b - a);
  let corte = distintas[0] ?? 0;
  for (let i = 1; i < distintas.length; i++) {
    const actual = distintas[i] as number;
    if (corte - actual >= tol) break;
    corte = actual;
  }
  return r.plan.filter((s) => s.carga >= corte);
}

/** Las series planificadas no tienen todas la misma carga (top set y back-off, pirámide): D139. */
const conDistintaCarga = (ejercicio: EjercicioCarga, r: RegistroEjercicio): boolean =>
  ejercicio.modo === "kg" && r.tanteo === undefined && masPesadas(ejercicio, r).length < r.plan.length;

/**
 * D157: la primera vez la app pide ajustar el peso, así que ir subiendo de serie en serie es buscarlo, no una pirámide
 * (D139, D141). Vale la carga planificada más alta que terminó en el rango con el RIR exigido (`rir`); `null` si las series
 * no van de menos a más, si dolió, si fue una sesión de descarga o si esa carga no pasa a la más liviana en 50 % o más (es una pirámide): ahí sigue
 * D30 (la más baja).
 */
function pesoDeTanteo(ejercicio: EjercicioCarga, r: RegistroEjercicio, rir: number): Centesimas | null {
  if (!conDistintaCarga(ejercicio, r) || r.sesion.descarga === true || r.planInvalida) return null;
  if (r.todas.some(hayCorteDolor)) return null;
  if (r.plan.some((s, i) => i > 0 && s.carga < (r.plan[i - 1] as Serie).carga)) return null;
  const minimo = r.rango?.min ?? 1;
  const sirven = r.plan.filter((s) => s.rir !== null && s.rir >= rir && s.reps !== null && s.reps >= minimo);
  const carga = Math.max(0, ...sirven.map((s) => s.carga));
  // Una pirámide sube de a poco (80, 90 y 100 kg); quien busca su peso, no (20, 40 y 60 kg).
  return carga * 1000 >= baseDe(r) * (1000 + SALTO_DE_TANTEO) ? carga : null;
}

/**
 * D141: carga del top set de una sesión: la más baja del grupo de las más pesadas (la opción que sube menos si el grupo
 * junta cargas a menos de medio paso, D139). Con series rectas, la base.
 */
const topDe = (ejercicio: EjercicioCarga, r: RegistroEjercicio): Centesimas =>
  conDistintaCarga(ejercicio, r) ? Math.min(...masPesadas(ejercicio, r).map((s) => s.carga)) : baseDe(r);

/** D141: números (desde 1, en el orden del plan) de las series del top set de la sesión. */
const seriesTop = (ejercicio: EjercicioCarga, r: RegistroEjercicio): number[] => {
  const pesadas = new Set(masPesadas(ejercicio, r));
  return r.ordenPlan.flatMap((s, i) => (pesadas.has(s) ? [i + 1] : []));
};

/** Lo que pide toda subida: no es de descarga y se hicieron todas las series planificadas, todas válidas. */
function planCompleto(r: RegistroEjercicio): boolean {
  // DES-D3-09 (PAR-78): una sesión marcada como de descarga nunca habilita una suba, aunque haya hecho todo.
  if (r.sesion.descarga === true) return false;
  // D142 `[SUPUESTO D142]`: usar un ejercicio por segundos como alternativa no le sube el tope.
  if (r.comoAlternativa) return false;
  return !(r.planificadas === null || r.planificadas <= 0 || r.planInvalida || r.plan.length < r.planificadas);
}

/** D142, decisión de Mauro ("Hasta 3", 2026-12-16): el dolor más alto que todavía deja subir el tope por segundos. */
export const DOLOR_LEVE_SEGUNDOS = 3;

/**
 * D142 (REQ-F6-02), decisión de Mauro ("Hasta 3", 2026-12-16): una serie por segundos con dolor leve, que no frena la
 * subida del tope: dolor válido de 0 a 3 y sin punzante. Un dolor que no es un entero de 0 a 10 cuenta como dolor
 * (fail-closed), y de 4 en adelante además es un corte (PAR-34, `hayCorteDolor`).
 */
const dolorLeve = (s: Serie): boolean => s.punzante !== true && dolorValido(s.dolor) && s.dolor <= DOLOR_LEVE_SEGUNDOS;

/**
 * D142 (REQ-F6-02), decisión de Mauro ("Hasta 3"): toda serie del ejercicio en la sesión tuvo dolor leve (0 a 3, sin
 * punzante): las planificadas, las de calentamiento y las extras (también una fuera de PAR-40).
 */
const sesionConDolorLeve = (r: RegistroEjercicio): boolean => r.todas.every(dolorLeve);

/**
 * D142, decisión de Mauro ("Hasta 3"): cómo dicen los textos por segundos el dolor que frena la subida del tope ("sin
 * dolor de más de 3 ni punzante en ninguna serie"). `[SUPUESTO]` texto borrador para la revisión profesional (PAR-45).
 */
const DOLOR_QUE_FRENA = `dolor de más de ${DOLOR_LEVE_SEGUNDOS} ni punzante`;

/**
 * Condición de siempre (REQ-F6-01): todas las series planificadas con la carga base, al tope y con el RIR exigido. D142:
 * en los ejercicios por segundos no se pide RIR (ni se mira el que tenga guardado una serie vieja): alcanza con llegar al
 * tope de segundos en todas, con dolor leve (0 a 3, sin punzante) en toda serie del ejercicio en la sesión
 * (`sesionConDolorLeve`, D142, decisión de Mauro "Hasta 3").
 */
function cumple(
  ejercicio: EjercicioCarga,
  r: RegistroEjercicio,
  base: Centesimas,
  max: number,
  rirExigido: number,
): boolean {
  if (!planCompleto(r)) return false;
  if (ejercicio.modo === "segundos" && !sesionConDolorLeve(r)) return false;
  return r.plan.every((s) => {
    if (ejercicio.modo === "segundos") return dolorLeve(s) && s.segundos !== null && s.segundos >= max;
    if (s.rir === null || s.rir < rirExigido) return false;
    if (ejercicio.modo === "kg" && s.carga !== base) return false;
    return s.reps !== null && s.reps >= max;
  });
}

/**
 * Por qué una sesión con series de distinta carga sube o no (D139). Cada motivo tiene su texto (REQ-F6-15).
 * - `descarga`: la sesión fue de descarga (DES-D3-09); el texto es el de siempre.
 * - `plan-invalido`: alguna serie planificada está fuera de PAR-40 y quedó para revisar.
 * - `plan-incompleto`: no se hicieron todas las series planificadas.
 * - `sin-rir`: alguna serie planificada no tiene el RIR anotado; ante la duda, no sube.
 * - `no-llega`: la más pesada (o alguna de las más pesadas) no llegó al tope con el RIR exigido.
 * - `sesion-mala`: `[SUPUESTO D139]` la más pesada llegó, pero la sesión es mala (PAR-36).
 * - `sube`: la más pesada llegó al tope con el RIR exigido; el resto lo deciden los frenos y los topes.
 */
type MotivoPesada = "descarga" | "plan-invalido" | "plan-incompleto" | "sin-rir" | "no-llega" | "sesion-mala" | "sube";

/**
 * D139 (REQ-F6-01): con series planificadas de distinta carga en kg, la subida mira la serie más pesada (o las más
 * pesadas, si varias comparten la carga más alta): todas al tope del rango con el RIR exigido. Las más livianas no
 * necesitan llegar al tope, pero todas tienen que tener el RIR anotado (ante la duda, no sube). `[SUPUESTO D139]`
 * Mientras Mauro no lo decida, no sube si la sesión es mala (PAR-36: alguna serie de trabajo con RIR 0 o debajo del
 * mínimo del rango), como hoy. Con series rectas devuelve null: rige `cumple`.
 */
function motivoMasPesada(
  ejercicio: EjercicioCarga,
  r: RegistroEjercicio,
  max: number,
  rirExigido: number,
): MotivoPesada | null {
  if (!conDistintaCarga(ejercicio, r)) return null;
  // DES-D3-09 (PAR-78): una sesión marcada como de descarga nunca habilita una suba.
  if (r.sesion.descarga === true) return "descarga";
  if (r.planInvalida) return "plan-invalido";
  if (r.planificadas === null || r.planificadas <= 0 || r.plan.length < r.planificadas) return "plan-incompleto";
  if (r.plan.some((s) => s.rir === null)) return "sin-rir";
  const llega = masPesadas(ejercicio, r).every(
    (s) => s.rir !== null && s.rir >= rirExigido && s.reps !== null && s.reps >= max,
  );
  if (!llega) return "no-llega";
  return noDejaSubir(r.trabajo, r.rango?.min ?? null, ejercicio.modo) ? "sesion-mala" : "sube";
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): por segundos el mínimo del rango nunca pasa del tope; si pasa, baja al tope. Pasa
 * cuando el mismo ejercicio está en dos días con rangos distintos (20 a 30 s y 40 a 50 s): el tope vigente es uno solo y
 * puede quedar debajo del mínimo del otro día. Sin esto, una bajada (que nunca baja del mínimo) subía el tope hasta el
 * mínimo (35 → 40 s con dos malas sesiones). Con reps o kg el rango queda como está.
 */
function minimoAlTope(modo: EjercicioCarga["modo"], r: { min: number; max: number }): { min: number; max: number } {
  return modo === "segundos" && r.min > r.max ? { min: r.max, max: r.max } : r;
}

/**
 * `topePropio`: D142 `[SUPUESTO D142]` (REQ-F6-02), lo más que permite la regla desde el propio rango del ejercicio por
 * segundos. Si la última sesión lo tuvo solo como alternativa (sin puesto propio) y `contexto.rutina` es su propio puesto
 * (`rutinaPropia`), su objetivo de entonces no pasa de eso: la foto de su propio puesto no hereda el tope del puesto que
 * reemplazó.
 */
function rangoVigente(
  ejercicio: EjercicioCarga,
  r: RegistroEjercicio,
  contexto: ContextoCarga,
  topePropio: () => number | null,
): { min: number; max: number } {
  if (contexto.rutina !== null && contexto.rutina.creadaEn > r.sesion.inicio) {
    return minimoAlTope(ejercicio.modo, { min: contexto.rutina.repsMin, max: contexto.rutina.repsMax });
  }
  if (r.rango !== null && ejercicio.modo === "segundos" && r.planificadas === null && contexto.rutinaPropia === true) {
    const propio = topePropio();
    if (propio !== null && r.rango.max > propio) return minimoAlTope(ejercicio.modo, { min: r.rango.min, max: propio });
  }
  if (r.rango !== null) return r.rango;
  return minimoAlTope(
    ejercicio.modo,
    contexto.rutina === null ? { min: 0, max: 0 } : { min: contexto.rutina.repsMin, max: contexto.rutina.repsMax },
  );
}

/**
 * D149 (REQ-F6-02, REQ-F6-17), decisión de Mauro ("Mantener la subida", 2026-12-16): por qué la descarga hizo perder la
 * subida que la última sesión normal había ganado (para el texto, REQ-F6-15).
 */
type MotivoPerdida =
  | "dolor"
  | "incompleta"
  | "invalida"
  | "sin-rir"
  | "mala"
  | "alternativa"
  | "reloj"
  | "cambio"
  | "normal"
  | "rutina"
  | "bajada";

/**
 * D149: `decisora` es la última sesión normal que cuenta, que había ganado la subida y la mantiene a través de las
 * sesiones de descarga que le siguen; `perdida`, por qué la descarga la hizo perder. null: no hay subida ganada que la
 * descarga pueda mantener o perder (rige lo de siempre).
 */
type TrasDescarga = { decisora: RegistroEjercicio } | { perdida: MotivoPerdida } | null;

/** D149 (Mauro, "Okey a todos"): con 14 días o más sin el ejercicio la subida guardada se pierde (sin escalón). */
const DIAS_PIERDE_GUARDADA = 14;

/** El instante más nuevo de una sesión: su inicio o la última serie confirmada del ejercicio. */
const ultimoInstanteDe = (sesion: Sesion, series: readonly Serie[]): number =>
  Math.max(sesion.inicio, ...series.map((x) => x.confirmadaEn));

/**
 * D149 (REQ-F6-02, REQ-F6-17), decisión de Mauro ("Mantener la subida", 2026-12-16): la descarga no hace perder una
 * subida ya ganada. Si después de la última sesión normal que cuenta del ejercicio (`decisora`) solo hubo sesiones de
 * descarga con el ejercicio, la decisión de subir se toma con la `decisora`, siempre que:
 * - la `decisora` habilite la subida con su propio rango (la condición de siempre o la de la serie más pesada);
 * - cada sesión terminada posterior con alguna serie del ejercicio sea de descarga (la primera, siempre: si no, la subida
 *   ya le tocó a esa sesión normal y rige lo de siempre), cuente (`regs`) y no tenga nada que hoy frena una subida: dolor
 *   que corta en el patrón (PAR-34, también la ilegible; por segundos es el mismo que el dolor de más de 3), una serie
 *   planificada fuera de rango, series planificadas sin hacer, el ejercicio como alternativa, RIR sin
 *   anotar, una sesión mala (PAR-36) o una fecha anterior a la de la `decisora` (reloj);
 * - (D149; Mauro, "Okey a todos") cada descarga use la misma carga (base y top set) y el mismo rango que la `decisora` (por segundos,
 *   el mismo tope: el mínimo es el del día);
 * - no corresponda ninguna bajada: dos malas sesiones hasta la `decisora`, un desbloqueo posterior a ella, 14 días o más
 *   sin el ejercicio entre esas sesiones o hasta ahora (D149, Mauro, "Okey a todos": sin el escalón del patrón) o una semana que
 *   empezó con una bajada (D28);
 * - la rutina no se haya editado después de la `decisora` (editar la rutina vuelve al rango de la rutina).
 * Se usa una sola vez: una sesión normal posterior con el ejercicio que no cuenta la gasta (`normal`), y una que cuenta
 * pasa a ser la `decisora`, sin descarga detrás.
 */
function subidaTrasDescarga(e: {
  ejercicio: EjercicioCarga;
  regs: readonly RegistroEjercicio[];
  sesiones: readonly Sesion[];
  propiasDeSesion: ReadonlyMap<string, readonly Serie[]>;
  validasIds: ReadonlySet<string>;
  cortePatron: (sesionId: string) => boolean;
  /** Dolor del patrón alrededor de la descarga: un corte en cualquier sesión del patrón posterior a la `decisora`, con o sin
   * el ejercicio, o el freno por dolor (PAR-34) que ya regía en la `decisora`. */
  dolorAlrededor: (decisora: Sesion) => boolean;
  dosMalasEn: (lista: readonly RegistroEjercicio[]) => boolean;
  contexto: ContextoCarga;
  rirExigido: number;
  diasSinEjercicio: number;
  bajadaEnSemana: boolean;
}): TrasDescarga {
  const { ejercicio, regs } = e;
  let k = regs.length - 1;
  while (k >= 0 && (regs[k] as RegistroEjercicio).sesion.descarga === true) k--;
  const decisora = regs[k];
  if (decisora === undefined || decisora.rango === null) return null;
  const id = ejercicio.id;
  // Las sesiones terminadas posteriores con alguna serie del ejercicio (como `conSeries`): una sesión sin series de un
  // ejercicio no cuenta para él, como siempre.
  const posteriores = ordenarSesiones(
    e.sesiones.filter(
      (x) => terminada(x) && compararSesiones(x, decisora.sesion) > 0 && (e.propiasDeSesion.get(x.id)?.length ?? 0) > 0,
    ),
  );
  // Sin descarga justo después de la `decisora`, rige lo de siempre: la subida ya le tocó a esa sesión normal.
  if (posteriores[0]?.descarga !== true) return null;
  const rango = decisora.rango;
  const base = baseDe(decisora);
  const habilita =
    cumple(ejercicio, decisora, base, rango.max, e.rirExigido) ||
    motivoMasPesada(ejercicio, decisora, rango.max, e.rirExigido) === "sube";
  if (!habilita) return null;
  const perdida = (motivo: MotivoPerdida): TrasDescarga => ({ perdida: motivo });
  // Revisión crítica del PR #339: un corte del patrón en una sesión de la descarga sin este ejercicio, o un freno por
  // dolor que ya regía en la `decisora`, también hacen perder la subida (si no, las descargas limpias vencían el freno).
  if (e.dolorAlrededor(decisora.sesion)) return perdida("dolor");
  if (e.contexto.rutina !== null && e.contexto.rutina.creadaEn > decisora.sesion.inicio) return perdida("rutina");
  if (e.dosMalasEn(regs.slice(0, k + 1))) return perdida("bajada");
  if (e.contexto.desbloqueos.some((d) => d.ejercicioId === id && d.fecha > decisora.sesion.inicio))
    return perdida("bajada");
  const instanteDecisora = ultimoInstanteDe(decisora.sesion, decisora.todas);
  let anterior = decisora.sesion;
  for (const x of posteriores) {
    if (x.descarga !== true) return perdida("normal");
    if (diasEntre(anterior.diaLogico, x.diaLogico) >= DIAS_PIERDE_GUARDADA) return perdida("bajada");
    anterior = x;
    const todas = e.propiasDeSesion.get(x.id) ?? [];
    // PAR-34: un corte (dolor de 4 o más, punzante o ilegible) en el patrón; por segundos, lo mismo que no tener dolor leve.
    if (e.cortePatron(x.id) || todas.some(hayCorteDolor) || (ejercicio.modo === "segundos" && !todas.every(dolorLeve)))
      return perdida("dolor");
    const instante = ultimoInstanteDe(x, todas);
    if (!Number.isFinite(instante) || !Number.isFinite(instanteDecisora) || x.inicio < instanteDecisora)
      return perdida("reloj");
    const r = regs.find((y) => y.sesion.id === x.id);
    if (r === undefined) {
      const trabajo = todas.filter((y) => !y.calentamiento);
      if (trabajo.some((y) => !e.validasIds.has(y.id))) return perdida("invalida");
      return perdida(x.fotoPlan.some((f) => f.ejercicioId === id) ? "incompleta" : "alternativa");
    }
    if (r.comoAlternativa || r.planificadas === null) return perdida("alternativa");
    if (r.planInvalida) return perdida("invalida");
    if (r.planificadas <= 0 || r.plan.length < r.planificadas) return perdida("incompleta");
    if (ejercicio.modo !== "segundos" && r.plan.some((y) => y.rir === null)) return perdida("sin-rir");
    if (noDejaSubir(r.trabajo, r.rango?.min ?? null, ejercicio.modo)) return perdida("mala");
    const mismaCarga =
      ejercicio.modo !== "kg" || (baseDe(r) === base && topDe(ejercicio, r) === topDe(ejercicio, decisora));
    // Por segundos el tope es uno solo por ejercicio y el mínimo es el del día (D142): alcanza con el mismo tope.
    const mismoMin = ejercicio.modo === "segundos" || r.rango?.min === rango.min;
    if (!mismaCarga || r.rango === null || !mismoMin || r.rango.max !== rango.max) return perdida("cambio");
  }
  if (e.diasSinEjercicio >= DIAS_PIERDE_GUARDADA || e.bajadaEnSemana) return perdida("bajada");
  return { decisora };
}

/** D149 (REQ-F6-15): el texto cuando la descarga hizo perder la subida de antes, con el motivo verdadero. */
function textoPerdida(motivo: MotivoPerdida, cargaTxt: string, misma: string): string {
  const fin = "así que no se mantiene la subida de antes de la descarga.";
  switch (motivo) {
    case "dolor":
      return `${cargaTxt}${misma}: hubo dolor que frena la subida (de 4 o más, punzante o que no se puede leer) en este ejercicio o en su patrón, en la descarga o justo antes, ${fin}`;
    case "incompleta":
      return `${cargaTxt}${misma}: en la semana de descarga no hiciste todas las series planificadas de este ejercicio, ${fin}`;
    case "invalida":
      return `${cargaTxt}${misma}: en la semana de descarga una de las series planificadas tiene datos fuera de rango y quedó para revisar, ${fin}`;
    case "sin-rir":
      return `${cargaTxt}${misma}: en la semana de descarga una serie no tiene el RIR anotado, ${fin}`;
    case "mala":
      return `${cargaTxt}${misma}: en la semana de descarga una serie terminó con RIR 0 o debajo del mínimo del rango, ${fin}`;
    case "alternativa":
      return `${cargaTxt}${misma}: en la semana de descarga hiciste este ejercicio fuera de su puesto del plan, ${fin}`;
    case "reloj":
      return `${cargaTxt}${misma}: la fecha de tu sesión de descarga es anterior a la de tu última sesión normal; revisá el reloj, ${fin}`;
    case "cambio":
      return `${cargaTxt}${misma}: en la semana de descarga usaste otra carga u otro rango que en tu última sesión normal, ${fin}`;
    case "normal":
      return `${cargaTxt}${misma}: la subida de antes de la descarga era para la primera sesión normal con este ejercicio, y esa ya pasó.`;
    case "rutina":
      return `${cargaTxt}${misma}: editaste la rutina después de tu última sesión normal, ${fin}`;
    default:
      return `${cargaTxt}${misma}: después de tu última sesión normal correspondió una bajada (por días sin el ejercicio, dos malas sesiones o un desbloqueo), ${fin}`;
  }
}

/** D149 (REQ-F6-15): lo que se suma al texto de una subida que viene de la sesión anterior a la descarga. */
export const TEXTO_SUBIDA_GUARDADA =
  "Viene de tu última sesión antes de la descarga: la descarga no te hace perder la subida.";

export function sugerirCarga(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  ahora: Instante,
): Sugerencia {
  const porRango = separarPorRango(ejercicio, historial, contexto);
  if (porRango === null) {
    const s = calcular(ejercicio, historial, contexto, ahora, true);
    return s.regla === "primera-vez" ? primeraVezDeVariante(ejercicio, s, historial, contexto, ahora) : s;
  }
  const suyo: ContextoCarga = { ...contexto, patrones: porRango.patrones };
  const sugerencia = calcular(ejercicio, porRango.historial, suyo, ahora, true, null, porRango.otros);
  return sugerencia.regla === "primera-vez"
    ? primeraVezDelRango(ejercicio, sugerencia, porRango, historial, contexto, ahora)
    : sugerencia;
}

/** D163 `[SUPUESTO]`: menos que el 30 % de un intermedio (PAR-59), y por 28 días desde que completó la versión sin pesas. */
const PORCENTAJE_DE_VARIANTE = 20;
const DIAS_DE_VARIANTE = 28;

/**
 * D163 (REQ-F6-14): un principiante que ya completó todas las series de 15 en la versión sin pesas no arranca la que sigue en la
 * carga mínima. Con algo que frena una subida (zona sensible, modo prudente, dolor, descarga o reloj atrasado), sí.
 */
function primeraVezDeVariante(
  ejercicio: EjercicioCarga,
  sugerencia: Sugerencia,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  ahora: Instante,
): Sugerencia {
  const { vieneDe = [], pesoCorporal } = contexto;
  if (contexto.experiencia !== "principiante" || ejercicio.modo !== "kg" || contexto.marca1RM !== null)
    return sugerencia;
  const completoLaDeAntes = vieneDe.some((id) => {
    const { regs } = registros({ ...ejercicio, id, modo: "reps" }, historial);
    const ultima = regs[regs.length - 1];
    if (ultima === undefined || !planCompleto(ultima)) return false;
    const dias = diasSinEntrenar(ultima.sesion.diaLogico, ahora);
    return dias < DIAS_DE_VARIANTE && !noDejaSubir(ultima.trabajo, TOPE_REPS, "reps");
  });
  if (!completoLaDeAntes || sugerencia.datos.estricto || sugerencia.datos.relojAtrasado) return sugerencia;
  const { terminadas, abiertas } = sesionesDelPatron(ejercicio, historial, contexto);
  if (enSemanaDeDescarga(historial, contexto) || frenoPorDolor(terminadas, abiertas)) return sugerencia;
  const { carga } = cargaInicial(ejercicio, contexto, PORCENTAJE_DE_VARIANTE);
  if (carga === null || carga <= (sugerencia.carga ?? 0)) return sugerencia;
  return {
    ...sugerencia,
    carga,
    explicacion: `${kgTexto(carga)} kg: primera vez en este ejercicio, sale de tu peso corporal (${pesoCorporal} kg), porque ya hacés ${TOPE_REPS} repeticiones sin pesas. Ajustala para terminar todas las series con RIR 3 o más.`,
  };
}

/**
 * D160 (REQ-F6-14): la primera vez de un rango cuando el ejercicio ya tiene historial en el otro: el peso sale de ahí
 * (`cargaDeOtroRango`), con la bajada que hoy le tocaría (días sin hacerlo, dos malas sesiones o un desbloqueo). Con algo que
 * frena una subida (zona sensible, modo prudente, dolor, descarga o reloj atrasado) nunca pasa del peso del otro rango.
 */
function primeraVezDelRango(
  ejercicio: EjercicioCarga,
  sugerencia: Sugerencia,
  porRango: HistorialPorRango,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  ahora: Instante,
): Sugerencia {
  const { rutina } = contexto;
  const { regs } = registros(ejercicio, porRango.otros);
  const otra = regs[regs.length - 1];
  if (rutina === null || otra === undefined || otra.rango === null) return sugerencia;
  const reps = `de ${rutina.repsMin} a ${rutina.repsMax} repeticiones`;
  if (ejercicio.modo !== "kg")
    return {
      ...sugerencia,
      explicacion: `Primera vez ${reps} en este ejercicio: sin carga en kg. Ajustalo para terminar todas las series con 3 o más de RIR.`,
    };
  const base = baseDe(otra);
  const enSuRango = calcular(
    ejercicio,
    historial,
    { ...contexto, rutina: { repsMin: otra.rango.min, repsMax: otra.rango.max, creadaEn: rutina.creadaEn } },
    ahora,
    true,
  );
  const desde = Math.min(base, enSuRango.carga ?? base);
  const estimada = cargaDeOtroRango(ejercicio, desde, hechasCon(otra, base), rutina.repsMax);
  const { terminadas, abiertas } = sesionesDelPatron(ejercicio, historial, contexto);
  const cuidado =
    sugerencia.datos.estricto ||
    sugerencia.datos.relojAtrasado ||
    enSemanaDeDescarga(historial, contexto) ||
    frenoPorDolor(terminadas, abiertas);
  const carga = cuidado ? Math.min(estimada, Math.max(desde, ejercicio.cargaMinima)) : estimada;
  return {
    ...sugerencia,
    carga,
    explicacion: `${kgTexto(carga)} kg: primera vez ${reps}, sale de los ${kgTexto(base)} kg que hiciste de ${otra.rango.min} a ${otra.rango.max}. Ajustala para terminar todas las series con RIR 3 o más.`,
  };
}

/** La semana actual es de descarga, también sin una sesión marcada en curso (la previa, o el resumen al terminar una). */
const enSemanaDeDescarga = (historial: HistorialPatron, contexto: ContextoCarga): boolean =>
  contexto.enDescarga === true || historial.sesiones.some((s) => s.estado === "en curso" && s.descarga === true);

/** Las repeticiones (con las de reserva) de la serie planificada más floja con la carga base. */
const hechasCon = (r: RegistroEjercicio, base: Centesimas): number =>
  Math.min(...r.plan.filter((s) => s.carga === base).map((s) => (s.reps ?? 0) + (s.rir ?? 0)));

/**
 * D160: lo que la última sesión en otro rango, completa, dentro de su rango y de hace menos de 14 días, deja hacer en este. `null`
 * si no hay.
 */
function cargaDelOtroRango(
  ejercicio: EjercicioCarga,
  otros: HistorialPatron | null,
  repsMax: number,
  ahora: Instante,
): { carga: Centesimas; base: Centesimas; min: number; max: number } | null {
  if (otros === null) return null;
  const previas = otros.sesiones.filter((s) => s.inicio < ahora);
  const { regs } = registros(ejercicio, { ...otros, sesiones: previas });
  const otra = regs[regs.length - 1];
  if (otra === undefined || otra.rango === null || !planCompleto(otra)) return null;
  if (noDejaSubir(otra.trabajo, otra.rango.min, ejercicio.modo)) return null;
  if (diasSinEntrenar(otra.sesion.diaLogico, ahora) >= DIAS_PIERDE_GUARDADA) return null;
  const base = baseDe(otra);
  return {
    carga: cargaDeOtroRango(ejercicio, base, hechasCon(otra, base), repsMax),
    base,
    min: otra.rango.min,
    max: otra.rango.max,
  };
}

type SesionDelPatron = { sesion: Sesion; delPatron: Serie[]; sinPatron: Serie[]; series: Serie[] };

/**
 * Paso 6: las sesiones con series del patrón (se leen todas, válidas o no, de cualquier sesión). [SUPUESTO] Un ejercicio con
 * dolor que no está en `contexto.patrones` frena todos los patrones mientras dure la ventana (fail-closed).
 */
function sesionesDelPatron(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
): { porSesion: SesionDelPatron[]; terminadas: SesionDelPatron[]; abiertas: SesionDelPatron[] } {
  const patronDe = (id: string) => (id === ejercicio.id ? ejercicio.patron : contexto.patrones[id]);
  const seriesDeSesion = agruparPorSesion(historial.series);
  const porSesion = ordenarSesiones(historial.sesiones)
    .map((sesion) => {
      const propias = seriesDeSesion.get(sesion.id) ?? [];
      const delPatron = propias.filter((x) => patronDe(x.ejercicioId) === ejercicio.patron);
      const sinPatron = propias.filter((x) => patronDe(x.ejercicioId) === undefined && hayCorteDolor(x));
      return { sesion, delPatron, sinPatron, series: [...delPatron, ...sinPatron] };
    })
    .filter((x) => x.series.length > 0);
  return {
    porSesion,
    terminadas: porSesion.filter((x) => terminada(x.sesion)),
    abiertas: porSesion.filter((x) => !terminada(x.sesion)),
  };
}

/**
 * D138: la base de una sesión de esta semana es la carga de un `salto-menos-reps` que se sugirió justo antes de esa
 * sesión. Se reconoce recalculando la sugerencia con el historial anterior a esa sesión y `ahora` = su inicio, sin este
 * mismo ajuste (`ajustarSalto = false`): la recursión es de un solo nivel, y como el salto exige que la carga no haya
 * subido en la semana, la sugerencia recalculada no necesita el tope ajustado para reconocerlo.
 */
function saltoQueUso(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  r: RegistroEjercicio,
  otros: HistorialPatron | null,
): "salto-menos-reps" | "salto-holgura" | null {
  const previas = historial.sesiones.filter((x) => compararSesiones(x, r.sesion) < 0);
  const ids = new Set(previas.map((x) => x.id));
  const antes = calcular(
    ejercicio,
    { sesiones: previas, series: historial.series.filter((x) => ids.has(x.sesionId)) },
    contexto,
    r.sesion.inicio,
    false,
    null,
    otros,
  );
  if (antes.carga !== baseDe(r)) return null;
  return antes.regla === "salto-menos-reps" || antes.regla === "salto-holgura" ? antes.regla : null;
}

/** Las reglas que suben la carga. */
const SUBE_CARGA: ReadonlySet<ReglaCarga> = new Set([
  "doble-progresion",
  "salto-minimo",
  "salto-menos-reps",
  "salto-holgura",
]);

/**
 * D157 (REQ-F6-02): ¿la carga quedó liviana? Todas las series con `RIR_HOLGURA` o más en reserva y, con la carga nueva, todavía
 * salen las del mínimo del rango con el RIR exigido (`aguanta`). Si el paso pasa el 50 % de la base (de 2 a 4 kg), esa cuenta
 * nunca da: ahí hace falta el techo de repeticiones con el RIR más alto que se puede anotar, y sube con menos reps (`menosReps`).
 */
function conHolgura(
  nueva: Centesimas,
  base: Centesimas,
  series: readonly Serie[],
  rango: { min: number; max: number },
  rir: number,
  techoReps: number,
): { menosReps: boolean } | null {
  const reserva = Math.min(...series.map((s) => s.rir ?? 0));
  if (reserva < RIR_HOLGURA) return null;
  const hechas = Math.min(...series.map((s) => (s.reps ?? 0) + (s.rir ?? 0)));
  if (aguanta(nueva, base, hechas, rango.min + rir)) return { menosReps: false };
  const alTecho = series.every((s) => (s.reps ?? 0) >= techoReps);
  return superaTope(nueva, base, TOPE_SALTO_MENOS_REPS) && alTecho && reserva >= RANGOS.rirMax
    ? { menosReps: true }
    : null;
}

/** El tope de reps del salto grande: el del volumen (D138), sin bajar del mínimo del rango (D157). */
const topeConMenosReps = (
  base: Centesimas,
  nueva: Centesimas,
  logrado: number,
  tope: number,
  rango: { min: number; max: number },
): number => Math.min(rango.max, Math.max(rango.min, Math.floor((base * logrado * (1000 + tope)) / (nueva * 1000))));

function calcular(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  ahora: Instante,
  ajustarSalto: boolean,
  /**
   * D142 `[SUPUESTO D142]`: la cota por segundos que mandó en una primera pasada (la sugerencia pasaba de `tope`). Con
   * ella el tope vigente es el último objetivo mostrado y, si esa sesión no dejaba subir, no sube.
   */
  forzada: CotaSegundos | null = null,
  /** D160: las sesiones del ejercicio en los otros rangos de la rutina (`separarPorRango`). */
  otros: HistorialPatron | null = null,
): Sugerencia {
  if (!Number.isFinite(ahora)) {
    // La hora no sirve: no hay nada que calcular ni nada que subir.
    return {
      carga: null,
      repsMin: 0,
      repsMax: null,
      segMax: null,
      regla: "sin-sugerencia",
      explicacion: "Sin sugerencia: la fecha del dispositivo no es válida. Revisá el reloj.",
      datos: datosIniciales(TOPES.normal.rir),
      topeSesion: null,
      topeSemana: null,
    };
  }
  const estricto = esModoEstricto(ejercicio, contexto, ahora).estricto;
  const topes = estricto ? TOPES.estricto : TOPES.normal;
  // DES-D3-09 (PAR-78): las sesiones marcadas como de descarga (empezadas con la foto reducida) cuentan como cualquier
  // otra: dan la base con su carga real, los días entrenados, la referencia semanal y entran en las bajadas y el dolor.
  // Solo dos excepciones, por la marca de cada sesión y no por la semana: nunca habilitan una suba (`cumple`) y nunca
  // cuentan como sesión mala (`esMala`); para buscar las dos malas seguidas se saltean (`dosMalasEn`, D121). Mientras se
  // registra una sesión de descarga (la en curso) no se sube.
  const { regs, marcadas, conSeries, propiasDeSesion, validasIds } = registros(ejercicio, historial);
  const primeraSesion = regs[0];
  if (!estricto && primeraSesion !== undefined && conSeries[0]?.sesion.id === primeraSesion.sesion.id) {
    const tanteo = pesoDeTanteo(ejercicio, primeraSesion, topes.rir);
    if (tanteo !== null) primeraSesion.tanteo = tanteo;
  }
  // D142 `[SUPUESTO D142]` (REQ-F6-02): la garantía única por segundos. Ninguna sugerencia pasa del último objetivo
  // mostrado del ejercicio + 5 s (+0 si esa sesión no dejaba subir), venga de donde venga (la foto del plan, la previa,
  // el detalle del día, la tarjeta, la alternativa, el retomar o el resumen: todos pasan por acá). Si la sugerencia la
  // pasa, se vuelve a calcular con el tope vigente en ese objetivo (`forzada`); si ya la cumple, queda igual.
  const cota =
    ejercicio.modo === "segundos"
      ? cotaDe(ejercicio.id, ordenarSesiones(historial.sesiones), propiasDeSesion, validasIds, contexto.rutina)
      : null;
  /** La sugerencia queda en `tope` con el texto del motivo de la última sesión con el ejercicio, sin variante. */
  const enLaCota = (s: Sugerencia, c: CotaSegundos, tope: number): Sugerencia => {
    const { variante: _variante, ...resto } = s;
    return {
      ...resto,
      repsMin: Math.min(s.repsMin, tope),
      segMax: tope,
      regla: c.motivo === "alternativa-fuera" ? "sin-plan" : "misma-carga",
      explicacion: textoCota(c),
    };
  };
  const conCota = (s: Sugerencia): Sugerencia => {
    if (cota === null || s.segMax === null) return s;
    if (s.segMax <= cota.tope) {
      // La sugerencia ya cumple la cota y queda igual. Solo el texto: si la última sesión con el ejercicio (terminada) es
      // más nueva que la que da la base y no deja subir, "sube de X a Y" hablaría de una sesión vieja; queda "mismo tope"
      // con el motivo de la última, en el mismo valor.
      const ultimaId = regs[regs.length - 1]?.sesion.id;
      const textoViejo =
        forzada === null &&
        s.regla === "sube-rango" &&
        s.segMax === cota.objetivo &&
        cota.motivo !== "sube" &&
        cota.motivo !== "en-curso" &&
        cota.sesionId !== ultimaId;
      return textoViejo ? enLaCota(s, cota, s.segMax) : s;
    }
    if (forzada === null) return calcular(ejercicio, historial, contexto, ahora, ajustarSalto, cota, otros);
    // Red final: con el tope vigente en el objetivo la sugerencia ya no pasa la cota; si pasara, queda en la cota.
    return enLaCota(s, cota, cota.tope);
  };
  // En una semana de descarga no se sube.
  const enDescarga = enSemanaDeDescarga(historial, contexto);
  // Reloj atrasado: `ahora` es anterior al instante de la última sesión (inicio o última serie confirmada).
  let ultimoInstante: number | null = null;
  const verInstante = (t: number) => {
    if (Number.isFinite(t) && (ultimoInstante === null || t > ultimoInstante)) ultimoInstante = t;
  };
  for (const x of historial.sesiones) verInstante(x.inicio);
  for (const x of historial.series) verInstante(x.confirmadaEn);
  const reloj = relojAtrasado(ahora, ultimoInstante);
  const ultima = regs[regs.length - 1];
  if (ultima === undefined) {
    // Paso 2: primera vez en este ejercicio (D20).
    const inicial = cargaInicial(ejercicio, contexto);
    const primera: Sugerencia = {
      ...inicial,
      datos: {
        ...inicial.datos,
        rirExigido: topes.rir,
        estricto,
        marcadasParaRevision: marcadas,
        relojAtrasado: reloj,
        diasSinEjercicio: null,
      },
    };
    // D142: sin series que den la base, pero con el ejercicio mostrado en una sesión (en el plan sin hacerlo, o elegido
    // como alternativa sin series): no pasa de ese objetivo, no vuelve al tope de la rutina.
    if (cota === null || primera.segMax === null || primera.segMax <= cota.tope) return primera;
    return enLaCota(primera, cota, cota.tope);
  }
  /**
   * D142 `[SUPUESTO D142]`: el tope desde el propio rango: el que deja la última sesión con el ejercicio en su propio
   * puesto (`cotaDe` con `soloConPuesto`: su objetivo, +5 s si esa sesión deja subir) o, sin ella, el de su rutina.
   */
  const topePropio = (): number | null => {
    if (contexto.rutina === null) return null;
    const propia = cotaDe(
      ejercicio.id,
      ordenarSesiones(historial.sesiones),
      propiasDeSesion,
      validasIds,
      contexto.rutina,
      true,
    );
    return propia?.tope ?? contexto.rutina.repsMax;
  };
  const vigente = rangoVigente(ejercicio, ultima, contexto, topePropio);
  // D142: con la cota forzada, el tope vigente es el último objetivo mostrado (el mínimo nunca pasa del tope).
  const rango = forzada === null ? vigente : { min: Math.min(vigente.min, forzada.objetivo), max: forzada.objetivo };
  /** D142: la cota forzada viene de una sesión que no deja subir: no sube, diga lo que diga `ultima`. */
  const sinSubirPorCota = forzada !== null && forzada.motivo !== "sube";
  const lunes = semanaDe(ahora);
  const antesDelLunes = regs.filter((r) => r.sesion.diaLogico < lunes);
  const refReg = antesDelLunes[antesDelLunes.length - 1] ?? regs.find((r) => r.sesion.diaLogico >= lunes) ?? ultima;
  const sinCarga = ejercicio.modo !== "kg";
  const base = sinCarga ? null : baseDe(ultima);
  let referencia = sinCarga ? null : baseDe(refReg);
  const rirExigido = topes.rir;
  // Paso 6: freno por dolor del patrón. `datos.dolorSinPatron` indica si frenó un ejercicio que no está en `contexto.patrones`.
  const { porSesion, terminadas: terminadasP, abiertas: abiertasP } = sesionesDelPatron(ejercicio, historial, contexto);
  const frenado = frenoPorDolor(terminadasP, abiertasP);
  const dolorSinPatron = frenado && [...terminadasP.slice(-2), ...abiertasP].some((x) => x.sinPatron.length > 0);
  // Pausa por ejercicio (PAR-37, D77): los días se cuentan desde la última sesión terminada de este ejercicio (la que da
  // la base). Para el escalón, el patrón cuenta como entrenado con una sesión terminada con series de trabajo de otro
  // ejercicio del mismo patrón. [SUPUESTO] Ante la duda, sin escalón: no lo dan las sesiones abiertas, las de solo
  // calentamiento, las de series fuera de rango (PAR-40), ni un ejercicio que no está en `contexto.patrones`. Del otro
  // ejercicio no se conoce el modo: la serie vale si está en rango contada en repeticiones o en segundos.
  const serieEnRango = (serie: Serie) =>
    motivosInvalidos(serie, "kg").length === 0 || motivosInvalidos(serie, "segundos").length === 0;
  const otrasDelPatron = terminadasP.filter((x) =>
    x.delPatron.some((serie) => serie.ejercicioId !== ejercicio.id && !serie.calentamiento && serieEnRango(serie)),
  );
  const diasSinPatronHasta = (hasta: (dia: string) => number, antesDe?: Sesion): number | null => {
    const previas =
      antesDe === undefined ? otrasDelPatron : otrasDelPatron.filter((x) => compararSesiones(x.sesion, antesDe) < 0);
    const ultimaOtra = previas[previas.length - 1];
    return ultimaOtra === undefined ? null : hasta(ultimaOtra.sesion.diaLogico);
  };
  const diasSinEjercicio = diasSinEntrenar(ultima.sesion.diaLogico, ahora);
  const diasSinOtro = diasSinPatronHasta((dia) => diasSinEntrenar(dia, ahora));
  // La última sesión del propio ejercicio también es del patrón: diasSinPatron ≤ diasSinEjercicio.
  const diasSinPatron = diasSinOtro === null ? diasSinEjercicio : Math.min(diasSinOtro, diasSinEjercicio);

  // Paso 5: bajadas (cada una sobre la base; gana la más baja, sin acumular).
  // PAR-36: una sesión marcada como de descarga nunca cuenta como mala (DES-D3-09).
  const esMala = (r: RegistroEjercicio) =>
    r.sesion.descarga !== true && esMalaSesion(r.trabajo, r.rango?.min ?? null, ejercicio.modo);
  // D121: para las dos últimas se saltean las sesiones de descarga (mala → descarga → mala baja), pero solo si la última
  // es normal. Si la última es de descarga no hay bajada por mala sesión: si las dos normales de antes eran malas, la
  // bajada ya se aplicó al empezar la descarga y su carga ya viene bajada; volver a aplicarla sería una doble bajada.
  const dosMalasEn = (lista: readonly RegistroEjercicio[]): boolean => {
    const ultimaDeLista = lista[lista.length - 1];
    if (ultimaDeLista === undefined || ultimaDeLista.sesion.descarga === true) return false;
    const normales = lista.filter((r) => r.sesion.descarga !== true).slice(-2);
    return normales.length === 2 && normales.every(esMala);
  };
  const dosMalas = dosMalasEn(regs);
  const desbloqueo = contexto.desbloqueos
    .filter((d) => d.ejercicioId === ejercicio.id)
    .reduce<number | null>((m, d) => (m === null || d.fecha > m ? d.fecha : m), null);
  const desbloqueoPendiente = desbloqueo !== null && desbloqueo > ultima.sesion.inicio;

  // D28: si la primera sesión de esta semana vino de una bajada (pausa, mala sesión o desbloqueo), la referencia semanal
  // es el mínimo entre la referencia y la carga bajada durante toda la semana, no solo en la sesión siguiente.
  const primeraSemana = regs.find((r) => r.sesion.diaLogico >= lunes);
  const previaAlLunes = antesDelLunes[antesDelLunes.length - 1];
  /**
   * La semana empezó con una bajada que correspondía (D28), aunque no haya bajado nada porque la carga ya estaba en la
   * mínima del equipo: D141 (Mauro, "Okey a las tres"): sin sugerencia propia del top set.
   */
  let bajadaEnSemana = false;
  if (!sinCarga && referencia !== null && primeraSemana !== undefined && previaAlLunes !== undefined) {
    const baseP = baseDe(previaAlLunes);
    const diaVuelta = primeraSemana.sesion.diaLogico;
    const sinEjercicioAntes = diasEntre(previaAlLunes.sesion.diaLogico, diaVuelta);
    const sinOtroAntes = diasSinPatronHasta((dia) => diasEntre(dia, diaVuelta), primeraSemana.sesion);
    const desbloqueoAntes = contexto.desbloqueos.some(
      (d) =>
        d.ejercicioId === ejercicio.id &&
        d.fecha > previaAlLunes.sesion.inicio &&
        d.fecha <= primeraSemana.sesion.inicio,
    );
    const correspondenSemana = bajadasDeCarga({
      base: baseP,
      paso: ejercicio.paso,
      cargaMinima: ejercicio.cargaMinima,
      diasSinEjercicio: sinEjercicioAntes,
      diasSinPatron: sinOtroAntes === null ? sinEjercicioAntes : Math.min(sinOtroAntes, sinEjercicioAntes),
      dosMalas: dosMalasEn(antesDelLunes),
      desbloqueoPendiente: desbloqueoAntes,
    });
    // D141: cuenta que corresponda, no que baje (con la base en la carga mínima la bajada no baja nada).
    bajadaEnSemana = correspondenSemana.length > 0;
    const bajadaSemana = bajadaGanadora(correspondenSemana.filter((b) => b.carga < baseP));
    if (bajadaSemana !== null) referencia = Math.min(referencia, bajadaSemana.carga);
  }
  // D149 (REQ-F6-02, REQ-F6-17), decisión de Mauro ("Mantener la subida"): la descarga no hace perder una subida ya
  // ganada. `decide` es la sesión con la que se decide subir: la última normal que cuenta si la descarga mantuvo su
  // subida (`guardada`), si no `ultima`, como siempre. La base, los días, la semana y las bajadas siguen saliendo de
  // `ultima`; con `perdida` no se sube.
  const cortesPorSesion = new Set(porSesion.filter((x) => x.series.some(hayCorteDolor)).map((x) => x.sesion.id));
  const trasDescarga = subidaTrasDescarga({
    ejercicio,
    regs,
    sesiones: historial.sesiones,
    propiasDeSesion,
    validasIds,
    cortePatron: (id) => cortesPorSesion.has(id),
    dolorAlrededor: (d) =>
      porSesion.some((x) => compararSesiones(x.sesion, d) > 0 && x.series.some(hayCorteDolor)) ||
      frenoPorDolor(terminadasP.filter((x) => compararSesiones(x.sesion, d) <= 0)),
    dosMalasEn,
    contexto,
    rirExigido: topes.rir,
    diasSinEjercicio,
    bajadaEnSemana,
  });
  const guardada = trasDescarga !== null && "decisora" in trasDescarga ? trasDescarga.decisora : null;
  const perdida = trasDescarga !== null && "perdida" in trasDescarga ? trasDescarga.perdida : null;
  const decide = guardada ?? ultima;
  const seriesPlan = decide.plan;
  // `cumpleTodas`: la condición de siempre (todas las series con la carga base). D139: con series de distinta carga
  // también sube si la más pesada llega (`masPesada`), pero solo por la doble progresión, sobre la base y dentro de los
  // topes de siempre: el rango, el menor salto y el salto con menos reps siguen pidiendo `cumpleTodas`.
  // D142 `[SUPUESTO D142]` (REQ-F6-02): por segundos, una sesión más nueva que `ultima` con series de este ejercicio que
  // no entró en `regs` (sus planificadas, todas fuera de PAR-40) no da la base, pero si tuvo dolor de más de 3, punzante
  // o ilegible en cualquier serie del ejercicio el tope no sube: sin esto se subía con la sesión anterior. La opción que
  // sube menos. Usa la misma regla de dolor leve que la subida (D142, decisión de Mauro "Hasta 3": hasta 3 sin punzante
  // no frena). Con reps o kg no cambia nada (ahí el dolor de 1 a 3 tampoco frena la subida).
  const dolorPosterior =
    ejercicio.modo === "segundos" &&
    conSeries.some((x) => compararSesiones(x.sesion, ultima.sesion) > 0 && !x.todas.every(dolorLeve));
  const cumpleTodas =
    !sinSubirPorCota &&
    !dolorPosterior &&
    perdida === null &&
    cumple(ejercicio, decide, base ?? 0, rango.max, rirExigido);
  const motivoDecide = motivoMasPesada(ejercicio, decide, rango.max, rirExigido);
  // D149: con la subida perdida en la descarga no se sube (el texto lo dice `perdida`).
  const motivoPesada = perdida !== null && motivoDecide === "sube" ? "descarga" : motivoDecide;
  const cumpleSubida = cumpleTodas || motivoPesada === "sube";
  // D142: por segundos, todas las series planificadas llegaron al tope pero hubo dolor de más de 3 (o punzante, o
  // ilegible) en alguna serie del ejercicio en la sesión: en una planificada (`dolorEnPlan`) o solo en el calentamiento o una extra. Con el freno por
  // dolor en curso la regla es la del freno, como antes; si no, la misma carga con el dolor como motivo.
  const conDolorAlTope =
    ejercicio.modo === "segundos" &&
    !sinSubirPorCota &&
    !cumpleTodas &&
    planCompleto(ultima) &&
    ultima.plan.every((s) => s.segundos !== null && s.segundos >= rango.max) &&
    !sesionConDolorLeve(ultima);
  const dolorEnPlan = ultima.plan.some((s) => !dolorLeve(s));
  /**
   * D139: por qué no sube una sesión con series de distinta carga, para el texto (REQ-F6-15). A los motivos de
   * `motivoMasPesada` se suman: `tope` (`[SUPUESTO D139]` el paso pasa el tope por sesión o el semanal), `sin-paso` (el
   * ejercicio no tiene paso) y `maximo` (la suba pasaría los 500 kg de PAR-40). null con series rectas.
   */
  let motivoTexto: MotivoTexto | null = motivoPesada === null || motivoPesada === "sube" ? null : motivoPesada;
  // Series casi iguales (menos de la tolerancia, p. ej. kg y lb mezclados) que llegaron todas al tope: no es una sesión
  // de distinta carga y la regla de siempre pide la misma carga exacta, así que no sube (la opción que sube menos). El
  // texto dice por qué (REQ-F6-15).
  const cargasPlan = seriesPlan.map((s) => s.carga);
  const casiIguales =
    ejercicio.modo === "kg" &&
    decide.tanteo === undefined &&
    motivoPesada === null &&
    !cumpleTodas &&
    planCompleto(decide) &&
    new Set(cargasPlan).size > 1 &&
    seriesPlan.every((s) => s.rir !== null && s.rir >= rirExigido && s.reps !== null && s.reps >= rango.max)
      ? { desde: Math.min(...cargasPlan), hasta: Math.max(...cargasPlan) }
      : null;

  // D138 (paso 8): si en esta semana la persona usó la carga de un salto con menos reps, el tope de la semana para este
  // ejercicio pasa a ser `máx(⌊referencia × (1 + tope semanal)⌋, carga del salto)` hasta el lunes, exacto: la carga del
  // salto no se multiplica por el tope, `referencia` no cambia y ninguna sugerencia (ni el aviso de REQ-F6-03) la pasa.
  // Solo se recalcula para las sesiones de la semana con una base mayor que la referencia (las demás no cambian nada).
  let cargaSalto: Centesimas | null = null;
  /** D157: `cargaSalto` viene de un salto porque sobró margen (para el texto). */
  let saltoConMargen = false;
  if (ajustarSalto && !sinCarga && referencia !== null) {
    for (const r of regs) {
      if (r.sesion.diaLogico < lunes) continue;
      const b = baseDe(r);
      if (b <= Math.max(referencia, cargaSalto ?? 0)) continue;
      const salto = saltoQueUso(ejercicio, historial, contexto, r, otros);
      // Un solo salto con menos reps por semana: el primero reconocido. La recursión no conoce los saltos previos, así que
      // una sesión posterior se reconocería como otro; el primero fija el tope hasta el lunes. Los saltos porque sobró
      // margen (D157) no tienen esa cuenta: la carga más alta que dejaron es el tope.
      if (salto === "salto-holgura" || (salto !== null && cargaSalto === null)) {
        cargaSalto = b;
        saltoConMargen = salto === "salto-holgura";
      }
    }
  }
  /** Tope de la semana (paso 8): lo que ninguna sugerencia pasa y lo que usa el aviso de REQ-F6-03. */
  const topeDeSemana = (ref: Centesimas, salto: Centesimas | null): Centesimas =>
    Math.max(maximoPorTope(ref, topes.semana), salto ?? 0);

  let regla: ReglaCarga = ultima.planificadas === null ? "sin-plan" : "misma-carga";
  let carga: Centesimas | null = base;
  let subeRango = false;
  let bajadas: BajadaCarga[] = [];
  /**
   * D141 (Mauro, "Okey a las tres"): corresponde alguna bajada (pausa, dos malas sesiones o desbloqueo), aunque no baje a las
   * livianas porque ya están en la carga mínima del equipo: sin sugerencia propia del top set.
   */
  let bajadaCorresponde = false;
  let bajaMax: { porcentaje: number; regla: ReglaCarga } | null = null;
  /** Tope de reps del salto con menos reps (D138); vale solo si la regla final es `salto-menos-reps`. */
  let repsSalto: number | null = null;
  let textoOtroRango: string | null = null;

  // Rango: sube +2 reps (o +5 s) hasta 15 reps (60 s) contando desde lo logrado; al llegar, propone una variante.
  // `logrado` = el mínimo de reps (o segundos) de las series planificadas, nunca menos que el tope del rango vigente y
  // acotado al techo; solo cuenta si se cumplió la subida (D108).
  const salto = ejercicio.modo === "segundos" ? SALTO_SEGUNDOS : SALTO_REPS;
  // Un rango que ya pasa de las 15 repeticiones tiene de techo su propio tope: los pasos de un paseo (20 a 40, D154) y los
  // accesorios de 12 a 20 de hipertrofia (D156).
  const techoReps = Math.max(TOPE_REPS, rango.max);
  const techo = ejercicio.modo === "segundos" ? TOPE_SEGUNDOS : techoReps;
  const hechoDe = (x: Serie) => (ejercicio.modo === "segundos" ? x.segundos : x.reps) ?? rango.max;
  const logrado = cumpleTodas ? Math.min(techo, Math.max(rango.max, Math.min(...seriesPlan.map(hechoDe)))) : rango.max;
  // D142 (REQ-F6-02): por segundos la variante llega con el tope del rango ya en 60 s, no con lo logrado (el tope sube
  // de a 5 s desde el tope del rango, no desde lo logrado).
  const alTecho = ejercicio.modo === "segundos" ? rango.max >= techo : logrado >= techo || rango.max >= techo;

  // Paso 7: progresión. Sube solo con todas las series planificadas hechas, con la carga base, al tope y con el RIR exigido.
  const subir = cumpleSubida && !frenado && !reloj && !enDescarga;
  if (cumpleSubida && !subir) regla = frenado ? "freno-dolor" : reloj ? "reloj-atrasado" : "descarga";
  else if ((conDolorAlTope || dolorPosterior) && frenado) regla = "freno-dolor";
  else if (enDescarga && (regla === "misma-carga" || regla === "sin-plan")) regla = "descarga";
  if (subir) {
    if (base !== null && referencia !== null && ejercicio.paso > 0) {
      const propuesta = base + ejercicio.paso;
      const topeSem = topeDeSemana(referencia, cargaSalto);
      const delOtro = estricto || !cumpleTodas ? null : cargaDelOtroRango(ejercicio, otros, rango.max, ahora);
      const pasaTope = superaTope(propuesta, base, topes.sesion) || propuesta > topeSem;
      const holgura =
        !estricto && cumpleTodas && pasaTope
          ? conHolgura(propuesta, base, seriesPlan, rango, rirExigido, techoReps)
          : null;
      if (delOtro !== null && delOtro.carga >= (pasaTope ? propuesta : propuesta + 1)) {
        // D160: en el otro rango ya hizo un peso que alcanza para más; vale como la subida porque sobró margen (D157).
        carga = delOtro.carga;
        regla = "salto-holgura";
        textoOtroRango = `${kgTexto(carga)} kg: +${kgTexto(carga - base)} kg, porque de ${delOtro.min} a ${delOtro.max} repeticiones ya hiciste ${kgTexto(delOtro.base)} kg.`;
      } else if (holgura !== null && (!holgura.menosReps || (base <= referencia && cargaSalto === null))) {
        // D157: sobró margen en todas las series; los topes de PAR-32 y PAR-33 son para cargas cerca del esfuerzo real.
        carga = propuesta;
        regla = "salto-holgura";
        if (holgura.menosReps) repsSalto = topeConMenosReps(base, propuesta, logrado, topes.sesion, rango);
      } else if (pasaTope && !cumpleTodas) {
        // D139 `[SUPUESTO D139]`: con series de distinta carga, si el paso pasa un tope, misma carga (sin subir el rango,
        // sin el menor salto ni el salto con menos reps): es lo que pasaba antes de D139 y lo decide Mauro.
        motivoTexto = "tope";
      } else if (pasaTope) {
        // D108: con todas las series al techo, el menor salto del equipo sube si no pasa el 10 % sobre la base ni el
        // tope semanal; el rango vuelve al de la rutina. En modo estricto (PAR-44) el tope es el de la sesión: no aplica.
        const topeSalto = TOPE_SALTO_MINIMO[estricto ? "estricto" : "normal"];
        if (alTecho && !superaTope(propuesta, base, topeSalto) && propuesta <= topeSem) {
          carga = propuesta;
          regla = "salto-minimo";
        } else {
          // D138: si el menor salto pasa el 10 %, sube igual con el tope de reps bajado para que el volumen de una serie
          // (carga × reps) no suba más del tope por sesión: ⌊base × logrado × (1000 + tope) ÷ (propuesta × 1000)⌋, en
          // enteros. Solo en modo normal, con todas las series planificadas en 15 o más con la carga base (`cumpleSubida`),
          // si la carga no subió en la semana (`base ≤ referencia`), si no hubo ya un salto en la semana (`cargaSalto`
          // null: una vez por semana), si no pasa el 50 % sobre la base
          // (`propuesta × 100 ≤ base × 150`, `[SUPUESTO D138]`) y si el tope no queda debajo del mínimo del rango (ni de 1).
          const topeReps = Math.floor((base * logrado * (1000 + topes.sesion)) / (propuesta * 1000));
          if (
            !estricto &&
            logrado >= techoReps &&
            superaTope(propuesta, base, topeSalto) &&
            !superaTope(propuesta, base, TOPE_SALTO_MENOS_REPS) &&
            base <= referencia &&
            cargaSalto === null &&
            topeReps >= Math.max(1, rango.min)
          ) {
            carga = propuesta;
            regla = "salto-menos-reps";
            // D138 (DES-D3-03 0.14.1): el tope no pasa del máximo del rango vigente; la condición de arriba usa el tope
            // sin acotar.
            repsSalto = Math.min(topeReps, rango.max);
          } else {
            subeRango = true;
          }
        }
      } else {
        carga = propuesta;
        regla = "doble-progresion";
      }
    } else if (cumpleTodas) {
      subeRango = true;
    } else {
      // D139: con series de distinta carga y sin paso no hay carga que sumar; el rango no sube (pide `cumpleTodas`).
      motivoTexto = "sin-paso";
    }
  }

  if (base !== null) {
    const corresponden = bajadasDeCarga({
      base,
      paso: ejercicio.paso,
      cargaMinima: ejercicio.cargaMinima,
      diasSinEjercicio,
      diasSinPatron,
      dosMalas,
      desbloqueoPendiente,
    });
    bajadaCorresponde = corresponden.length > 0;
    bajadas = corresponden.filter((b) => b.carga < base);
    const ganadora = bajadaGanadora(bajadas);
    if (ganadora !== null && carga !== null && ganadora.carga < carga) {
      carga = ganadora.carga;
      regla = ganadora.regla;
      subeRango = false;
      referencia = Math.min(referencia ?? ganadora.carga, ganadora.carga);
      // Con una bajada la semana ya no sigue con la carga del salto (D138): vuelve el tope sobre la referencia bajada.
      cargaSalto = null;
    }
  } else {
    const porcentajes: { regla: ReglaCarga; porcentaje: number }[] = [];
    if (desbloqueoPendiente) porcentajes.push({ regla: "bajada-desbloqueo", porcentaje: PORCENTAJE_DESBLOQUEO });
    const pausa = porcentajePorPausa(diasSinEjercicio, diasSinPatron);
    if (pausa > 0) porcentajes.push({ regla: "bajada-pausa", porcentaje: pausa });
    if (dosMalas) porcentajes.push({ regla: "bajada-mala-sesion", porcentaje: PORCENTAJE_MALA_SESION });
    // Sin carga en kg no hay carga que bajar: la bajada acorta el tope del rango (D29). `carga` queda en 0.
    bajadas = porcentajes.map((b) => ({ ...b, carga: 0 }));
    bajaMax = porcentajes.reduce<{ porcentaje: number; regla: ReglaCarga } | null>(
      (m, b) => (m === null || b.porcentaje > m.porcentaje ? b : m),
      null,
    );
    if (bajaMax !== null) {
      regla = bajaMax.regla;
      subeRango = false;
    }
  }

  // Paso 8: acotar siempre al tope semanal.
  let acotada = false;
  // D138: la salida del salto con menos reps no se acota al tope semanal (sí a los 500 kg de abajo), salvo que ya haya una
  // carga de salto en la semana: ninguna sugerencia la pasa.
  // D157: tampoco la del salto porque sobró margen, que no mira ese tope.
  const sinTopeSemanal = regla === "salto-holgura" || (regla === "salto-menos-reps" && cargaSalto === null);
  if (carga !== null && referencia !== null && !sinTopeSemanal) {
    const r = acotarSemanal(carga, referencia, topes.semana, ejercicio.paso, cargaSalto);
    carga = r.carga;
    acotada = r.acotada;
  }
  if (carga !== null && carga > RANGOS.cargaMax) {
    // PAR-40: ninguna salida pasa de 500 kg.
    carga = RANGOS.cargaMax;
    if (regla === "doble-progresion" && motivoPesada === "sube") motivoTexto = "maximo";
    if (SUBE_CARGA.has(regla)) regla = "misma-carga";
  }
  const esBajada = regla.startsWith("bajada-");
  const topSet =
    carga === null || referencia === null || esBajada || bajadaCorresponde || bajadaEnSemana
      ? undefined
      : sugerirTopSet(ejercicio, ultima, refReg, {
          carga,
          sube: regla === "doble-progresion" && !acotada,
          tope: topes,
          cargaSalto,
          saltoConMargen,
          topeDeSemana,
        });
  if (acotada && !esBajada) {
    regla = "tope-semanal";
    subeRango = false;
  } else if (subeRango) {
    regla = "sube-rango";
  }
  // D154: el acondicionamiento no sube el tiempo solo ni manda a una variante: lo que se ajusta es la máquina.
  const porMinutos = EN_MINUTOS.has(ejercicio.id) && (regla === "sube-rango" || regla === "misma-carga");
  if (porMinutos) {
    regla = "misma-carga";
    subeRango = false;
  }

  // Las bajadas acortan el rango (D29); un rango vigente sobre el techo no baja.
  const nuevoMax =
    bajaMax !== null
      ? rangoBajado(rango.max, rango.min, bajaMax.porcentaje, ejercicio.modo)
      : (regla === "salto-menos-reps" || regla === "salto-holgura") && repsSalto !== null
        ? repsSalto
        : subeRango
          ? // D142 `[SUPUESTO D142]` (REQ-F6-02): por segundos el tope sube +5 s desde el tope del rango, no desde lo
            // logrado: como mucho +5 s por sesión y nunca más de 60 s. Con reps sigue D108 (desde lo logrado).
            Math.max(rango.max, Math.min(techo, (ejercicio.modo === "segundos" ? rango.max : logrado) + salto))
          : rango.max;
  // D156: sin carga en kg no hay peso que bajar. Tras dos sesiones (sin las de descarga) con una serie debajo del mínimo, lo que
  // corresponde es una variante más fácil, no seguir al fallo con el mismo ejercicio.
  const pideMasFacil =
    sinCarga &&
    regla === "bajada-mala-sesion" &&
    regs
      .filter((r) => r.sesion.descarga !== true)
      .slice(-2)
      .every((r) => r.rango !== null && r.trabajo.some((s) => hechoDe(s) < (r.rango?.min ?? 0)));
  const siguiente = pideMasFacil ? contexto.variantes?.masFacil : contexto.variantes?.masDificil;
  const conId = siguiente == null ? {} : { ejercicioId: siguiente.ejercicioId };
  const variante: Sugerencia["variante"] = pideMasFacil
    ? siguiente == null
      ? undefined
      : { patron: ejercicio.patron, criterio: "mas-facil", ...conId }
    : subeRango && alTecho
      ? { patron: ejercicio.patron, criterio: sinCarga ? "mas-dificil" : "saltos-mas-chicos", ...conId }
      : undefined;
  const bajada = bajadas.find((b) => b.regla === regla);
  // D138 (REQ-F6-03): escribir la carga del salto con menos reps sugerida no muestra el aviso del tope semanal, una mayor
  // sí; desde la sesión en que se usa, es el tope de la semana (`cargaSalto`, arriba).
  // Lo mismo con el salto porque sobró margen (D157).
  if ((regla === "salto-menos-reps" || regla === "salto-holgura") && carga !== null)
    cargaSalto = Math.max(cargaSalto ?? 0, carga);

  // D142: con la cota forzada desde una sesión que no deja subir, "mismo tope" dice el motivo de esa sesión (no el de
  // `ultima`, que puede ser más vieja). Las bajadas, el freno, la descarga y el reloj dicen lo suyo, como siempre.
  let textoForzado: string | null = null;
  if (sinSubirPorCota && forzada !== null && (regla === "misma-carga" || regla === "sin-plan")) {
    regla = forzada.motivo === "alternativa-fuera" ? "sin-plan" : "misma-carga";
    textoForzado = textoCota(forzada);
  }
  if (porMinutos) textoForzado ??= TEXTO_POR_MINUTOS;
  const sugerencia: Sugerencia = {
    carga,
    repsMin: rango.min,
    repsMax: ejercicio.modo === "segundos" ? null : nuevoMax,
    segMax: ejercicio.modo === "segundos" ? nuevoMax : null,
    regla,
    explicacion:
      textoForzado ??
      (regla === "salto-holgura" ? textoOtroRango : null) ??
      explicar(ejercicio, regla, {
        carga,
        base,
        referencia,
        paso: ejercicio.paso,
        series: seriesPlan.length,
        max: rango.max,
        logrado,
        nuevoMax,
        rir: rirExigido,
        sesion: topes.sesion,
        semana: topes.semana,
        variante: variante !== undefined,
        siguiente: siguiente?.nombre ?? null,
        porcentaje: bajada?.porcentaje ?? 0,
        dias: diasSinEjercicio,
        escalon: porcentajePorPausa(diasSinEjercicio, diasSinPatron) < porcentajePorPausa(diasSinEjercicio, null),
        minimo: rango.min,
        trasDescarga: ultima.sesion.descarga === true,
        cargaSalto,
        saltoConMargen,
        tanteo: ultima.tanteo !== undefined,
        planificadas: ultima.planificadas,
        pesadas: motivoPesada === null ? null : masPesadas(ejercicio, ultima).length,
        motivoPesada: motivoTexto,
        sinRir: seriesPlan.filter((s) => s.rir === null).length,
        casiIguales,
        conDolorAlTope,
        dolorEnPlan,
        dolorPosterior,
        comoAlternativa: ultima.comoAlternativa && ultima.planificadas !== null,
        guardada: guardada !== null,
        perdida,
      }),
    datos: {
      base,
      referencia,
      rirExigido,
      estricto,
      seriesPlanificadas: ultima.planificadas ?? ultima.plan.length,
      seriesUsadas: seriesPlan.length,
      marcadasParaRevision: marcadas,
      relojAtrasado: reloj,
      dolorSinPatron,
      diasSinPatron,
      diasSinEjercicio,
      bajadas,
    },
    topeSesion: base === null ? null : maximoPorTope(base, topes.sesion),
    topeSemana: referencia === null ? null : topeDeSemana(referencia, cargaSalto),
  };
  const conTop = topSet === undefined ? sugerencia : { ...sugerencia, topSet };
  return conCota(variante === undefined ? conTop : { ...conTop, variante });
}

/**
 * D141 (REQ-F6-01): sugerencia propia del top set cuando la última sesión tuvo series de distinta carga en kg. El top set
 * sube +paso solo cuando sube el ejercicio (la regla final de las livianas es `doble-progresion`: misma condición, mismos
 * frenos por dolor, reloj, descarga, sesión mala y RIR sin anotar) y sus topes son los de siempre tomando como referencia
 * el top set: por sesión, el top set de la última sesión; por semana, el top set de la sesión que da la referencia
 * semanal (D24). Si el paso pasa uno de esos topes, el top set queda igual (como D139); toda salida se acota a su tope
 * semanal (paso 8) y a 500 kg. Las livianas no cambian. Sin top set (undefined) con series rectas, si el top set no queda
 * arriba de la carga de las livianas, y D141 (Mauro, "Okey a las tres"): cuando corresponde cualquier bajada, aunque no baje a las
 * livianas (lo decide quien llama).
 */
function sugerirTopSet(
  ejercicio: EjercicioCarga,
  ultima: RegistroEjercicio,
  refReg: RegistroEjercicio,
  d: {
    carga: Centesimas;
    sube: boolean;
    tope: { sesion: number; semana: number };
    cargaSalto: Centesimas | null;
    saltoConMargen: boolean;
    topeDeSemana: (ref: Centesimas, salto: Centesimas | null) => Centesimas;
  },
): Sugerencia["topSet"] {
  if (!conDistintaCarga(ejercicio, ultima)) return undefined;
  const anterior = topDe(ejercicio, ultima);
  const referencia = topDe(ejercicio, refReg);
  const topeSesion = maximoPorTope(anterior, d.tope.sesion);
  const topeSemana = d.topeDeSemana(referencia, d.cargaSalto);
  let carga = anterior;
  if (d.sube && ejercicio.paso > 0) {
    const propuesta = anterior + ejercicio.paso;
    if (!superaTope(propuesta, anterior, d.tope.sesion) && propuesta <= topeSemana) carga = propuesta;
  }
  const acotada = acotarSemanal(carga, referencia, d.tope.semana, ejercicio.paso, d.cargaSalto);
  carga = Math.min(acotada.carga, RANGOS.cargaMax);
  if (carga <= d.carga) return undefined;
  const kg = kgTexto(carga);
  // REQ-F6-15: el tope que dice el texto es el verdadero, como en las livianas: la carga de un salto con menos reps de la
  // semana (D138) o el porcentaje sobre la referencia.
  const explicacion = acotada.acotada
    ? d.cargaSalto !== null && carga === d.cargaSalto
      ? `Top set: ${kg} kg, el tope de esta semana, ${d.saltoConMargen ? "la carga a la que ya subiste" : "la carga del salto con menos reps"} (${kgTexto(d.cargaSalto)} kg), hasta el lunes.`
      : `Top set: ${kg} kg, el tope semanal del top set (${pct(d.tope.semana)} % sobre ${kgTexto(referencia)} kg).`
    : carga > anterior
      ? `Top set: ${kg} kg, +${kgTexto(carga - anterior)} kg sobre el de la última sesión (${kgTexto(anterior)} kg).`
      : `Top set: ${kg} kg, el mismo de la última sesión.`;
  return { carga, series: seriesTop(ejercicio, ultima), anterior, referencia, topeSesion, topeSemana, explicacion };
}

type DatosTexto = {
  carga: Centesimas | null;
  base: Centesimas | null;
  referencia: Centesimas | null;
  paso: Centesimas;
  series: number;
  max: number;
  /** Reps (o segundos) logradas en todas las series planificadas. */
  logrado: number;
  nuevoMax: number;
  rir: number;
  sesion: number;
  semana: number;
  variante: boolean;
  /** D156: el nombre de la variante (la más fácil tras dos sesiones debajo del mínimo; si no, la más difícil), o null. */
  siguiente: string | null;
  porcentaje: number;
  dias: number;
  /** La pausa bajó un escalón menos porque el patrón se entrenó con otro ejercicio en los últimos 13 días. */
  escalon: boolean;
  minimo: number;
  /** La última sesión del ejercicio fue de descarga: no habilita una suba (DES-D3-09). */
  trasDescarga: boolean;
  /** Carga de un salto con menos reps usada esta semana (D138), o null: es el tope de la semana si pasa el 10 %. */
  cargaSalto: Centesimas | null;
  /** D157: `cargaSalto` viene de un salto porque sobró margen. */
  saltoConMargen: boolean;
  /** D157: la carga sale de la primera sesión, que fue para encontrar el peso. */
  tanteo: boolean;
  /** Series planificadas de la foto del plan, o null. */
  planificadas: number | null;
  /** D139: cuántas series comparten la carga más alta cuando las planificadas tienen distinta carga, o null (rectas). */
  pesadas: number | null;
  /** D139: por qué no sube una sesión con series de distinta carga, o null. */
  motivoPesada: MotivoTexto | null;
  /** D139: cuántas series planificadas no tienen el RIR anotado. */
  sinRir: number;
  /** D139: series casi iguales (menos de la tolerancia) que llegaron todas al tope, o null. */
  casiIguales: { desde: Centesimas; hasta: Centesimas } | null;
  /** D142: por segundos, todas llegaron al tope pero hubo dolor de más de 3 o punzante en alguna serie del ejercicio. */
  conDolorAlTope: boolean;
  /** D142: el dolor estuvo en una serie planificada (si no, solo en el calentamiento o una extra). */
  dolorEnPlan: boolean;
  /** D142: por segundos, una sesión más nueva que la que da la base, con las planificadas fuera de PAR-40, tuvo dolor. */
  dolorPosterior: boolean;
  /** D142: por segundos, en la última sesión estaba en el plan y además se hizo como alternativa en otro puesto. */
  comoAlternativa: boolean;
  /** D149: la subida viene de la última sesión normal antes de la descarga, que la descarga no hizo perder. */
  guardada: boolean;
  /** D149: por qué la descarga hizo perder la subida de antes, o null. */
  perdida: MotivoPerdida | null;
};

/** Motivos del texto con series de distinta carga (D139). */
type MotivoTexto = Exclude<MotivoPesada, "sube"> | "tope" | "sin-paso" | "maximo";

/** D139: "tu serie más pesada llegó" o "tus 2 series más pesadas llegaron". */
const pesadasTexto = (n: number, verbo: "llegó" | "no llegó"): string => {
  if (n === 1) return `tu serie más pesada ${verbo}`;
  return `tus ${n} series más pesadas ${verbo === "llegó" ? "llegaron" : "no llegaron"}`;
};

const pct = (milesimas: number) => String(milesimas / 10).replace(".", ",");

/** D139 (REQ-F6-15): por qué una sesión con series de distinta carga no sube, con el motivo verdadero. */
function textoPesada(d: DatosTexto, cargaTxt: string, unidad: string): string {
  const n = d.pesadas ?? 1;
  const llego = `${pesadasTexto(n, "llegó")} a ${d.max} ${unidad} con RIR ${d.rir}`;
  switch (d.motivoPesada) {
    case "plan-invalido":
      return `${cargaTxt}misma carga: una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas.`;
    case "plan-incompleto":
      return d.planificadas !== null && d.planificadas > d.series
        ? `${cargaTxt}misma carga: hiciste ${d.series} de las ${d.planificadas} series planificadas, y para subir tienen que estar todas.`
        : `${cargaTxt}misma carga: no hiciste todas las series planificadas, y para subir tienen que estar todas.`;
    case "sin-rir":
      return `${cargaTxt}misma carga: ${d.sinRir === 1 ? "una serie no tiene" : `${d.sinRir} series no tienen`} el RIR anotado, y con series de distinta carga no se sube sin el RIR de todas.`;
    case "sesion-mala":
      return `${cargaTxt}misma carga: ${llego}, pero otra serie terminó con RIR 0 o debajo del mínimo del rango (${d.minimo} ${unidad}).`;
    case "tope":
      return `${cargaTxt}misma carga: ${llego}, pero subir ${kgTexto(d.paso)} kg pasaría el tope por sesión (${pct(d.sesion)} %) o el semanal (${pct(d.semana)} %).`;
    case "sin-paso":
      return `${cargaTxt}misma carga: ${llego}, pero este ejercicio no tiene un aumento de peso para sumar.`;
    case "maximo":
      return `${cargaTxt}${llego}, pero la app no sugiere más de ${kgTexto(RANGOS.cargaMax)} kg.`;
    case "no-llega":
      return `${cargaTxt}misma carga: todavía ${pesadasTexto(n, "no llegó")} al tope (${d.max} ${unidad}) con RIR ${d.rir} o más.`;
    default:
      return `${cargaTxt}misma carga.`;
  }
}

function explicar(ejercicio: EjercicioCarga, regla: ReglaCarga, d: DatosTexto): string {
  const texto = explicarRegla(ejercicio, regla, d);
  // D149 (REQ-F6-15): una subida que viene de la sesión anterior a la descarga lo dice.
  const subida = SUBE_CARGA.has(regla) || regla === "sube-rango";
  return d.guardada && subida ? `${texto} ${TEXTO_SUBIDA_GUARDADA}` : texto;
}

function explicarRegla(ejercicio: EjercicioCarga, regla: ReglaCarga, d: DatosTexto): string {
  const unidad = ejercicio.modo === "segundos" ? "s" : "reps";
  const cargaTxt = d.carga === null ? "" : `${kgTexto(d.carga)} kg: `;
  // D142: por segundos la condición es llegar con dolor leve (0 a 3, sin punzante), no el RIR. Sin carga, lo que no cambia es el tope ("mismo
  // tope:", no "misma carga:"), y "la serie" en singular con una sola serie planificada.
  const porSegundos = ejercicio.modo === "segundos";
  const misma = porSegundos ? "mismo tope" : "misma carga";
  const enLasSeries = d.series === 1 ? "en la serie" : `en las ${d.series} series`;
  const yaEnElMinimo = `el tope (${d.max} ${unidad}) ya está en el mínimo del rango, así que no baja más.`;
  switch (regla) {
    case "doble-progresion":
      if (d.pesadas !== null)
        return `${cargaTxt}+${kgTexto(d.paso)} kg sobre tu serie más liviana porque ${pesadasTexto(d.pesadas, "llegó")} a ${d.max} con RIR ${d.rir}.`;
      return `${cargaTxt}+${kgTexto(d.paso)} kg porque hiciste las ${d.series} series de ${d.max} con RIR ${d.rir}.`;
    case "salto-minimo":
      return `${cargaTxt}+${kgTexto(d.paso)} kg, el menor salto de tu equipo, porque hiciste las ${d.series} series de ${d.logrado} o más con RIR ${d.rir}. El rango vuelve a ${d.minimo} a ${d.max}.`;
    case "salto-menos-reps":
      return `${cargaTxt}+${kgTexto(d.paso)} kg, el menor salto de tu equipo, con menos reps (hasta ${d.nuevoMax}) para que el trabajo de cada serie no suba más del ${pct(d.sesion)} %, porque hiciste las ${d.series} series de ${d.logrado} o más con RIR ${d.rir}.`;
    case "salto-holgura":
      return `${cargaTxt}+${kgTexto(d.paso)} kg${d.nuevoMax < d.max ? `, con menos reps (hasta ${d.nuevoMax})` : ""}, porque hiciste las ${d.series} series de ${d.logrado} con RIR ${RIR_HOLGURA} o más: te sobró margen.`;
    case "sube-rango": {
      // D142: por segundos nombra el tope alcanzado y el nuevo; sube solo sin dolor de más de 3 ni punzante en ninguna
      // serie del ejercicio (decisión de Mauro, "Hasta 3").
      if (porSegundos && d.carga === null) {
        if (d.nuevoMax > d.max)
          return `el tope del rango sube de ${d.max} a ${d.nuevoMax} s porque llegaste a ${d.max} s ${enLasSeries}, sin ${DOLOR_QUE_FRENA} en ninguna serie de este ejercicio.`;
        return `llegaste al tope de ${d.max} s ${enLasSeries}, sin ${DOLOR_QUE_FRENA} en ninguna serie de este ejercicio: es el máximo (${d.nuevoMax} s), así que probá ${d.siguiente === null ? "una variante más difícil del mismo patrón" : `"${d.siguiente}"`}.`;
      }
      const motivo =
        d.carga === null
          ? `hiciste las ${d.series} series de ${porSegundos ? d.max : d.logrado} ${unidad} ${porSegundos ? `sin ${DOLOR_QUE_FRENA}` : `con RIR ${d.rir}`}`
          : `subir ${kgTexto(d.paso)} kg pasaría el tope por sesión (${pct(d.sesion)} %) o el semanal (${pct(d.semana)} %)`;
      const fin = d.variante
        ? ` Ya estás en ${d.nuevoMax} ${unidad}: probá ${d.siguiente === null ? "una variante del mismo patrón" : `"${d.siguiente}"`}.`
        : "";
      return `${cargaTxt}el tope del rango sube a ${d.nuevoMax} ${unidad} porque ${motivo}.${fin}`;
    }
    case "tope-semanal":
      if (d.cargaSalto !== null && d.carga === d.cargaSalto)
        return `${cargaTxt}bajamos al tope de esta semana, ${d.saltoConMargen ? "la carga a la que ya subiste" : "la carga del salto con menos reps"} (${kgTexto(d.cargaSalto)} kg), hasta el lunes.`;
      return `${cargaTxt}bajamos al tope semanal (${pct(d.semana)} % sobre ${kgTexto(d.referencia ?? 0)} kg).`;
    case "bajada-mala-sesion": {
      // D156: sin carga en kg, dos sesiones debajo del mínimo piden una variante más fácil, con su nombre si hay una.
      const facil = d.variante && d.siguiente !== null ? ` Probá "${d.siguiente}", que es más fácil.` : "";
      const porque = `las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (${d.minimo} ${unidad})`;
      // D142 `[SUPUESTO D142]`: por segundos, con el tope ya en el mínimo del rango la bajada no baja nada: el texto no
      // anuncia un porcentaje que no se aplicó.
      if (porSegundos && d.nuevoMax >= d.max) return `${misma}: ${porque}, pero ${yaEnElMinimo}${facil}`;
      if (porSegundos) return `${cargaTxt}−${d.porcentaje} % porque ${porque}.${facil}`;
      // D156: sin carga en kg no hay un porcentaje que bajar: lo que baja es el tope de repeticiones, o nada si ya está abajo.
      if (d.carga === null)
        return d.nuevoMax < d.max
          ? `el tope del rango baja de ${d.max} a ${d.nuevoMax} ${unidad} porque ${porque}.${facil}`
          : `mismo rango: ${porque}, pero ${yaEnElMinimo}${facil}`;
      return `${cargaTxt}−${d.porcentaje} % porque ${porque}.`;
    }
    case "bajada-pausa":
      if (porSegundos && d.nuevoMax >= d.max)
        return `${misma}: pasaron ${d.dias} días sin hacer este ejercicio${d.escalon ? " (un escalón menos porque entrenaste el mismo patrón en los últimos 13 días)" : ""}, pero ${yaEnElMinimo}`;
      return `${cargaTxt}−${d.porcentaje} % porque pasaron ${d.dias} días sin hacer este ejercicio${d.escalon ? " (un escalón menos porque entrenaste el mismo patrón en los últimos 13 días)" : ""}.`;
    case "bajada-desbloqueo":
      if (porSegundos && d.nuevoMax >= d.max)
        return `${misma}: volviste después de desbloquear el ejercicio, con topes más bajos por 14 días, pero ${yaEnElMinimo}`;
      return `${cargaTxt}−${d.porcentaje} % al volver después de desbloquear el ejercicio, con topes más bajos por 14 días.`;
    case "freno-dolor":
      return `${cargaTxt}${misma}: hubo dolor en una de las últimas 2 sesiones de este patrón, así que por ahora no se sube.`;
    case "reloj-atrasado":
      return `${cargaTxt}${misma}: la fecha del dispositivo es anterior a tu última sesión; revisá el reloj antes de subir.`;
    case "descarga":
      if (porSegundos) return `${misma}: es tu semana de descarga, con la mitad de las series.`;
      return `${cargaTxt}misma carga: es tu semana de descarga, con la mitad de las series y el mismo peso.`;
    case "sin-plan":
      return `${cargaTxt}${misma}: la última sesión no tenía este ejercicio en el plan, así que no se sube.`;
    default:
      if (d.perdida !== null) return textoPerdida(d.perdida, cargaTxt, misma);
      if (d.trasDescarga)
        return `${cargaTxt}${misma}: la última sesión fue de descarga, y una sesión de descarga no sube la carga.`;
      if (d.tanteo)
        return `${cargaTxt}la primera vez fuiste subiendo para encontrar el peso, así que partimos de la serie más pesada que terminaste con RIR ${d.rir} o más.`;
      if (d.casiIguales !== null)
        return `${cargaTxt}misma carga: hiciste las ${d.series} series de ${d.max} con RIR ${d.rir}, pero con cargas apenas distintas (de ${kgTexto(d.casiIguales.desde)} a ${kgTexto(d.casiIguales.hasta)} kg), y para subir tienen que tener todas la misma carga.`;
      if (d.pesadas !== null) return textoPesada(d, cargaTxt, unidad);
      if (porSegundos && d.dolorPosterior)
        return `${misma}: en tu última sesión hubo dolor de más de ${DOLOR_LEVE_SEGUNDOS}, o punzante, en una serie de este ejercicio; para subir no puede haber ${DOLOR_QUE_FRENA} en ninguna.`;
      if (porSegundos && d.conDolorAlTope)
        return d.dolorEnPlan
          ? `${misma}: llegaste a ${d.max} ${unidad} ${enLasSeries}, pero con dolor de más de ${DOLOR_LEVE_SEGUNDOS} o punzante${d.series === 1 ? "" : " en alguna"}; para subir no puede haber ${DOLOR_QUE_FRENA} en ninguna serie de este ejercicio.`
          : `${misma}: llegaste a ${d.max} ${unidad} ${enLasSeries}, pero hubo dolor de más de ${DOLOR_LEVE_SEGUNDOS} o punzante en el calentamiento o en una serie extra de este ejercicio; para subir no puede haber ${DOLOR_QUE_FRENA} en ninguna.`;
      if (porSegundos && d.comoAlternativa)
        return `${misma}: en tu última sesión también hiciste este ejercicio como alternativa en otro puesto, y una sesión así no sube el tope.`;
      if (porSegundos)
        return `${misma}: todavía no hiciste ${d.series === 1 ? "la serie" : `las ${d.series} series`} al tope (${d.max} ${unidad}) sin ${DOLOR_QUE_FRENA} en ninguna serie de este ejercicio.`;
      return `${cargaTxt}misma carga: todavía no hiciste las ${d.series} series al tope (${d.max} ${unidad}) con RIR ${d.rir} o más.`;
  }
}
