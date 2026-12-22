// REQ-F2-20 · TST-F2-074 · TASK-D3-19
// REQ-F6-02 · TST-F6-118 · TST-F6-120 · TASK-D3-18
// REQ-F8-02 · REQ-F5-04 · REQ-F5-05 · REQ-F5-08 · REQ-F5-14 · TST-F5-007 · TST-F5-008 · TST-F5-011 · TST-F5-016 · TST-F5-017 · TST-F5-029 · TST-F5-030 · TASK-D2-03 · REQ-F6-17 · TST-F6-062 · TASK-D3-13 · REQ-F8-11 · TST-F8-035 · TASK-F8-04
// Sesiones (DES-D2-02, DES-D1-03, DES-F5-03): empezar sin duplicar, cierre a las 12 h, retomar, editar, borrar en cascada
// con reescritura de puntajes y cargar una sesión olvidada. Todo pasa por `escribir()`; XP, nivel y racha no se guardan.
import { descargasDe, esSemanaDeDescarga } from "../domain/descarga";
import { objetivoComun, SEGUNDOS_MAX_RUTINA } from "../domain/progresion/topeVigente";
import { diaLogico, diasEntre, horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import {
  type DiaLogico,
  type EjercicioPlanificado,
  type EstadoSesion,
  type Instante,
  type ObjetivoSegundos,
  ordenarSeries,
  type Serie,
  type Sesion,
  type TipoSesion,
} from "../domain/tipos";
import { UNIDADES_CATALOGO } from "../domain/unidadesCatalogo";
import { ErrorCandado } from "./candado";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { cumplirSolasEn, reevaluarMisionesDelDia } from "./progreso";
import { type Contexto, reescribirPuntajes } from "./series";

/** Más de 12 horas sin series nuevas: la sesión en curso se cierra sola como incompleta (REQ-F5-04) `[SUPUESTO: 12 horas]`. */
export const DOCE_HORAS = 12 * 3_600_000;
/** Duración de una sesión olvidada si la persona no la escribe: 60 min `[SUPUESTO]` (DES-D2-02). */
export const DURACION_OLVIDADA_MIN = 60;
/** Hasta cuántos días atrás se puede cargar una sesión olvidada (REQ-F5-14). */
export const DIAS_ATRAS_OLVIDADA = 7;

export type CodigoSesion =
  | "ARGFIT-D2-SESION-NO-EXISTE"
  | "ARGFIT-D2-SESION-CERRADA"
  | "ARGFIT-D2-SESION-INVALIDA"
  | "ARGFIT-D2-FECHA-RANGO"
  /** La semana de descarga cambió desde que se armó la previa (REQ-F6-17): la pantalla la vuelve a armar. */
  | "ARGFIT-D2-SESION-DESCARGA";

/** Error de datos de una sesión. Solo un código (y, en el rango de fechas, los límites válidos): sin datos de salud. */
export class ErrorSesion extends Error {
  readonly codigo: CodigoSesion;
  readonly desde: DiaLogico | undefined;
  readonly hasta: DiaLogico | undefined;
  constructor(codigo: CodigoSesion, rango?: { desde: DiaLogico; hasta: DiaLogico }) {
    super(codigo);
    this.name = "ErrorSesion";
    this.codigo = codigo;
    this.desde = rango?.desde;
    this.hasta = rango?.hasta;
  }
}

/** Tablas de la transacción de una sesión: escritura en sesiones, series y puntajes; lectura en el resto (DES-D3-02). */
const tablasSesion = (db: ArgFitDb) => [
  db.sesiones,
  db.series,
  db.puntajesMedidos,
  db.perfil,
  db.tests,
  db.plan,
  db.pausas,
  db.misionesDia,
  db.misiones,
];

/** `máx(inicio, última serie)`: desde cuándo cuentan las 12 h (DES-D2-02). */
export function instanteDeActividad(
  sesion: Pick<Sesion, "inicio">,
  series: readonly Pick<Serie, "confirmadaEn">[],
): Instante {
  return series.reduce((m, s) => Math.max(m, s.confirmadaEn), sesion.inicio);
}

/**
 * Una sesión en curso con más de 12 h sin actividad, para atrás o para adelante: una empezada con el reloj adelantado queda
 * con su hora en el futuro y también se cierra sola (TST-F5-146). Las `cargando después` no se cierran solas.
 */
export function esAbandonada(
  sesion: Pick<Sesion, "estado" | "inicio">,
  series: readonly Pick<Serie, "confirmadaEn">[],
  ahora: Instante,
): boolean {
  return sesion.estado === "en curso" && Math.abs(ahora - instanteDeActividad(sesion, series)) > DOCE_HORAS;
}

const exigirDuena = (c: Contexto, sesion: Sesion) => {
  if (sesion.estado === "en curso" && !c.candado.esDueno()) throw new ErrorCandado();
};

async function maxAhora(db: ArgFitDb): Promise<number> {
  const v = (await db.meta.get("maxAhora"))?.valor;
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

/** Cierra una sesión abandonada como incompleta, con `fin` = su último instante de actividad, y reescribe Disciplina. */
async function cerrarPorAbandono(
  db: ArgFitDb,
  sesion: Sesion,
  series: readonly Serie[],
  ahora: Instante,
): Promise<Sesion> {
  const cerrada: Sesion = {
    ...sesion,
    estado: "incompleta",
    fin: instanteDeActividad(sesion, series),
    cerradaSola: true,
  };
  await db.sesiones.put(cerrada);
  await reescribirPuntajes(db, cerrada.diaLogico, horaEfectiva(ahora, await maxAhora(db)), ["disciplina"]);
  return cerrada;
}

async function cerrarAbandonadas(db: ArgFitDb, ahora: Instante): Promise<Sesion | null> {
  const enCurso = await db.sesiones.where("estado").equals("en curso").toArray();
  let cerrada: Sesion | null = null;
  for (const sesion of enCurso) {
    const series = await db.series.where("sesionId").equals(sesion.id).toArray();
    if (esAbandonada(sesion, series, ahora)) cerrada = await cerrarPorAbandono(db, sesion, series, ahora);
  }
  return cerrada;
}

export type DatosSesionNueva = {
  /** Se genera antes de tocar "Empezar": todos los toques de un mismo intento traen el mismo. */
  id: string;
  tipo: TipoSesion;
  ahora: Instante;
  versionRutinaId: string | null;
  diaDeRutina: number | null;
  /** La foto del plan: lo que tocaba ese día, con el rango vigente de cada ejercicio (DES-D2-01). */
  fotoPlan: EjercicioPlanificado[];
  chequeoZonas: string[];
  /**
   * Solo fuerza (REQ-F6-17): si la foto se armó en una semana de descarga (`true`, con la mitad de las series) o en una
   * normal (`false`). Se vuelve a mirar dentro de la transacción; si ya no coincide, no se empieza. Sin él, no se mira.
   */
  descarga?: boolean;
};

export type ResultadoEmpezar = {
  sesion: Sesion;
  /** `false` si ya había una sesión en curso (o esta misma): se devuelve en vez de crear otra (REQ-F5-05). */
  creada: boolean;
  /** La sesión abandonada que se cerró en esta misma transacción, para avisarlo (REQ-F5-04). */
  cerradaPorAbandono: Sesion | null;
};

/** Empezar: una transacción que cierra la abandonada, busca una sesión en curso y, si no hay, crea la nueva. */
export function empezarSesion(c: Contexto, d: DatosSesionNueva): Promise<ResultadoEmpezar> {
  const { db, generacion } = c;
  return escribir(db, tablasSesion(db), { generacion, hechoEn: d.ahora }, async () => {
    const cerradaPorAbandono = await cerrarAbandonadas(db, d.ahora);
    const propia = await db.sesiones.get(d.id);
    if (propia !== undefined) return { sesion: propia, creada: false, cerradaPorAbandono };
    const enCurso = (await db.sesiones.where("estado").equals("en curso").toArray())[0];
    if (enCurso !== undefined) return { sesion: enCurso, creada: false, cerradaPorAbandono };
    // La semana de la descarga se mira con la hora efectiva, la misma con que se guarda (DES-D3-01, DES-D3-09). `inicio`
    // queda con la hora del dispositivo (las 12 h y el reloj atrasado se miden con ella).
    const efectiva = horaEfectiva(d.ahora, await maxAhora(db));
    const enDescarga =
      d.tipo === "fuerza" && d.descarga !== undefined
        ? esSemanaDeDescarga(semanaDe(efectiva), descargasDe((await db.meta.get("descargas"))?.valor))
        : undefined;
    // REQ-F6-17: la previa se armó en una semana de descarga y ya no lo es (cambió la semana o se canceló en otra pestaña),
    // o al revés. Con la foto vieja, una sesión reducida contaría como normal: no se empieza y se vuelve a armar.
    if (enDescarga !== undefined && enDescarga !== d.descarga) throw new ErrorSesion("ARGFIT-D2-SESION-DESCARGA");
    const sesion: Sesion = {
      id: d.id,
      tipo: d.tipo,
      // Solo una sesión de descarga (pedida y confirmada) usa la hora efectiva para su día lógico: con el reloj atrasado
      // cae en su semana de descarga. Las demás, también una de fuerza normal, quedan con el día del dispositivo (D120).
      diaLogico: diaLogico(enDescarga === true ? efectiva : d.ahora),
      inicio: d.ahora,
      fin: null,
      creadaEn: d.ahora,
      estado: "en curso",
      versionRutinaId: d.versionRutinaId,
      diaDeRutina: d.diaDeRutina,
      fotoPlan: d.fotoPlan,
      marcasHecho: [],
      chequeoZonas: d.chequeoZonas,
      cerradaSola: false,
      cargadaDespues: false,
      // La marca de la descarga: esta sesión cuenta para la carga, pero no habilita una suba ni es mala sesión (DES-D3-09). Ausente en una sesión normal.
      ...(enDescarga === true ? { descarga: true } : {}),
      // D143: las unidades del catálogo con que se guarda (las planchas por segundos).
      unidadesCatalogo: UNIDADES_CATALOGO,
    };
    await db.sesiones.put(sesion);
    return { sesion, creada: true, cerradaPorAbandono };
  });
}

/** Al abrir la app: si la sesión en curso pasó las 12 h, se cierra como incompleta y se devuelve para avisarlo. */
export function revisarAbandonada(c: Contexto, ahora: Instante): Promise<Sesion | null> {
  const { db, generacion } = c;
  return escribir(db, tablasSesion(db), { generacion }, () => cerrarAbandonadas(db, ahora));
}

/** La sesión en curso con todas sus series guardadas, en el orden fijo, para mostrarla y ofrecer seguir o terminarla. */
export async function leerSesionEnCurso(db: ArgFitDb): Promise<{ sesion: Sesion; series: Serie[] } | null> {
  const sesion = (await db.sesiones.where("estado").equals("en curso").toArray())[0];
  if (sesion === undefined) return null;
  const series = await db.series.where("sesionId").equals(sesion.id).toArray();
  return { sesion, series: ordenarSeries(series, [sesion]) };
}

/** Lo que queda abierto al abrir la app: la sesión en curso y las `cargando después` sin guardar (retomar o descartar). */
export async function leerPendientes(db: ArgFitDb): Promise<{ enCurso: Sesion | null; cargandoDespues: Sesion[] }> {
  const [enCurso, cargandoDespues] = await Promise.all([
    db.sesiones.where("estado").equals("en curso").toArray(),
    db.sesiones.where("estado").equals("cargando despues").toArray(),
  ]);
  return { enCurso: enCurso[0] ?? null, cargandoDespues };
}

/** Terminar la sesión en curso (completa o incompleta): `fin` = ahora. */
export function terminarSesion(
  c: Contexto,
  id: string,
  ahora: Instante,
  estado: "completa" | "incompleta",
  /**
   * Claves de las marcas del calentamiento, del cierre y de la vuelta a la calma de la pantalla, para M02 y M03
   * (DES-F8-01) y los bloques de esta sesión (DES-F8-03).
   */
  claves?: { cal: readonly string[]; cierre: readonly string[]; calma?: readonly string[] },
): Promise<Sesion> {
  const { db, generacion } = c;
  if (!Number.isFinite(ahora)) return Promise.reject(new ErrorSesion("ARGFIT-D2-SESION-INVALIDA"));
  return escribir(db, tablasSesion(db), { generacion, hechoEn: ahora }, async () => {
    const sesion = await db.sesiones.get(id);
    if (sesion === undefined) throw new ErrorSesion("ARGFIT-D2-SESION-NO-EXISTE");
    if (sesion.estado !== "en curso") throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
    exigirDuena(c, sesion);
    // Con el reloj corregido hacia atrás, "ahora" puede quedar antes del inicio o de la última serie: la sesión termina en
    // su último instante de actividad, nunca antes de empezar, y no queda trabada (TST-F5-145).
    const propias = await db.series.where("sesionId").equals(id).toArray();
    const terminada: Sesion = { ...sesion, estado, fin: Math.max(ahora, instanteDeActividad(sesion, propias)) };
    await db.sesiones.put(terminada);
    await reescribirPuntajes(db, terminada.diaLogico, horaEfectiva(ahora, Math.max(await maxAhora(db), ahora)), [
      "fuerza",
      "disciplina",
    ]);
    // Las misiones que esta sesión cumple se marcan solas, con la misma transacción (REQ-F8-02).
    await cumplirSolasEn(db, terminada.diaLogico, ahora, claves, terminada.id);
    return terminada;
  });
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): guarda en la sesión en curso el objetivo por segundos que se muestra al elegir un
 * ejercicio por segundos como alternativa por dolor, uno por ejercicio: si ya había uno (otro puesto), queda el menor
 * (`objetivoComun`, la opción que sube menos). Devuelve el objetivo que quedó, el que se muestra. La sesión siguiente lo
 * lee como el tope vigente de ese ejercicio, sin reconstruirlo.
 */
export function fijarObjetivoAlternativa(
  c: Contexto,
  id: string,
  objetivo: ObjetivoSegundos,
): Promise<ObjetivoSegundos> {
  const { db, generacion } = c;
  return escribir(db, [db.sesiones], { generacion }, async () => {
    const sesion = await db.sesiones.get(id);
    if (sesion === undefined) throw new ErrorSesion("ARGFIT-D2-SESION-NO-EXISTE");
    if (sesion.estado !== "en curso" && sesion.estado !== "cargando despues")
      throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
    exigirDuena(c, sesion);
    // De 1 a 600 s, lo que admite la rutina (REQ-F4-03): una rutina con más de 100 s no deja la alternativa sin guardar.
    const valido = (n: number) => Number.isInteger(n) && n >= 1 && n <= SEGUNDOS_MAX_RUTINA;
    if (!valido(objetivo.repsMin) || !valido(objetivo.repsMax)) throw new ErrorSesion("ARGFIT-D2-SESION-INVALIDA");
    const lista = sesion.objetivosAlternativa ?? [];
    const previo = lista.find((o) => o.ejercicioId === objetivo.ejercicioId);
    const comun = objetivoComun(previo, objetivo) ?? objetivo;
    const queda: ObjetivoSegundos = { ejercicioId: objetivo.ejercicioId, ...comun };
    await db.sesiones.put({
      ...sesion,
      objetivosAlternativa: [...lista.filter((o) => o.ejercicioId !== objetivo.ejercicioId), queda],
    });
    return queda;
  });
}

export type CambiosSesion = {
  estado?: Extract<EstadoSesion, "completa" | "incompleta">;
  fin?: Instante | null;
  marcasHecho?: string[];
};

/**
 * Editar una sesión registrada. `[SUPUESTO]` Solo se edita lo que no cambia su día: el estado terminado, el fin y las
 * marcas de hecho; para cambiar de día se borra y se carga de nuevo. Reescribe los puntajes de ese día en adelante.
 */
export function editarSesion(c: Contexto, id: string, cambios: CambiosSesion, ahora: Instante): Promise<Sesion> {
  const { db, generacion } = c;
  return escribir(db, tablasSesion(db), { generacion }, async () => {
    const sesion = await db.sesiones.get(id);
    if (sesion === undefined) throw new ErrorSesion("ARGFIT-D2-SESION-NO-EXISTE");
    exigirDuena(c, sesion);
    const editada: Sesion = {
      ...sesion,
      ...(cambios.estado !== undefined ? { estado: cambios.estado } : {}),
      ...(cambios.fin !== undefined ? { fin: cambios.fin } : {}),
      ...(cambios.marcasHecho !== undefined ? { marcasHecho: [...cambios.marcasHecho] } : {}),
    };
    const estadoValido = ["completa", "incompleta"].includes(editada.estado) || editada.estado === sesion.estado;
    const finValido = editada.fin === null || (Number.isFinite(editada.fin) && editada.fin >= editada.inicio);
    const efectiva = horaEfectiva(ahora, await maxAhora(db));
    // Un `fin` nuevo no puede ser posterior a la hora efectiva (la del dispositivo o la más alta que la app vio): una
    // sesión no termina en el futuro. Con una hora que no sirve (`NaN` o infinita) no hay contra qué comparar y se
    // rechaza. El `fin` ya guardado no se vuelve a juzgar: editar solo las marcas sigue andando con el reloj atrasado.
    const finFuturo =
      cambios.fin !== undefined && cambios.fin !== null && !(Number.isFinite(ahora) && cambios.fin <= efectiva);
    // Una sesión completa tiene un `fin` real: sin él no se puede calcular su duración ni cerrarla bien.
    if (!estadoValido || !finValido || finFuturo || (editada.estado === "completa" && editada.fin === null)) {
      throw new ErrorSesion("ARGFIT-D2-SESION-INVALIDA");
    }
    await db.sesiones.put(editada);
    await reescribirPuntajes(db, editada.diaLogico, efectiva, ["fuerza", "disciplina"]);
    // Si se quitaron marcas o se cambió el estado, las misiones de ese día se reevalúan (D32).
    await reevaluarMisionesDelDia(db, editada.diaLogico);
    await cumplirSolasEn(db, editada.diaLogico, ahora);
    return editada;
  });
}

/**
 * Borrar una sesión: la sesión y todas sus series, en una transacción (nunca quedan series huérfanas). La XP se recalcula
 * sola (no se guarda) y los puntajes medidos de ese día en adelante se reescriben. Sus bloqueos se quedan (DES-D3-04).
 * La confirmación de "borrar" es de la pantalla: esta función solo se llama con el "sí".
 */
export function borrarSesion(c: Contexto, id: string, ahora: Instante): Promise<void> {
  const { db, generacion } = c;
  return escribir(db, tablasSesion(db), { generacion }, async () => {
    const sesion = await db.sesiones.get(id);
    if (sesion === undefined) return;
    exigirDuena(c, sesion);
    await db.series.bulkDelete(await db.series.where("sesionId").equals(id).primaryKeys());
    await db.sesiones.delete(id);
    // D32: también se restan las misiones que dependían de esta sesión.
    await reevaluarMisionesDelDia(db, sesion.diaLogico);
    await reescribirPuntajes(db, sesion.diaLogico, horaEfectiva(ahora, await maxAhora(db)), ["fuerza", "disciplina"]);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión olvidada (REQ-F5-14, DES-F5-03)
// ---------------------------------------------------------------------------------------------------------------

export type ResultadoFecha = { ok: true } | { ok: false; desde: DiaLogico; hasta: DiaLogico };

/** De hasta 7 días atrás y nunca en el futuro (el día lógico de `ahora` es el último válido). */
export function validarFechaOlvidada(fecha: DiaLogico, ahora: Instante): ResultadoFecha {
  const hasta = diaLogico(ahora);
  const desde = sumarDias(hasta, -DIAS_ATRAS_OLVIDADA);
  try {
    const atras = diasEntre(fecha, hasta);
    if (/^\d{4}-\d{2}-\d{2}$/.test(fecha) && atras >= 0 && atras <= DIAS_ATRAS_OLVIDADA) return { ok: true };
  } catch {
    // fecha mal escrita: se trata como fuera de rango
  }
  return { ok: false, desde, hasta };
}

/** 12:00 locales del día elegido `[SUPUESTO]` (DES-D2-02). */
function mediodia(dia: DiaLogico): Instante {
  const [a, m, d] = dia.split("-").map(Number) as [number, number, number];
  return new Date(a, m - 1, d, 12, 0, 0, 0).getTime();
}

export type DatosSesionOlvidada = {
  /** Se genera al abrir el formulario: un doble toque escribe la misma fila (DES-D2-02). */
  id: string;
  tipo: TipoSesion;
  fecha: DiaLogico;
  ahora: Instante;
  fotoPlan: EjercicioPlanificado[];
  versionRutinaId?: string | null;
  diaDeRutina?: number | null;
};

/** Crea la sesión `cargando después` en la fecha elegida; no le aplica la regla de 12 h. */
export function cargarSesionOlvidada(c: Contexto, d: DatosSesionOlvidada): Promise<Sesion> {
  const { db, generacion } = c;
  const valida = validarFechaOlvidada(d.fecha, d.ahora);
  if (!valida.ok) {
    return Promise.reject(new ErrorSesion("ARGFIT-D2-FECHA-RANGO", { desde: valida.desde, hasta: valida.hasta }));
  }
  return escribir(db, tablasSesion(db), { generacion, hechoEn: d.ahora }, async () => {
    const existente = await db.sesiones.get(d.id);
    if (existente !== undefined) return existente;
    const sesion: Sesion = {
      id: d.id,
      tipo: d.tipo,
      diaLogico: d.fecha,
      inicio: mediodia(d.fecha),
      fin: null,
      creadaEn: d.ahora,
      estado: "cargando despues",
      versionRutinaId: d.versionRutinaId ?? null,
      diaDeRutina: d.diaDeRutina ?? null,
      fotoPlan: d.fotoPlan,
      marcasHecho: [],
      chequeoZonas: [],
      unidadesCatalogo: UNIDADES_CATALOGO,
      cerradaSola: false,
      cargadaDespues: true,
    };
    await db.sesiones.put(sesion);
    return sesion;
  });
}

/** Guarda la sesión olvidada: queda completa o incompleta, con `fin` = inicio + la duración (60 min si no la escribe). */
export function guardarOlvidada(
  c: Contexto,
  id: string,
  d: { estado: "completa" | "incompleta"; duracionMin?: number | null; ahora: Instante },
): Promise<Sesion> {
  const { db, generacion } = c;
  const minutos = d.duracionMin ?? DURACION_OLVIDADA_MIN;
  if (!Number.isInteger(minutos) || minutos < 1 || minutos > 1440) {
    return Promise.reject(new ErrorSesion("ARGFIT-D2-SESION-INVALIDA"));
  }
  return escribir(db, tablasSesion(db), { generacion }, async () => {
    const sesion = await db.sesiones.get(id);
    if (sesion === undefined) throw new ErrorSesion("ARGFIT-D2-SESION-NO-EXISTE");
    if (sesion.estado !== "cargando despues") throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
    // Todas sus series tienen que caer en el día de la sesión.
    const delOtroDia = (await db.series.where("sesionId").equals(id).toArray()).some(
      (x) => x.diaLogico !== sesion.diaLogico,
    );
    if (delOtroDia) throw new ErrorSesion("ARGFIT-D2-SESION-INVALIDA");
    const guardada: Sesion = { ...sesion, estado: d.estado, fin: sesion.inicio + minutos * 60_000 };
    await db.sesiones.put(guardada);
    await reescribirPuntajes(db, guardada.diaLogico, horaEfectiva(d.ahora, await maxAhora(db)), [
      "fuerza",
      "disciplina",
    ]);
    return guardada;
  });
}
