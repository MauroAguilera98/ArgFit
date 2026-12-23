// TASK-D3-29 · REQ-F3-02 · TST-F3-004 · TST-F3-005 · TST-F3-028 · TASK-F3-06
// REQ-F7-14 · TST-F7-035 · TST-F7-036 · TST-F7-037 · TST-F7-038 · TASK-F7-02
// REQ-F7-06 · REQ-F7-07 · REQ-F7-08 · REQ-F7-09 · REQ-F7-10 · TST-F7-015 · TST-F7-016 · TST-F7-017 · TST-F7-018 · TST-F7-019 · TST-F7-020 · TST-F7-021 · TST-F7-022 · TST-F7-023 · TST-F7-024 · TST-F7-025 · TST-F7-026 · TST-F7-027 · TST-F7-041 · TST-F7-042 · TASK-D3-02 · TASK-F7-04
// TST-F7-048 · TST-F7-049 · TST-F7-050 · TST-F7-051 · TASK-F7-05
// TST-F7-054 · TST-F7-055 · TASK-F7-06
// TST-F7-057 · TST-F7-058 · TASK-F7-07
// Atributos y rangos (DES-D3-02). Funciones puras; el puntaje de cada día se guarda como hecho (`puntajes.ts`).
// [SUPUESTO] Los tipos de test son "movilidad", "postura", "resistencia" y "fuerza"; sus `valores` usan las claves de
// abajo (F3 las fija al guardar). Las marcas de fuerza guardan el 1RM estimado de cada ejercicio en centésimas de kg.
import { contarSemana, enPausa, type HechosSemana, inicioDeDia } from "./semana";
import { diaLogico, diasEntre, semanaDe, sumarDias } from "./tiempo";
import type { Atributo, DiaLogico, Instante, Pausa, Perfil, PuntajeMedido, Serie, TestFisico } from "./tipos";
import { unoRm } from "./unoRm";

export type Rango = "E" | "D" | "C" | "B" | "A" | "S";
type Dato = number | string | null;
export type Medicion = {
  /** Puntaje entero de 0 a 100, o null si el atributo está "sin medir". */
  valor: number | null;
  regla: string;
  explicacion: string;
  datos: Record<string, Dato | ReadonlyArray<Record<string, Dato>>>;
};

/** Estándares de PAR-25 en milésimas de peso corporal, por clave estable del ejercicio base. */
export const ESTANDARES_PAR25: Readonly<Record<string, number>> = {
  sentadilla: 2500,
  "peso-muerto": 3000,
  "press-banca": 1750,
  "press-militar": 1100,
  "remo-con-apoyo": 1500,
  dominada: 1800,
  prensa: 5000,
  "hip-thrust": 3000,
};

/**
 * Clave de PAR-25 → código del ejercicio de la biblioteca (D133). Es el único mapa: `data/tests.ts` (las marcas que se
 * piden) y la carga inicial de la sesión lo importan. Las marcas del test se guardan por clave y las series de las
 * sesiones, por código.
 */
export const EJERCICIOS_BASE: Readonly<Record<string, string>> = {
  sentadilla: "EJ-001",
  "peso-muerto": "EJ-015",
  "press-banca": "EJ-025",
  "press-militar": "EJ-034",
  "remo-con-apoyo": "EJ-040",
  dominada: "EJ-044",
  prensa: "EJ-006",
  "hip-thrust": "EJ-018",
};

/** Código de una serie → clave de PAR-25. [SUPUESTO D133] las dominadas con lastre (EJ-045) cuentan como dominada. */
const CLAVE_POR_CODIGO: ReadonlyMap<string, string> = new Map([
  ...Object.entries(EJERCICIOS_BASE).map(([clave, codigo]): [string, string] => [codigo, clave]),
  ["EJ-045", "dominada"],
]);

/** Clave de PAR-25 de una serie, por clave (datos viejos y tests) o por código del ejercicio; null si no es base. */
function claveEn(ejercicioId: string, estandares: Readonly<Record<string, number>>): string | null {
  if (Object.hasOwn(estandares, ejercicioId)) return ejercicioId;
  const clave = CLAVE_POR_CODIGO.get(ejercicioId);
  return clave !== undefined && Object.hasOwn(estandares, clave) ? clave : null;
}

/** Clave de PAR-25 del ejercicio de una serie (por clave o por código), o null si no es un ejercicio base. */
export const claveBaseDe = (ejercicioId: string): string | null => claveEn(ejercicioId, ESTANDARES_PAR25);

/** Todos los `ejercicioId` con los que una serie cuenta para Fuerza: las claves y los códigos (para leer por índice). */
export const IDS_SERIES_BASE: readonly string[] = [...Object.keys(ESTANDARES_PAR25), ...CLAVE_POR_CODIGO.keys()];

/** Clave del remo con apoyo con mancuernas: su carga es por mancuerna y se compara sumando las dos (D133). */
const REMO_MANCUERNAS = "remo-con-apoyo";
/** Clave de las dominadas: las series de una sesión suman el peso corporal (D133). */
const DOMINADA = "dominada";

/**
 * La carga de una serie para comparar con el estándar (centésimas de kg), o null si no cuenta. Las dominadas de una
 * sesión (EJ-044 sin lastre, carga 0, y EJ-045 con lastre) suman el último peso corporal; una serie guardada con la clave
 * "dominada" (solo datos viejos y tests) se lee como la marca del test, que ya trae el peso corporal. El remo con
 * mancuernas suma las dos.
 */
function cargaComparable(s: Serie, clave: string, pesoKg: number): number | null {
  if (clave === DOMINADA && s.ejercicioId !== DOMINADA) {
    if (!Number.isFinite(s.carga) || s.carga < 0) return null;
    return Math.round(pesoKg * 100) + s.carga;
  }
  if (!(s.carga > 0)) return null;
  return clave === REMO_MANCUERNAS ? s.carga * 2 : s.carga;
}

/**
 * Estándar de PAR-25 para la carga inicial de un ejercicio (PAR-59, REQ-F6-14), en milésimas de peso corporal y en la carga
 * que se anota: el remo con mancuernas se anota por mancuerna, así que es la mitad (D133). null si el ejercicio no tiene, o
 * si es una dominada: su estándar incluye el peso corporal y lo que se anota es solo el lastre (EJ-045).
 */
export function estandarDeCarga(ejercicioId: string): number | null {
  const clave = claveBaseDe(ejercicioId);
  if (clave === null || clave === DOMINADA) return null;
  const estandar = ESTANDARES_PAR25[clave] ?? null;
  return estandar !== null && clave === REMO_MANCUERNAS ? estandar / 2 : estandar;
}

export const ZONAS_MOVILIDAD = ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"] as const;
/** Ítems del chequeo de postura (PAR-27). La pelvis se sacó (D119): un chequeo guardado con `pelvis` la conserva, pero el
 * cálculo la ignora. */
export const ITEMS_POSTURA = ["cabeza", "hombros", "lumbar"] as const;
/** Puntaje máximo de cada ítem de postura. */
export const MAX_ITEM_POSTURA = 3;

const SEMANAS_VENTANA = 8;
const DIAS_VENTANA = SEMANAS_VENTANA * 7;
/** Margen contra el error de la coma flotante antes de redondear hacia abajo. */
const EPS = 1e-9;
const abajo = (x: number) => Math.floor(x + EPS);

/** Cortes de rango (puntaje mínimo de D, C, B, A y S): PAR-21, y PAR-74 para Fuerza. */
export const CORTES_RANGO: Readonly<Record<Atributo, readonly [number, number, number, number, number]>> = {
  fuerza: [37, 50, 65, 82, 100],
  movilidad: [20, 40, 60, 75, 90],
  postura: [20, 40, 60, 75, 90],
  resistencia: [20, 40, 60, 75, 90],
  disciplina: [20, 40, 60, 75, 90],
};
const RANGOS_ORDEN = ["D", "C", "B", "A", "S"] as const;

export function rangoDe(puntaje: number, atributo: Atributo): Rango {
  if (!(puntaje >= 0 && puntaje <= 100)) throw new RangeError("ARGFIT-A01: el puntaje va de 0 a 100");
  let rango: Rango = "E";
  CORTES_RANGO[atributo].forEach((corte, i) => {
    if (puntaje >= corte) rango = RANGOS_ORDEN[i] ?? rango;
  });
  return rango;
}

/** Puntos de la recta de PAR-74: puntaje de Fuerza → percentil de la comunidad. */
const RECTA_PERCENTIL: readonly (readonly [number, number])[] = [
  [0, 0],
  [37, 5],
  [50, 20],
  [65, 50],
  [82, 80],
  [100, 95],
];

/** Percentil aproximado de un puntaje de Fuerza (PAR-74): recta por tramos, hacia abajo a un múltiplo de 5. */
export function percentilAprox(puntaje: number): number {
  if (!(puntaje >= 0 && puntaje <= 100)) throw new RangeError("ARGFIT-A01: el puntaje va de 0 a 100");
  for (let i = 1; i < RECTA_PERCENTIL.length; i++) {
    const [x0, y0] = RECTA_PERCENTIL[i - 1] ?? [0, 0];
    const [x1, y1] = RECTA_PERCENTIL[i] ?? [100, 95];
    if (puntaje <= x1) return 5 * Math.floor((y0 + ((y1 - y0) * (puntaje - x0)) / (x1 - x0)) / 5 + EPS);
  }
  return 95;
}

const porFecha = (a: TestFisico, b: TestFisico) => a.fecha - b.fecha || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Último peso corporal cargado (kg), de cualquier test. */
export function ultimoPesoCorporal(tests: readonly TestFisico[]): number | null {
  const conPeso = tests.filter((t) => t.pesoCorporal !== null).sort(porFecha);
  const ultimo = conPeso[conPeso.length - 1];
  return ultimo?.pesoCorporal ?? null;
}

/**
 * Factor de PAR-73 en milésimas, solo para el puntaje de Fuerza (el de PAR-49 queda en `progresion/inicial.ts`).
 * [SUPUESTO] el sexo se guarda como "mujer" u "hombre"; otro valor o vacío = sin dato.
 */
export function factorSexoRango(sexo: string): number {
  const s = sexo.trim().toLowerCase();
  return s === "mujer" ? 850 : s === "hombre" ? 1000 : 925;
}

/** Fuerza (PAR-23): promedio de los puntajes de los ejercicios base de las últimas 8 semanas, hacia abajo al final. */
export function fuerza(
  series: readonly Serie[],
  tests: readonly TestFisico[],
  perfil: Pick<Perfil, "sexo">,
  ahora: Instante,
  estandares: Readonly<Record<string, number>> = ESTANDARES_PAR25,
): Medicion {
  const regla =
    "Promedio de los puntajes de los ejercicios base de las últimas 8 semanas: 100 × mín(1, 1RM estimado ÷ peso corporal ÷ estándar del ejercicio). 1RM = peso × (30 + reps + RIR) ÷ 30, contando las reps que te quedaban en reserva (sin RIR anotado, 0), con series de hasta 10 reps contando esas. La última marca del test de cada ejercicio reemplaza lo anterior. En el remo con mancuernas cuentan las dos; en las dominadas se suma tu peso corporal.";
  const peso = ultimoPesoCorporal(tests.filter((t) => t.fecha <= ahora));
  if (peso === null) {
    return {
      valor: null,
      regla,
      explicacion: "Fuerza sin medir: falta tu peso corporal.",
      datos: { pesoCorporal: null, ejercicios: [] },
    };
  }
  const hoy = diaLogico(ahora);
  const enVentana = (dia: string) => {
    const d = diasEntre(dia, hoy);
    return d >= 0 && d < DIAS_VENTANA;
  };
  // Mejor 1RM por ejercicio, en centésimas de kg (coma flotante: se redondea hacia abajo solo el promedio final).
  const mejor = new Map<string, number>();
  const anotar = (id: string, rm: number) => mejor.set(id, Math.max(mejor.get(id) ?? 0, rm));
  const marcas = tests
    .filter((t) => t.tipo === "fuerza" && t.fecha <= ahora && enVentana(diaLogico(t.fecha)))
    .flatMap((t) =>
      Object.entries(t.valores)
        .filter(([id, rm]) => Object.hasOwn(estandares, id) && rm > 0)
        .map(([id, rm]) => ({ id, rm, fecha: t.fecha })),
    );
  // D154: la última marca del test de cada ejercicio reemplaza lo anterior (como en los demás atributos, D153). Lo que se
  // registra después de esa marca sigue contando.
  const desdeMarca = new Map<string, Instante>();
  for (const m of marcas) desdeMarca.set(m.id, Math.max(desdeMarca.get(m.id) ?? m.fecha, m.fecha));
  const vieja = (id: string, fecha: Instante) => fecha < (desdeMarca.get(id) ?? Number.NEGATIVE_INFINITY);
  // Se agrupa por clave de PAR-25: la clave y el código del mismo ejercicio base cuentan como uno (D133).
  for (const s of series) {
    const clave = claveEn(s.ejercicioId, estandares);
    if (s.calentamiento || clave === null || !enVentana(s.diaLogico) || vieja(clave, s.confirmadaEn)) continue;
    // PAR-24 con el RIR (una sola fórmula, `unoRm`): fuera de 1 a 10 repeticiones efectivas, la serie no cuenta.
    const carga = cargaComparable(s, clave, peso);
    const rm = carga === null ? null : unoRm(carga, s.reps, s.rir);
    if (rm !== null) anotar(clave, rm);
  }
  // Las marcas vienen por clave; la del remo es por mancuerna y la de dominadas ya trae el peso corporal.
  for (const m of marcas) if (!vieja(m.id, m.fecha)) anotar(m.id, m.id === REMO_MANCUERNAS ? m.rm * 2 : m.rm);
  const factor = factorSexoRango(perfil.sexo);
  const ejercicios = [...mejor.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([ejercicioId, rm]) => {
      const estandar = estandares[ejercicioId] ?? 0;
      const puntaje = Math.min(100, (100 * rm) / (peso * 100 * (estandar / 1000) * (factor / 1000)));
      return { ejercicioId, rm1: Math.round(rm), puntaje: Math.round(puntaje * 100) / 100 };
    });
  if (ejercicios.length === 0) {
    return {
      valor: null,
      regla,
      explicacion:
        "Fuerza sin medir: no hay series de ejercicios base de 1 a 10 repeticiones, contando las que quedaban en reserva, en las últimas 8 semanas.",
      datos: { pesoCorporal: peso, ejercicios: [] },
    };
  }
  const promedio = ejercicios.reduce((a, e) => a + e.puntaje, 0) / ejercicios.length;
  const valor = Math.min(100, abajo(promedio));
  const detalle = ejercicios.map((e) => `${e.ejercicioId} ${abajo(e.puntaje)}`).join(" y ");
  return {
    valor,
    regla,
    explicacion: `Fuerza ${valor}: ${detalle}, promedio; peso corporal ${peso} kg.`,
    datos: { pesoCorporal: peso, ejercicios },
  };
}

const enRango = (x: number | undefined, min: number, max: number): x is number =>
  x !== undefined && Number.isFinite(x) && x >= min && x <= max;

/** Valor de una zona o ítem: el menor entre `<clave>` y `<clave>_<lado>` (el lado peor, PAR-26). */
function peorLado(valores: Record<string, number>, clave: string): number | undefined {
  const vistos = Object.entries(valores)
    .filter(([k]) => k === clave || k.startsWith(`${clave}_`))
    .map(([, v]) => v);
  return vistos.length === 0 ? undefined : Math.min(...vistos);
}

/** Puntaje de un test, o null si el test no sirve (incompleto, con valores fuera de rango o con faltantes). */
export function puntajeDeTest(atributo: Atributo, t: TestFisico): number | null {
  if (!t.completo || t.tipo !== atributo) return null;
  if (atributo === "movilidad") {
    const v = ZONAS_MOVILIDAD.map((z) => peorLado(t.valores, z));
    if (!v.every((x) => enRango(x, 0, 4))) return null;
    return abajo((100 * v.reduce((a, b) => a + b, 0)) / 20);
  }
  if (atributo === "postura") {
    const v = ITEMS_POSTURA.map((z) => peorLado(t.valores, z));
    if (!v.every((x) => enRango(x, 0, MAX_ITEM_POSTURA))) return null;
    return abajo((100 * v.reduce((a, b) => a + b, 0)) / (MAX_ITEM_POSTURA * ITEMS_POSTURA.length));
  }
  if (atributo === "resistencia") {
    const f = t.valores.flexiones;
    const p = t.valores.plancha;
    if ((f !== undefined && !enRango(f, 0, Number.MAX_SAFE_INTEGER)) || (p !== undefined && !enRango(p, 0, 600)))
      return null;
    const partes = [
      f === undefined ? null : Math.min(100, (100 * f) / 40),
      p === undefined ? null : Math.min(100, (100 * p) / 180),
    ].filter((x): x is number => x !== null);
    if (partes.length === 0) return null;
    return abajo(partes.reduce((a, b) => a + b, 0) / partes.length);
  }
  return null;
}

function ultimoTest(atributo: Atributo, tests: readonly TestFisico[]): { test: TestFisico; puntaje: number } | null {
  const validos = tests.filter((t) => puntajeDeTest(atributo, t) !== null).sort(porFecha);
  const test = validos[validos.length - 1];
  if (test === undefined) return null;
  return { test, puntaje: puntajeDeTest(atributo, test) ?? 0 };
}

/**
 * Puntaje del último test válido de Movilidad, Postura o Resistencia de ese día, si hubo más de uno: la fila guarda el máximo
 * del día (DES-D3-02) y lo que se muestra es el último (REQ-F7-07, REQ-F10-01). `null` en Fuerza y Disciplina y con un solo
 * test: ahí manda la fila guardada (D119).
 */
export function puntajeDelUltimoTest(atributo: Atributo, tests: readonly TestFisico[], dia: DiaLogico): number | null {
  if (atributo !== "movilidad" && atributo !== "postura" && atributo !== "resistencia") return null;
  const delDia = tests.filter((t) => t.tipo === atributo && diaLogico(t.fecha) === dia);
  return delDia.filter((t) => puntajeDeTest(atributo, t) !== null).length < 2
    ? null
    : (ultimoTest(atributo, delDia)?.puntaje ?? null);
}

const sinMedir = (nombre: string, regla: string, que: string): Medicion => ({
  valor: null,
  regla,
  explicacion: `${nombre} sin medir: ${que}`,
  datos: { test: null },
});

export function movilidad(tests: readonly TestFisico[]): Medicion {
  const regla = "100 × suma de las 5 zonas (el lado peor de cada una, de 0 a 4) ÷ 20.";
  const u = ultimoTest("movilidad", tests);
  if (u === null) return sinMedir("Movilidad", regla, "todavía no hay un test completo.");
  return {
    valor: u.puntaje,
    regla,
    explicacion: `Movilidad ${u.puntaje}: tu último test completo.`,
    datos: { test: u.test.id, fecha: u.test.fecha },
  };
}

export function postura(tests: readonly TestFisico[]): Medicion {
  const regla = `100 × suma de los ${ITEMS_POSTURA.length} ítems del chequeo (de 0 a ${MAX_ITEM_POSTURA}) ÷ ${MAX_ITEM_POSTURA * ITEMS_POSTURA.length}.`;
  const u = ultimoTest("postura", tests);
  if (u === null) return sinMedir("Postura", regla, "todavía no hay un chequeo completo.");
  return {
    valor: u.puntaje,
    regla,
    explicacion: `Postura ${u.puntaje}: tu último chequeo completo.`,
    datos: { test: u.test.id, fecha: u.test.fecha },
  };
}

/** La prueba que sí se midió cuando el último test de Resistencia tiene una sola (D77); null con las dos o sin test. */
export type ResistenciaProvisoria = "plancha" | "flexiones" | null;

export function resistencia(tests: readonly TestFisico[]): Medicion & { provisorio: ResistenciaProvisoria } {
  const regla = "Promedio de las pruebas medidas: flexiones (40 = 100 puntos) y plancha (180 s = 100 puntos).";
  const u = ultimoTest("resistencia", tests);
  if (u === null) return { ...sinMedir("Resistencia", regla, "todavía no hay un test completo."), provisorio: null };
  const f = u.test.valores.flexiones ?? null;
  const p = u.test.valores.plancha ?? null;
  const falta = [
    f === null ? "las flexiones no se midieron" : null,
    p === null ? "la plancha no se midió" : null,
  ].filter(Boolean);
  return {
    valor: u.puntaje,
    regla,
    explicacion: `Resistencia ${u.puntaje}${falta.length > 0 ? `: ${falta.join(" y ")}, así que se calculó con la otra prueba` : ""}.`,
    datos: { test: u.test.id, flexiones: f, plancha: p },
    // El puntaje no cambia (PAR-28): solo se avisa que salió de una prueba.
    provisorio: f === null && p !== null ? "plancha" : p === null && f !== null ? "flexiones" : null,
  };
}

/**
 * Disciplina (PAR-29): por cada una de las últimas 4 semanas cerradas sin pausa y con plan, `mín(hechas, planificadas)`;
 * Σ ÷ Σ planificadas × 100, hacia abajo. `[SUPUESTO]` la semana del alta no cuenta si empezó a mitad: una semana cuenta
 * si su lunes 04:00 es igual o posterior al `inicio` de uso (null = todas cuentan).
 */
export function disciplina(
  hechos: HechosSemana,
  pausas: readonly Pausa[],
  inicio: Instante | null,
  ahora: Instante,
): Medicion {
  const regla =
    "100 × Σ mín(sesiones hechas, planificadas) ÷ Σ planificadas, en las últimas 4 semanas cerradas, sin las semanas en pausa ni las que no tenían plan.";
  const actual = semanaDe(ahora);
  const semanas: { semana: string; hechas: number; planificadas: number }[] = [];
  for (let k = 1; k <= 4; k++) {
    const semana = sumarDias(actual, -7 * k);
    if (enPausa(semana, pausas)) continue;
    if (inicio !== null && inicioDeDia(semana) < inicio) continue;
    const c = contarSemana(semana, hechos);
    if (c.planificadas === 0) continue;
    semanas.push({ ...c, hechas: Math.min(c.hechas, c.planificadas) });
  }
  const planificadas = semanas.reduce((a, s) => a + s.planificadas, 0);
  if (planificadas === 0) {
    return {
      valor: null,
      regla,
      explicacion: "Disciplina sin medir: todavía no hay una semana completa con plan.",
      datos: { semanas: [] },
    };
  }
  const hechas = semanas.reduce((a, s) => a + s.hechas, 0);
  const valor = Math.floor((100 * hechas) / planificadas);
  return {
    valor,
    regla,
    explicacion: `Disciplina ${valor}: ${hechas} sesiones de ${planificadas} planificadas en ${semanas.length} semanas (las semanas en pausa no cuentan).`,
    datos: {
      hechas,
      planificadas,
      semanas: semanas.map((s) => ({ semana: s.semana, hechas: s.hechas, planificadas: s.planificadas })),
    },
  };
}

export type RangoMostrado = {
  /** Rango del puntaje actual, o null si el atributo está sin medir (D153). */
  rango: Rango | null;
  /** Puntaje de la medida más reciente ("55 hoy"). */
  puntajeActual: number | null;
  /** Ocho semanas o más sin medidas: el rango se muestra atenuado, "a revalidar" (PAR-41). */
  aRevalidar: boolean;
};

/**
 * Rango mostrado (PAR-21, PAR-22, PAR-41, PAR-42) con las filas de UN atributo: el rango de la medida más reciente, aunque
 * sea más bajo que uno anterior (D153). Con 8 semanas o más sin medidas se atenúa como "a revalidar"; el tiempo solo
 * atenúa, nunca cambia el rango. `actual` es el puntaje de la medida más reciente cuando no es el de la última fila: con
 * varios tests el mismo día la fila guarda el máximo (DES-D3-02), pero el puntaje actual es el del último (REQ-F7-07).
 */
export function rangoMostrado(
  filas: readonly PuntajeMedido[],
  ahora: Instante,
  actual: number | null = null,
): { valor: RangoMostrado; regla: string; datos: { filas: number; desde: string | null; ultima: string | null } } {
  const regla =
    "Rango de tu medida más reciente; se atenúa a las 8 semanas sin medidas y cambia solo con una medida nueva.";
  const orden = [...filas].sort((a, b) =>
    a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : a.id < b.id ? -1 : 1,
  );
  const ultima = orden[orden.length - 1];
  if (ultima === undefined) {
    return {
      valor: { rango: null, puntajeActual: null, aRevalidar: false },
      regla,
      datos: { filas: 0, desde: null, ultima: null },
    };
  }
  const puntaje = actual ?? ultima.puntaje;
  const aRevalidar = diasEntre(ultima.diaLogico, diaLogico(ahora)) >= DIAS_VENTANA;
  return {
    valor: { rango: rangoDe(puntaje, ultima.atributo), puntajeActual: puntaje, aRevalidar },
    regla,
    datos: { filas: orden.length, desde: orden[0]?.diaLogico ?? null, ultima: ultima.diaLogico },
  };
}
