// REQ-F4-18 · TST-F4-072 · TST-F4-073 · TASK-F4-12 · REQ-F8-04 · REQ-F8-05 · REQ-F8-06 · TST-F8-009 · TST-F8-010 · TST-F8-011 · TST-F8-012 · TST-F8-013 · TST-F8-014 · TST-F8-015 · TST-F8-016 · TST-F8-026 · TST-F8-027 · TST-F8-028 · TASK-D3-08 · TASK-D3-10 · TASK-D3-11
// REQ-F9-15 · TST-F9-069 · TASK-D2-10
// Semana cumplida, racha y pausas (DES-D3-07). Funciones puras: la hora entra como argumento.
// [SUPUESTO] `ahora` en `racha` y `validarPausa` es la hora que decide el llamador: para la racha, la hora efectiva
// `máx(ahora, meta.maxAhora)` (DES-D3, reglas comunes); para validar una pausa nueva, la hora real del dispositivo.
import { hayCorteDolor } from "./progresion/bajadas";
import { diasEntre, semanaDe, sumarDias } from "./tiempo";
import {
  type DiaLogico,
  type Instante,
  MOTIVOS_PAUSA,
  type MotivoPausa,
  type Pausa,
  type Plan,
  type Serie,
  type Sesion,
} from "./tipos";

const HORA_DE_CORTE = 4;

/** Instante local de las 04:00 de un día lógico (el lunes 04:00 abre la semana, PAR-55). */
export function inicioDeDia(dia: DiaLogico): Instante {
  sumarDias(dia, 0); // valida el formato y que la fecha exista
  const [a, m, d] = dia.split("-").map(Number) as [number, number, number];
  return new Date(a, m - 1, d, HORA_DE_CORTE, 0, 0, 0).getTime();
}

/** ⌈2n/3⌉ en enteros: ⌊(2n + 2) / 3⌋ (PAR-53). */
export function minimoParaCumplir(planificadas: number): number {
  return Math.floor((2 * planificadas + 2) / 3);
}

/** Planificadas de una semana: días de entrenamiento del plan vigente el lunes 04:00 de esa semana `[SUPUESTO]`. */
export function planificadasDe(semana: DiaLogico, planes: readonly Plan[]): number {
  const lunes = inicioDeDia(semana);
  let vigente: Plan | null = null;
  for (const p of planes) {
    if (p.desde <= lunes && (vigente === null || p.desde > vigente.desde)) vigente = p;
  }
  return vigente === null ? 0 : new Set(vigente.diasSemana).size;
}

/**
 * Sesión hecha (D31): sesión de fuerza terminada con al menos una serie de trabajo, o cortada por dolor (el mismo corte
 * de PAR-34 que frena la progresión: `hayCorteDolor`, que trata un dolor ilegible como corte).
 * Una sesión en curso no cuenta todavía; una vacía, tampoco.
 */
export function sesionHecha(sesion: Sesion, series: readonly Serie[]): boolean {
  if (sesion.tipo !== "fuerza") return false;
  if (sesion.estado !== "completa" && sesion.estado !== "incompleta") return false;
  return series.some((s) => s.sesionId === sesion.id && (!s.calentamiento || hayCorteDolor(s)));
}

/**
 * Días lógicos de la semana que abre el lunes `semana` con una sesión de movilidad o postura terminada (REQ-F4-18, D71).
 * Terminada = completa, o incompleta con al menos un ejercicio marcado como hecho; una en curso o vacía no cuenta.
 * Sin repetir y ordenados.
 */
export function diasConMovilidadHecha(semana: DiaLogico, sesiones: readonly Sesion[]): DiaLogico[] {
  const ultimo = sumarDias(semana, 6);
  const dias = sesiones
    .filter(
      (s) =>
        s.tipo !== "fuerza" &&
        s.diaLogico >= semana &&
        s.diaLogico <= ultimo &&
        (s.estado === "completa" || (s.estado === "incompleta" && s.marcasHecho.length > 0)),
    )
    .map((s) => s.diaLogico);
  return [...new Set(dias)].sort();
}

export type HechosSemana = { sesiones: readonly Sesion[]; series: readonly Serie[]; planes: readonly Plan[] };
export type SemanaContada = { semana: DiaLogico; hechas: number; planificadas: number };
export type EstadoDeSemana = "cumplida" | "no cumplida" | "en pausa" | "sin plan";
export type EstadoSemana = SemanaContada & { estado: EstadoDeSemana; minimo: number };

/** La semana (lunes) está dentro de alguna pausa declarada. */
export function enPausa(semana: DiaLogico, pausas: readonly Pausa[]): boolean {
  return pausas.some((p) => p.semanaDesde <= semana && semana <= p.semanaHasta);
}

/** Cuenta las sesiones hechas y las planificadas de una semana. */
export function contarSemana(semana: DiaLogico, hechos: HechosSemana): SemanaContada {
  const ultimo = sumarDias(semana, 6);
  const hechas = hechos.sesiones.filter(
    (s) => s.diaLogico >= semana && s.diaLogico <= ultimo && sesionHecha(s, hechos.series),
  ).length;
  return { semana, hechas, planificadas: planificadasDe(semana, hechos.planes) };
}

function clasificar(c: SemanaContada, pausas: readonly Pausa[]): EstadoSemana {
  const minimo = minimoParaCumplir(c.planificadas);
  let estado: EstadoDeSemana;
  if (enPausa(c.semana, pausas)) estado = "en pausa";
  else if (c.planificadas === 0) estado = "sin plan";
  else estado = c.hechas >= minimo ? "cumplida" : "no cumplida";
  return { ...c, estado, minimo };
}

export function estadoSemana(semana: DiaLogico, hechos: HechosSemana, pausas: readonly Pausa[]): EstadoSemana {
  return clasificar(contarSemana(semana, hechos), pausas);
}

export function semanaCumplida(semana: DiaLogico, hechos: HechosSemana, pausas: readonly Pausa[] = []): boolean {
  return estadoSemana(semana, hechos, pausas).estado === "cumplida";
}

/**
 * Racha (PAR-54): semanas cerradas hacia atrás; cumplida suma 1, en pausa o sin plan no suman ni cortan, no cumplida
 * corta. La semana en curso suma solo cuando se cumple. Una semana que falta en la lista corta `[SUPUESTO]`: el
 * llamador pasa todas las semanas desde la primera con plan.
 */
export function racha(semanas: readonly SemanaContada[], pausas: readonly Pausa[], ahora: Instante): number {
  const porSemana = new Map(semanas.map((s) => [s.semana, s]));
  const actual = semanaDe(ahora);
  const primera = semanas.reduce<DiaLogico | null>((min, s) => (min === null || s.semana < min ? s.semana : min), null);
  if (primera === null) return 0;
  let total = 0;
  const enCurso = porSemana.get(actual);
  if (enCurso !== undefined && clasificar(enCurso, pausas).estado === "cumplida") total += 1;
  for (let w = sumarDias(actual, -7); w >= primera; w = sumarDias(w, -7)) {
    const c = porSemana.get(w);
    if (c === undefined) break;
    const { estado } = clasificar(c, pausas);
    if (estado === "en pausa" || estado === "sin plan") continue;
    if (estado === "cumplida") total += 1;
    else break;
  }
  return total;
}

/**
 * D146 (REQ-F8-06): el texto de cada motivo de pausa, corto. La pantalla los ofrece como opciones y la lista muestra el
 * texto del código guardado; "Sin motivo" no se muestra en la lista.
 */
export const TEXTO_MOTIVO_PAUSA: Readonly<Record<MotivoPausa, string>> = {
  "": "Sin motivo",
  viaje: "Viaje",
  lesion: "Lesión",
  enfermedad: "Enfermedad",
  otro: "Otro",
};

/** ¿Es uno de los códigos de motivo que la app guarda? (D146: nunca texto libre.) */
export const esMotivoPausa = (v: unknown): v is MotivoPausa =>
  typeof v === "string" && (MOTIVOS_PAUSA as readonly string[]).includes(v);

export type ResultadoPausa =
  | { ok: true }
  | { ok: false; codigo: "formato" | "orden" | "duracion" | "pasada" | "superpuesta" | "tope"; motivo: string };

/** PAR-56 (D77): como máximo 4 semanas en pausa dentro de cualquier tramo de 8 semanas seguidas. */
export const TOPE_SEMANAS_EN_PAUSA = 4;
export const TRAMO_SEMANAS = 8;

type TramoPausa = Pick<Pausa, "semanaDesde" | "semanaHasta">;

/** Cada tramo de 8 lunes seguidos que toca la pausa nueva tiene 4 semanas en pausa o menos, contando todas. */
function cumpleTope(nueva: TramoPausa, otras: readonly TramoPausa[]): boolean {
  const todas = [...otras, nueva];
  const enPausa = (w: DiaLogico) => todas.some((p) => p.semanaDesde <= w && w <= p.semanaHasta);
  for (let inicio = sumarDias(nueva.semanaDesde, -7 * (TRAMO_SEMANAS - 1)); inicio <= nueva.semanaHasta; ) {
    let n = 0;
    for (let k = 0; k < TRAMO_SEMANAS; k++) if (enPausa(sumarDias(inicio, 7 * k))) n++;
    if (n > TOPE_SEMANAS_EN_PAUSA) return false;
    inicio = sumarDias(inicio, 7);
  }
  return true;
}

const seSuperpone = (a: TramoPausa, b: TramoPausa) => a.semanaDesde <= b.semanaHasta && b.semanaDesde <= a.semanaHasta;

/**
 * El primer lunes después de `desde` desde el que una pausa de `semanas` semanas entra en el tope sin superponerse con
 * otra. Siempre existe: 8 semanas después de la última pausa guardada no queda ninguna en el tramo.
 */
function primerLunesQueEntra(desde: DiaLogico, semanas: number, otras: readonly TramoPausa[]): DiaLogico {
  const ultima = [desde, ...otras.map((p) => p.semanaHasta)].sort().at(-1) ?? desde;
  const limite = sumarDias(ultima, 7 * TRAMO_SEMANAS);
  let lunes = sumarDias(desde, 7);
  while (lunes < limite) {
    const candidata = { semanaDesde: lunes, semanaHasta: sumarDias(lunes, 7 * (semanas - 1)) };
    if (!otras.some((o) => seSuperpone(o, candidata)) && cumpleTope(candidata, otras)) return lunes;
    lunes = sumarDias(lunes, 7);
  }
  return lunes;
}

const esLunes = (dia: DiaLogico) => semanaDe(inicioDeDia(dia)) === dia;
const falla = (codigo: Extract<ResultadoPausa, { ok: false }>["codigo"], motivo: string): ResultadoPausa => ({
  ok: false,
  codigo,
  motivo,
});

/**
 * REQ-F8-06: de 1 a 4 semanas seguidas, desde la semana actual o una futura, sin superponerse con otra pausa y sin pasar
 * de 4 semanas en pausa en ningún tramo de 8 (PAR-56, D77).
 */
export function validarPausa(
  pausa: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta">,
  pausas: readonly Pausa[],
  ahora: Instante,
): ResultadoPausa {
  let lunes: boolean;
  try {
    lunes = esLunes(pausa.semanaDesde) && esLunes(pausa.semanaHasta);
  } catch {
    return falla("formato", "Las fechas de la pausa no son válidas.");
  }
  if (!lunes) return falla("formato", "La pausa se declara por semanas completas, de lunes a lunes.");
  const dias = diasEntre(pausa.semanaDesde, pausa.semanaHasta);
  if (dias < 0) return falla("orden", "La pausa tiene que terminar en la misma semana en que empieza o después.");
  const semanas = dias / 7 + 1;
  if (semanas < 1 || semanas > 4) return falla("duracion", "Una pausa dura de 1 a 4 semanas seguidas.");
  if (pausa.semanaDesde < semanaDe(ahora)) {
    return falla("pasada", "La pausa empieza en la semana actual o en una futura, no en una pasada.");
  }
  // Editar una pausa (mismo id) no la cuenta dos veces. Una terminada antes cuenta hasta su `semanaHasta` real.
  const otras = pausas.filter((o) => o.id !== pausa.id);
  if (otras.some((o) => seSuperpone(o, pausa)))
    return falla("superpuesta", "Esas semanas ya están dentro de otra pausa.");
  if (!cumpleTope(pausa, otras)) {
    const desde = primerLunesQueEntra(pausa.semanaDesde, semanas, otras);
    return falla(
      "tope",
      `Podés tener hasta ${TOPE_SEMANAS_EN_PAUSA} semanas de pausa cada ${TRAMO_SEMANAS} semanas. Podés declarar esta pausa desde el ${desde}.`,
    );
  }
  return { ok: true };
}

/** La pausa todavía cubre la semana actual o una futura: se puede terminar. Una que ya pasó no cambia. */
export function pausaVigente(pausa: Pick<Pausa, "semanaHasta">, ahora: Instante): boolean {
  return pausa.semanaHasta >= semanaDe(ahora);
}

/**
 * Terminar una pausa la termina ya (D97): la semana actual y las que faltaban dejan de estar en pausa, así que la semana
 * actual vuelve a contar para la racha. Si la pausa empezó esta semana o todavía no empezó, no le queda ninguna semana y
 * se saca entera (devuelve null); si empezó antes, queda hasta la semana pasada. Una ya terminada no cambia.
 */
export function terminarPausaAntes(pausa: Pausa, ahora: Instante): Pausa | null {
  const actual = semanaDe(ahora);
  if (!pausaVigente(pausa, ahora)) return pausa;
  const hasta = sumarDias(actual, -7);
  // También si `semanaDesde` no es un lunes (un archivo importado): nunca queda una pausa que termina antes de empezar.
  if (pausa.semanaDesde >= actual || pausa.semanaDesde > hasta) return null;
  return { ...pausa, semanaHasta: hasta, terminoAntes: true };
}
