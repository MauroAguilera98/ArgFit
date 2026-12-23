// REQ-F10-03 · REQ-F10-09 · TST-F10-050 · TST-F10-051 · TASK-D3-19
// REQ-F10-06 · TST-F10-048 · TASK-D2-07
// REQ-F10-03 · TST-F10-005 · TST-F10-006 · TASK-F10-11 · DES-F10-01
// REQ-F10-03 · REQ-F7-06 · TST-F10-038 · TST-F10-039 · TASK-F7-06 · DES-D3-02
// REQ-F9-13 · TST-F9-034 · TASK-F9-08 · REQ-F10-11 · TST-F10-032 · TASK-D4-48
// REQ-F10-08 · REQ-F10-10 · TST-F10-031 · TST-F10-015 · TST-F10-016 · TST-F10-019 · TST-F10-020 · TASK-F10-09 · DES-F10-03
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07
// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// REQ-F7-14 · TST-F7-036 · TASK-F7-02
// REQ-F10-09 · TST-F10-021 · TST-F10-022 · TST-F10-023 · TASK-F10-04
// REQ-F10-07 · REQ-F10-08 · REQ-F10-09 · REQ-F10-10 · TST-F10-013 · TST-F10-014 · TST-F10-015 · TST-F10-016 · TST-F10-017 · TST-F10-018 · TST-F10-019 · TST-F10-020 · TASK-F10-03
// REQ-F10-01 · REQ-F10-02 · REQ-F10-03 · REQ-F10-04 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-004 · TST-F10-005 · TST-F10-006 · TST-F10-007 · TST-F10-008 · TASK-F10-01
// Datos de cada gráfico de evolución (DES-F10-01). Funciones puras que recorren arrays en memoria y devuelven puntos
// `{ fecha, valor, etiqueta }` ya filtrados por el rango elegido, contado hacia atrás desde la hora efectiva. Enteros.
import { tiempoDe } from "../catalogo/medida";
import { CORTES_RANGO, puntajeDelUltimoTest, type Rango, rangoDe } from "./atributos";
import {
  ACOMPANA,
  EJERCICIO_PROPIO,
  GRUPOS,
  type Grupo,
  type GruposDeEjercicio,
  grupoDeZona,
  gruposDeId,
  ZONAS_CUERPO,
  type ZonaCuerpo,
  type ZonasDeEjercicio,
  zonasDeId,
} from "./gruposMusculares";
import { completos, zonasDeMovilidad } from "./retest";
import { enPausa, estadoSemana, type HechosSemana, inicioDeDia } from "./semana";
import { diaLogico, diasEntre, horaEfectiva, semanaDe, sumarDias } from "./tiempo";
import type {
  Atributo,
  DiaLogico,
  Pausa,
  PuntajeMedido,
  Serie,
  Sesion,
  TestFisico,
  Unidad,
  VersionRutina,
} from "./tipos";
import { centesimasALb } from "./unidades";
import { unoRm } from "./unoRm";
import { motivosInvalidos } from "./validacion";
import { type HechosXp, type ResultadoXp, xpTotal } from "./xp";

export type RangoFechas = "3m" | "6m" | "1a" | "todo";
export const RANGOS_FECHAS: readonly { id: RangoFechas; nombre: string }[] = [
  { id: "3m", nombre: "3 meses" },
  { id: "6m", nombre: "6 meses" },
  { id: "1a", nombre: "1 año" },
  { id: "todo", nombre: "Todo" },
];
/** [SUPUESTO] 3 meses = 90 días, 6 meses = 180 y 1 año = 365, contados hacia atrás desde el día de hoy. */
const DIAS_RANGO: Record<RangoFechas, number | null> = { "3m": 90, "6m": 180, "1a": 365, todo: null };

export type Punto = { fecha: DiaLogico; valor: number; etiqueta: string };

/** Primer día incluido en el rango (null = sin límite). */
export function desdeDe(rango: RangoFechas, ahoraEf: number): DiaLogico | null {
  const n = DIAS_RANGO[rango];
  return n === null ? null : sumarDias(diaLogico(ahoraEf), -n);
}
const dentro = (dia: DiaLogico, desde: DiaLogico | null) => desde === null || dia >= desde;

export type LineaRango = { rango: Rango; desde: number };

/** Las líneas de rango de un atributo: el puntaje desde el que empieza cada rango (PAR-21; Fuerza, PAR-74). */
export const lineasRangoDe = (atributo: Atributo): readonly LineaRango[] =>
  (["D", "C", "B", "A", "S"] as const).map((rango, i) => ({ rango, desde: CORTES_RANGO[atributo][i] ?? 0 }));

export type SerieAtributo = { puntos: Punto[]; lineas: readonly LineaRango[]; rango: Rango | null };

/**
 * Atributo (REQ-F10-01): un punto por fila de `puntajesMedidos` del atributo dentro del rango, en orden de fecha. Con dos o
 * más tests el mismo día vale el último, como en el personaje (D153).
 */
export function serieAtributo(
  puntajes: readonly PuntajeMedido[],
  atributo: Atributo,
  rango: RangoFechas,
  ahoraEf: number,
  tests: readonly TestFisico[] = [],
): SerieAtributo {
  const desde = desdeDe(rango, ahoraEf);
  const valorDe = (f: PuntajeMedido) => puntajeDelUltimoTest(atributo, tests, f.diaLogico) ?? f.puntaje;
  const puntos = puntajes
    .filter((f) => f.atributo === atributo && dentro(f.diaLogico, desde))
    .sort((a, b) => (a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : a.id < b.id ? -1 : 1))
    .map((f) => ({ fecha: f.diaLogico, valor: valorDe(f), etiqueta: `${f.diaLogico}: ${valorDe(f)}` }));
  const ultimo = puntos[puntos.length - 1];
  return {
    puntos,
    lineas: lineasRangoDe(atributo),
    rango: ultimo === undefined ? null : rangoDe(ultimo.valor, atributo),
  };
}

export type ZonaDelMes = { zona: string; puntaje: number; anterior: number | null; diferencia: number | null };
export type MesDeTest = { mes: string; test: TestFisico; puntaje: number; zonas: ZonaDelMes[] };

/** Test por mes (REQ-F10-02): el último test de movilidad completo de cada mes, con cada zona contra el mes anterior. */
export function testsPorMes(tests: readonly TestFisico[]): MesDeTest[] {
  const ultimos = new Map<string, TestFisico>();
  for (const t of completos(tests, "movilidad")) ultimos.set(diaLogico(t.fecha).slice(0, 7), t);
  const meses = [...ultimos.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  const salida: MesDeTest[] = [];
  let previas: ReturnType<typeof zonasDeMovilidad> = [];
  for (const [mes, test] of meses) {
    const zonas = zonasDeMovilidad(test.valores);
    // El puntaje global es el de `puntajeDeTest`; las zonas son las de DES-F3-03 (0 a 100 cada una).
    const global = zonas.length === 0 ? 0 : Math.floor(zonas.reduce((a, z) => a + z.puntaje, 0) / zonas.length);
    salida.push({
      mes,
      test,
      puntaje: global,
      zonas: zonas.map((z) => {
        const anterior = previas.find((p) => p.zona === z.zona)?.puntaje ?? null;
        return {
          zona: z.zona,
          puntaje: z.puntaje,
          anterior,
          diferencia: anterior === null ? null : z.puntaje - anterior,
        };
      }),
    });
    previas = zonas;
  }
  return salida;
}

/** D143: una serie anotada en segundos (sin repeticiones). */
const serieEnSegundos = (s: Serie): boolean => s.segundos !== null && s.reps === null;

/** D143: una serie que sirve para contar, validada en su propia medida (segundos o repeticiones). */
const validaEnSuMedida = (s: Serie): boolean =>
  motivosInvalidos(s, serieEnSegundos(s) ? "segundos" : "kg").length === 0;

/**
 * Las series de trabajo de un ejercicio que sirven para contar (sin las marcadas para revisión, DES-D2-04): un ejercicio
 * por segundos valida el tiempo y el resto las repeticiones. D143 (REQ-F10-03, REQ-F10-09): un ejercicio que pasó de
 * repeticiones a segundos tiene series de las dos medidas: cada una se valida en la suya (las series por grupo cuentan
 * las dos), y `porSegundos` es la medida de su serie más nueva, la única que lee el gráfico (nunca las mezcla).
 */
function validasDe(propias: readonly Serie[]): { porSegundos: boolean; validas: Serie[] } {
  let ultima: Serie | undefined;
  for (const s of propias) {
    if (
      ultima === undefined ||
      s.diaLogico > ultima.diaLogico ||
      (s.diaLogico === ultima.diaLogico && s.confirmadaEn > ultima.confirmadaEn)
    )
      ultima = s;
  }
  const porSegundos = ultima !== undefined && serieEnSegundos(ultima);
  return {
    porSegundos,
    validas: propias.filter(validaEnSuMedida),
  };
}

export type SerieEjercicio = {
  tipo: "1rm" | "reps" | "segundos";
  unidad: Unidad;
  puntos: Punto[];
  /** Nota cuando el ejercicio solo tiene series de más de 10 repeticiones (TST-F10-006). */
  nota: string | null;
};
export const NOTA_1RM =
  "El 1RM se estima con series de hasta 10 repeticiones, contando las que te quedaban en reserva.";

/** Centésimas de kg o lb con coma decimal y sin ceros de más (7916 → "79,16", 10250 → "102,5"). */
export const textoCentesimas = (centesimas: number): string => {
  const entero = Math.floor(centesimas / 100);
  const resto = centesimas % 100;
  return resto === 0 ? String(entero) : `${entero},${String(resto).padStart(2, "0").replace(/0$/, "")}`;
};

/**
 * Texto bajo el título de la carga por ejercicio (DES-F10-01): el progreso del período y la mejor marca, con la medida del
 * gráfico. No lleva el nombre del ejercicio ni "1RM": eso ya lo dice el título. Sin puntos, vacío.
 */
export function resumenCarga(s: SerieEjercicio): string {
  const v = s.puntos.map((p) => p.valor);
  const primero = v[0];
  const ultimo = v[v.length - 1];
  if (primero === undefined || ultimo === undefined) return "";
  const mejor = Math.max(...v);
  const num = (x: number) => (s.tipo === "1rm" ? textoCentesimas(x) : String(x));
  const con = (x: number) => {
    if (s.tipo === "1rm") return `${textoCentesimas(x)} ${s.unidad}`;
    if (s.tipo === "segundos") return `${x} s`;
    return x === 1 ? "1 repetición" : `${x} repeticiones`;
  };
  if (v.length === 1) return `1 sesión: ${con(primero)}.`;
  return `De ${num(primero)} a ${con(ultimo)} en ${v.length} sesiones. Mejor marca: ${con(mejor)}.`;
}

/**
 * 1RM estimado de una serie (PAR-24, `unoRm`): carga × (30 + reps + RIR) ÷ 30, entero hacia abajo, en centésimas de la
 * unidad pedida; null si sus repeticiones efectivas (reps + RIR) no van de 1 a 10 o no tiene carga. La comparten
 * Evolución, la planilla (REQ-F9-13) y la marca nueva.
 */
export function unoRmEstimado(s: Pick<Serie, "carga" | "reps" | "rir">, unidad: Unidad): number | null {
  const rm = unoRm(s.carga, s.reps, s.rir);
  if (rm === null) return null;
  const c = Math.floor(rm);
  return unidad === "kg" ? c : centesimasALb(c);
}

/**
 * Carga por ejercicio (REQ-F10-03): por sesión, el mejor 1RM de sus series de trabajo de 1 a 10 repeticiones efectivas
 * (PAR-24, `unoRmEstimado`: reps + RIR, entero hacia abajo) en la unidad del perfil. En ejercicios por segundos o sin carga, el mejor tiempo o
 * las mejores repeticiones. Las series marcadas para revisión (fuera de rango) no entran.
 */
export function serieEjercicio(
  series: readonly Serie[],
  ejercicioId: string,
  unidad: Unidad,
  rango: RangoFechas,
  ahoraEf: number,
): SerieEjercicio {
  const desde = desdeDe(rango, ahoraEf);
  const propias = series.filter((s) => s.ejercicioId === ejercicioId && !s.calentamiento);
  const { porSegundos, validas } = validasDe(propias);
  const vistas = validas.filter((s) => dentro(s.diaLogico, desde));
  const mejorPorSesion = (valorDe: (s: Serie) => number | null) => {
    const porSesion = new Map<string, { dia: DiaLogico; valor: number }>();
    for (const s of vistas) {
      const v = valorDe(s);
      if (v === null) continue;
      const previo = porSesion.get(s.sesionId);
      if (previo === undefined || v > previo.valor) porSesion.set(s.sesionId, { dia: s.diaLogico, valor: v });
    }
    return [...porSesion.entries()].sort(([ia, a], [ib, b]) =>
      a.dia === b.dia ? (ia < ib ? -1 : 1) : a.dia < b.dia ? -1 : 1,
    );
  };
  if (porSegundos) {
    const p = mejorPorSesion((s) => s.segundos).map(([, x]) => ({
      fecha: x.dia,
      valor: x.valor,
      etiqueta: `${x.dia}: ${x.valor} s`,
    }));
    return { tipo: "segundos", unidad, puntos: p, nota: null };
  }
  const sinCarga = propias.length > 0 && propias.every((s) => s.carga === 0);
  const a1rm = (s: Serie) => unoRmEstimado(s, unidad);
  if (!sinCarga) {
    const p = mejorPorSesion(a1rm).map(([, x]) => ({
      fecha: x.dia,
      valor: x.valor,
      etiqueta: `${x.dia}: ${textoCentesimas(x.valor)} ${unidad}`,
    }));
    if (p.length > 0 || vistas.length === 0) return { tipo: "1rm", unidad, puntos: p, nota: null };
  }
  const p = mejorPorSesion((s) => s.reps).map(([, x]) => ({
    fecha: x.dia,
    valor: x.valor,
    etiqueta: `${x.dia}: ${x.valor} reps`,
  }));
  return { tipo: "reps", unidad, puntos: p, nota: sinCarga ? null : NOTA_1RM };
}

export type SemanaXp = {
  semana: DiaLogico;
  xp: number;
  estado: "cumplida" | "no cumplida" | "en pausa" | "sin plan";
  etiqueta: string;
};

/**
 * XP por semana (REQ-F10-04): las últimas 12 semanas (o el rango elegido), con la misma `xpTotal` de DES-D3-01. Las semanas
 * cumplidas se marcan y las de pausa dicen "pausa": nunca figuran como falladas. La misión semanal cuenta en su semana.
 */
export function xpPorSemana(hechos: HechosXp, rango: RangoFechas | "12s", ahora: number, xp?: ResultadoXp): SemanaXp[] {
  const ahoraEf = horaEfectiva(ahora, hechos.maxAhora);
  const actual = semanaDe(ahoraEf);
  const desde = rango === "12s" ? sumarDias(actual, -77) : desdeDe(rango, ahoraEf);
  const porSemana = new Map<DiaLogico, number>();
  for (const e of (xp ?? xpTotal(hechos, ahora)).eventos) {
    const semana = e.tipo === "semanal" ? e.id.slice("semanal:".length) : semanaDe(inicioDeDia(e.dia));
    porSemana.set(semana, (porSemana.get(semana) ?? 0) + e.xp);
  }
  const primera = [...porSemana.keys(), actual].sort()[0] ?? actual;
  const base = desde !== null && desde > primera ? desde : primera;
  const inicio = semanaDe(inicioDeDia(base));
  const salida: SemanaXp[] = [];
  for (let semana = inicio; semana <= actual; semana = sumarDias(semana, 7)) {
    const { estado } = estadoSemana(semana, hechos, hechos.pausas);
    const xp = porSemana.get(semana) ?? 0;
    const cerrada = diasEntre(semana, actual) > 0;
    const marca =
      estado === "en pausa"
        ? "pausa"
        : estado === "cumplida" && cerrada
          ? "cumplida"
          : estado === "sin plan"
            ? "sin plan"
            : "";
    salida.push({ semana, xp, estado, etiqueta: `Semana del ${semana}: ${xp} XP${marca === "" ? "" : `, ${marca}`}` });
  }
  return salida;
}

// ---------------------------------------------------------------------------------------------------------------
// Período, resumen, series por grupo y detalle de una sesión (DES-F10-03)
// ---------------------------------------------------------------------------------------------------------------

export type PeriodoId = "semana" | "mes" | "3meses";
export const PERIODOS: readonly { id: PeriodoId; nombre: string }[] = [
  { id: "semana", nombre: "Semana" },
  { id: "mes", nombre: "Mes" },
  { id: "3meses", nombre: "3 meses" },
];
export const PERIODO_INICIAL: PeriodoId = "mes";
export type Periodo = { id: PeriodoId; desde: DiaLogico; hasta: DiaLogico };

/** Semanas de cada período, contando la actual; el mapa de constancia muestra las mismas (REQ-F10-08). */
export const SEMANAS_DEL_PERIODO: Record<PeriodoId, number> = { semana: 1, mes: 4, "3meses": 13 };

/** Período en días lógicos: la semana en curso (lunes a domingo), las últimas 4 semanas o las últimas 13, contando la actual. */
export function periodo(ahoraEf: number, id: PeriodoId): Periodo {
  const lunes = semanaDe(ahoraEf);
  return { id, desde: sumarDias(lunes, -7 * (SEMANAS_DEL_PERIODO[id] - 1)), hasta: sumarDias(lunes, 6) };
}

const enPeriodo = (dia: DiaLogico, p: Periodo) => dia >= p.desde && dia <= p.hasta;
const semanasDe = (p: Periodo): DiaLogico[] => {
  const lunes: DiaLogico[] = [];
  for (let l = p.desde; l <= p.hasta; l = sumarDias(l, 7)) lunes.push(l);
  return lunes;
};
const completaDeFuerza = (s: Sesion) => s.tipo === "fuerza" && s.estado === "completa";

export type ResumenPeriodo = {
  /** Sesiones de fuerza completas del período. */
  sesiones: number;
  /** Semanas cumplidas (REQ-F8-05) de las que tuvieron plan y no estuvieron en pausa; `null` si no hay ninguna. */
  semanas: { cumplidas: number; total: number } | null;
};

/**
 * Resumen del período (REQ-F10-07). [SUPUESTO] El total de semanas no cuenta las que estuvieron en pausa ni las anteriores al
 * primer plan: no se cumplen ni se incumplen, igual que en la racha (REQ-F8-05).
 */
export function resumenPeriodo(hechos: HechosSemana & { pausas: readonly Pausa[] }, p: Periodo): ResumenPeriodo {
  const sesiones = hechos.sesiones.filter((s) => completaDeFuerza(s) && enPeriodo(s.diaLogico, p)).length;
  const estados = semanasDe(p)
    .map((l) => estadoSemana(l, hechos, hechos.pausas).estado)
    .filter((e) => e !== "en pausa" && e !== "sin plan");
  return {
    sesiones,
    semanas:
      estados.length === 0
        ? null
        : { cumplidas: estados.filter((e) => e === "cumplida").length, total: estados.length },
  };
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;
const fechaCorta = (dia: DiaLogico): string => {
  const [, m, d] = dia.split("-").map(Number);
  return `${d} ${MESES[(m ?? 1) - 1]}`;
};
const sesionesTexto = (n: number) => `${n} ${n === 1 ? "sesión" : "sesiones"}`;
const DIAS_LARGOS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;

/** "martes 1 dic", para el día de la constancia (REQ-F10-14); `indice` es el lugar en la semana (0 = lunes). */
export const fechaDiaConstancia = (dia: DiaLogico, indice: number): string =>
  `${DIAS_LARGOS[indice] ?? ""} ${fechaCorta(dia)}`.trim();

/** "martes 1 dic: 2 sesiones" (o "1 sesión, 1 cortada", "1 sesión cortada"), lo que oye el lector de pantalla en un día que se puede tocar (REQ-F10-14). */
export const textoDiaConstancia = (d: DiaConstancia, indice: number): string => {
  const cortadas = `${d.cortadas} ${d.cortadas === 1 ? "cortada" : "cortadas"}`;
  const partes =
    d.sesiones === 0
      ? [`${sesionesTexto(d.cortadas)} ${d.cortadas === 1 ? "cortada" : "cortadas"}`]
      : [sesionesTexto(d.sesiones), ...(d.cortadas > 0 ? [cortadas] : [])];
  return `${fechaDiaConstancia(d.dia, indice)}: ${partes.join(", ")}`;
};

/** `series` puede terminar en .5: cada serie suma 1 al grupo principal y 0,5 a cada secundario (D80). */
export type SeriesDeGrupo = { grupo: string; series: number };

/** Aporte de una serie a cada grupo secundario de su ejercicio (REQ-F10-09, D80). */
export const PESO_SECUNDARIO = 0.5;

/** Las series de un grupo escritas para la persona: coma decimal solo si hace falta (7,5; 6). */
export const textoSeries = (n: number): string => String(n).replace(".", ",");

/** Series de trabajo de cada ejercicio en el período (las que cuentan en `seriesPorGrupo`); sin los que no tienen ninguna. */
function seriesHechasPorEjercicio(series: readonly Serie[], p: Periodo): Map<string, number> {
  const porEjercicio = new Map<string, Serie[]>();
  for (const s of series) {
    if (s.calentamiento) continue;
    porEjercicio.set(s.ejercicioId, [...(porEjercicio.get(s.ejercicioId) ?? []), s]);
  }
  const hechas = new Map<string, number>();
  for (const [id, propias] of porEjercicio) {
    const n = validasDe(propias).validas.filter((s) => enPeriodo(s.diaLogico, p)).length;
    if (n > 0) hechas.set(id, n);
  }
  return hechas;
}

/**
 * Series por grupo muscular en el período (REQ-F10-09): solo las de trabajo (sin calentamiento ni marcadas para revisión,
 * igual que `serieEjercicio`). Cada serie suma 1 al grupo principal de su ejercicio y 0,5 a cada secundario; movilidad y
 * postura suman solo a "Movilidad" (sin secundarios). Un ejercicio propio cuenta aparte como "Ejercicio propio". De mayor a
 * menor, con desempate por el orden de `GRUPOS`; no suma kilos ni repeticiones.
 */
export function seriesPorGrupo(
  series: readonly Serie[],
  p: Periodo,
  gruposDe: (id: string) => GruposDeEjercicio | null = gruposDeId,
): SeriesDeGrupo[] {
  const conteo = new Map<string, number>();
  for (const [id, hechas] of seriesHechasPorEjercicio(series, p)) {
    const grupos = gruposDe(id);
    const suma = (grupo: string, n: number) => conteo.set(grupo, (conteo.get(grupo) ?? 0) + n);
    suma(grupos?.principal ?? EJERCICIO_PROPIO, hechas);
    for (const secundario of grupos?.secundarios ?? []) suma(secundario, hechas * PESO_SECUNDARIO);
  }
  const orden = (g: string) =>
    (GRUPOS as readonly string[]).indexOf(g) + (g === EJERCICIO_PROPIO ? GRUPOS.length + 1 : 0);
  return [...conteo.entries()]
    .sort(([a, na], [b, nb]) => nb - na || orden(a) - orden(b))
    .map(([grupo, n]) => ({ grupo, series: n }));
}

/** Series de una zona de la figura: todas (`series`) y las que contó como músculo principal (`principal`). */
export type SeriesDeZona = { grupo: ZonaCuerpo; series: number; principal: number };

/**
 * Series de cada zona de la figura en el período (DES-F10-05): con las mismas series que `seriesPorGrupo`, cada una
 * suma 1 a las zonas principales de su ejercicio y 0,5 a las secundarias. Solo las zonas con series, de mayor a menor y
 * con desempate por el orden de `ZONAS_CUERPO`.
 */
export function seriesPorZona(
  series: readonly Serie[],
  p: Periodo,
  zonasDe: (id: string) => ZonasDeEjercicio | null = zonasDeId,
): SeriesDeZona[] {
  const conteo = new Map<ZonaCuerpo, { series: number; principal: number }>();
  const suma = (zona: ZonaCuerpo, n: number, principal: number) => {
    const previo = conteo.get(zona) ?? { series: 0, principal: 0 };
    conteo.set(zona, { series: previo.series + n, principal: previo.principal + principal });
  };
  for (const [id, hechas] of seriesHechasPorEjercicio(series, p)) {
    const zonas = zonasDe(id);
    for (const z of zonas?.principales ?? []) suma(z, hechas, hechas);
    for (const z of zonas?.secundarias ?? []) suma(z, hechas * PESO_SECUNDARIO, 0);
  }
  return [...conteo.entries()]
    .sort(([a, na], [b, nb]) => nb.series - na.series || ZONAS_CUERPO.indexOf(a) - ZONAS_CUERPO.indexOf(b))
    .map(([grupo, n]) => ({ grupo, ...n }));
}

/** Una fila de la lista de músculos de Evolución: `zona` es la zona de la figura, o `null` si el ejercicio no tiene. */
export type SeriesDeMusculo = { musculo: string; series: number; zona: ZonaCuerpo | null };

/**
 * Series por músculo en el período (REQ-F10-15, pedido de Mauro): las mismas filas y nombres que las zonas de la figura
 * (`seriesPorZona`), y al final las series que no tienen zona, con el nombre de su grupo: "Movilidad" y
 * "Ejercicio propio". Así ninguna serie del período queda afuera de la lista.
 */
export function seriesPorMusculo(
  series: readonly Serie[],
  p: Periodo,
  zonasDe: (id: string) => ZonasDeEjercicio | null = zonasDeId,
  gruposDe: (id: string) => GruposDeEjercicio | null = gruposDeId,
): SeriesDeMusculo[] {
  const conZona = seriesPorZona(series, p, zonasDe).map((z) => ({ musculo: z.grupo, series: z.series, zona: z.grupo }));
  const sinZona = new Map<string, number>();
  for (const [id, hechas] of seriesHechasPorEjercicio(series, p)) {
    if ((zonasDe(id)?.principales.length ?? 0) > 0) continue;
    const nombre = gruposDe(id)?.principal ?? EJERCICIO_PROPIO;
    sinZona.set(nombre, (sinZona.get(nombre) ?? 0) + hechas);
  }
  const propioAlFinal = (n: string) => (n === EJERCICIO_PROPIO ? 1 : 0);
  const resto = [...sinZona.entries()]
    .sort(([a, na], [b, nb]) => nb - na || propioAlFinal(a) - propioAlFinal(b) || a.localeCompare(b, "es"))
    .map(([musculo, n]) => ({ musculo, series: n, zona: null }));
  return [...conZona, ...resto];
}

/**
 * La lista completa de Evolución (pedido de Mauro, 2026-12-12: "deberian aparecer en la lista todos los ejercicios y
 * marcarse en gris igualmente, igual que todos los musculos"): primero las filas con series, en su orden, y al
 * final cada músculo de la figura que no tiene series en el período, con 0, en el orden de la figura. Así quien
 * todavía no trabajó un músculo puede ver su nombre y ubicarlo.
 */
export function todosLosMusculos(filas: readonly SeriesDeMusculo[]): SeriesDeMusculo[] {
  const con = new Set(filas.map((f) => f.zona));
  const sinSeries = ZONAS_CUERPO.filter((z) => !con.has(z)).map((z) => ({ musculo: z, series: 0, zona: z }));
  return [...filas, ...sinSeries];
}

export type SesionDelHistorial = {
  id: string;
  fecha: DiaLogico;
  tipo: Sesion["tipo"];
  /** Nombre del día de la rutina, de la foto de su versión; `null` en movilidad, postura o si la versión ya no está. */
  nombreDia: string | null;
  /** Minutos redondeados; `null` si la sesión se cerró sola o no tiene fin. */
  minutos: number | null;
  cerradaSola: boolean;
  /** La sesión quedó incompleta: se cortó o se cerró sola (REQ-F10-10). */
  cortada: boolean;
  /** Ejercicios distintos con series de trabajo. */
  ejercicios: number;
  detalle: { ejercicioId: string; series: string[] }[];
};

const textoDeSerie = (s: Serie, unidad: Unidad): string => {
  if (s.segundos !== null && s.reps === null) return tiempoDe(s.ejercicioId, s.segundos);
  const reps = s.reps ?? 0;
  if (s.carga <= 0) return `${reps} reps`;
  return `${reps} × ${textoCentesimas(unidad === "kg" ? s.carga : centesimasALb(s.carga))} ${unidad}`;
};

/** Una sesión con su detalle (REQ-F10-10): nombre del día de la rutina, minutos y sus ejercicios con las series hechas. */
function sesionDelHistorial(
  s: Sesion,
  series: readonly Serie[],
  versiones: readonly VersionRutina[],
  unidad: Unidad,
): SesionDelHistorial {
  const propias = series
    .filter((x) => x.sesionId === s.id && !x.calentamiento)
    .sort((a, b) => a.confirmadaEn - b.confirmadaEn || (a.id < b.id ? -1 : 1));
  const porEjercicio = new Map<string, Serie[]>();
  for (const x of propias) porEjercicio.set(x.ejercicioId, [...(porEjercicio.get(x.ejercicioId) ?? []), x]);
  const dia =
    s.diaDeRutina === null ? undefined : versiones.find((v) => v.id === s.versionRutinaId)?.dias[s.diaDeRutina];
  return {
    id: s.id,
    fecha: s.diaLogico,
    tipo: s.tipo,
    nombreDia: s.tipo === "fuerza" ? (dia?.nombre ?? null) : null,
    minutos: s.cerradaSola || s.fin === null ? null : Math.round((s.fin - s.inicio) / 60_000),
    cerradaSola: s.cerradaSola,
    cortada: s.estado === "incompleta",
    ejercicios: porEjercicio.size,
    detalle: [...porEjercicio.entries()].map(([ejercicioId, lista]) => ({
      ejercicioId,
      series: lista.map((x) => textoDeSerie(x, unidad)),
    })),
  };
}

/**
 * Las sesiones completas y las cortadas (incompletas) de un día del mapa de constancia (REQ-F10-14, DES-F10-07), con su
 * detalle (REQ-F10-10) y en orden de inicio; las cortadas llevan `cortada`. El mapa muestra las semanas del período elegido (REQ-F10-08).
 */
export function sesionesDelDia(
  sesiones: readonly Sesion[],
  series: readonly Serie[],
  dia: DiaLogico,
  versiones: readonly VersionRutina[],
  unidad: Unidad,
): SesionDelHistorial[] {
  return sesiones
    .filter((s) => (s.estado === "completa" || s.estado === "incompleta") && s.diaLogico === dia)
    .sort((a, b) => a.inicio - b.inicio || (a.id < b.id ? -1 : 1))
    .map((s) => sesionDelHistorial(s, series, versiones, unidad));
}

export type DiaConstancia = {
  dia: DiaLogico;
  /** "fuerza" si hubo una sesión de fuerza completa; si no, "movilidad" si hubo una de movilidad o de postura completa. */
  tipo: "fuerza" | "movilidad" | null;
  hoy: boolean;
  /** Días de la semana en curso que todavía no llegaron: no se pintan ni cuentan. */
  futuro: boolean;
  /** Sesiones completas de ese día (0 en los futuros); con 1 o más, el día se puede tocar (REQ-F10-14). */
  sesiones: number;
  /** Sesiones cortadas (incompletas) de ese día: no lo pintan como entrenado, pero se marcan y se pueden tocar (REQ-F10-14). */
  cortadas: number;
};
export type SemanaConstancia = {
  lunes: DiaLogico;
  dias: DiaConstancia[];
  fuerza: number;
  movilidad: number;
  /** La semana cae dentro de una pausa declarada (REQ-F10-11): se marca en el mapa para seguirla en el tiempo. */
  pausa: boolean;
};
export type Constancia = { semanas: SemanaConstancia[]; diasEntrenados: number };

/** Las semanas del mapa si no se sabe cuántas entran en el ancho: las de "3 meses" (REQ-F10-08). */
export const SEMANAS_CONSTANCIA = 13;
/** Hasta dónde se puede ir hacia atrás en el mapa: 12 meses, contando la semana actual (REQ-F10-08). */
export const SEMANAS_MAXIMAS_CONSTANCIA = 52;

/**
 * Mapa de constancia (REQ-F10-11, DES-F10-04): `semanas` semanas de lunes a domingo, de la más vieja a la más nueva (la
 * actual, o la de hace `atras` semanas), con lo que se entrenó cada día. Solo cuentan las sesiones completas; dos sesiones el mismo día son un día.
 */
export function constancia(
  sesiones: readonly Sesion[],
  ahoraEf: number,
  semanas = SEMANAS_CONSTANCIA,
  pausas: readonly Pausa[] = [],
  atras = 0,
): Constancia {
  const hoy = diaLogico(ahoraEf);
  // `atras` corre el mapa hacia el pasado: la última columna es la semana de hace `atras` semanas (REQ-F10-08).
  const corrimiento = Number.isFinite(atras) ? Math.max(0, Math.floor(atras)) : 0;
  const lunesActual = sumarDias(semanaDe(ahoraEf), -7 * corrimiento);
  const cantidad = Number.isFinite(semanas) ? Math.max(1, Math.floor(semanas)) : SEMANAS_CONSTANCIA;
  const porDia = new Map<DiaLogico, "fuerza" | "movilidad">();
  const cuantas = new Map<DiaLogico, number>();
  const cortadas = new Map<DiaLogico, number>();
  for (const s of sesiones) {
    if (s.estado === "incompleta") cortadas.set(s.diaLogico, (cortadas.get(s.diaLogico) ?? 0) + 1);
    if (s.estado !== "completa") continue;
    cuantas.set(s.diaLogico, (cuantas.get(s.diaLogico) ?? 0) + 1);
    if (s.tipo === "fuerza") porDia.set(s.diaLogico, "fuerza");
    else if (!porDia.has(s.diaLogico)) porDia.set(s.diaLogico, "movilidad");
  }
  let diasEntrenados = 0;
  const filas = Array.from({ length: cantidad }, (_x, i): SemanaConstancia => {
    const lunes = sumarDias(lunesActual, -7 * (cantidad - 1 - i));
    const dias = Array.from({ length: 7 }, (_y, d): DiaConstancia => {
      const dia = sumarDias(lunes, d);
      const futuro = dia > hoy;
      return {
        dia,
        tipo: futuro ? null : (porDia.get(dia) ?? null),
        hoy: dia === hoy,
        futuro,
        sesiones: futuro ? 0 : (cuantas.get(dia) ?? 0),
        cortadas: futuro ? 0 : (cortadas.get(dia) ?? 0),
      };
    });
    const fuerza = dias.filter((d) => d.tipo === "fuerza").length;
    const movilidad = dias.filter((d) => d.tipo === "movilidad").length;
    diasEntrenados += fuerza + movilidad;
    return { lunes, dias, fuerza, movilidad, pausa: enPausa(lunes, pausas) };
  });
  return { semanas: filas, diasEntrenados };
}

/** "Semana del 30 nov: 3 días de fuerza y 1 de movilidad", para el lector de pantalla. */
export function textoSemanaConstancia(s: SemanaConstancia): string {
  const partes: string[] = [];
  if (s.fuerza > 0) partes.push(`${s.fuerza} ${s.fuerza === 1 ? "día" : "días"} de fuerza`);
  if (s.movilidad > 0) partes.push(`${s.movilidad} ${s.movilidad === 1 ? "día" : "días"} de movilidad`);
  const pausa = s.pausa ? " (en pausa)" : "";
  return `Semana del ${fechaCorta(s.lunes)}${pausa}: ${partes.length === 0 ? "sin sesiones" : partes.join(" y ")}`;
}

/** Los grupos que se pintan en la figura del cuerpo (DES-F10-05): todos menos "Movilidad". */
export type GrupoCuerpo = Exclude<Grupo, "Movilidad">;
export const GRUPOS_CUERPO: readonly GrupoCuerpo[] = GRUPOS.filter((g): g is GrupoCuerpo => g !== "Movilidad");

export type NivelCuerpo = 0 | 1 | 2 | 3;
export const NIVELES_CUERPO = 3;

/**
 * Nivel de tono de cada grupo del cuerpo (REQ-F10-12): 0 sin series y, si no, de 1 a 3 en proporción al grupo del cuerpo
 * con más series del período. "Movilidad" y los ejercicios propios no entran ni mueven la escala. Pinta lo hecho: no
 * dice qué falta ni qué conviene.
 */
export function nivelesCuerpo(grupos: readonly SeriesDeGrupo[]): Record<GrupoCuerpo, NivelCuerpo> {
  const series = (g: GrupoCuerpo) => {
    const n = grupos.find((x) => x.grupo === g)?.series ?? 0;
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  };
  const maximo = Math.max(0, ...GRUPOS_CUERPO.map(series));
  const nivel = (n: number): NivelCuerpo =>
    n <= 0 || maximo <= 0 ? 0 : (Math.min(NIVELES_CUERPO, Math.ceil((NIVELES_CUERPO * n) / maximo)) as NivelCuerpo);
  return Object.fromEntries(GRUPOS_CUERPO.map((g) => [g, nivel(series(g))])) as Record<GrupoCuerpo, NivelCuerpo>;
}

/**
 * Nivel de cada zona de la figura (pedido de Mauro): el músculo principal de un ejercicio va más oscuro que los que lo
 * acompañan. Una zona con series como principal va de 2 a 3 según cuántas tiene frente a la zona con más; una que solo
 * acompaña, en 1; y una zona que se pinta con otra (`ACOMPANA`: antebrazo, aductores, serrato) sin series
 * propias, en 1 si la otra tiene color. Sin el detalle por zona, cada zona toma el nivel de su grupo, y las que acompañan
 * no pasan de 1.
 */
export function nivelesZonas(
  grupos: readonly SeriesDeGrupo[],
  zonas?: readonly SeriesDeZona[],
): Record<ZonaCuerpo, NivelCuerpo> {
  if (zonas === undefined) {
    const porGrupo = nivelesCuerpo(grupos);
    return Object.fromEntries(
      ZONAS_CUERPO.map((z) => {
        const n = porGrupo[grupoDeZona(z)];
        const otra = ACOMPANA[z];
        return [z, otra === undefined ? n : (Math.min(1, Math.max(n, porGrupo[grupoDeZona(otra)])) as NivelCuerpo)];
      }),
    ) as Record<ZonaCuerpo, NivelCuerpo>;
  }
  const finito = (n: number | undefined) => (n !== undefined && Number.isFinite(n) ? Math.max(0, n) : 0);
  const de = (z: ZonaCuerpo) => zonas.find((x) => x.grupo === z);
  const maximo = Math.max(0, ...ZONAS_CUERPO.map((z) => finito(de(z)?.series)));
  const propio = (z: ZonaCuerpo): NivelCuerpo => {
    const n = finito(de(z)?.series);
    if (n <= 0 || maximo <= 0) return 0;
    if (finito(de(z)?.principal) <= 0) return 1;
    return Math.max(2, Math.min(NIVELES_CUERPO, Math.ceil((NIVELES_CUERPO * n) / maximo))) as NivelCuerpo;
  };
  const propios = Object.fromEntries(ZONAS_CUERPO.map((z) => [z, propio(z)])) as Record<ZonaCuerpo, NivelCuerpo>;
  const conLaOtra = (z: ZonaCuerpo): NivelCuerpo => {
    const otra = ACOMPANA[z];
    return propios[z] > 0 || otra === undefined ? propios[z] : propios[otra] > 0 ? 1 : 0;
  };
  return Object.fromEntries(ZONAS_CUERPO.map((z) => [z, conLaOtra(z)])) as Record<ZonaCuerpo, NivelCuerpo>;
}
