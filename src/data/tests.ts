// REQ-F3-01 · REQ-F3-02 · REQ-F3-03 · REQ-F3-04 · REQ-F3-05 · REQ-F3-06 · REQ-F3-07 · TST-F3-001 · TST-F3-004 · TST-F3-005 · TST-F3-009 · TST-F3-010 · TST-F3-011 · TST-F3-018 · TST-F3-019 · TST-F3-028 · TASK-F3-01 · TASK-F3-02 · TASK-F3-05 · TASK-F3-06 · TASK-F7-05 · TASK-F7-06
// Pruebas y guardado de los tests (DES-F3-01, DES-F3-02). Cada medición confirmada se escribe en su propia transacción
// (`escribir()`), así cerrar la app a mitad no pierde nada. Un test es una fila de `tests`: `completo` es falso hasta la
// última medición requerida. Terminar un test escribe sus `puntajesMedidos` en la misma transacción (DES-D3-02).
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import { EJERCICIOS_BASE, ITEMS_POSTURA, MAX_ITEM_POSTURA, ZONAS_MOVILIDAD } from "../domain/atributos";
import { alternativaPara, disponible } from "../domain/disponible";
import { proponibles } from "../domain/progresion/zonas";
import { diaLogico, horaEfectiva } from "../domain/tiempo";
import type { Atributo, Instante, Perfil, TestFisico } from "../domain/tipos";
import { unoRm } from "../domain/unoRm";
import { RANGOS } from "../domain/validacion";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { leerBloqueados } from "./rutinas";
import { reescribirPuntajes } from "./series";

export type TipoTest = "movilidad" | "postura" | "resistencia" | "fuerza";
export const LADOS = ["izquierdo", "derecho"] as const;

/** Las 10 mediciones de movilidad (5 zonas × 2 lados) y las 3 de postura, en el orden del recorrido. */
export const MEDICIONES_MOVILIDAD: readonly string[] = ZONAS_MOVILIDAD.flatMap((z) => LADOS.map((l) => `${z}_${l}`));
export const MEDICIONES_POSTURA: readonly string[] = [...ITEMS_POSTURA];
/** Ítem de postura anterior a D119: ya no se pregunta, pero un chequeo guardado con él sigue siendo válido (0 a 3). */
export const POSTURA_ANTERIOR_D119: readonly string[] = ["pelvis"];

export const MAX_FLEXIONES = 100;
export const MAX_PLANCHA = RANGOS.planchaMax;
export const REPS_MARCA_MIN = 1;
export const REPS_MARCA_MAX = 10;
export const SALTEADA_POR_ZONA = "salteadaPorZona";

export type Prueba = {
  clave: string;
  titulo: string;
  /** Cómo se hace, en una oración. */
  consigna: string;
  /** Qué significa cada puntaje, de 0 hasta el máximo. */
  criterios: readonly string[];
};

const MAX_MOVILIDAD = 4;
const MAX_POSTURA = MAX_ITEM_POSTURA;

const CRITERIOS_ZONA: Readonly<Record<string, { titulo: string; consigna: string; criterios: readonly string[] }>> = {
  hombros: {
    titulo: "Hombros",
    consigna:
      "Espalda, cadera y cintura contra la pared: subí el brazo estirado por delante con el pulgar arriba, sin forzar ni arquear la espalda.",
    criterios: ["Menos de 90°", "90 a 119°", "120 a 149°", "150 a 169°", "Tocás la pared (170° o más)"],
  },
  toracica: {
    titulo: "Columna torácica",
    consigna:
      "Sentado con las rodillas juntas y un palo sobre los hombros: girá el tronco hacia el lado sin mover la cadera.",
    criterios: ["Menos de 15°", "15 a 29°", "30 a 44°", "45 a 59°", "60° o más"],
  },
  cadera: {
    titulo: "Cadera",
    consigna:
      "Sentado al borde de una silla: llevá el pie hacia afuera con la rodilla quieta, sin despegar la cola ni inclinar el tronco.",
    criterios: ["Menos de 10°", "10 a 19°", "20 a 29°", "30 a 39°", "40° o más"],
  },
  isquiotibiales: {
    titulo: "Isquiotibiales",
    consigna:
      "Boca arriba: elevá una pierna estirada con el pie suelto, sin doblar la rodilla, girar la cadera ni despegar la otra del piso.",
    criterios: ["Menos de 45°", "45 a 59°", "60 a 69°", "70 a 79°", "80° o más"],
  },
  tobillos: {
    titulo: "Tobillos",
    consigna:
      "Descalzo y sin despegar el talón, llevá la rodilla a la pared: alejá el pie mientras la rodilla siga tocando y medí del dedo gordo a la pared.",
    criterios: ["Menos de 2 cm", "2 a 4 cm", "5 a 7 cm", "8 a 11 cm", "12 cm o más"],
  },
};

const CRITERIOS_POSTURA: Readonly<Record<string, { titulo: string; consigna: string }>> = {
  cabeza: { titulo: "Cabeza", consigna: "Parado contra la pared: la nuca toca la pared sin levantar el mentón." },
  hombros: { titulo: "Hombros", consigna: "Los dos hombros tocan la pared sin forzar." },
  lumbar: { titulo: "Zona lumbar", consigna: "Entra justo una mano plana entre la zona lumbar y la pared." },
};
const CRITERIOS_ITEM_POSTURA = ["Lejos", "Casi", "Cumple con esfuerzo", "Cumple sin esfuerzo"] as const;

/** Las pruebas de movilidad, una por medición, con su consigna y criterios (PAR-26). */
export const PRUEBAS_MOVILIDAD: readonly Prueba[] = MEDICIONES_MOVILIDAD.map((clave) => {
  const [zona = "", lado = ""] = clave.split("_");
  const c = CRITERIOS_ZONA[zona];
  return {
    clave,
    titulo: `${c?.titulo ?? zona}, lado ${lado}`,
    consigna: c?.consigna ?? "",
    criterios: c?.criterios ?? [],
  };
});

/** Las 3 pruebas de postura (PAR-27), de 0 a 3. */
export const PRUEBAS_POSTURA: readonly Prueba[] = MEDICIONES_POSTURA.map((clave) => ({
  clave,
  titulo: CRITERIOS_POSTURA[clave]?.titulo ?? clave,
  consigna: CRITERIOS_POSTURA[clave]?.consigna ?? "",
  criterios: CRITERIOS_ITEM_POSTURA,
}));

/** Rango válido de una medición (mínimo y máximo, enteros), o null si la clave no existe. */
export function rangoDeMedicion(tipo: TipoTest, clave: string): { min: number; max: number } | null {
  if (tipo === "movilidad") return MEDICIONES_MOVILIDAD.includes(clave) ? { min: 0, max: MAX_MOVILIDAD } : null;
  if (tipo === "postura")
    return MEDICIONES_POSTURA.includes(clave) || POSTURA_ANTERIOR_D119.includes(clave)
      ? { min: 0, max: MAX_POSTURA }
      : null;
  if (tipo === "resistencia") {
    if (clave === "flexiones") return { min: 0, max: MAX_FLEXIONES };
    if (clave === "plancha") return { min: 0, max: MAX_PLANCHA };
  }
  return null;
}

export const MENSAJE_RANGO_FLEXIONES = `Las flexiones van de 0 a ${MAX_FLEXIONES}.`;
export const MENSAJE_RANGO_PLANCHA = `La plancha va de 0 a ${MAX_PLANCHA} segundos.`;

/** Lo que hay que medir para dar por completo cada tipo de test. */
export function medicionesRequeridas(tipo: TipoTest, salteadaPorZona = false): readonly string[] {
  if (tipo === "movilidad") return MEDICIONES_MOVILIDAD;
  if (tipo === "postura") return MEDICIONES_POSTURA;
  if (tipo === "resistencia") return salteadaPorZona ? ["plancha"] : ["flexiones", "plancha"];
  return [];
}

export const leerTests = async (db: ArgFitDb): Promise<TestFisico[]> =>
  (await db.tests.toArray()).sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1));

/**
 * El test a medias más reciente de ese tipo (para retomar), o null. Un chequeo de postura a medias de antes de D119 al que
 * solo le faltaba la pelvis ya no tiene nada que preguntar: no se retoma (queda guardado tal cual) y se empieza uno nuevo.
 */
export function testAMedias(tests: readonly TestFisico[], tipo: TipoTest): TestFisico | null {
  const a = tests
    .filter((t) => t.tipo === tipo && !t.completo && (tipo !== "postura" || primeraSinMedir(t, tipo) !== null))
    .sort((x, y) => y.fecha - x.fecha);
  return a[0] ?? null;
}

/** La primera medición sin valor (retomar, REQ-F3-07), o null si ya están todas. */
export function primeraSinMedir(test: TestFisico | null, tipo: TipoTest): string | null {
  return medicionesRequeridas(tipo).find((k) => typeof test?.valores[k] !== "number") ?? null;
}

const esEntero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);

export type EntradaMedicion = {
  /** Id de la fila: lo genera la pantalla al abrir el test (un doble toque escribe la misma fila). */
  testId: string;
  tipo: Exclude<TipoTest, "fuerza">;
  clave: string;
  valor: number;
  /** Las flexiones se saltearon por el aviso de zona (DES-F3-02): no hacen incompleto el test. */
  salteadaPorZona?: boolean;
  ahora: Instante;
};

const ATRIBUTO_DE: Readonly<Record<Exclude<TipoTest, "fuerza">, Atributo>> = {
  movilidad: "movilidad",
  postura: "postura",
  resistencia: "resistencia",
};

async function maxAhoraDe(db: ArgFitDb): Promise<number> {
  const v = (await db.meta.get("maxAhora"))?.valor;
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

/** La hora de ahora con el candado contra el reloj hacia atrás: máx(ahora, máximo visto) (DES-D2-01). */
export async function ahoraEfectiva(db: ArgFitDb, ahora: Instante = Date.now()): Promise<Instante> {
  return horaEfectiva(ahora, await maxAhoraDe(db));
}

/** Guarda una medición (en su propia transacción) y, si completa el test, escribe su puntaje medido del día. */
export async function guardarMedicion(db: ArgFitDb, generacion: number, e: EntradaMedicion): Promise<TestFisico> {
  const rango = rangoDeMedicion(e.tipo, e.clave);
  if (rango === null || !esEntero(e.valor) || e.valor < rango.min || e.valor > rango.max || !Number.isFinite(e.ahora))
    throw new RangeError("ARGFIT-F3-RANGO");
  return escribir(
    db,
    [db.tests, db.puntajesMedidos, db.sesiones, db.series, db.plan, db.pausas, db.perfil],
    { generacion, hechoEn: e.ahora },
    async () => {
      const previo = await db.tests.get(e.testId);
      if (previo !== undefined && previo.tipo !== e.tipo) throw new RangeError("ARGFIT-F3-TIPO");
      // Un test completo no se reescribe: rehacerlo es una fila nueva. Repetir el mismo toque no cambia nada.
      if (previo?.completo === true) {
        if (previo.valores[e.clave] === e.valor) return previo;
        throw new RangeError("ARGFIT-F3-COMPLETO");
      }
      const base: TestFisico = previo ?? {
        id: e.testId,
        tipo: e.tipo,
        fecha: e.ahora,
        valores: {},
        completo: false,
        pesoCorporal: null,
      };
      const valores = { ...base.valores, [e.clave]: e.valor };
      if (e.salteadaPorZona === true) valores[SALTEADA_POR_ZONA] = 1;
      const salteada = valores[SALTEADA_POR_ZONA] === 1 && e.tipo === "resistencia";
      const completo = medicionesRequeridas(e.tipo, salteada).every((k) => esEntero(valores[k]));
      const fila: TestFisico = { ...base, valores, completo };
      await db.tests.put(fila);
      if (completo && !base.completo) {
        const ahoraEf = horaEfectiva(e.ahora, await maxAhoraDe(db));
        await reescribirPuntajes(db, diaLogico(fila.fecha), ahoraEf, [ATRIBUTO_DE[e.tipo]]);
      }
      return fila;
    },
  );
}

/** Resistencia con las flexiones salteadas por el aviso de zona: solo queda la plancha (PAR-28). */
export function marcarFlexionesSalteadas(testId: string, plancha: number, ahora: Instante): EntradaMedicion {
  return { testId, tipo: "resistencia", clave: "plancha", valor: plancha, salteadaPorZona: true, ahora };
}

// ---------------------------------------------------------------------------------------------------------------
// Marcas de fuerza (REQ-F3-04, PAR-24): 1RM = carga × (30 + reps) ÷ 30, en centésimas de kg, hacia abajo. La marca no pide
// RIR y se estima con RIR 0 (`unoRm`, la única fórmula de la app; TASK-F7-06).
// ---------------------------------------------------------------------------------------------------------------

/** 1RM estimado en centésimas de kg a partir de una serie de 1 a 10 reps; null si no vale (reps fuera de rango o carga ≤ 0). */
export function unRMEstimado(cargaCentesimas: number, reps: number): number | null {
  if (!esEntero(cargaCentesimas) || cargaCentesimas <= 0 || cargaCentesimas > RANGOS.cargaMax) return null;
  if (!esEntero(reps) || reps < REPS_MARCA_MIN || reps > REPS_MARCA_MAX) return null;
  const rm = unoRm(cargaCentesimas, reps, 0);
  return rm === null ? null : Math.floor(rm);
}

export const MENSAJE_REPS_MARCA = `Solo vale una serie de ${REPS_MARCA_MIN} a ${REPS_MARCA_MAX} repeticiones. Si hacés más, sumá peso (en las dominadas, lastre) hasta quedar en ese rango.`;
export const MENSAJE_PESO = `El peso corporal va de ${RANGOS.pesoMin} a ${RANGOS.pesoMax} kg.`;

export type MarcaCargada = { clave: string; cargaCentesimas: number; reps: number };

/**
 * Guarda las marcas de fuerza: el 1RM estimado de cada ejercicio (por su clave de PAR-25) y el peso corporal, en la misma
 * fila. Opcional: alcanza con una marca. No pide ni guarda un máximo de 1 repetición al fallo.
 */
export async function guardarMarcas(
  db: ArgFitDb,
  generacion: number,
  e: { testId: string; marcas: readonly MarcaCargada[]; pesoCorporal: number; ahora: Instante },
): Promise<TestFisico> {
  const rm = e.marcas.map((m) => ({ clave: m.clave, rm: unRMEstimado(m.cargaCentesimas, m.reps) }));
  if (
    e.marcas.length === 0 ||
    rm.some((x) => x.rm === null) ||
    !(e.pesoCorporal >= RANGOS.pesoMin && e.pesoCorporal <= RANGOS.pesoMax) ||
    !Number.isFinite(e.ahora)
  )
    throw new RangeError("ARGFIT-F3-RANGO");
  return escribir(
    db,
    [
      db.tests,
      db.puntajesMedidos,
      db.sesiones,
      db.series,
      db.plan,
      db.pausas,
      db.perfil,
      db.bloqueos,
      db.confirmaciones,
    ],
    { generacion, hechoEn: e.ahora },
    async () => {
      const valores: Record<string, number> = {};
      for (const x of rm) if (x.rm !== null) valores[x.clave] = x.rm;
      // Solo las marcas que se piden con el perfil de hoy (sin carga alta para una zona declarada, sin bloqueados).
      const perfil = await db.perfil.get("yo");
      const pedibles = perfil === undefined ? [] : marcasPedibles(perfil, await leerBloqueados(db));
      if (e.marcas.some((m) => !pedibles.some((p) => p.clave === m.clave))) throw new RangeError("ARGFIT-F3-CLAVE");
      const previo = await db.tests.get(e.testId);
      if (previo !== undefined && previo.tipo !== "fuerza") throw new RangeError("ARGFIT-F3-TIPO");
      if (previo !== undefined) {
        const igual =
          previo.pesoCorporal === e.pesoCorporal &&
          Object.keys(valores).length === Object.keys(previo.valores).length &&
          Object.entries(valores).every(([k, v]) => previo.valores[k] === v);
        if (igual) return previo;
        throw new RangeError("ARGFIT-F3-COMPLETO");
      }
      const fila: TestFisico = {
        id: e.testId,
        tipo: "fuerza",
        fecha: e.ahora,
        valores,
        completo: true,
        pesoCorporal: e.pesoCorporal,
      };
      await db.tests.put(fila);
      await reescribirPuntajes(db, diaLogico(fila.fecha), horaEfectiva(e.ahora, await maxAhoraDe(db)), ["fuerza"]);
      return fila;
    },
  );
}

/** Guarda la semana en que se descartó la sugerencia de re-test (`meta.retestDescartado`, DES-F3-03). */
export async function descartarRetest(db: ArgFitDb, generacion: number, semana: string): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(semana)) throw new RangeError("ARGFIT-F3-SEMANA");
  await escribir(db, [], { generacion }, async () => {
    await db.meta.put({ clave: "retestDescartado", valor: semana });
  });
}

export async function leerRetestDescartado(db: ArgFitDb): Promise<string | null> {
  const v = (await db.meta.get("retestDescartado"))?.valor;
  return typeof v === "string" ? v : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Qué marcas de fuerza se piden (REQ-F3-04): los ejercicios base de PAR-25 que la persona puede hacer, sin carga alta para
// una zona declarada; si no, se ofrece su alternativa si es otro ejercicio base.
// ---------------------------------------------------------------------------------------------------------------

/** Clave de PAR-25 → ejercicio de la biblioteca: el mapa vive en el dominio (D133) y se reexporta para no romper imports. */
export { EJERCICIOS_BASE };

export type MarcaPedible = { clave: string; ejercicioId: string };

/**
 * Las marcas que se piden: cada ejercicio base disponible y sin carga alta para las zonas declaradas ni bloqueado. Los que
 * chocan no se piden; su alternativa (`alternativaPara`) se ofrece si es otro ejercicio base y todavía no está en la lista.
 */
export function marcasPedibles(
  perfil: Pick<Perfil, "lugar" | "equipo" | "zonasSensibles">,
  bloqueados: readonly string[],
): MarcaPedible[] {
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const claves = Object.entries(EJERCICIOS_BASE);
  const libres = new Set(
    proponibles(
      BIBLIOTECA.filter((e) => disponible(e, perfil)),
      zonas,
      bloqueados,
    ).map((e) => e.id),
  );
  const pedibles: MarcaPedible[] = claves
    .filter(([, id]) => libres.has(id))
    .map(([clave, ejercicioId]) => ({ clave, ejercicioId }));
  for (const [, id] of claves) {
    const ficha = BIBLIOTECA.find((e) => e.id === id);
    if (ficha === undefined || libres.has(id) || !disponible(ficha, perfil)) continue;
    const alt = alternativaPara(ficha, zonas, perfil, bloqueados);
    const base = claves.find(([, otro]) => otro === alt?.id);
    if (base !== undefined && !pedibles.some((p) => p.clave === base[0]))
      pedibles.push({ clave: base[0], ejercicioId: base[1] });
  }
  return pedibles;
}
