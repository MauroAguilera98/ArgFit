// REQ-F10-01 · REQ-F10-02 · REQ-F10-03 · REQ-F10-04 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-004 · TST-F10-005 · TST-F10-006 · TST-F10-007 · TST-F10-008 · TASK-F10-01
// Datos de cada gráfico de evolución (DES-F10-01). Funciones puras que recorren arrays en memoria y devuelven puntos
// `{ fecha, valor, etiqueta }` ya filtrados por el rango elegido, contado hacia atrás desde la hora efectiva. Enteros.
import { type Rango, rangoDe } from "./atributos";
import { completos, zonasDeMovilidad } from "./retest";
import { estadoSemana, inicioDeDia } from "./semana";
import { diaLogico, diasEntre, horaEfectiva, semanaDe, sumarDias } from "./tiempo";
import type { Atributo, DiaLogico, PuntajeMedido, Serie, TestFisico, Unidad } from "./tipos";
import { centesimasALb } from "./unidades";
import { motivosInvalidos } from "./validacion";
import { type HechosXp, xpTotal } from "./xp";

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

/** Las líneas de rango de PAR-21: el puntaje desde el que empieza cada rango. */
export const LINEAS_RANGO: readonly { rango: Rango; desde: number }[] = (["D", "C", "B", "A", "S"] as const).map(
  (rango) => ({ rango, desde: { D: 20, C: 40, B: 60, A: 75, S: 90 }[rango] }),
);

export type SerieAtributo = { puntos: Punto[]; lineas: typeof LINEAS_RANGO; rango: Rango | null };

/** Atributo (REQ-F10-01): un punto por fila de `puntajesMedidos` del atributo dentro del rango, en orden de fecha. */
export function serieAtributo(
  puntajes: readonly PuntajeMedido[],
  atributo: Atributo,
  rango: RangoFechas,
  ahoraEf: number,
): SerieAtributo {
  const desde = desdeDe(rango, ahoraEf);
  const puntos = puntajes
    .filter((f) => f.atributo === atributo && dentro(f.diaLogico, desde))
    .sort((a, b) => (a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : a.id < b.id ? -1 : 1))
    .map((f) => ({ fecha: f.diaLogico, valor: f.puntaje, etiqueta: `${f.diaLogico}: ${f.puntaje}` }));
  const ultimo = puntos[puntos.length - 1];
  return { puntos, lineas: LINEAS_RANGO, rango: ultimo === undefined ? null : rangoDe(ultimo.valor) };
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

export type SerieEjercicio = {
  tipo: "1rm" | "reps" | "segundos";
  unidad: Unidad;
  puntos: Punto[];
  /** Nota cuando el ejercicio solo tiene series de más de 10 repeticiones (TST-F10-006). */
  nota: string | null;
};
export const NOTA_1RM = "El 1RM se estima con series de 1 a 10 repeticiones.";

const texto = (centesimas: number): string => {
  const entero = Math.floor(centesimas / 100);
  const resto = centesimas % 100;
  return resto === 0 ? String(entero) : `${entero},${String(resto).padStart(2, "0").replace(/0$/, "")}`;
};

/**
 * Carga por ejercicio (REQ-F10-03): por sesión, el mejor 1RM de sus series de trabajo de 1 a 10 reps (PAR-24, 1RM = carga ×
 * (30 + reps) ÷ 30, entero hacia abajo) en la unidad del perfil. En ejercicios por segundos o sin carga, el mejor tiempo o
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
  const porSegundos = propias.length > 0 && propias.every((s) => s.segundos !== null && s.reps === null);
  const validas = propias.filter((s) => motivosInvalidos(s, porSegundos ? "segundos" : "kg").length === 0);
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
  const a1rm = (s: Serie) => {
    if (s.reps === null || s.reps < 1 || s.reps > 10 || s.carga <= 0) return null;
    const c = Math.floor((s.carga * (30 + s.reps)) / 30);
    return unidad === "kg" ? c : centesimasALb(c);
  };
  if (!sinCarga) {
    const p = mejorPorSesion(a1rm).map(([, x]) => ({
      fecha: x.dia,
      valor: x.valor,
      etiqueta: `${x.dia}: ${texto(x.valor)} ${unidad}`,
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
export function xpPorSemana(hechos: HechosXp, rango: RangoFechas | "12s", ahora: number): SemanaXp[] {
  const ahoraEf = horaEfectiva(ahora, hechos.maxAhora);
  const actual = semanaDe(ahoraEf);
  const desde = rango === "12s" ? sumarDias(actual, -77) : desdeDe(rango, ahoraEf);
  const porSemana = new Map<DiaLogico, number>();
  for (const e of xpTotal(hechos, ahora).eventos) {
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
