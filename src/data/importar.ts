// REQ-F9-02 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-006 · TASK-D2-04
// Importar (DES-D2-04): leer, validar con el esquema del archivo, migrar en memoria, validar con el esquema actual,
// confirmar (en la pantalla), cerrar las otras pestañas y reemplazar todo en UNA transacción. Si algo falla, no se tocó nada.
import { diasEntre } from "../domain/tiempo";
import type { Serie } from "../domain/tipos";
import { type FilasPorTabla, NOMBRES_TABLAS, type NombreTabla } from "../domain/tipos";
import { motivosInvalidos } from "../domain/validacion";
import { avisarCierre, type EntornoCandado } from "./candado";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import {
  type DatosPorTabla,
  ESQUEMA_ACTUAL,
  leerArchivo,
  MIGRACIONES,
  type Migracion,
  migrarHasta,
} from "./migraciones";

export type CodigoImportacion =
  | "ARGFIT-D2-ARCHIVO"
  | "ARGFIT-D2-ESQUEMA-NUEVO"
  | "ARGFIT-D2-FORMA"
  | "ARGFIT-D2-DUPLICADO"
  | "ARGFIT-D2-REFERENCIA"
  | "ARGFIT-D2-EN-CURSO"
  | "ARGFIT-D2-RANGO"
  | "ARGFIT-D2-MIGRACION-ARCHIVO";

/**
 * El archivo no se puede importar. Dice qué dato y dónde (tabla, id y campo) pero nunca el valor: los datos de salud no
 * van a los errores (DES-D1-05). El mensaje es solo el código.
 */
export class ErrorImportacion extends Error {
  readonly codigo: CodigoImportacion;
  readonly tabla: string | undefined;
  readonly id: string | undefined;
  readonly campo: string | undefined;
  constructor(
    codigo: CodigoImportacion,
    donde: { tabla?: string | undefined; id?: string | undefined; campo?: string | undefined } = {},
  ) {
    super(codigo);
    this.name = "ErrorImportacion";
    this.codigo = codigo;
    this.tabla = donde.tabla;
    this.id = donde.id;
    this.campo = donde.campo;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Predicados de forma. Cada tabla declara uno por campo: el tipo mapeado obliga a cubrir todos los campos de su fila.
// ---------------------------------------------------------------------------------------------------------------

type P = (v: unknown) => boolean;
const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const texto: P = (v) => typeof v === "string";
const numero: P = (v) => typeof v === "number" && Number.isFinite(v);
const entero: P = (v) => typeof v === "number" && Number.isInteger(v);
const booleano: P = (v) => typeof v === "boolean";
const libre: P = () => true;
const nulo =
  (p: P): P =>
  (v) =>
    v === null || p(v);
const opcional =
  (p: P): P =>
  (v) =>
    v === undefined || p(v);
const listaDe =
  (p: P): P =>
  (v) =>
    Array.isArray(v) && v.every(p);
const uno =
  (...valores: string[]): P =>
  (v) =>
    typeof v === "string" && valores.includes(v);
const mapaDe =
  (p: P): P =>
  (v) =>
    esObjeto(v) && Object.values(v).every(p);
const objeto =
  (campos: Record<string, P>): P =>
  (v) =>
    esObjeto(v) && Object.entries(campos).every(([k, p]) => p(v[k]));

const TIPOS_SESION = ["fuerza", "movilidad", "postura"];
const ATRIBUTOS = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
const planificado = objeto({ ejercicioId: texto, series: entero, repsMin: entero, repsMax: entero });

type Campos<T> = { [K in keyof T]-?: P };

/** Forma de cada tabla del esquema 1 (DES-D2-01). Un campo nuevo en `tipos.ts` obliga a declararlo acá. */
const FORMA_V1: { [T in NombreTabla]: Campos<FilasPorTabla[T]> } = {
  meta: { clave: texto, valor: libre },
  perfil: {
    id: uno("yo"),
    avisoAceptado: objeto({ version: texto, fecha: numero }),
    edad: numero,
    objetivo: texto,
    experiencia: texto,
    lugar: texto,
    equipo: listaDe(texto),
    diasPorSemana: numero,
    minutosPorSesion: numero,
    trabajoSentado: booleano,
    zonasSensibles: listaDe(texto),
    sexo: texto,
    unidades: uno("kg", "lb"),
  },
  aptitud: {
    id: texto,
    fecha: numero,
    respuestas: listaDe(booleano),
    vistoBuenoMedico: booleano,
    vistoBuenoEn: opcional(numero),
  },
  confirmaciones: { id: texto, tipo: texto, ejercicioId: texto, zona: nulo(texto), fecha: numero },
  bloqueos: { id: texto, ejercicioId: texto, fecha: numero },
  ejerciciosPropios: {
    id: texto,
    nombre: texto,
    tipo: uno(...TIPOS_SESION),
    patron: texto,
    equipo: texto,
    modo: uno("reps", "segundos"),
    paso: numero,
    zonasCargaAlta: listaDe(texto),
  },
  ajustesEjercicio: { ejercicioId: texto, paso: nulo(numero), cargaMinima: nulo(numero) },
  rutinas: { id: texto, nombre: texto, origen: uno("plantilla", "propia") },
  versionesRutina: {
    id: texto,
    rutinaId: texto,
    creadaEn: numero,
    dias: listaDe(
      objeto({
        nombre: texto,
        ejercicios: listaDe(
          objeto({ ejercicioId: texto, series: entero, repsMin: entero, repsMax: entero, descansoSeg: numero }),
        ),
      }),
    ),
  },
  plan: {
    id: texto,
    desde: numero,
    versionRutinaId: texto,
    diasSemana: listaDe(entero),
    movimientos: listaDe(objeto({ de: texto, a: texto })),
  },
  sesiones: {
    id: texto,
    tipo: uno(...TIPOS_SESION),
    diaLogico: texto,
    inicio: numero,
    fin: nulo(numero),
    creadaEn: numero,
    estado: uno("en curso", "cargando despues", "completa", "incompleta"),
    versionRutinaId: nulo(texto),
    diaDeRutina: nulo(numero),
    fotoPlan: listaDe(planificado),
    marcasHecho: listaDe(texto),
    chequeoZonas: listaDe(texto),
    cerradaSola: booleano,
    cargadaDespues: booleano,
  },
  series: {
    id: texto,
    sesionId: texto,
    ejercicioId: texto,
    diaLogico: texto,
    carga: entero,
    cargaIngresada: numero,
    unidad: uno("kg", "lb"),
    reps: nulo(numero),
    segundos: nulo(numero),
    rir: nulo(numero),
    calentamiento: booleano,
    dolor: numero,
    punzante: booleano,
    zonaDolor: nulo(texto),
    confirmadaEn: numero,
  },
  tests: {
    id: texto,
    tipo: texto,
    fecha: numero,
    valores: mapaDe(numero),
    completo: booleano,
    pesoCorporal: nulo(numero),
  },
  misionesDia: { diaLogico: texto, misiones: listaDe(texto), guardadaEn: numero },
  misiones: { id: texto, diaLogico: texto, misionId: texto, hechaEn: numero },
  puntajesMedidos: {
    id: texto,
    atributo: uno(...ATRIBUTOS),
    diaLogico: texto,
    fecha: numero,
    puntaje: numero,
    datos: mapaDe(numero),
  },
  pausas: { id: texto, semanaDesde: texto, semanaHasta: texto, motivo: texto, terminoAntes: booleano },
};

/** Clave primaria de cada tabla (DES-D2-01). */
const CLAVE: { [T in NombreTabla]: string } = {
  meta: "clave",
  perfil: "id",
  aptitud: "id",
  confirmaciones: "id",
  bloqueos: "id",
  ejerciciosPropios: "id",
  ajustesEjercicio: "ejercicioId",
  rutinas: "id",
  versionesRutina: "id",
  plan: "id",
  sesiones: "id",
  series: "id",
  tests: "id",
  misionesDia: "diaLogico",
  misiones: "id",
  puntajesMedidos: "id",
  pausas: "id",
};

export type Validador = (datos: DatosPorTabla) => void;

const idDeFila = (tabla: NombreTabla, fila: Record<string, unknown>): string => {
  const k = fila[CLAVE[tabla]];
  return typeof k === "string" ? k : "?";
};

/** Forma de todas las tablas del esquema 1: todas presentes, ninguna de más, y cada fila con sus campos y tipos. */
export const validarFormaV1: Validador = (datos) => {
  for (const nombre of Object.keys(datos)) {
    if (!(NOMBRES_TABLAS as readonly string[]).includes(nombre))
      throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla: nombre });
  }
  for (const tabla of NOMBRES_TABLAS) {
    const filas = datos[tabla];
    if (!Array.isArray(filas)) throw new ErrorImportacion("ARGFIT-D2-ARCHIVO", { tabla });
    const forma: Record<string, P> = FORMA_V1[tabla];
    for (const fila of filas) {
      if (!esObjeto(fila)) throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla });
      for (const [campo, p] of Object.entries(forma)) {
        if (!p(fila[campo])) throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla, id: idDeFila(tabla, fila), campo });
      }
    }
  }
};

const entre = (v: unknown, min: number, max: number) => typeof v === "number" && v >= min && v <= max;
const diaValido = (d: unknown): boolean => {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  try {
    diasEntre(d, d);
    return true;
  } catch {
    return false;
  }
};

/**
 * Esquema actual (DES-D2-04 paso 4): ids únicos por tabla, referencias (series → sesiones; el id de serie de un bloqueo no
 * se exige), como máximo una sesión en curso y los rangos de PAR-40 y de cada tabla. Dice qué dato y dónde, sin el valor.
 * `[SUPUESTO]` Solo se exigen las referencias que la spec nombra; las de rutinas y plan entran con la Fase de F4.
 */
export const validarActualV1: Validador = (datos) => {
  validarFormaV1(datos);
  for (const tabla of NOMBRES_TABLAS) {
    const vistos = new Set<string>();
    for (const fila of datos[tabla] as Record<string, unknown>[]) {
      const id = idDeFila(tabla, fila);
      if (vistos.has(id)) throw new ErrorImportacion("ARGFIT-D2-DUPLICADO", { tabla, id });
      vistos.add(id);
    }
  }
  const sesiones = datos.sesiones as {
    id: string;
    estado: string;
    diaLogico: string;
    inicio: number;
    fin: number | null;
  }[];
  const ids = new Set(sesiones.map((s) => s.id));
  const enCurso = sesiones.filter((s) => s.estado === "en curso");
  if (enCurso.length > 1) throw new ErrorImportacion("ARGFIT-D2-EN-CURSO", { tabla: "sesiones", id: enCurso[1]?.id });
  for (const s of sesiones) {
    if (!diaValido(s.diaLogico))
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "sesiones", id: s.id, campo: "diaLogico" });
    if (s.fin !== null && s.fin < s.inicio)
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "sesiones", id: s.id, campo: "fin" });
  }
  for (const s of datos.series as Serie[]) {
    if (!ids.has(s.sesionId))
      throw new ErrorImportacion("ARGFIT-D2-REFERENCIA", { tabla: "series", id: s.id, campo: "sesionId" });
    if (!diaValido(s.diaLogico))
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "series", id: s.id, campo: "diaLogico" });
    // El modo (reps o segundos) se deduce de qué campo trae la serie; PAR-40 fija los rangos de cada uno.
    const motivos = motivosInvalidos(s, s.segundos !== null ? "segundos" : "reps");
    if (motivos[0] !== undefined)
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "series", id: s.id, campo: motivos[0] });
    if (s.cargaIngresada < 0)
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "series", id: s.id, campo: "cargaIngresada" });
  }
  for (const t of datos.tests as { id: string; pesoCorporal: number | null }[]) {
    if (t.pesoCorporal !== null && !entre(t.pesoCorporal, 30, 250)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "tests", id: t.id, campo: "pesoCorporal" });
    }
  }
  for (const p of datos.perfil as { id: string; edad: number }[]) {
    if (!Number.isInteger(p.edad) || !entre(p.edad, 18, 100)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "perfil", id: p.id, campo: "edad" });
    }
  }
  for (const a of datos.ajustesEjercicio as {
    ejercicioId: string;
    paso: number | null;
    cargaMinima: number | null;
  }[]) {
    // Paso del equipo de 0,25 a 5 kg (REQ-F2-06) y carga mínima de 0 a 25 kg (DES-D2-01), en centésimas.
    if (a.paso !== null && !entre(a.paso, 25, 500)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "ajustesEjercicio", id: a.ejercicioId, campo: "paso" });
    }
    if (a.cargaMinima !== null && !entre(a.cargaMinima, 0, 2500)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", {
        tabla: "ajustesEjercicio",
        id: a.ejercicioId,
        campo: "cargaMinima",
      });
    }
  }
  for (const f of datos.puntajesMedidos as { id: string; puntaje: number }[]) {
    if (!entre(f.puntaje, 0, 100))
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "puntajesMedidos", id: f.id, campo: "puntaje" });
  }
};

/** El validador de cada versión del esquema; el de la actual es el que mira ids, referencias y rangos. */
export const VALIDADORES: Readonly<Record<number, Validador>> = { 1: validarActualV1 };

export type OpcionesPreparar = {
  esquemaActual?: number;
  migraciones?: Readonly<Record<number, Migracion>>;
  /** Un validador por versión: el del archivo y el de la actual. */
  validadores?: Readonly<Record<number, Validador>>;
};

export type ImportacionPreparada = {
  /** Los datos ya migrados al esquema actual y validados. */
  datos: DatosPorTabla;
  esquemaArchivo: number;
  /** Para avisar en la confirmación: el archivo trae una sesión en curso. */
  hayEnCurso: boolean;
  generacionArchivo: number;
  maxAhoraArchivo: number;
};

const numeroDeMeta = (datos: DatosPorTabla, clave: string): number => {
  const fila = (datos.meta as { clave: string; valor: unknown }[] | undefined)?.find((f) => f.clave === clave);
  return typeof fila?.valor === "number" && Number.isFinite(fila.valor) ? fila.valor : 0;
};

/**
 * Pasos 1 a 4 de DES-D2-04: leer y parsear, validar con el esquema DEL ARCHIVO, migrar en memoria hasta el actual y validar
 * de nuevo con el actual. No toca la base. Lanza `ErrorImportacion` y nada más: sin detalles del texto del archivo.
 */
export function prepararImportacion(textoDelArchivo: string, opciones: OpcionesPreparar = {}): ImportacionPreparada {
  const actual = opciones.esquemaActual ?? ESQUEMA_ACTUAL;
  const validadores = opciones.validadores ?? VALIDADORES;
  let archivo: ReturnType<typeof leerArchivo>;
  try {
    archivo = leerArchivo(textoDelArchivo);
  } catch {
    throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
  }
  if (!Number.isInteger(archivo.esquema) || archivo.esquema < 1) throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
  if (archivo.esquema > actual) throw new ErrorImportacion("ARGFIT-D2-ESQUEMA-NUEVO");
  const delArchivo = validadores[archivo.esquema];
  if (delArchivo === undefined) throw new ErrorImportacion("ARGFIT-D2-FORMA");
  delArchivo(archivo.datos);
  let datos: DatosPorTabla;
  try {
    datos = migrarHasta(archivo.datos, archivo.esquema, actual, opciones.migraciones ?? MIGRACIONES);
  } catch {
    throw new ErrorImportacion("ARGFIT-D2-MIGRACION-ARCHIVO");
  }
  const delActual = validadores[actual];
  if (delActual === undefined) throw new ErrorImportacion("ARGFIT-D2-FORMA");
  delActual(datos);
  const sesiones = datos.sesiones as { estado: string }[];
  return {
    datos,
    esquemaArchivo: archivo.esquema,
    hayEnCurso: sesiones.some((s) => s.estado === "en curso"),
    generacionArchivo: numeroDeMeta(datos, "generacion"),
    maxAhoraArchivo: numeroDeMeta(datos, "maxAhora"),
  };
}

/** `meta` que la importación fija por su cuenta: no se copian del archivo. */
const META_PROPIA = ["esquema", "generacion", "maxAhora", "ultimaExportacion", "persistencia"];

/**
 * Pasos 6 y 7: avisa a las otras pestañas que cierren y reemplaza todo en UNA transacción (tablas y `meta`, salvo
 * `persistencia`, que es del dispositivo). `generacion` = máx(actual, archivo) + 1, `maxAhora` = máx(actual, archivo) y
 * `ultimaExportacion` = ahora. Si la transacción falla, se aborta entera y los datos anteriores quedan completos.
 */
export async function importarDatos(
  db: ArgFitDb,
  generacion: number,
  preparada: ImportacionPreparada,
  ahora: number,
  entorno: Pick<EntornoCandado, "canal">,
): Promise<void> {
  avisarCierre(entorno);
  const tablas = db.tables.filter((t) => t !== db.meta);
  await escribir(db, tablas, { generacion, reemplazaMeta: true }, async () => {
    const metaActual = await db.meta.toArray();
    const numeroActual = (clave: string) => {
      const v = metaActual.find((f) => f.clave === clave)?.valor;
      return typeof v === "number" && Number.isFinite(v) ? v : 0;
    };
    const persistencia = metaActual.find((f) => f.clave === "persistencia");
    for (const tabla of tablas) {
      await tabla.clear();
      const filas = preparada.datos[tabla.name] ?? [];
      if (filas.length > 0) await tabla.bulkAdd(filas as never[]);
    }
    await db.meta.clear();
    const delArchivo = (preparada.datos.meta as { clave: never; valor: unknown }[]).filter(
      (f) => !META_PROPIA.includes(f.clave),
    );
    if (delArchivo.length > 0) await db.meta.bulkAdd(delArchivo);
    await db.meta.bulkAdd([
      { clave: "esquema", valor: ESQUEMA_ACTUAL },
      { clave: "generacion", valor: Math.max(numeroActual("generacion"), preparada.generacionArchivo) + 1 },
      { clave: "maxAhora", valor: Math.max(numeroActual("maxAhora"), preparada.maxAhoraArchivo) },
      { clave: "ultimaExportacion", valor: ahora },
    ]);
    if (persistencia !== undefined) await db.meta.put(persistencia);
  });
}
