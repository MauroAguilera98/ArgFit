// REQ-F9-14 · TST-F9-056 · TASK-D2-08 · REQ-F1-24 · TST-F1-115 · TST-F1-116 · TST-F1-119 · TST-F1-120 · TST-F1-121 · TASK-F1-18
// REQ-F9-15 · TST-F9-067 · TST-F9-068 · TASK-D2-10
// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-04 · REQ-F1-05 · REQ-F1-06 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-005 · TST-F1-010 · TST-F1-017 · TST-F1-019 · REQ-F1-07 · TST-F1-020 · TST-F1-021 · TASK-F1-01 · TASK-F1-02 · TASK-F1-03 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TST-F1-055 · TST-F1-056 · TASK-F1-07 · REQ-F1-20 · TST-F1-072 · TST-F1-073 · TASK-F1-11 · TST-F1-102 · TST-F1-104 · TASK-F1-15
// Escrituras y lecturas del inicio (DES-F1-01, DES-F1-02, DES-F1-03). Todo pasa por `escribir()`; cada respuesta se
// guarda en su propia transacción junto con la marca de "respondida" (nunca un perfil a medias marcado como listo).
// [SUPUESTO] `meta.inicio` guarda `{ aviso, respondidas, recomendacionVista }`: el aviso aceptado antes de que exista el
// perfil, qué preguntas ya se respondieron (el perfil se crea con valores vacíos y estas marcas dicen cuáles son de
// verdad) y el id de la fila de aptitud cuya recomendación médica la persona ya vio y siguió.

import Dexie from "dexie";
import { APTITUD, APTITUD_EMBARAZO } from "../catalogo/aviso";
import { aptitudVencida, ultimaAptitud } from "../domain/aptitud";
import { validarBarraDiscos } from "../domain/discos";
import {
  armadaConValida,
  EDAD_MAX,
  EDAD_MIN,
  type RespuestaPerfil,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../domain/puedeEntrenar";
import { horaEfectiva } from "../domain/tiempo";
import type { Aptitud, BarraDiscos, Instante, Perfil } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { leerRutinaVigente } from "./lecturas";
import { rehacerPuntajes, tablasPuntajes } from "./rehacerPuntajes";

export type AvisoAceptado = { version: string; fecha: Instante };
export type EstadoInicio = {
  aviso: AvisoAceptado | null;
  perfil: Perfil | null;
  aptitudes: Aptitud[];
  respondidas: string[];
  /** Id de la fila de aptitud cuya recomendación médica ya se vio ("Seguir"), o null. */
  recomendacionVista: string | null;
  /**
   * TASK-F1-18 (D144): la última respuesta de aptitud venció y no hay ninguna sesión en curso (`leerAptitudVencida`). No
   * sale de `leerEstadoInicio`, que no lee sesiones: lo suma quien arma las rutas al abrir la app, al volver a ella y al
   * cambiar la última respuesta. Ausente = no vencida.
   */
  aptitudVencida?: boolean;
};

type MetaInicio = { aviso: AvisoAceptado | null; respondidas: string[]; recomendacionVista: string | null };

/** Un `meta.inicio` guardado antes de que existiera `recomendacionVista` no la trae: se lee como sin ver. */
const esMetaInicio = (v: unknown): v is Omit<MetaInicio, "recomendacionVista"> & { recomendacionVista?: unknown } =>
  typeof v === "object" && v !== null && "respondidas" in v && Array.isArray((v as MetaInicio).respondidas);

async function leerMeta(db: ArgFitDb): Promise<MetaInicio> {
  const valor = (await db.meta.get("inicio"))?.valor;
  if (!esMetaInicio(valor)) return { aviso: null, respondidas: [], recomendacionVista: null };
  return {
    aviso: valor.aviso,
    respondidas: valor.respondidas,
    recomendacionVista: typeof valor.recomendacionVista === "string" ? valor.recomendacionVista : null,
  };
}

export async function leerEstadoInicio(db: ArgFitDb): Promise<EstadoInicio> {
  const [meta, perfil, aptitudes] = await Promise.all([leerMeta(db), db.perfil.get("yo"), db.aptitud.toArray()]);
  return {
    aviso: meta.aviso,
    perfil: perfil ?? null,
    aptitudes: aptitudes.sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1)),
    respondidas: meta.respondidas,
    recomendacionVista: meta.recomendacionVista,
  };
}

/**
 * ¿Hay que volver a pedir el cuestionario de aptitud porque venció la última respuesta (REQ-F1-24, D144)? Con la hora
 * efectiva (`máx(ahora, meta.maxAhora)`, así un reloj atrasado no la estira) y la última sesión de fuerza terminada
 * (completa o incompleta, como la progresión). Con una sesión en curso, de fuerza o de movilidad, no: una sesión ya
 * empezada no se corta y se vuelve a mirar al abrir la app o al empezar la próxima. Lectura suelta, fuera de la lectura
 * en vivo del inicio: así guardar una serie no vuelve a armar las pantallas.
 */
export async function leerAptitudVencida(db: ArgFitDb, ahora: Instante = Date.now()): Promise<boolean> {
  const [aptitudes, maxAhora, enCurso, fuerza] = await Promise.all([
    db.aptitud.toArray(),
    db.meta.get("maxAhora"),
    db.sesiones.where("estado").equals("en curso").count(),
    db.sesiones
      .where("[tipo+diaLogico]")
      .between(["fuerza", Dexie.minKey], ["fuerza", Dexie.maxKey])
      .reverse()
      .filter((x) => x.estado === "completa" || x.estado === "incompleta")
      .first(),
  ]);
  if (enCurso > 0) return false;
  const max = typeof maxAhora?.valor === "number" && Number.isFinite(maxAhora.valor) ? maxAhora.valor : 0;
  return aptitudVencida(ultimaAptitud(aptitudes), fuerza?.diaLogico ?? null, horaEfectiva(ahora, max));
}

/** Acepta el aviso y los términos (una sola versión). Si ya hay perfil, actualiza también su aviso: los datos siguen intactos. */
export async function aceptarAviso(db: ArgFitDb, generacion: number, version: string, fecha: Instante): Promise<void> {
  if (!Number.isFinite(fecha)) throw new RangeError("ARGFIT-F1-FECHA");
  await escribir(db, [db.perfil], { generacion }, async () => {
    const meta = await leerMeta(db);
    await db.meta.put({ clave: "inicio", valor: { ...meta, aviso: { version, fecha } } satisfies MetaInicio });
    const perfil = await db.perfil.get("yo");
    if (perfil !== undefined) await db.perfil.put({ ...perfil, avisoAceptado: { version, fecha } });
  });
}

/**
 * Las respuestas con que `guardarMayorDeEdad` crea el perfil, antes de responder nada. La importación las usa para sacar del inicio
 * una pregunta marcada como respondida cuyo campo sigue en este valor sin ser una respuesta válida (TASK-D2-08).
 */
export const PERFIL_VACIO = {
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [] as string[],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [] as string[],
  condiciones: [] as string[],
  horaEntrenamiento: "",
  sexo: "",
  unidades: "kg" as const,
};

/**
 * Con una edad de 18 a 100, crea el perfil con el aviso o, si ya existe, le pone la marca `mayorDeEdad` (D146, REQ-F9-15).
 * La edad se recibe solo para validarla: no se guarda en ninguna tabla (si un perfil viejo todavía la tuviera, se saca).
 * Sin aviso aceptado o con una edad fuera de 18 a 100, no guarda nada.
 */
export async function guardarMayorDeEdad(
  db: ArgFitDb,
  generacion: number,
  edad: number,
  _fecha: Instante,
): Promise<void> {
  if (!Number.isInteger(edad) || edad < EDAD_MIN || edad > EDAD_MAX) throw new RangeError("ARGFIT-F1-EDAD");
  await escribir(db, [db.perfil], { generacion }, async () => {
    const meta = await leerMeta(db);
    if (meta.aviso === null) throw new Error("ARGFIT-F1-AVISO");
    const perfil = await db.perfil.get("yo");
    if (perfil === undefined) {
      await db.perfil.put({ id: "yo", avisoAceptado: meta.aviso, mayorDeEdad: true, ...PERFIL_VACIO });
      return;
    }
    const { edad: _vieja, ...resto } = perfil as Perfil & { edad?: unknown };
    await db.perfil.put({ ...resto, mayorDeEdad: true });
  });
}

/**
 * El instante siguiente a `t`: 1 ms después; si `t` es tan grande que sumar 1 no lo mueve (una fecha rara de un respaldo
 * viejo), el número representable siguiente. Así la fila nueva queda siempre después.
 */
function despuesDe(t: number): number {
  const mas1 = t + 1;
  return mas1 > t ? mas1 : t + Math.abs(t) * Number.EPSILON;
}

/**
 * Una fila nueva por cada vez que se responde (nunca se pisa). El `id` lo genera la pantalla antes de guardar y vale
 * para todos los toques de esa respuesta: si la fila ya existe, no se escribe de nuevo (un doble toque no duplica,
 * aunque el instante sea otro).
 * TASK-F1-15: `sinEmbarazo` dice que la pregunta de embarazo no estuvo a la vista (sexo "hombre"); su respuesta tiene
 * que ir en `false` y la fila guarda `sinEmbarazo: true`. La fila nueva queda siempre como la última: si el reloj
 * volvió atrás, su fecha pasa a ser 1 ms después de la última guardada (si no, la que rige seguiría siendo la vieja y
 * el inicio volvería a pedir el cuestionario sin fin).
 */
export async function guardarAptitud(
  db: ArgFitDb,
  generacion: number,
  respuestas: readonly boolean[],
  fecha: Instante,
  id: string,
  sinEmbarazo = false,
): Promise<void> {
  if (
    respuestas.length !== APTITUD.preguntas.length ||
    respuestas.some((r) => typeof r !== "boolean") ||
    !Number.isFinite(fecha) ||
    id.trim() === "" ||
    (sinEmbarazo && respuestas[APTITUD_EMBARAZO] !== false)
  ) {
    throw new RangeError("ARGFIT-F1-APTITUD");
  }
  await escribir(db, [db.aptitud, db.perfil], { generacion }, async () => {
    if ((await db.perfil.get("yo")) === undefined) throw new Error("ARGFIT-F1-PERFIL");
    if ((await db.aptitud.get(id)) !== undefined) return;
    const previa = ultimaAptitud(await db.aptitud.toArray());
    const cuando = previa === undefined || fecha > previa.fecha ? fecha : despuesDe(previa.fecha);
    // Nunca una fila que no quede como la última: con una fecha previa que no se puede superar, falla a la vista.
    if (previa !== undefined && !(cuando > previa.fecha && Number.isFinite(cuando))) {
      throw new RangeError("ARGFIT-F1-FECHA");
    }
    await db.aptitud.put({
      id,
      fecha: cuando,
      respuestas: [...respuestas],
      vistoBuenoMedico: false,
      ...(sinEmbarazo ? { sinEmbarazo: true as const } : {}),
    });
  });
}

/** La persona tocó "Seguir" en la recomendación médica de esa fila de aptitud: al reabrir la app no se repite. */
export async function marcarRecomendacionVista(db: ArgFitDb, generacion: number, aptitudId: string): Promise<void> {
  if (aptitudId.trim() === "") throw new RangeError("ARGFIT-F1-APTITUD");
  await escribir(db, [db.aptitud], { generacion }, async () => {
    if ((await db.aptitud.get(aptitudId)) === undefined) throw new Error("ARGFIT-F1-APTITUD");
    const meta = await leerMeta(db);
    await db.meta.put({ clave: "inicio", valor: { ...meta, recomendacionVista: aptitudId } satisfies MetaInicio });
  });
}

/** El visto bueno de un médico (REQ-F1-04): se marca en la última fila de aptitud, con la fecha de la confirmación. */
export async function confirmarVistoBueno(db: ArgFitDb, generacion: number, fecha: Instante): Promise<void> {
  await escribir(db, [db.aptitud], { generacion }, async () => {
    const filas = (await db.aptitud.toArray()).sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1));
    const ultima = filas[filas.length - 1];
    if (ultima === undefined) throw new Error("ARGFIT-F1-APTITUD");
    await db.aptitud.put({ ...ultima, vistoBuenoMedico: true, vistoBuenoEn: fecha });
  });
}

/**
 * D161: una plantilla de antes no dice con qué minutos, nivel y lugar se armó. Se anotan los que había justo antes del primer
 * cambio, para poder proponer armarla de nuevo.
 */
async function anotarConQueSeArmo(db: ArgFitDb, antes: Perfil): Promise<void> {
  const vigente = await leerRutinaVigente(db);
  const armadaCon = { minutos: antes.minutosPorSesion, nivel: antes.experiencia, lugar: antes.lugar };
  if (vigente?.rutina.origen !== "plantilla" || vigente.version.armadaCon !== undefined) return;
  if (armadaConValida(armadaCon)) await db.versionesRutina.put({ ...vigente.version, armadaCon });
}

/** Guarda una respuesta del cuestionario de perfil y la marca como respondida, en una sola transacción. */
export async function responderPerfil(db: ArgFitDb, generacion: number, r: RespuestaPerfil): Promise<void> {
  const error = validarRespuesta(r);
  if (error !== null) throw new RangeError("ARGFIT-F1-RESPUESTA");
  // El sexo cambia el estándar de Fuerza (PAR-73): las filas guardadas se rehacen en la misma transacción (D154).
  const armado = r.campo === "minutos" || r.campo === "experiencia" || r.campo === "lugar";
  const tablas =
    r.campo === "sexo"
      ? tablasPuntajes(db)
      : armado
        ? [db.perfil, db.plan, db.rutinas, db.versionesRutina]
        : [db.perfil];
  await escribir(db, tablas, { generacion }, async () => {
    const perfil = await db.perfil.get("yo");
    if (perfil === undefined) throw new Error("ARGFIT-F1-PERFIL");
    const meta = await leerMeta(db);
    let nuevo: Perfil = perfil;
    let respondidas = [...meta.respondidas];
    switch (r.campo) {
      case "objetivo":
        nuevo = { ...perfil, objetivo: r.valor };
        break;
      case "experiencia":
        // REQ-F1-16: vale la casilla si vino; si no (cambio de nivel desde las preferencias) se conserva la guardada.
        nuevo = {
          ...perfil,
          experiencia: r.valor,
          ...(r.seriesAproximacion === undefined ? {} : { sinAproximacion: !r.seriesAproximacion }),
        };
        break;
      case "lugar":
        nuevo = { ...perfil, lugar: r.valor, equipo: r.valor === "gimnasio" ? [] : perfil.equipo };
        if (r.valor === "gimnasio") respondidas = respondidas.filter((c) => c !== "equipo");
        break;
      case "equipo":
        nuevo = { ...perfil, equipo: [...r.valor] };
        break;
      case "dias":
        nuevo = { ...perfil, diasPorSemana: r.valor };
        break;
      case "horario":
        nuevo = { ...perfil, horaEntrenamiento: r.valor };
        break;
      case "minutos":
        nuevo = { ...perfil, minutosPorSesion: r.valor };
        break;
      case "sentado":
        nuevo = { ...perfil, trabajoSentado: r.valor };
        break;
      case "zonas":
        nuevo = { ...perfil, zonasSensibles: r.valor.includes(ZONA_NINGUNA) ? [ZONA_NINGUNA] : [...r.valor] };
        break;
      case "condiciones":
        nuevo = { ...perfil, condiciones: r.valor.includes(ZONA_NINGUNA) ? [ZONA_NINGUNA] : [...r.valor] };
        break;
      case "sexo":
        nuevo = { ...perfil, sexo: r.valor };
        break;
      case "unidades":
        nuevo = { ...perfil, unidades: r.valor };
        break;
      case "seriesAproximacion":
        nuevo = { ...perfil, sinAproximacion: !r.valor };
        break;
    }
    if (armado) await anotarConQueSeArmo(db, perfil);
    // Solo las preguntas del cuestionario cuentan como respondidas; la preferencia sola no es una pregunta.
    if (r.campo !== "seriesAproximacion" && !respondidas.includes(r.campo)) respondidas.push(r.campo);
    await db.perfil.put(nuevo);
    await db.meta.put({ clave: "inicio", valor: { ...meta, respondidas } satisfies MetaInicio });
    if (nuevo.sexo !== perfil.sexo) await rehacerPuntajes(db, ["fuerza"], Date.now());
  });
}

/**
 * Guarda la barra y los discos de Preferencias (REQ-F1-20, DES-F1-07): escribe solo `perfil.barraDiscos`, en su propia
 * transacción. Un valor que no pasa `validarBarraDiscos` se rechaza y no se guarda nada. No toca cargas ni topes.
 */
export async function guardarBarraDiscos(db: ArgFitDb, generacion: number, valor: BarraDiscos): Promise<void> {
  if (validarBarraDiscos(valor) !== null) throw new RangeError("ARGFIT-F1-RESPUESTA");
  const barraDiscos: BarraDiscos = { unidad: valor.unidad, barra: valor.barra, discos: [...valor.discos] };
  await escribir(db, [db.perfil], { generacion }, async () => {
    const perfil = await db.perfil.get("yo");
    if (perfil === undefined) throw new Error("ARGFIT-F1-PERFIL");
    await db.perfil.put({ ...perfil, barraDiscos });
  });
}

/** Tipo de la confirmación de sacar una zona sensible (REQ-F1-07). Lleva su `zona`. */
export const CONFIRMACION_SACAR_ZONA = "sacar-zona";

/**
 * Saca una o más zonas sensibles en una sola transacción: las filas de `confirmaciones` (una por zona, id determinista:
 * repetir no duplica) y el perfil con las zonas que quedan (`["ninguna"]` si no queda ninguna). El perfil se lee dentro de
 * la transacción y la resta se hace sobre ese perfil: una zona que no estaba declarada se rechaza. Si algo falla, no se
 * guarda nada. `zonasElegidas` es la selección final de la pantalla (las que quedan y las nuevas): las nuevas se suman en
 * la misma transacción, así cambiar una zona por otra no pierde la nueva. Una zona que sale y a la vez se elige se rechaza.
 */
export async function sacarZonas(
  db: ArgFitDb,
  generacion: number,
  zonasQueSalen: readonly string[],
  fecha: Instante,
  idBase: string,
  zonasElegidas: readonly string[] = [],
): Promise<void> {
  if (
    zonasQueSalen.length === 0 ||
    !Number.isFinite(fecha) ||
    idBase.trim() === "" ||
    zonasElegidas.some((z) => zonasQueSalen.includes(z))
  )
    throw new RangeError("ARGFIT-F1-RESPUESTA");
  await escribir(db, [db.perfil, db.confirmaciones], { generacion }, async () => {
    const perfil = await db.perfil.get("yo");
    if (perfil === undefined) throw new Error("ARGFIT-F1-PERFIL");
    if (zonasQueSalen.some((z) => !perfil.zonasSensibles.includes(z))) throw new RangeError("ARGFIT-F1-RESPUESTA");
    const quedan = perfil.zonasSensibles.filter((z) => !zonasQueSalen.includes(z) && z !== ZONA_NINGUNA);
    const entran = zonasElegidas.filter(
      (z, i) => z !== ZONA_NINGUNA && !quedan.includes(z) && zonasElegidas.indexOf(z) === i,
    );
    const finales = [...quedan, ...entran];
    const nuevas = finales.length === 0 ? [ZONA_NINGUNA] : finales;
    if (validarRespuesta({ campo: "zonas", valor: nuevas }) !== null) throw new RangeError("ARGFIT-F1-RESPUESTA");
    for (const zona of zonasQueSalen) {
      await db.confirmaciones.put({
        id: `${idBase}:${zona}`,
        tipo: CONFIRMACION_SACAR_ZONA,
        ejercicioId: "",
        zona,
        fecha,
      });
    }
    await db.perfil.put({ ...perfil, zonasSensibles: nuevas });
  });
}
