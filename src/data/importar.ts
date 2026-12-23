// REQ-F2-20 · TST-F2-076 · TASK-D3-19
// REQ-F9-15 · TST-F9-072 · TST-F9-073 · TASK-D2-10
// REQ-F6-02 · TST-F6-118 · TASK-D3-18
// REQ-F5-27 · TST-F5-120 · TASK-F5-25 · DES-F5-08
// REQ-F9-02 · REQ-F4-25 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-006 · TST-F4-082 · TASK-D2-04 · TASK-F4-13 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-059 · TST-F1-062 · TST-F1-068 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-057 · TASK-F1-07 · REQ-F6-17 · TST-F6-063 · TASK-D3-13 · REQ-F1-20 · TST-F1-073 · TASK-F1-11 · REQ-F8-11 · TST-F8-035 · TASK-F8-04 · REQ-F4-36 · TST-F4-139 · TASK-F4-30 · TST-F1-102 · TASK-F1-15 · REQ-F9-14 · TST-F9-039 · TST-F9-041 · TST-F9-043 · TST-F9-045 · TST-F9-049 · TST-F9-053 · TST-F9-054 · TST-F9-055 · TST-F9-056 · TST-F9-057 · TST-F9-058 · TST-F9-059 · TASK-D2-08
// Importar (DES-D2-04): leer, validar con el esquema del archivo, migrar en memoria, validar con el esquema actual,
// confirmar (en la pantalla), cerrar las otras pestañas y reemplazar todo en UNA transacción. Si algo falla, no se tocó nada.
import { APTITUD, APTITUD_EMBARAZO, AVISO_VERSION } from "../catalogo/aviso";
import { unilateral, ZONAS_CARGA } from "../catalogo/biblioteca";
import { ZONAS_MOVILIDAD } from "../domain/atributos";
import { CONFIRMACION_CALENTAMIENTO_ACEPTADO, CONFIRMACION_CALENTAMIENTO_RECHAZADO } from "../domain/calentamiento";
import { descargasDe, descargasValidas, esLunesValido } from "../domain/descarga";
import { validarBarraDiscos } from "../domain/discos";
import { IDS_LOGROS } from "../domain/logros";
import { esIdMision } from "../domain/misiones";
import { ZONA_CODO_MUNECA_ANTERIOR, zonaConocida } from "../domain/progresion/zonas";
import {
  armadaConValida,
  CAMPOS_PERFIL,
  type CampoPerfil,
  EDAD_MAX,
  EDAD_MIN,
  HORA_ENTRENAMIENTO,
  NIVELES,
  OBJETIVOS,
  type RespuestaPerfil,
  SEXOS,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../domain/puedeEntrenar";
import { reconstruirPuntajes } from "../domain/puntajes";
import { modoDe, REPS_MAX, SEGUNDOS_MAX } from "../domain/rutinaPropia";
import { semanaDe } from "../domain/tiempo";
import type { ArmadaCon, Atributo, ClaveMeta, ModoEjercicio, Serie } from "../domain/tipos";
import { type FilasPorTabla, MOTIVOS_PAUSA, NOMBRES_TABLAS, type NombreTabla } from "../domain/tipos";
import { UNIDADES_CATALOGO } from "../domain/unidadesCatalogo";
import { dolorValido, motivosInvalidos } from "../domain/validacion";
import { NIVEL_MAXIMO } from "../domain/xp";
import { cargaMinimaGuardable, pasoGuardable, zonasPropioValidas } from "./ajustes";
import { avisarCierre, type EntornoCandado } from "./candado";
import type { ArgFitDb } from "./db";
import { reemplazarTodo } from "./escribir";
import { PERFIL_VACIO } from "./inicio";
import {
  type DatosPorTabla,
  ESQUEMA_ACTUAL,
  leerArchivo,
  MIGRACIONES,
  type Migracion,
  migrarHasta,
} from "./migraciones";
import { DIAS_SIN_VOLVER } from "./persistencia";
import { diaValido } from "./series";

export type CodigoImportacion =
  | "ARGFIT-D2-ARCHIVO"
  | "ARGFIT-D2-ESQUEMA-NUEVO"
  | "ARGFIT-D2-FORMA"
  | "ARGFIT-D2-DUPLICADO"
  | "ARGFIT-D2-REFERENCIA"
  | "ARGFIT-D2-EN-CURSO"
  | "ARGFIT-D2-RANGO"
  | "ARGFIT-D2-FUTURO"
  | "ARGFIT-D2-TAMANO"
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

const LUGARES = ["gimnasio", "casa"];
const TIPOS_SESION = ["fuerza", "movilidad", "postura"];
const ATRIBUTOS = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
const planificado = objeto({ ejercicioId: texto, series: entero, repsMin: entero, repsMax: entero });

type Campos<T> = { [K in keyof T]-?: P };

/**
 * Forma de cada tabla del esquema actual (DES-D2-01, DES-D2-08, DES-D2-11). Un campo nuevo en `tipos.ts` obliga a
 * declararlo acá.
 */
const FORMA_V3: { [T in NombreTabla]: Campos<FilasPorTabla[T]> } = {
  meta: { clave: texto, valor: libre },
  perfil: {
    id: uno("yo"),
    avisoAceptado: objeto({ version: texto, fecha: numero }),
    // D146: solo la marca, siempre `true`; la edad exacta no se guarda. Un archivo del esquema 3 con otro valor (o sin la
    // marca) se rechaza entero.
    mayorDeEdad: (v) => v === true,
    objetivo: texto,
    experiencia: texto,
    lugar: texto,
    equipo: listaDe(texto),
    diasPorSemana: numero,
    minutosPorSesion: numero,
    trabajoSentado: booleano,
    zonasSensibles: listaDe(texto),
    condiciones: listaDe(texto),
    horaEntrenamiento: texto,
    sexo: texto,
    unidades: uno("kg", "lb"),
    // Opcional (DES-F1-05); su valor lo controla la validación de rangos del perfil.
    sinAproximacion: libre,
    // Opcional (DES-F1-07); su valor lo controla `validarBarraDiscos` en la validación de rangos del perfil.
    barraDiscos: libre,
  },
  aptitud: {
    id: texto,
    fecha: numero,
    respuestas: listaDe(booleano),
    vistoBuenoMedico: booleano,
    vistoBuenoEn: opcional(numero),
    // Opcional (TASK-F1-15): solo `true`; sin el campo, la fila mostró las 7 preguntas (respaldos de antes incluidos).
    sinEmbarazo: opcional((v) => v === true),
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
    // REQ-F4-36 (D130): sí o no, o ausente (sin elección). Otro tipo, también null, rechaza el archivo entero.
    refuerzoPostura: opcional(booleano),
    // D143: las unidades del catálogo con que se guardó; ausente en los respaldos de antes. Un entero de 1 a
    // `UNIDADES_CATALOGO`; otro tipo rechaza el archivo entero y otro número, por rango.
    unidadesCatalogo: opcional(entero),
    // REQ-F4-39 (D156): el objetivo con que se armó; ausente en los respaldos de antes.
    objetivo: opcional(texto),
    // D161: los minutos, el nivel y el lugar con que se armó; ausente en los respaldos de antes.
    armadaCon: opcional(objeto({ minutos: entero, nivel: texto, lugar: texto })),
  },
  plan: {
    id: texto,
    desde: numero,
    versionRutinaId: texto,
    diasSemana: listaDe(entero),
    diasMovilidad: opcional(listaDe(entero)),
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
    // REQ-F6-17: la marca de una sesión de descarga. Otra cosa que no sea un booleano rechaza el archivo entero.
    descarga: opcional(booleano),
    // D142: el objetivo por segundos de una alternativa por dolor. Otra forma rechaza el archivo entero.
    objetivosAlternativa: opcional(listaDe(objeto({ ejercicioId: texto, repsMin: entero, repsMax: entero }))),
    // D143: como en `versionesRutina`.
    unidadesCatalogo: opcional(entero),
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
    // REQ-F5-27: las reps de cada lado, o ausente (las copias anteriores no lo traen). Si viene, tiene que coincidir con
    // `reps` (el lado peor): eso lo controla `motivosInvalidos` junto con los rangos.
    porLado: opcional(objeto({ izq: entero, der: entero })),
  },
  tests: {
    id: texto,
    tipo: texto,
    fecha: numero,
    valores: mapaDe(numero),
    completo: booleano,
    pesoCorporal: nulo(numero),
  },
  misionesDia: {
    diaLogico: texto,
    misiones: listaDe(texto),
    guardadaEn: numero,
    claves: opcional(objeto({ cal: listaDe(texto), cierre: listaDe(texto), calma: opcional(listaDe(texto)) })),
    // DES-F8-03: las claves de los bloques de cada sesión, por id de sesión.
    clavesPorSesion: opcional(mapaDe(objeto({ cal: listaDe(texto), cierre: listaDe(texto), calma: listaDe(texto) }))),
  },
  misiones: { id: texto, diaLogico: texto, misionId: texto, hechaEn: numero },
  puntajesMedidos: {
    id: texto,
    atributo: uno(...ATRIBUTOS),
    diaLogico: texto,
    fecha: numero,
    puntaje: numero,
    datos: mapaDe(numero),
  },
  // D146: en el esquema 3 el motivo es uno de los códigos ("" sin motivo), nunca texto libre; lo controla `validarRangos`.
  pausas: { id: texto, semanaDesde: texto, semanaHasta: texto, motivo: texto, terminoAntes: booleano },
};

/**
 * Forma del esquema 2: la del actual con la edad exacta del perfil (un número, su rango lo controla `validarActual`) en vez
 * de la marca. El motivo de pausa era texto libre (D146: la migración 3 lo pasa a un código).
 */
const { mayorDeEdad: _marca, ...PERFIL_SIN_MARCA } = FORMA_V3.perfil;
const FORMA_V2: { [T in NombreTabla]: Record<string, P> } = {
  ...FORMA_V3,
  perfil: { ...PERFIL_SIN_MARCA, edad: numero },
};

/**
 * Forma del esquema 1: la del actual sin los dos campos que suma la migración 2 al perfil (D114, D115). El resto de las
 * tablas no cambió de forma (DES-D2-08).
 */
const { condiciones: _condiciones, horaEntrenamiento: _hora, ...PERFIL_V1 } = FORMA_V2.perfil;
const FORMA_V1: { [T in NombreTabla]: Record<string, P> } = { ...FORMA_V2, perfil: PERFIL_V1 };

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

/**
 * Un validador del archivo. `ahora` es la hora de la importación: acota la fecha del aviso aceptado del perfil, con el mismo
 * criterio que el de `meta.inicio` (`avisoPermitido`, TASK-D2-08); sin ella, la del reloj.
 */
export type Validador = (datos: DatosPorTabla, ahora?: number) => void;

const idDeFila = (tabla: NombreTabla, fila: Record<string, unknown>): string => {
  const k = fila[CLAVE[tabla]];
  return typeof k === "string" ? k : "?";
};

/**
 * Una tabla que el esquema no tiene se nombra así en el error: su nombre es texto del archivo, de cualquier largo, y no va
 * al código para soporte (TASK-D2-08).
 */
export const TABLA_DESCONOCIDA = "tabla desconocida";

/** Forma de todas las tablas: todas presentes, ninguna de más, y cada fila con sus campos y tipos. */
function validarForma(datos: DatosPorTabla, formas: { [T in NombreTabla]: Record<string, P> }): void {
  for (const nombre of Object.keys(datos)) {
    if (!(NOMBRES_TABLAS as readonly string[]).includes(nombre))
      throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla: TABLA_DESCONOCIDA });
  }
  for (const tabla of NOMBRES_TABLAS) {
    const filas = datos[tabla];
    if (!Array.isArray(filas)) throw new ErrorImportacion("ARGFIT-D2-ARCHIVO", { tabla });
    const forma: Record<string, P> = formas[tabla];
    for (const fila of filas) {
      if (!esObjeto(fila)) throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla });
      for (const [campo, p] of Object.entries(forma)) {
        if (!p(fila[campo])) throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla, id: idDeFila(tabla, fila), campo });
      }
    }
  }
}

/** Forma del esquema 1. */
export const validarFormaV1: Validador = (datos) => validarForma(datos, FORMA_V1);
/** Forma del esquema 2. */
export const validarFormaV2: Validador = (datos) => validarForma(datos, FORMA_V2);
/** Forma del esquema 3 (el actual). */
export const validarFormaV3: Validador = (datos) => validarForma(datos, FORMA_V3);

const entre = (v: unknown, min: number, max: number) => typeof v === "number" && v >= min && v <= max;

const rango = (tabla: string, id: string, campo: string): never => {
  throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla, id, campo });
};
const enteroEntre = (v: unknown, min: number, max: number) => Number.isInteger(v) && entre(v, min, max);

/**
 * Rangos de las demás tablas (DES-D2-04 paso 4). `[SUPUESTO]` La spec fija PAR-40 y el paso del equipo; los límites de días,
 * minutos, series, repeticiones y descanso de abajo son topes de sensatez, no valores de negocio: lo que ninguna pantalla
 * de la app puede producir se rechaza.
 */
/** Versión del esquema que se valida: cambia el vocabulario de las zonas y los campos del perfil (DES-D2-08). */
type VersionEsquema = 1 | 2 | 3;

/** Las 7 zonas del esquema 1, con la combinada (antes de D113). */
const ZONAS_V1: readonly string[] = [
  "lumbar",
  "cervical",
  "hombro",
  ZONA_CODO_MUNECA_ANTERIOR,
  "cadera",
  "rodilla",
  "tobillo",
];
const zonasDe = (version: VersionEsquema): readonly string[] => (version === 1 ? ZONAS_V1 : ZONAS_CARGA);
const esZonaDe = (version: VersionEsquema) => (z: string) => zonasDe(version).includes(z);
/**
 * Zona de un hecho de una sola zona (`series.zonaDolor`, `confirmaciones.zona`): en el esquema 2 también vale la combinada
 * anterior, que esos hechos conservan (DES-D2-08) y lee `zonasDe` del dominio.
 */
const esZonaDeHecho = (version: VersionEsquema) => (z: string) =>
  esZonaDe(version)(z) || (version >= 2 && z === ZONA_CODO_MUNECA_ANTERIOR);

const zonasDeCalentamientoValidas = (zonas: readonly string[]): boolean =>
  zonas.length > 0 &&
  new Set(zonas).size === zonas.length &&
  zonas.every((z) => (ZONAS_MOVILIDAD as readonly string[]).includes(z));

/** `zona:dolor` por cada zona, como lo escribe la app al empezar la sesión (D2): sin zonas repetidas ni otro texto. */
function chequeoValido(chequeo: readonly string[], esZona: (z: string) => boolean): boolean {
  const vistas = new Set<string>();
  for (const texto of chequeo) {
    const partes = texto.split(":");
    const [zona, dolor] = partes;
    if (partes.length !== 2 || zona === undefined || dolor === undefined) return false;
    if (!esZona(zona) || vistas.has(zona)) return false;
    // Solo dígitos: `Number("")` y `Number(" 3")` darían un número que la app nunca escribe.
    if (!/^(?:\d|10)$/.test(dolor) || !dolorValido(Number(dolor))) return false;
    vistas.add(zona);
  }
  return true;
}

function validarRangos(datos: DatosPorTabla, version: VersionEsquema, ahora: number): void {
  const esZona = esZonaDe(version);
  const esZonaHecho = esZonaDeHecho(version);
  // D96: el chequeo de zonas de un día de descanso es `{ diaLogico, chequeo: { zona: dolor } }`, como lo guarda la app:
  // zonas de la biblioteca y dolor entero de 0 a 10. Las misiones del día lo leen (con dolor alto no se propone caminar).
  const descanso = (datos.meta as { clave: string; valor: unknown }[]).find((f) => f.clave === "chequeoDescanso");
  if (descanso !== undefined) {
    const v = descanso.valor;
    const chequeo = esObjeto(v) ? v.chequeo : undefined;
    if (!esObjeto(chequeo) || !Object.entries(chequeo).every(([zona, dolor]) => esZona(zona) && dolorValido(dolor))) {
      rango("meta", "chequeoDescanso", "chequeo");
    }
    if (!esObjeto(v) || !diaValido(v.diaLogico)) rango("meta", "chequeoDescanso", "diaLogico");
  }
  // REQ-F6-17: las semanas de descarga son una lista de lunes sin repetir, como la guarda la app. Un dato roto haría que la
  // progresión ignore sesiones que no son de descarga: se rechaza el archivo entero (D27).
  const descargas = (datos.meta as { clave: string; valor: unknown }[]).find((f) => f.clave === "descargas");
  if (descargas !== undefined && !descargasValidas(descargas.valor)) rango("meta", "descargas", "valor");
  // Las preguntas respondidas de `meta.inicio` no se cruzan acá con el perfil: una que el perfil no respalda (su respuesta
  // vacía, o sin fila de perfil) es suciedad de `meta` y se saca al limpiar el inicio (`respondidasPermitidas`, TASK-D2-08),
  // con la misma función y la misma hora de la importación; el archivo entra y la app vuelve a preguntar.
  for (const p of datos.perfil as {
    id: string;
    avisoAceptado: { version: unknown; fecha: unknown };
    objetivo: string;
    experiencia: string;
    lugar: string;
    equipo: string[];
    zonasSensibles: string[];
    condiciones?: string[];
    horaEntrenamiento?: string;
    sexo: string;
    diasPorSemana: number;
    minutosPorSesion: number;
    sinAproximacion?: unknown;
    seriesAproximacion?: unknown;
    barraDiscos?: unknown;
  }[]) {
    // D90 y D91: cada respuesta del perfil tiene que ser una de las que la app escribe (`validarRespuesta`), o vacía
    // si el perfil está a medio armar (`PERFIL_VACIO`). Con otro texto la app no reconocería a un principiante ni
    // una zona sensible, y dejaría de aplicar sus cuidados.
    // El aviso aceptado del perfil, como el de `meta.inicio` (`avisoPermitido`): `guardarMayorDeEdad` crea el perfil con el aviso del
    // inicio y `aceptarAviso` lo pisa con la versión y la hora del reloj; la app nunca escribe un perfil sin aviso. Es una
    // tabla: con otro valor se rechaza el archivo (TASK-D2-08).
    if (!avisoPermitido(p.avisoAceptado, ahora)) rango("perfil", p.id, "avisoAceptado");
    const unoDe = (valores: readonly string[], v: string) => v === "" || valores.includes(v);
    if (!unoDe(OBJETIVOS, p.objetivo)) rango("perfil", p.id, "objetivo");
    if (!unoDe(NIVELES, p.experiencia)) rango("perfil", p.id, "experiencia");
    if (!unoDe(LUGARES, p.lugar)) rango("perfil", p.id, "lugar");
    if (!unoDe(SEXOS, p.sexo)) rango("perfil", p.id, "sexo");
    // TASK-D2-08: el equipo, como lo guarda `responderPerfil`: vacío (sin responder, y siempre fuera de casa: elegir gimnasio
    // lo vacía y la pregunta solo se hace en casa) o, en casa, una respuesta que pasa `validarRespuesta`.
    if (p.equipo.length > 0 && (p.lugar !== "casa" || validarRespuesta({ campo: "equipo", valor: p.equipo }) !== null))
      rango("perfil", p.id, "equipo");
    // Zonas: sin responder (`[]`), solo "ninguna", o zonas de la biblioteca; "ninguna" nunca va mezclada.
    const sinZonas = p.zonasSensibles.length === 1 && p.zonasSensibles[0] === ZONA_NINGUNA;
    if (!sinZonas && !p.zonasSensibles.every(esZona)) rango("perfil", p.id, "zonasSensibles");
    if (version >= 2) {
      // D114: condiciones sin responder (`[]`, la pregunta respondida se saca del inicio) o, como las guarda
      // `responderPerfil`, "ninguna" o ids de la lista. D115: horario vacío o "HH:MM" de 00:00 a 23:59.
      const condiciones = p.condiciones ?? [];
      if (condiciones.length > 0 && validarRespuesta({ campo: "condiciones", valor: condiciones }) !== null) {
        rango("perfil", p.id, "condiciones");
      }
      const hora = p.horaEntrenamiento ?? "";
      if (hora !== "" && !HORA_ENTRENAMIENTO.test(hora)) rango("perfil", p.id, "horaEntrenamiento");
    }
    // TASK-D2-08: días y minutos, como objetivo, nivel, lugar y zonas: 0 (sin responder, `PERFIL_VACIO`) o una respuesta que
    // pasa `validarRespuesta` (días de 1 a 6; minutos de 20 a 180, antes 30, 45 o 60). Ninguna versión de la app escribió
    // otro valor; con 7 días o 600 minutos el Plan caería en silencio a 3 días.
    if (p.diasPorSemana !== 0 && validarRespuesta({ campo: "dias", valor: p.diasPorSemana }) !== null)
      rango("perfil", p.id, "diasPorSemana");
    if (p.minutosPorSesion !== 0 && validarRespuesta({ campo: "minutos", valor: p.minutosPorSesion }) !== null)
      rango("perfil", p.id, "minutosPorSesion");
    // REQ-F1-16: la preferencia de series de aproximación falta (la app las propone) o es sí o no.
    if (p.sinAproximacion !== undefined && typeof p.sinAproximacion !== "boolean")
      rango("perfil", p.id, "sinAproximacion");
    // La de antes de D159 ya no se lee, pero un valor que aquella app no escribía sigue rechazando el archivo: con otro nivel
    // que intermedio o avanzado, nunca un "sí".
    const aproximacion = p.seriesAproximacion;
    if (aproximacion !== undefined && typeof aproximacion !== "boolean") rango("perfil", p.id, "seriesAproximacion");
    if (aproximacion === true && !["intermedio", "avanzado"].includes(p.experiencia))
      rango("perfil", p.id, "seriesAproximacion");
    // REQ-F1-20: la barra y los discos faltan (valen los de la unidad) o son unos que la app puede escribir (D91).
    if (p.barraDiscos !== undefined && validarBarraDiscos(p.barraDiscos) !== null) rango("perfil", p.id, "barraDiscos");
  }
  for (const e of datos.ejerciciosPropios as { id: string; paso: number; zonasCargaAlta: string[] }[]) {
    // Paso de 0,25 a 5 kg, de a 0,25, en centésimas (PAR-40, REQ-F2-06): el mismo validador de la pantalla del ejercicio
    // propio (`validarPaso`), con el número guardado tal cual (TASK-D2-08): ni 26 ni 130 ni 499.
    if (!pasoGuardable(e.paso)) rango("ejerciciosPropios", e.id, "paso");
    // D92: las zonas de carga alta son las que la app guarda (`guardarPropio`): solo "ninguna", o zonas de
    // la biblioteca; nunca vacías. Con otro texto el ejercicio no se marcaría para quien tiene esa zona sensible.
    const zonasValidas =
      version >= 2
        ? zonasPropioValidas(e.zonasCargaAlta)
        : e.zonasCargaAlta.length > 0 &&
          ((e.zonasCargaAlta.length === 1 && e.zonasCargaAlta[0] === ZONA_NINGUNA) || e.zonasCargaAlta.every(esZona));
    if (!zonasValidas) rango("ejerciciosPropios", e.id, "zonasCargaAlta");
  }
  for (const p of datos.plan as {
    id: string;
    desde: number;
    diasSemana: number[];
    diasMovilidad?: number[];
    movimientos: { de: string; a: string }[];
  }[]) {
    if (p.desde < 0) rango("plan", p.id, "desde");
    if (p.diasSemana.length > 7 || !p.diasSemana.every((d) => enteroEntre(d, 0, 7))) rango("plan", p.id, "diasSemana");
    if (
      p.diasMovilidad !== undefined &&
      (new Set(p.diasMovilidad).size !== p.diasMovilidad.length ||
        p.diasMovilidad.length > 7 ||
        !p.diasMovilidad.every((d) => enteroEntre(d, 1, 7)))
    )
      rango("plan", p.id, "diasMovilidad");
    if (!p.movimientos.every((m) => diaValido(m.de) && diaValido(m.a))) rango("plan", p.id, "movimientos");
  }
  // TASK-D2-08 (A2): el tope de repeticiones depende del modo del ejercicio, el mismo que usa el editor de rutinas
  // (`modoDe`, REQ-F4-03): por tiempo, de 1 a 600 s (`SEGUNDOS_MAX`); por repeticiones, de 1 a 100 (`REPS_MAX`). El modo
  // sale de la biblioteca o de los ejercicios propios del mismo archivo.
  const propios = datos.ejerciciosPropios as { id: string; modo: ModoEjercicio }[];
  const topeDe = (ejercicioId: string): number =>
    modoDe(ejercicioId, propios) === "segundos" ? SEGUNDOS_MAX : REPS_MAX;
  type Planificado = { ejercicioId: string; series: number; repsMin: number; repsMax: number };
  const ejercicioValido = (e: Planificado, tope = topeDe(e.ejercicioId)) =>
    enteroEntre(e.series, 1, 20) &&
    enteroEntre(e.repsMin, 1, tope) &&
    enteroEntre(e.repsMax, 1, tope) &&
    e.repsMin <= e.repsMax;
  type DiaVersion = { ejercicios: (Planificado & { descansoSeg: number })[] };
  const versionesPorId = new Map<string, DiaVersion[]>();
  /** D143: sin marca (un respaldo de antes) o un entero de 1 a las unidades vigentes. */
  const unidadesValidas = (u: number | undefined) => u === undefined || enteroEntre(u, 1, UNIDADES_CATALOGO);
  for (const v of datos.versionesRutina as {
    id: string;
    creadaEn: number;
    dias: DiaVersion[];
    unidadesCatalogo?: number;
    objetivo?: string;
    armadaCon?: ArmadaCon;
  }[]) {
    versionesPorId.set(v.id, v.dias);
    if (v.creadaEn < 0) rango("versionesRutina", v.id, "creadaEn");
    if (!unidadesValidas(v.unidadesCatalogo)) rango("versionesRutina", v.id, "unidadesCatalogo");
    if (v.objetivo !== undefined && !(OBJETIVOS as readonly string[]).includes(v.objetivo))
      rango("versionesRutina", v.id, "objetivo");
    if (v.armadaCon !== undefined && !armadaConValida(v.armadaCon)) rango("versionesRutina", v.id, "armadaCon");
    for (const d of v.dias) {
      for (const e of d.ejercicios) {
        if (!ejercicioValido(e)) rango("versionesRutina", v.id, "ejercicios");
        if (!enteroEntre(e.descansoSeg, 0, 3600)) rango("versionesRutina", v.id, "descansoSeg");
      }
    }
  }
  /**
   * Un ejercicio de la foto del plan vale con el tope de su modo o, si cambió un ejercicio por tiempo de ese día de la
   * rutina por su alternativa (`adaptarDia` copia el rango del original), con el de los segundos y el mismo rango.
   */
  const enFotoValido = (s: { versionRutinaId: string | null; diaDeRutina: number | null }, e: Planificado): boolean => {
    if (ejercicioValido(e)) return true;
    const dia =
      s.versionRutinaId === null || s.diaDeRutina === null
        ? undefined
        : versionesPorId.get(s.versionRutinaId)?.[s.diaDeRutina];
    const deOriginalPorTiempo = (dia?.ejercicios ?? []).some(
      (o) => topeDe(o.ejercicioId) === SEGUNDOS_MAX && o.repsMin === e.repsMin && o.repsMax === e.repsMax,
    );
    return deOriginalPorTiempo && ejercicioValido(e, SEGUNDOS_MAX);
  };
  for (const s of datos.sesiones as {
    id: string;
    tipo: string;
    inicio: number;
    creadaEn: number;
    versionRutinaId: string | null;
    diaDeRutina: number | null;
    fotoPlan: Planificado[];
    chequeoZonas: string[];
    descarga?: boolean;
    objetivosAlternativa?: { ejercicioId: string; repsMin: number; repsMax: number }[];
    unidadesCatalogo?: number;
  }[]) {
    if (!unidadesValidas(s.unidadesCatalogo)) rango("sesiones", s.id, "unidadesCatalogo");
    // REQ-F6-17: solo una sesión de fuerza puede ser de descarga; la marca en otra es un dato incoherente (D27).
    if (s.descarga === true && s.tipo !== "fuerza") rango("sesiones", s.id, "descarga");
    // D95: el chequeo es `zona:dolor` por cada zona sensible, como lo guarda la app: zona de la biblioteca, dolor entero
    // de 0 a 10 y cada zona una sola vez. Con otro texto ese dolor no contaría para adaptar el día.
    if (!chequeoValido(s.chequeoZonas, esZona)) rango("sesiones", s.id, "chequeoZonas");
    if (s.inicio < 0) rango("sesiones", s.id, "inicio");
    if (s.creadaEn < 0) rango("sesiones", s.id, "creadaEn");
    if (!s.fotoPlan.every((e) => enFotoValido(s, e))) rango("sesiones", s.id, "fotoPlan");
    // D142: el objetivo de una alternativa por segundos lee la progresión como tope: de 1 a 600 s (lo que admite la
    // rutina, REQ-F4-03), el mínimo no pasa del tope y uno solo por ejercicio, como lo guarda la app. Con otro dato el
    // tope saldría de un valor que nadie vio.
    const objetivos = s.objetivosAlternativa ?? [];
    if (
      !objetivos.every(
        (o) =>
          enteroEntre(o.repsMin, 1, SEGUNDOS_MAX) && enteroEntre(o.repsMax, 1, SEGUNDOS_MAX) && o.repsMin <= o.repsMax,
      ) ||
      new Set(objetivos.map((o) => o.ejercicioId)).size < objetivos.length
    )
      rango("sesiones", s.id, "objetivosAlternativa");
  }
  for (const s of datos.series as { id: string; confirmadaEn: number; zonaDolor: string | null }[]) {
    if (s.confirmadaEn < 0) rango("series", s.id, "confirmadaEn");
    // D95: la zona del dolor es una de la biblioteca, "otra", "pecho" (REQ-F6-18) o ninguna (todavía sin elegir). Con otro texto el dolor no
    // contaría en el seguimiento de esa zona.
    if (zonaConocida(s.zonaDolor) && !esZonaHecho(s.zonaDolor)) rango("series", s.id, "zonaDolor");
  }
  for (const a of datos.aptitud as {
    id: string;
    fecha: number;
    respuestas: unknown[];
    vistoBuenoEn?: number;
    sinEmbarazo?: true;
  }[]) {
    // Una respuesta por pregunta del cuestionario, como la guarda la app (`guardarAptitud`).
    if (a.respuestas.length !== APTITUD.preguntas.length) rango("aptitud", a.id, "respuestas");
    // TASK-F1-15: sin la pregunta de embarazo a la vista, su respuesta es "no" (así la guarda la app).
    if (a.sinEmbarazo === true && a.respuestas[APTITUD_EMBARAZO] !== false) rango("aptitud", a.id, "sinEmbarazo");
    // Instantes como los de las otras tablas: no negativos; el techo (no más de 1 día después de la referencia) lo pone
    // `prepararImportacion`. Una fecha enorme dejaría la fila como "la última" para siempre (TASK-F1-15).
    if (a.fecha < 0) rango("aptitud", a.id, "fecha");
    if (a.vistoBuenoEn !== undefined && a.vistoBuenoEn < 0) rango("aptitud", a.id, "vistoBuenoEn");
  }
  for (const c of datos.confirmaciones as { id: string; tipo: string; zona: string | null }[]) {
    // D95: las del calentamiento guardan las zonas de movilidad del test unidas con "|" (otro vocabulario que el de las
    // zonas sensibles), sin repetir; las demás, una zona de la biblioteca o ninguna.
    const deCalentamiento =
      c.tipo === CONFIRMACION_CALENTAMIENTO_ACEPTADO || c.tipo === CONFIRMACION_CALENTAMIENTO_RECHAZADO;
    const valida = deCalentamiento
      ? c.zona !== null && zonasDeCalentamientoValidas(c.zona.split("|"))
      : c.zona === null || esZonaHecho(c.zona);
    if (!valida) rango("confirmaciones", c.id, "zona");
  }
  for (const t of datos.tests as { id: string; fecha: number }[]) if (t.fecha < 0) rango("tests", t.id, "fecha");
  for (const m of datos.misionesDia as { diaLogico: string; guardadaEn: number }[]) {
    if (!diaValido(m.diaLogico) || m.guardadaEn < 0) rango("misionesDia", m.diaLogico, "diaLogico");
  }
  for (const m of datos.misiones as { id: string; diaLogico: string; misionId: string; hechaEn: number }[]) {
    if (!diaValido(m.diaLogico)) rango("misiones", m.id, "diaLogico");
    // La misión tiene que ser del catálogo y el id, `día:misión`: si no, una misma misión podría dar XP dos veces.
    if (!esIdMision(m.misionId)) rango("misiones", m.id, "misionId");
    if (m.id !== `${m.diaLogico}:${m.misionId}`) rango("misiones", m.id, "id");
    if (m.hechaEn < 0) rango("misiones", m.id, "hechaEn");
  }
  for (const p of datos.pausas as { id: string; semanaDesde: string; semanaHasta: string; motivo: string }[]) {
    // D146: desde el esquema 3 el motivo es uno de los códigos que guarda la app; texto libre rechaza el archivo. En los
    // esquemas 1 y 2 era texto libre: la migración 3 lo pasa a "otro" sin conservarlo.
    if (version >= 3 && !(MOTIVOS_PAUSA as readonly string[]).includes(p.motivo)) rango("pausas", p.id, "motivo");
    if (!diaValido(p.semanaDesde)) rango("pausas", p.id, "semanaDesde");
    if (!diaValido(p.semanaHasta) || p.semanaHasta < p.semanaDesde) rango("pausas", p.id, "semanaHasta");
  }
  for (const f of datos.puntajesMedidos as { id: string; diaLogico: string }[]) {
    if (!diaValido(f.diaLogico)) rango("puntajesMedidos", f.id, "diaLogico");
  }
}

/**
 * Esquema actual (DES-D2-04 paso 4): ids únicos por tabla, referencias (series → sesiones, plan → versiones de rutina,
 * versión del plan vigente → rutina; el id de serie de un bloqueo no se exige), como máximo una sesión en curso y los
 * rangos de PAR-40 y de cada tabla. Dice qué dato y dónde, sin el valor.
 * `[SUPUESTO]` Solo se exigen las referencias que la spec nombra más las de rutinas y plan: la app nunca borra una
 * versión, así que un plan huérfano solo sale de un archivo roto y dejaría la app "sin plan" tras pisar los datos.
 * `[SUPUESTO TASK-F4-13]` Eliminar una rutina (REQ-F4-25) deja sus versiones sin rutina; nunca es la del plan vigente,
 * así que solo esa se exige.
 */
function validarActual(datos: DatosPorTabla, version: VersionEsquema, ahora = Date.now()): void {
  validarForma(datos, version === 1 ? FORMA_V1 : version === 2 ? FORMA_V2 : FORMA_V3);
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
  const idsRutina = new Set((datos.rutinas as { id: string }[]).map((r) => r.id));
  const versiones = datos.versionesRutina as { id: string; rutinaId: string }[];
  const idsVersion = new Set(versiones.map((v) => v.id));
  const planes = datos.plan as { id: string; desde: number; versionRutinaId: string }[];
  for (const p of planes) {
    if (!idsVersion.has(p.versionRutinaId))
      throw new ErrorImportacion("ARGFIT-D2-REFERENCIA", { tabla: "plan", id: p.id, campo: "versionRutinaId" });
  }
  // La versión del plan vigente (el `desde` mayor; si empatan, el id mayor, como lo ordena el índice) tiene su rutina:
  // sin ella la app quedaría "sin plan". Las demás pueden no tenerla: eliminar una rutina deja sus versiones (REQ-F4-25).
  const vigente = planes.reduce<(typeof planes)[number] | undefined>(
    (m, p) => (m === undefined || p.desde > m.desde || (p.desde === m.desde && p.id > m.id) ? p : m),
    undefined,
  );
  const delVigente = versiones.find((v) => v.id === vigente?.versionRutinaId);
  if (delVigente !== undefined && !idsRutina.has(delVigente.rutinaId))
    throw new ErrorImportacion("ARGFIT-D2-REFERENCIA", {
      tabla: "versionesRutina",
      id: delVigente.id,
      campo: "rutinaId",
    });
  for (const t of datos.tests as { id: string; pesoCorporal: number | null }[]) {
    if (t.pesoCorporal !== null && !entre(t.pesoCorporal, 30, 250)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "tests", id: t.id, campo: "pesoCorporal" });
    }
  }
  // Esquemas 1 y 2: la edad exacta, de 18 a 100 (la migración 3 la cambia por la marca, D146). En el 3 la forma exige
  // `mayorDeEdad: true` y la edad no puede venir: la app no la guarda, y si entrara quedaría guardada.
  for (const p of datos.perfil as { id: string; edad?: unknown }[]) {
    const fuera =
      version <= 2 ? !Number.isInteger(p.edad) || !entre(p.edad, EDAD_MIN, EDAD_MAX) : Object.hasOwn(p, "edad");
    if (fuera) throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "perfil", id: p.id, campo: "edad" });
  }
  for (const a of datos.ajustesEjercicio as {
    ejercicioId: string;
    paso: number | null;
    cargaMinima: number | null;
  }[]) {
    // Paso del equipo de 0,25 a 5 kg (REQ-F2-06) y carga mínima de 0 a 500 kg (DES-D2-01, TASK-D2-08), los dos de a
    // 0,25 kg: se validan con los mismos validadores de la ficha (`validarPaso` y `validarCargaMinima`, que esperan kg;
    // el archivo guarda centésimas) y el número del archivo tiene que ser el entero que devuelven, sin su tolerancia para
    // el texto en kg (2500,0000001 no entra), así la importación acepta exactamente lo que la ficha deja guardar.
    if (a.paso !== null && !pasoGuardable(a.paso)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "ajustesEjercicio", id: a.ejercicioId, campo: "paso" });
    }
    if (a.cargaMinima !== null && !cargaMinimaGuardable(a.cargaMinima)) {
      throw new ErrorImportacion("ARGFIT-D2-RANGO", {
        tabla: "ajustesEjercicio",
        id: a.ejercicioId,
        campo: "cargaMinima",
      });
    }
  }
  validarRangos(datos, version, ahora);
  for (const f of datos.puntajesMedidos as { id: string; puntaje: number }[]) {
    if (!entre(f.puntaje, 0, 100))
      throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "puntajesMedidos", id: f.id, campo: "puntaje" });
  }
}

/** Todo lo de arriba con la forma y el vocabulario del esquema 1 (un archivo viejo, antes de migrarlo). */
export const validarActualV1: Validador = (datos, ahora) => validarActual(datos, 1, ahora);
/** Todo lo de arriba con el esquema 2 (D113 a D115): un archivo de antes de D146, antes de migrarlo. */
export const validarActualV2: Validador = (datos, ahora) => validarActual(datos, 2, ahora);
/** Todo lo de arriba con el esquema 3 (D146): lo que queda después de migrar, y un archivo nuevo. */
export const validarActualV3: Validador = (datos, ahora) => validarActual(datos, 3, ahora);

/** El validador de cada versión del esquema: ids, referencias y rangos, con la forma y el vocabulario de esa versión. */
export const VALIDADORES: Readonly<Record<number, Validador>> = {
  1: validarActualV1,
  2: validarActualV2,
  3: validarActualV3,
};

/**
 * Tamaño máximo del archivo: 50 MB `[SUPUESTO]` (TASK-D2-08). Un año de datos pesa ≈ 1,5 MB, así que alcanza para más de
 * 30 años; exportar avisa si el archivo lo pasa (`superaLimite`).
 */
export const LIMITE_ARCHIVO_BYTES = 50 * 1024 * 1024;
/** El tope en MB, para los textos. */
export const LIMITE_ARCHIVO_MB = LIMITE_ARCHIVO_BYTES / (1024 * 1024);
/** Un archivo exportado de más de `bytes` no se podría volver a importar. */
export const superaLimite = (bytes: number): boolean => bytes > LIMITE_ARCHIVO_BYTES;
/** Un hecho no puede ser de más de 1 día después de la referencia: la hora de la importación o el `maxAhora` del archivo (D70). */
const MARGEN_FUTURO_MS = 86_400_000;
/** Techo de la referencia (D70, Mauro: 10 años): el `maxAhora` del archivo no cuenta más allá de 10 años de la hora de la importación. */
const TECHO_REFERENCIA_MS = 10 * 365 * 86_400_000;
/** La generación del archivo solo cuenta si es un entero de 0 a 1.000.000 `[SUPUESTO]`; si no, se ignora. */
const GENERACION_MAXIMA = 1_000_000;

export type OpcionesPreparar = {
  esquemaActual?: number;
  migraciones?: Readonly<Record<number, Migracion>>;
  /** Un validador por versión: el del archivo y el de la actual. */
  validadores?: Readonly<Record<number, Validador>>;
  /** La hora de la importación (por defecto, la del reloj): con ella y el `maxAhora` del archivo se rechazan los hechos del futuro. */
  ahora?: number;
};

export type ImportacionPreparada = {
  /** Los datos ya migrados al esquema actual, validados y con los puntajes medidos recalculados. */
  datos: DatosPorTabla;
  esquemaArchivo: number;
  /** Para avisar en la confirmación: el archivo trae una sesión en curso. */
  hayEnCurso: boolean;
  /** La generación del archivo si es razonable (entero de 0 a 1.000.000); si no, 0. */
  generacionArchivo: number;
  /** El instante más alto de un hecho importado: `maxAhora` sale de acá, no del archivo. */
  maxAhoraHechos: number;
};

const numeroDeMeta = (datos: DatosPorTabla, clave: string): number | null => {
  const fila = (datos.meta as { clave: string; valor: unknown }[] | undefined)?.find((f) => f.clave === clave);
  return typeof fila?.valor === "number" ? fila.valor : null;
};

/** Los instantes de los hechos (serie, sesión, test, misión): de ahí sale `maxAhora` (DES-D3-01). */
export function instantesDeHechos(
  datos: DatosPorTabla,
): { tabla: string; id: string; campo: string; instante: number }[] {
  const lista: { tabla: string; id: string; campo: string; instante: number }[] = [];
  const anotar = (tabla: string, id: string, campo: string, instante: number | null) => {
    if (instante !== null) lista.push({ tabla, id, campo, instante });
  };
  for (const s of datos.series as { id: string; confirmadaEn: number }[])
    anotar("series", s.id, "confirmadaEn", s.confirmadaEn);
  for (const s of datos.sesiones as { id: string; inicio: number; fin: number | null; creadaEn: number }[]) {
    anotar("sesiones", s.id, "inicio", s.inicio);
    anotar("sesiones", s.id, "fin", s.fin);
    anotar("sesiones", s.id, "creadaEn", s.creadaEn);
  }
  for (const t of datos.tests as { id: string; fecha: number }[]) anotar("tests", t.id, "fecha", t.fecha);
  for (const m of datos.misiones as { id: string; hechaEn: number }[]) anotar("misiones", m.id, "hechaEn", m.hechaEn);
  return lista;
}

/** Los instantes de las filas de aptitud (respuesta y visto bueno): solo se controla que no sean absurdos; no son hechos. */
function instantesDeAptitud(datos: DatosPorTabla): { tabla: string; id: string; campo: string; instante: number }[] {
  return (datos.aptitud as { id: string; fecha: number; vistoBuenoEn?: number }[]).flatMap((a) => [
    { tabla: "aptitud", id: a.id, campo: "fecha", instante: a.fecha },
    ...(a.vistoBuenoEn === undefined
      ? []
      : [{ tabla: "aptitud", id: a.id, campo: "vistoBuenoEn", instante: a.vistoBuenoEn }]),
  ]);
}

const ATRIBUTOS_RECALCULADOS: readonly Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];

/**
 * Los puntajes medidos no se importan: se reconstruyen desde los hechos (DES-D3-02, P5). Así un archivo no puede traer un
 * rango "mejor alcanzado" que los hechos no sostienen. `alta` es la fecha del aviso aceptado del archivo si es válida
 * (`fechaDeAlta`), aunque el inicio se descarte por otro motivo (TASK-D2-08); si no, null.
 */
function recalcularPuntajes(datos: DatosPorTabla, ahoraEf: number, alta: number | null): DatosPorTabla {
  const perfil = (datos.perfil as { sexo: string }[])[0];
  const hechos = {
    sesiones: datos.sesiones as never[],
    series: datos.series as never[],
    planes: datos.plan as never[],
    pausas: datos.pausas as never[],
    tests: datos.tests as never[],
    perfil: { sexo: perfil?.sexo ?? "" },
    inicio: alta,
  };
  try {
    const filas = ATRIBUTOS_RECALCULADOS.flatMap((a) => reconstruirPuntajes(a, "0000-01-01", hechos, ahoraEf));
    return { ...datos, puntajesMedidos: filas };
  } catch {
    throw new ErrorImportacion("ARGFIT-D2-FORMA", { tabla: "puntajesMedidos" });
  }
}

/** `meta.descargas` sin los lunes posteriores a `semanaTope`. Sin la fila, o sin lunes futuros, los datos quedan igual. */
function sinDescargasFuturas(datos: DatosPorTabla, semanaTope: string): DatosPorTabla {
  const meta = datos.meta as { clave: string; valor: unknown }[];
  const fila = meta.find((f) => f.clave === "descargas");
  if (fila === undefined) return datos;
  const descargas = descargasDe(fila.valor);
  const pasadas = descargas.filter((lunes) => lunes <= semanaTope);
  if (pasadas.length === descargas.length) return datos;
  return {
    ...datos,
    meta: meta.map((f) => (f === fila ? { ...f, valor: pasadas } : f)) as DatosPorTabla["meta"],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// `meta` del archivo (TASK-D2-08, A12): solo las claves que la app escribe y que viajan con la persona, cada una con su
// validador. Una clave desconocida, o una conocida con un valor que la app no escribe, se descarta y el archivo entra igual.
// ---------------------------------------------------------------------------------------------------------------

const DIA_MS = 86_400_000;
const LETRAS_RANGO: readonly string[] = ["E", "D", "C", "B", "A", "S"];

/** Una copia con solo los campos que están en el objeto: así un respaldo de la app vuelve igual, sin las claves de más. */
const soloCampos = (v: Record<string, unknown>, campos: readonly string[]): Record<string, unknown> =>
  Object.fromEntries(campos.filter((c) => Object.hasOwn(v, c)).map((c) => [c, v[c]]));

/**
 * Las versiones del aviso que la app escribió alguna vez (`aceptarAviso` guarda `AVISO_VERSION`; hasta hoy solo hubo la
 * "1"). Al subir `AVISO_VERSION`, la vieja se deja en esta lista: un respaldo con el aviso viejo entra y la app vuelve a
 * pedir la aceptación.
 */
const VERSIONES_AVISO: ReadonlySet<unknown> = new Set(["1", AVISO_VERSION]);

/**
 * Una fecha del aviso aceptado que la app puede escribir (TASK-D2-08): `aceptarAviso` guarda la hora del reloj, un entero
 * de milisegundos. Como las fechas de aptitud, que tampoco son hechos y también salen del reloj (D70), puede venir de un
 * reloj adelantado sin un hecho que la cubra: se acepta hasta el techo de la referencia, 10 años y 1 día después de la
 * hora de la importación. Negativa, con decimales, enorme (1e300, 9e15: fuera de las fechas que existen) o más lejos que
 * ese techo (el año 3000), la app no la escribe.
 */
const fechaDeAvisoValida = (fecha: unknown, ahora: number): fecha is number =>
  Number.isSafeInteger(fecha) &&
  (fecha as number) >= 0 &&
  (fecha as number) <= ahora + TECHO_REFERENCIA_MS + MARGEN_FUTURO_MS;

/** El aviso de `meta.inicio` como lo escribe `aceptarAviso`: una versión que la app escribió y una fecha válida. */
const avisoPermitido = (aviso: unknown, ahora: number): aviso is { version: unknown; fecha: number } =>
  esObjeto(aviso) && VERSIONES_AVISO.has(aviso.version) && fechaDeAvisoValida(aviso.fecha, ahora);

/**
 * La fecha de alta para recalcular los puntajes (Disciplina mide desde ella, DES-D3-02): la del aviso del `meta.inicio` del
 * archivo si es válida (`fechaDeAvisoValida`), aunque el inicio se descarte por la versión del aviso (TASK-D2-08). Si el
 * inicio no trae una fecha válida (otra fecha, aviso nulo, sin aviso o sin inicio), la del aviso aceptado del perfil, ya
 * validado en `validarRangos`: `guardarMayorDeEdad` crea el perfil con el mismo aviso del inicio y `aceptarAviso` pisa los dos
 * juntos, así en un respaldo de la app las dos fechas son la misma. La suciedad de `meta` no cambia ninguna tabla. Sin
 * ninguna de las dos (sin perfil), null.
 */
function fechaDeAlta(
  inicio: unknown,
  perfil: Readonly<Record<string, unknown>> | undefined,
  ahora: number,
): number | null {
  const aviso = esObjeto(inicio) ? inicio.aviso : undefined;
  if (esObjeto(aviso) && fechaDeAvisoValida(aviso.fecha, ahora)) return aviso.fecha;
  const delPerfil = perfil !== undefined && esObjeto(perfil.avisoAceptado) ? perfil.avisoAceptado.fecha : undefined;
  return fechaDeAvisoValida(delPerfil, ahora) ? delPerfil : null;
}

/**
 * El campo del perfil que guarda la respuesta de cada pregunta (`responderPerfil`). El tipo obliga a cubrir todas las de
 * `CAMPOS_PERFIL`.
 */
const CAMPO_DE_PREGUNTA: { readonly [C in CampoPerfil]: keyof typeof PERFIL_VACIO } = {
  sexo: "sexo",
  objetivo: "objetivo",
  experiencia: "experiencia",
  lugar: "lugar",
  equipo: "equipo",
  dias: "diasPorSemana",
  horario: "horaEntrenamiento",
  minutos: "minutosPorSesion",
  sentado: "trabajoSentado",
  zonas: "zonasSensibles",
  condiciones: "condiciones",
  unidades: "unidades",
};

/** Un valor igual al de `PERFIL_VACIO`: el mismo primitivo o, si es una lista (todas vacías ahí), una lista vacía. */
const igualAlVacio = (valor: unknown, vacio: unknown): boolean =>
  Array.isArray(vacio) ? Array.isArray(valor) && valor.length === 0 : valor === vacio;

/**
 * Si el perfil del archivo respalda la pregunta `c` como respondida (TASK-D2-08). `guardarMayorDeEdad` crea el perfil con
 * `PERFIL_VACIO` y `responderPerfil` guarda una respuesta solo si pasa `validarRespuesta`: el valor de `PERFIL_VACIO` de un
 * campo es "sin responder" cuando no es una respuesta válida (objetivo, nivel y lugar vacíos, equipo, zonas y condiciones
 * vacíos, 0 días, 0 minutos). Donde el valor vacío también es una respuesta (sexo y horario vacíos, "no" a trabajar
 * sentado, kg) no se distingue y la pregunta queda. Sin fila de perfil, ninguna queda: la app crearía un perfil vacío.
 */
export function respondidaEnPerfil(c: CampoPerfil, perfil: Readonly<Record<string, unknown>> | undefined): boolean {
  if (perfil === undefined) return false;
  const campo = CAMPO_DE_PREGUNTA[c];
  const vacio = PERFIL_VACIO[campo];
  if (validarRespuesta({ campo: c, valor: vacio } as RespuestaPerfil) === null) return true;
  // Un perfil del esquema 1 no trae condiciones (la migración las suma vacías): falta es sin responder.
  return !igualAlVacio(perfil[campo] ?? vacio, vacio);
}

/**
 * Las preguntas respondidas como las escribe `responderPerfil`: solo preguntas del cuestionario (`CAMPOS_PERFIL`; la
 * preferencia de series de aproximación no es una pregunta y la app no la anota), cada una una vez, en el orden del archivo,
 * y solo las que el perfil del archivo respalda (`respondidaEnPerfil`). Una inventada, repetida o con su respuesta sin
 * guardar se saca y las demás quedan: la app vuelve a hacer esa pregunta. Sin lista, ninguna (TASK-D2-08).
 */
function respondidasPermitidas(v: unknown, perfil: Readonly<Record<string, unknown>> | undefined): string[] {
  if (!Array.isArray(v)) return [];
  const preguntas: readonly unknown[] = CAMPOS_PERFIL;
  const delCuestionario = new Set(v.filter((c): c is CampoPerfil => preguntas.includes(c)));
  return [...delCuestionario].filter((c) => respondidaEnPerfil(c, perfil));
}

/**
 * `meta.inicio` como lo escribe `data/inicio.ts` (TASK-D2-08): el aviso aceptado (`aceptarAviso`, siempre antes de que se
 * pueda escribir lo demás) con una versión que existe y una fecha que la app escribe (`avisoPermitido`, el mismo criterio
 * que el aviso del perfil, con la misma hora de la importación); las preguntas respondidas (`responderPerfil`), limpias con
 * `respondidasPermitidas` contra el perfil del archivo; y la recomendación vista (`marcarRecomendacionVista`), el id de una
 * fila de aptitud. Solo sin aviso válido, o si no es un objeto, se descarta la clave entera (la fecha válida de un aviso
 * descartado por su versión igual cuenta para los puntajes, `fechaDeAlta`): con respondidas que la app no escribe, o que el
 * perfil no respalda, se conserva el aviso (la fecha de alta, que usa Disciplina) y quedan las preguntas válidas. Una
 * recomendación vista que no es de ninguna aptitud del archivo no se guarda y el inicio entra sin ella: la app la lee como
 * sin ver (como un inicio guardado antes de que existiera) y vuelve a mostrar la recomendación. Se guarda una copia con esos
 * tres campos (y el aviso con su versión y su fecha): una clave de más no se guarda.
 */
function inicioPermitido(
  v: unknown,
  { aptitudes, perfil, ahora }: Pick<ContextoMeta, "aptitudes" | "perfil" | "ahora">,
): unknown {
  if (!esObjeto(v)) return undefined;
  const { aviso, respondidas, recomendacionVista } = v;
  if (!avisoPermitido(aviso, ahora)) return undefined;
  const copia: Record<string, unknown> = {
    aviso: { version: aviso.version, fecha: aviso.fecha },
    respondidas: respondidasPermitidas(respondidas, perfil),
  };
  if (recomendacionVista === null || (typeof recomendacionVista === "string" && aptitudes.has(recomendacionVista)))
    copia.recomendacionVista = recomendacionVista;
  return copia;
}

/**
 * `meta.ultimoFestejado` (DES-D3-08): nivel de 1 al máximo y rangos con atributo y letra de la app, como lo escriben
 * `cerrarAvisos` y `posturaSinPelvis` (siempre con `rangos`, `marcaDe`). Sin rangos ninguna versión de la app lo escribió
 * (solo los fixtures de esquema 1 y 2, hechos a mano): se descarta, porque leído sin rangos festejados la app volvería a
 * festejar rangos ya festejados (TASK-D2-08). Se guarda una copia con el nivel y los rangos: una clave de más no se guarda.
 */
function marcaPermitida(v: unknown): unknown {
  if (!esObjeto(v) || !enteroEntre(v.nivel, 1, NIVEL_MAXIMO)) return undefined;
  const rangos = v.rangos;
  const validos =
    esObjeto(rangos) &&
    Object.entries(rangos).every(
      ([atributo, letra]) => ATRIBUTOS.includes(atributo) && LETRAS_RANGO.includes(letra as string),
    );
  return validos ? { nivel: v.nivel, rangos: soloCampos(rangos, ATRIBUTOS) } : undefined;
}

/**
 * `meta.logrosAvisados`: lista de ids de logros, como la escribe `cerrarAvisos`. Más ids que logros existen no los escribe la
 * app y descarta la clave; si entra, se guardan solo los ids de logros que existen, sin repetir y en orden.
 */
function logrosPermitidos(v: unknown): unknown {
  if (!Array.isArray(v) || v.length > IDS_LOGROS.size || !v.every(texto)) return undefined;
  return [...new Set(v as string[])].filter((id) => IDS_LOGROS.has(id)).sort();
}

/**
 * Las claves de `meta` que se copian del archivo y lo que se guarda de cada una (`undefined`: se descarta); `referencia` es la
 * de los hechos (D70). Las que fija la importación (`META_PROPIA`) y las del dispositivo no están: no se copian.
 * `chequeoDescanso` y `descargas` ya rechazaron el archivo entero en `validarRangos` si no eran válidas (D96, REQ-F6-17), y
 * acá llegan bien. De un objeto se guarda una copia con solo los campos que escribe la app.
 */
type ContextoMeta = {
  referencia: number;
  ahora: number;
  aptitudes: ReadonlySet<string>;
  /** La fila de perfil del archivo (o ninguna): contra ella se limpian las preguntas respondidas del inicio. */
  perfil: Readonly<Record<string, unknown>> | undefined;
};
const META_DEL_ARCHIVO: Readonly<Record<string, (valor: unknown, contexto: ContextoMeta) => unknown>> = {
  // Descartar el recordatorio lo pospone 7 días desde ese momento: un valor más lejano que eso (más 1 día de margen,
  // como los hechos) lo apagaría para siempre. Descartado, el recordatorio vuelve a regir.
  recordatorioExportarHasta: (v, { referencia }) =>
    Number.isSafeInteger(v) &&
    (v as number) >= 0 &&
    (v as number) <= referencia + DIAS_SIN_VOLVER * DIA_MS + MARGEN_FUTURO_MS
      ? v
      : undefined,
  inicio: inicioPermitido,
  ultimoFestejado: marcaPermitida,
  logrosAvisados: logrosPermitidos,
  // `descartarRetest` guarda el lunes de la semana (`semanaDe`): otro día no lo escribe la app.
  retestDescartado: (v) => (esLunesValido(v) ? v : undefined),
  // Ya validado en `validarRangos` (D96): día y, por zona, el dolor.
  chequeoDescanso: (v) =>
    esObjeto(v) && esObjeto(v.chequeo) ? { diaLogico: v.diaLogico, chequeo: { ...v.chequeo } } : undefined,
  descargas: (v) => v,
};

/** Las claves de `meta` que se pueden copiar del archivo (TASK-D2-08), para los tests y la documentación. */
export const CLAVES_META_DEL_ARCHIVO: readonly string[] = Object.keys(META_DEL_ARCHIVO);

/**
 * `meta` sin las claves desconocidas ni las que traen un valor que la app no escribe, y de cada fila, solo la clave y la
 * copia de su valor con los campos que escribe la app.
 */
function metaPermitida(datos: DatosPorTabla, referencia: number, ahora: number): DatosPorTabla {
  const meta = datos.meta as { clave: string; valor: unknown }[];
  const contexto: ContextoMeta = {
    referencia,
    ahora,
    aptitudes: new Set((datos.aptitud as { id: string }[]).map((a) => a.id)),
    perfil: (datos.perfil as Record<string, unknown>[])[0],
  };
  const queda: { clave: string; valor: unknown }[] = [];
  for (const f of meta) {
    const permitir = Object.hasOwn(META_DEL_ARCHIVO, f.clave) ? META_DEL_ARCHIVO[f.clave] : undefined;
    const valor = permitir?.(f.valor, contexto);
    if (valor !== undefined) queda.push({ clave: f.clave, valor });
  }
  return { ...datos, meta: queda as DatosPorTabla["meta"] };
}

/** `meta` que la importación fija por su cuenta: no se copian del archivo. */
// `posturaSinPelvis` tampoco se copia del archivo: es del dispositivo (D119); sin ella el recálculo corre y no cambia nada.
const META_PROPIA = [
  "esquema",
  "generacion",
  "maxAhora",
  "ultimaExportacion",
  "persistencia",
  "posturaSinPelvis",
  "puntajesAlDia",
];

/**
 * Las claves de `meta` que la app conoce (`ClaveMeta`): las que se copian del archivo y las que fija la importación. El tipo
 * obliga a sumar acá una clave nueva.
 */
const CLAVES_META_CONOCIDAS: { readonly [K in ClaveMeta]: true } = {
  esquema: true,
  maxAhora: true,
  generacion: true,
  ultimaExportacion: true,
  recordatorioExportarHasta: true,
  persistencia: true,
  inicio: true,
  ultimoFestejado: true,
  logrosAvisados: true,
  retestDescartado: true,
  chequeoDescanso: true,
  posturaSinPelvis: true,
  puntajesAlDia: true,
  descargas: true,
};
const esClaveMetaConocida = (clave: unknown): boolean =>
  typeof clave === "string" && Object.hasOwn(CLAVES_META_CONOCIDAS, clave);

/**
 * `meta` sin las filas desconocidas o mal formadas, antes de validar la forma y los duplicados (TASK-D2-08): una fila que no
 * es un objeto, sin clave de texto (un número, null) o con una clave que la app no conoce (también repetida) no se puede leer
 * ni se copiaría, así que se descarta y el archivo entra igual. Una clave conocida repetida (dos `inicio`) sigue rechazando
 * el archivo (ARGFIT-D2-DUPLICADO): no se sabe cuál vale. Sin `meta`, o si no es una lista, los datos quedan igual y la
 * validación de la forma lo rechaza.
 */
function sinFilasDeMetaDesconocidas(datos: DatosPorTabla): DatosPorTabla {
  const meta: unknown = datos.meta;
  if (!Array.isArray(meta)) return datos;
  const quedan = meta.filter((f) => esObjeto(f) && esClaveMetaConocida(f.clave));
  return quedan.length === meta.length ? datos : { ...datos, meta: quedan as DatosPorTabla["meta"] };
}

/**
 * Las reps de cada lado tal como se guardan (REQ-F5-27, DES-F5-08), ya validadas: solo `izq` y `der` (una clave de más no
 * se guarda) y solo en un ejercicio unilateral. En uno que no lo es (un propio, o uno que salió de la lista) el campo se
 * limpia y la serie queda como cualquier otra, con sus reps (el lado peor): así un respaldo viejo se sigue importando.
 */
function ladosNormalizados(datos: DatosPorTabla): DatosPorTabla {
  const series = datos.series as Serie[];
  if (!series.some((s) => s.porLado !== undefined)) return datos;
  return {
    ...datos,
    series: series.map((s) => {
      if (s.porLado === undefined) return s;
      const { porLado, ...sinLados } = s;
      return unilateral({ id: s.ejercicioId })
        ? { ...sinLados, porLado: { izq: porLado.izq, der: porLado.der } }
        : sinLados;
    }) as DatosPorTabla["series"],
  };
}

/**
 * Pasos 1 a 4 de DES-D2-04: leer y parsear, validar con el esquema DEL ARCHIVO, migrar en memoria hasta el actual y validar
 * de nuevo con el actual. No toca la base. Lanza `ErrorImportacion` y nada más: sin detalles del texto del archivo.
 * Un hecho de más de 1 día después de la referencia rechaza el archivo. La referencia es lo más tarde entre la hora del
 * dispositivo y el `maxAhora` del propio archivo, con un techo de 10 años (D70): un respaldo hecho con el reloj adelantado
 * se puede importar.
 * El `maxAhora` que se guarda y los puntajes salen de los hechos, no del archivo.
 */
export function prepararImportacion(textoDelArchivo: string, opciones: OpcionesPreparar = {}): ImportacionPreparada {
  const actual = opciones.esquemaActual ?? ESQUEMA_ACTUAL;
  const validadores = opciones.validadores ?? VALIDADORES;
  const ahora = opciones.ahora ?? Date.now();
  if (textoDelArchivo.length > LIMITE_ARCHIVO_BYTES) throw new ErrorImportacion("ARGFIT-D2-TAMANO");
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
  archivo.datos = sinFilasDeMetaDesconocidas(archivo.datos);
  delArchivo(archivo.datos, ahora);
  let datos: DatosPorTabla;
  try {
    datos = migrarHasta(archivo.datos, archivo.esquema, actual, opciones.migraciones ?? MIGRACIONES);
  } catch {
    throw new ErrorImportacion("ARGFIT-D2-MIGRACION-ARCHIVO");
  }
  const delActual = validadores[actual];
  if (delActual === undefined) throw new ErrorImportacion("ARGFIT-D2-FORMA");
  delActual(datos, ahora);
  const hechos = instantesDeHechos(datos);
  // D70 (Mauro, 2026-12-07): el `maxAhora` del archivo cuenta solo si es un entero seguro; si no, vale la hora del dispositivo.
  const maxAhoraArchivo = numeroDeMeta(datos, "maxAhora");
  const referencia =
    maxAhoraArchivo !== null && Number.isSafeInteger(maxAhoraArchivo)
      ? Math.min(Math.max(ahora, maxAhoraArchivo), ahora + TECHO_REFERENCIA_MS)
      : ahora;
  for (const h of hechos) {
    if (h.instante > referencia + MARGEN_FUTURO_MS) {
      throw new ErrorImportacion("ARGFIT-D2-FUTURO", { tabla: h.tabla, id: h.id, campo: h.campo });
    }
  }
  // Las fechas de aptitud no son hechos (no mueven `maxAhora`) y pueden venir de un reloj adelantado sin un hecho que las
  // cubra (D70: ese respaldo se tiene que poder importar). Solo se rechaza una fecha absurda, más allá del techo de la
  // referencia: con una fecha enorme esa fila quedaría siempre como la última y una respuesta nueva nunca regiría (TASK-F1-15).
  for (const h of instantesDeAptitud(datos)) {
    if (h.instante > ahora + TECHO_REFERENCIA_MS + MARGEN_FUTURO_MS) {
      throw new ErrorImportacion("ARGFIT-D2-FUTURO", { tabla: h.tabla, id: h.id, campo: h.campo });
    }
  }
  // DES-D3-09: no hay descargas futuras. Un lunes posterior a la semana de la referencia (sin margen: un domingo no deja
  // pasar el lunes siguiente) se descarta y el archivo entra igual: con el reloj adelantado, empezar la descarga guarda un
  // lunes futuro sin dejar un hecho, y ese respaldo se tiene que poder importar (D93). Un lunes mal formado o repetido ya
  // rechazó el archivo en `validarRangos`.
  datos = sinDescargasFuturas(datos, semanaDe(referencia));
  datos = ladosNormalizados(datos);
  // TASK-D2-08: de `meta` quedan solo las claves conocidas con un valor válido. `generacion` y `maxAhora` del archivo ya
  // se leyeron arriba (y abajo, la generación): se leen antes de filtrar.
  const generacion = numeroDeMeta(datos, "generacion");
  // La fecha de alta para los puntajes se lee antes de limpiar `meta`: vale aunque el inicio se descarte (TASK-D2-08).
  const alta = fechaDeAlta(
    (datos.meta as { clave: string; valor: unknown }[]).find((f) => f.clave === "inicio")?.valor,
    (datos.perfil as Record<string, unknown>[])[0],
    ahora,
  );
  const maxAhoraHechos = hechos.reduce((m, h) => Math.max(m, h.instante), 0);
  // TASK-D2-08: el recordatorio se acota con la referencia que se guarda (los hechos y la hora de la importación), no con la
  // de arriba, que confía en el `maxAhora` del archivo: ese `maxAhora` no se guarda y un recordatorio a 9 años quedaría
  // pospuesto 9 años.
  datos = metaPermitida(datos, Math.max(ahora, maxAhoraHechos), ahora);
  const sesiones = datos.sesiones as { estado: string }[];
  return {
    datos: recalcularPuntajes(datos, Math.max(ahora, maxAhoraHechos), alta),
    esquemaArchivo: archivo.esquema,
    hayEnCurso: sesiones.some((s) => s.estado === "en curso"),
    generacionArchivo:
      generacion !== null && Number.isSafeInteger(generacion) && generacion >= 0 && generacion <= GENERACION_MAXIMA
        ? generacion
        : 0,
    maxAhoraHechos,
  };
}

/**
 * Pasos 6 y 7: avisa a las otras pestañas que cierren y reemplaza todo en UNA transacción (tablas y `meta`, salvo
 * `persistencia`, que es del dispositivo). `generacion` = máx(actual, la del archivo si es razonable) + 1, `maxAhora` =
 * máx(actual, el de los hechos importados) y `ultimaExportacion` = ahora. Si la transacción falla, se aborta entera y los
 * datos anteriores quedan completos.
 */
export async function importarDatos(
  db: ArgFitDb,
  generacion: number,
  preparada: ImportacionPreparada,
  ahora: number,
  entorno: Pick<EntornoCandado, "canal" | "idPestana">,
): Promise<void> {
  avisarCierre(entorno);
  const tablas = db.tables.filter((t) => t !== db.meta);
  await reemplazarTodo(db, generacion, async () => {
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
      { clave: "maxAhora", valor: Math.max(numeroActual("maxAhora"), preparada.maxAhoraHechos) },
      { clave: "ultimaExportacion", valor: ahora },
    ]);
    if (persistencia !== undefined) await db.meta.put(persistencia);
  });
}
