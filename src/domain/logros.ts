// REQ-F9-14 · TST-F9-044 · TASK-D2-08
// REQ-F10-06 · TST-F10-048 · TASK-D2-07
// REQ-F11-01 · REQ-F11-02 · REQ-F11-03 · REQ-F11-04 · TST-F11-001 · TST-F11-002 · TST-F11-003 · TST-F11-004 · TST-F11-005 · TST-F11-006 · TST-F11-007 · TST-F11-008 · TASK-F11-01 · REQ-F3-02 · TST-F3-028 · TASK-F3-06
// Logros (DES-F11-01): se calculan siempre desde los hechos, nunca se guardan. Todas las condiciones son "alguna vez pasó":
// faltar no quita ninguno (P4); borrar el registro que lo dio sí puede quitarlo. No suman XP y no leen carga ni dolor.
import { puntajeDeTest, type Rango, rangoDe } from "./atributos";
import { completos } from "./retest";
import { estadoSemana, inicioDeDia, sesionHecha } from "./semana";
import { diaLogico, horaEfectiva, semanaDe, sumarDias } from "./tiempo";
import type { Atributo, DiaLogico, Pausa, Plan, PuntajeMedido, Serie, Sesion, TestFisico } from "./tipos";
import { type HechosXp, nivelDe, type ResultadoXp, xpTotal } from "./xp";

export type HechosLogros = Pick<HechosXp, "sesiones" | "series" | "misiones" | "planes" | "pausas" | "maxAhora"> & {
  tests: readonly TestFisico[];
  puntajes: readonly PuntajeMedido[];
};

export type LogroGanado = { id: string; fecha: DiaLogico };

/** Qué hechos lee cada condición: ninguna lee carga, dolor ni sesiones de más (REQ-F11-03). */
export type LecturaLogro = "dias-con-sesion" | "semanas" | "tests" | "puntajes" | "xp" | "dias-de-movilidad";

type Definicion = {
  id: string;
  titulo: string;
  /** La condición en palabras (REQ-F11-04). */
  condicion: string;
  lee: LecturaLogro;
  /** Meta numérica para mostrar "llevás N" (null si no es un conteo). */
  meta: number | null;
};

const SESIONES = [1, 10, 50, 100, 250];
const RACHAS = [4, 12, 26];
const NIVELES = [10, 25, 50];

export const LOGROS: readonly Definicion[] = [
  ...SESIONES.map((n) => ({
    id: `sesiones-${n}`,
    titulo: n === 1 ? "Primera sesión" : `${n} sesiones`,
    condicion: n === 1 ? "Completá tu primera sesión de fuerza" : `Completá ${n} sesiones de fuerza`,
    lee: "dias-con-sesion" as const,
    meta: n,
  })),
  {
    id: "semana-1",
    titulo: "Primera semana cumplida",
    condicion: "Cumplí una semana de tu plan",
    lee: "semanas",
    meta: null,
  },
  ...RACHAS.map((n) => ({
    id: `racha-${n}`,
    titulo: `Racha de ${n} semanas`,
    condicion: `Cumplí ${n} semanas seguidas`,
    lee: "semanas" as const,
    meta: n,
  })),
  { id: "test-1", titulo: "Primer test", condicion: "Hacé tu primer test de movilidad", lee: "tests", meta: null },
  {
    id: "movilidad-mejora",
    titulo: "Mejoré mi movilidad",
    condicion: "Repetí el test de movilidad y sacá más que la vez anterior",
    lee: "tests",
    meta: null,
  },
  ...NIVELES.map((n) => ({
    id: `nivel-${n}`,
    titulo: `Nivel ${n}`,
    condicion: `Llegá al nivel ${n}`,
    lee: "xp" as const,
    meta: n,
  })),
  {
    id: "constancia-movilidad",
    titulo: "Constancia en movilidad",
    condicion: "Terminá 20 días una sesión de movilidad o postura",
    lee: "dias-de-movilidad",
    meta: 20,
  },
];

const ORDEN_RANGO: readonly Rango[] = ["E", "D", "C", "B", "A", "S"];
const ATRIBUTOS: readonly Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
const idRango = (a: Atributo, r: Rango) => `rango-${a}-${r}`;

/**
 * Los ids de todos los logros que existen: los fijos y uno por rango de cada atributo. El primer rango (E) nunca es un logro:
 * `logrosDeRango` da uno solo cuando el rango sube. Acota `meta.logrosAvisados` al importar (REQ-F9-14).
 */
export const IDS_LOGROS: ReadonlySet<string> = new Set([
  ...LOGROS.map((l) => l.id),
  ...ATRIBUTOS.flatMap((a) => ORDEN_RANGO.slice(1).map((r) => idRango(a, r))),
]);

/** Título de un logro de rango (`rango-<atributo>-<rango>`). */
export function tituloDeLogro(id: string): string {
  const fijo = LOGROS.find((l) => l.id === id);
  if (fijo !== undefined) return fijo.titulo;
  const [, atributo, rango] = id.split("-");
  return `Nuevo rango: ${atributo ?? ""} ${rango ?? ""}`.trim();
}

const nDia = <T>(dias: readonly T[], n: number): T | undefined => dias[n - 1];

type Contadores = {
  diasSesion: DiaLogico[];
  diasMovilidad: DiaLogico[];
};

function contar(h: HechosLogros): Contadores {
  const fuerza = new Set<DiaLogico>();
  const movilidad = new Set<DiaLogico>();
  for (const s of h.sesiones as readonly Sesion[]) {
    if (s.tipo === "fuerza") {
      if (sesionHecha(s, h.series as readonly Serie[])) fuerza.add(s.diaLogico);
    } else if (s.estado === "completa" || s.estado === "incompleta") movilidad.add(s.diaLogico);
  }
  return { diasSesion: [...fuerza].sort(), diasMovilidad: [...movilidad].sort() };
}

/**
 * Logros de rango: una fila con un rango más alto que todos los anteriores del atributo. Solo lee las filas de puntajes;
 * `logros` la usa, y el recálculo de Postura sin pelvis (D119) la compara antes y después para no festejar lo recalculado.
 */
export function logrosDeRango(puntajes: readonly PuntajeMedido[]): LogroGanado[] {
  const ganados: LogroGanado[] = [];
  for (const atributo of ATRIBUTOS) {
    const filas = puntajes
      .filter((f) => f.atributo === atributo)
      .sort((a, b) => (a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : a.id < b.id ? -1 : 1));
    let mejor = -1;
    filas.forEach((f, i) => {
      const r = ORDEN_RANGO.indexOf(rangoDe(f.puntaje, atributo));
      if (i > 0 && r > mejor) ganados.push({ id: idRango(atributo, ORDEN_RANGO[r] as Rango), fecha: f.diaLogico });
      mejor = Math.max(mejor, r);
    });
  }
  return ganados;
}

/** Los logros ganados con la fecha del primer hecho que cumplió la condición (DES-F11-01). Pura y determinista. */
export function logros(h: HechosLogros, ahora: number, xp?: ResultadoXp): LogroGanado[] {
  const ganados: LogroGanado[] = [];
  const dar = (id: string, fecha: DiaLogico | undefined) => {
    if (fecha !== undefined) ganados.push({ id, fecha });
  };
  const ahoraEf = horaEfectiva(ahora, h.maxAhora);
  const { diasSesion, diasMovilidad } = contar(h);

  for (const n of SESIONES) dar(`sesiones-${n}`, nDia(diasSesion, n));
  dar("constancia-movilidad", nDia(diasMovilidad, 20));

  // Semanas cerradas: la racha más alta alcanzada, no la actual.
  const primera = diasSesion[0] === undefined ? null : semanaDe(inicioDeDia(diasSesion[0]));
  const actual = semanaDe(ahoraEf);
  if (primera !== null) {
    let seguidas = 0;
    let primeraCumplida: DiaLogico | undefined;
    const alcanzo = new Map<number, DiaLogico>();
    for (let semana = primera; semana < actual; semana = sumarDias(semana, 7)) {
      const { estado } = estadoSemana(
        semana,
        { sesiones: h.sesiones, series: h.series, planes: h.planes as readonly Plan[] },
        h.pausas as readonly Pausa[],
      );
      if (estado === "en pausa" || estado === "sin plan") continue;
      if (estado === "cumplida") {
        seguidas += 1;
        const fin = sumarDias(semana, 6);
        primeraCumplida ??= fin;
        for (const r of RACHAS) if (seguidas >= r && !alcanzo.has(r)) alcanzo.set(r, fin);
      } else seguidas = 0;
    }
    dar("semana-1", primeraCumplida);
    for (const r of RACHAS) dar(`racha-${r}`, alcanzo.get(r));
  }

  // Tests de movilidad.
  const tests = completos(h.tests, "movilidad");
  const primero = tests[0];
  dar("test-1", primero === undefined ? undefined : diaLogico(primero.fecha));
  for (let i = 1; i < tests.length; i++) {
    const t = tests[i];
    const antes = tests[i - 1];
    if (t === undefined || antes === undefined) continue;
    if ((puntajeDeTest("movilidad", t) ?? 0) > (puntajeDeTest("movilidad", antes) ?? 0)) {
      dar("movilidad-mejora", diaLogico(t.fecha));
      break;
    }
  }

  for (const g of logrosDeRango(h.puntajes)) dar(g.id, g.fecha);

  // Niveles: sobre la XP acumulada evento por evento.
  let acumulada = 0;
  const pendientes = [...NIVELES];
  for (const e of (xp ?? xpTotal(h, ahora)).eventos) {
    acumulada += e.xp;
    const nivel = nivelDe(acumulada).nivel;
    while (pendientes[0] !== undefined && nivel >= pendientes[0]) {
      dar(`nivel-${pendientes[0]}`, e.dia);
      pendientes.shift();
    }
  }
  return ganados.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.id < b.id ? -1 : 1));
}

export type FilaLogro = {
  id: string;
  titulo: string;
  condicion: string;
  /** Día en que se ganó, o null si falta. */
  fecha: DiaLogico | null;
  /** "llevás N de M" de los conteos todavía no ganados. */
  progreso: { actual: number; meta: number } | null;
};

/** Todos los logros para la pantalla: los ganados con su fecha y los que faltan con su condición en palabras (REQ-F11-04). */
export function filasDeLogros(
  h: HechosLogros,
  ahora: number,
  ya?: { xp: ResultadoXp; ganados: readonly LogroGanado[] },
): FilaLogro[] {
  const xp = ya?.xp ?? xpTotal(h, ahora);
  const ganados = ya?.ganados ?? logros(h, ahora, xp);
  const fecha = (id: string) => ganados.find((g) => g.id === id)?.fecha ?? null;
  const { diasSesion, diasMovilidad } = contar(h);
  const nivel = nivelDe(xp.xp).nivel;
  const filas: FilaLogro[] = LOGROS.map((l) => {
    const f = fecha(l.id);
    const actual =
      l.lee === "dias-con-sesion"
        ? diasSesion.length
        : l.lee === "dias-de-movilidad"
          ? diasMovilidad.length
          : l.lee === "xp"
            ? nivel
            : null;
    return {
      id: l.id,
      titulo: l.titulo,
      condicion: l.condicion,
      fecha: f,
      progreso:
        f === null && l.meta !== null && actual !== null ? { actual: Math.min(actual, l.meta), meta: l.meta } : null,
    };
  });
  const rangos = ganados.filter((g) => g.id.startsWith("rango-"));
  for (const g of rangos) {
    filas.push({
      id: g.id,
      titulo: tituloDeLogro(g.id),
      condicion: "Subí de rango en un atributo",
      fecha: g.fecha,
      progreso: null,
    });
  }
  if (rangos.length === 0) {
    filas.push({
      id: "rango",
      titulo: "Nuevo rango",
      condicion: "Subí de rango en un atributo",
      fecha: null,
      progreso: null,
    });
  }
  return filas;
}

/** Los ids que se ganaron y todavía no se avisaron (`meta.logrosAvisados`). Borrar no los saca de lo avisado. */
export const logrosSinAvisar = (ganados: readonly LogroGanado[], avisados: readonly string[]): string[] =>
  ganados.map((g) => g.id).filter((id) => !avisados.includes(id));
