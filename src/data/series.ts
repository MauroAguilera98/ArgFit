// REQ-F5-03 · REQ-F5-04 · TST-F5-008 · REQ-F5-05 · REQ-F5-07 · REQ-F5-13 · TST-F5-005 · TST-F5-006 · TST-F5-009 · TST-F5-010 · TST-F5-014 · TST-F5-015 · TST-F5-027 · TST-F5-028 · TASK-D2-02 · TASK-D1-06
// REQ-F7-06 · TST-F7-048 · TST-F7-050 · TASK-F7-05
// REQ-F5-15 · TST-F5-105 · TASK-F5-22
// REQ-F6-05 · TST-F6-131 · TST-F6-135 · TASK-D3-20
// Guardar, editar y borrar series (DES-D2-02): una serie = una transacción con el bloqueo que cause, la confirmación de
// sobre-tope, los puntajes medidos de ese día en adelante y `meta.maxAhora`. Todo pasa por `escribir()`.
import Dexie from "dexie";
import { zonasDeclaradas } from "../catalogo/biblioteca";
import { IDS_SERIES_BASE } from "../domain/atributos";
import { hayCorteDolor } from "../domain/progresion/bajadas";
import {
  CONFIRMACION_DESBLOQUEO,
  desbloqueosDe,
  estadoEjercicio,
  type ReaccionDolor,
  reaccionDolor,
} from "../domain/progresion/dolor";
import { ZONA_OTRA } from "../domain/progresion/zonas";
import { type HechosPuntajes, reescribirDesde } from "../domain/puntajes";
import { inicioDeDia } from "../domain/semana";
import { diasEntre, horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import {
  type Atributo,
  type DiaLogico,
  type EjercicioBase,
  type Instante,
  type ModoCarga,
  ordenarSesiones,
  posicionYNumero,
  type Serie,
  type Sesion,
} from "../domain/tipos";
import { motivosInvalidos, RANGOS } from "../domain/validacion";
import { type Candado, ErrorCandado, type LocksLike, NOMBRE_LOCK_ESCRITURA } from "./candado";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { reevaluarMisionesDelDia } from "./progreso";
import { esAbandonada } from "./sesiones";

/** Qué necesita toda escritura de la pestaña: la base, la generación que leyó al abrir y el candado de la sesión. */
export type Contexto = {
  db: ArgFitDb;
  generacion: number;
  candado: Pick<Candado, "esDueno">;
  /** `navigator.locks`: si está, el registro de series corre dentro de un lock exclusivo de escritura (DES-D2-03). */
  locks?: LocksLike | undefined;
};

/** Cuánto puede adelantarse la hora de confirmación de una serie a la hora real de la escritura `[SUPUESTO]`. */
const MARGEN_CONFIRMACION_MS = 5 * 60_000;
/** kg → centésimas de kg por lb (0,45359237 kg). Tolerancia de una centésima por el redondeo de cada pantalla. */
const CENTESIMAS_POR_LB = 45.359237;

/** `AAAA-MM-DD` que existe en el calendario. */
export function diaValido(d: unknown): boolean {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  try {
    diasEntre(d, d);
    return true;
  } catch {
    return false;
  }
}

/** Corre `fn` dentro del lock de escritura si hay Web Locks; si no, directo. El error de `fn` llega tal cual. */
function conLockDeEscritura<T>(c: Contexto, fn: () => Promise<T>): Promise<T> {
  if (c.locks === undefined) return fn();
  return c.locks.request(NOMBRE_LOCK_ESCRITURA, { mode: "exclusive" }, fn) as Promise<T>;
}

export type DatosSerie = {
  /** La serie tal como la confirma la persona: `id` determinista (`idDeSerie`), valores y `confirmadaEn`. */
  serie: Serie;
  modo: ModoCarga;
  /** Biblioteca más ejercicios propios, ya como fichas (la UI las arma). */
  ejercicios: readonly EjercicioBase[];
  /** La hora real de esta escritura (fecha de un bloqueo nuevo y hora efectiva de los puntajes). */
  ahora: Instante;
  /** Se registró por encima del tope semanal (REQ-F6-03): se escribe su confirmación en esta misma transacción. */
  sobreTope?: boolean;
};

export type ResultadoSerie = { serie: Serie; yaExistia: boolean; reaccion: ReaccionDolor };

export type CodigoSerie =
  | "ARGFIT-D2-SERIE-INVALIDA"
  | "ARGFIT-D2-SERIE-ID"
  | "ARGFIT-D2-SERIE-NO-EXISTE"
  | "ARGFIT-D2-SESION-NO-EXISTE"
  | "ARGFIT-D2-SESION-CERRADA";

/** Error de datos al guardar una serie. Solo un código: ni valores ni zonas (DES-D1-05). */
export class ErrorSerie extends Error {
  readonly codigo: CodigoSerie;
  constructor(codigo: CodigoSerie) {
    super(codigo);
    this.name = "ErrorSerie";
    this.codigo = codigo;
  }
}

/** `sesionId:posición:ejercicioId:número` (DES-D2-02): cinco toques o dos pestañas escriben la misma fila. */
export const idDeSerie = (sesionId: string, posicion: number, ejercicioId: string, numero: number): string =>
  `${sesionId}:${posicion}:${ejercicioId}:${numero}`;

function tieneIdDeterminista(s: Serie): boolean {
  const prefijo = `${s.sesionId}:`;
  if (s.sesionId === "" || !s.id.startsWith(prefijo)) return false;
  const m = /^(\d+):(.+):(\d+)$/.exec(s.id.slice(prefijo.length));
  return m !== null && m[2] === s.ejercicioId;
}

/** `cargaIngresada` y `unidad` dicen lo mismo que `carga` (PAR-40: se elige kg o lb y se guarda en kg). */
function cargaCoherente(s: Serie): boolean {
  if (!Number.isFinite(s.cargaIngresada) || s.cargaIngresada < 0) return false;
  if (s.unidad === "kg") {
    const pasos = s.cargaIngresada / RANGOS.pasoKg;
    return Math.abs(pasos - Math.round(pasos)) < 1e-9 && s.carga === Math.round(s.cargaIngresada * 100);
  }
  if (s.unidad === "lb") return Math.abs(s.carga - s.cargaIngresada * CENTESIMAS_POR_LB) <= 1;
  return false;
}

function validar(serie: Serie, modo: ModoCarga): void {
  if (!tieneIdDeterminista(serie)) throw new ErrorSerie("ARGFIT-D2-SERIE-ID");
  if (
    !Number.isFinite(serie.confirmadaEn) ||
    motivosInvalidos(serie, modo).length > 0 ||
    !cargaCoherente(serie) ||
    !diaValido(serie.diaLogico)
  ) {
    throw new ErrorSerie("ARGFIT-D2-SERIE-INVALIDA");
  }
}

/** Tablas de la transacción de una serie (DES-D2-02): escritura en las primeras cinco y lectura en el resto. */
const tablasSerie = (db: ArgFitDb) => [
  db.series,
  db.sesiones,
  db.bloqueos,
  db.confirmaciones,
  db.puntajesMedidos,
  db.perfil,
  db.tests,
  db.aptitud,
  db.plan,
  db.pausas,
  db.misionesDia,
  db.misiones,
];

const enCurso = (s: Sesion) => s.estado === "en curso";

/** La sesión existe; registrar o tocar series de la sesión en curso pide ser la pestaña dueña (DES-D2-03). */
async function exigirSesion(c: Contexto, id: string, nueva: boolean): Promise<Sesion | undefined> {
  const sesion = await c.db.sesiones.get(id);
  if (sesion === undefined) {
    // Editar o borrar una serie cuya sesión ya no está no pide candado; una serie nueva sí necesita su sesión.
    if (nueva) throw new ErrorSerie("ARGFIT-D2-SESION-NO-EXISTE");
    return undefined;
  }
  if (nueva && sesion.estado !== "en curso" && sesion.estado !== "cargando despues") {
    throw new ErrorSerie("ARGFIT-D2-SESION-CERRADA");
  }
  if (enCurso(sesion) && !c.candado.esDueno()) throw new ErrorCandado();
  return sesion;
}

async function leerNumero(db: ArgFitDb, clave: "maxAhora"): Promise<number> {
  const v = (await db.meta.get(clave))?.valor;
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

async function leerInicio(db: ArgFitDb): Promise<Instante | null> {
  const v = (await db.meta.get("inicio"))?.valor;
  const fecha = (v as { aviso?: { fecha?: unknown } } | undefined)?.aviso?.fecha;
  return typeof fecha === "number" && Number.isFinite(fecha) ? fecha : null;
}

/** Días hacia atrás desde el día tocado que miden las filas de ese día: 8 semanas de Fuerza y 4 de Disciplina, más la semana de arranque. */
const DIAS_PREVIOS_PUNTAJES = 63;

/**
 * Las sesiones y series que hacen falta para reescribir las filas de `desde` en adelante, leídas por índice (DES-D3-02):
 * las sesiones de la ventana (más la primera, que fija desde cuándo se miden las semanas), las series de los ejercicios
 * base de la ventana (por clave y por código del ejercicio, D133) y las series de esas sesiones. Con un año de datos no se
 * lee el resto.
 */
async function leerHechosDesde(db: ArgFitDb, desde: DiaLogico): Promise<{ sesiones: Sesion[]; series: Serie[] }> {
  const piso = sumarDias(desde, -DIAS_PREVIOS_PUNTAJES);
  const [enVentana, primera, base] = await Promise.all([
    db.sesiones.where("diaLogico").aboveOrEqual(piso).toArray(),
    db.sesiones.orderBy("diaLogico").first(),
    Promise.all(
      IDS_SERIES_BASE.map((id) =>
        db.series.where("[ejercicioId+diaLogico]").between([id, piso], [id, Dexie.maxKey], true, true).toArray(),
      ),
    ),
  ]);
  const deSesiones = await db.series
    .where("sesionId")
    .anyOf(enVentana.map((s) => s.id))
    .toArray();
  const series = new Map<string, Serie>();
  for (const s of [...base.flat(), ...deSesiones]) series.set(s.id, s);
  const sesiones =
    primera === undefined || enVentana.some((s) => s.id === primera.id) ? enVentana : [primera, ...enVentana];
  return { sesiones, series: [...series.values()] };
}

/**
 * Reescribe, dentro de la transacción en curso, los puntajes medidos de `desde` en adelante (DES-D3-02): las filas de
 * días anteriores no se tocan (P4). Fuerza siempre; Disciplina cuando cambia una sesión terminada (sus filas son
 * semanales y empiezan con la semana de `desde`). Lo comparten series y sesiones.
 */
export async function reescribirPuntajes(
  db: ArgFitDb,
  desde: DiaLogico,
  ahoraEf: Instante,
  atributos: readonly Atributo[],
): Promise<void> {
  const [{ sesiones, series }, planes, pausas, tests, perfil, inicio] = await Promise.all([
    leerHechosDesde(db, desde),
    db.plan.toArray(),
    db.pausas.toArray(),
    db.tests.toArray(),
    db.perfil.get("yo"),
    leerInicio(db),
  ]);
  const hechos: HechosPuntajes = {
    sesiones,
    series,
    planes,
    pausas,
    tests,
    perfil: { sexo: perfil?.sexo ?? "" },
    inicio,
  };
  for (const atributo of atributos) {
    const inicioDeFilas = atributo === "disciplina" ? semanaDe(inicioDeDia(desde)) : desde;
    // Las filas existentes que pueden cambiar son las de este atributo de `inicioDeFilas` en adelante: su id es
    // `atributo:día` y los días se ordenan como texto, así que salen por rango de la clave sin leer la tabla entera.
    const existentes = await db.puntajesMedidos
      .where("id")
      .between(`${atributo}:${inicioDeFilas}`, `${atributo}:\uffff`, true, true)
      .toArray();
    const { poner, borrar } = reescribirDesde(atributo, inicioDeFilas, hechos, existentes, ahoraEf);
    if (borrar.length > 0) await db.puntajesMedidos.bulkDelete(borrar);
    if (poner.length > 0) await db.puntajesMedidos.bulkPut(poner);
  }
}

/** Fuerza siempre; Disciplina solo si la sesión de la serie ya está terminada (las que están en curso no cuentan). */
export const atributosDe = (sesion: Sesion | undefined): Atributo[] =>
  sesion === undefined || sesion.estado === "completa" || sesion.estado === "incompleta"
    ? ["fuerza", "disciplina"]
    : ["fuerza"];

const terminada = (s: Sesion) => s.estado === "completa" || s.estado === "incompleta";

/**
 * D145: las sesiones vecinas de la de la serie con sus series, para cruzar el dolor por zona entre ejercicios: la última
 * terminada anterior con al menos una serie y la primera posterior con al menos una serie (la misma vecina que mira
 * `reaccionDolor`). Solo con dolor de 4 o más en una zona conocida; si no, no lee nada.
 */
async function vecinasPorZona(db: ArgFitDb, serie: Serie): Promise<{ sesiones: Sesion[]; series: Serie[] }> {
  if (serie.zonaDolor === null || serie.zonaDolor === ZONA_OTRA || !(serie.dolor >= 4))
    return { sesiones: [], series: [] };
  const todas = ordenarSesiones(await db.sesiones.toArray());
  const i = todas.findIndex((x) => x.id === serie.sesionId);
  const conSeries = async (x: Sesion) => db.series.where("sesionId").equals(x.id).toArray();
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  const anteriores = todas.filter((x, j) =>
    i >= 0 ? j < i : x.inicio < serie.confirmadaEn && x.id !== serie.sesionId,
  );
  for (const x of anteriores.reverse()) {
    if (!terminada(x)) continue;
    const propias = await conSeries(x);
    if (propias.length === 0) continue;
    sesiones.push(x);
    series.push(...propias);
    break;
  }
  for (const x of i >= 0 ? todas.slice(i + 1) : []) {
    const propias = await conSeries(x);
    if (propias.length === 0) continue;
    sesiones.push(x);
    series.push(...propias);
    break;
  }
  return { sesiones, series };
}

/**
 * Qué pasa con el ejercicio tras esta serie, con el historial de ese ejercicio y los bloqueos vigentes (PAR-34, PAR-35).
 * Lee solo lo que la regla necesita (TASK-F5-22): sin corte por dolor (`hayCorteDolor` falso) la reacción es la nula y no
 * depende de ningún dato, así que no se lee nada. Con corte: las series del ejercicio por su índice, solo las sesiones de
 * esas series, los bloqueos (la alternativa no puede estar bloqueada) y solo las confirmaciones de desbloqueo.
 */
async function reaccionDe(db: ArgFitDb, serie: Serie, ejercicios: readonly EjercicioBase[]): Promise<ReaccionDolor> {
  const sinHistorial = { sesiones: [], series: [] };
  const sinEntorno = { zonasDeclaradas: [], perfil: { lugar: "", equipo: [] }, bloqueados: [], ejercicios: [] };
  // La misma función de dominio decide: sin corte devuelve la reacción nula con cualquier historial.
  if (!hayCorteDolor(serie)) return reaccionDolor(serie, sinHistorial, sinEntorno);
  const [series, perfil, bloqueos, confirmaciones] = await Promise.all([
    db.series
      .where("[ejercicioId+diaLogico]")
      .between([serie.ejercicioId, Dexie.minKey], [serie.ejercicioId, Dexie.maxKey])
      .toArray(),
    db.perfil.get("yo"),
    db.bloqueos.toArray(),
    db.confirmaciones
      .where("[tipo+ejercicioId]")
      .between([CONFIRMACION_DESBLOQUEO, Dexie.minKey], [CONFIRMACION_DESBLOQUEO, Dexie.maxKey])
      .toArray(),
  ]);
  const ids = [...new Set([...series.map((s) => s.sesionId), serie.sesionId])].sort();
  const [delEjercicio, porZona] = await Promise.all([
    db.sesiones.bulkGet(ids).then((l) => l.filter((s): s is Sesion => s !== undefined)),
    vecinasPorZona(db, serie),
  ]);
  const sesiones = [...delEjercicio, ...porZona.sesiones.filter((x) => !ids.includes(x.id))];
  const deOtros = porZona.series.filter((x) => x.ejercicioId !== serie.ejercicioId);
  const desbloqueos = desbloqueosDe(confirmaciones);
  const bloqueados = [...new Set(bloqueos.map((b) => b.ejercicioId))].filter(
    (id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado",
  );
  return reaccionDolor(
    serie,
    { sesiones, series: [...series, ...deOtros] },
    {
      zonasDeclaradas: zonasDeclaradas(perfil?.zonasSensibles ?? []),
      perfil: { lugar: perfil?.lugar ?? "", equipo: perfil?.equipo ?? [] },
      bloqueados,
      ejercicios,
    },
  );
}

/**
 * El bloqueo usa el id de su serie y solo se agrega si no existe: su fecha es la de la primera escritura (DES-D3-04). Nunca
 * queda antes de un desbloqueo ya guardado de ese ejercicio: un desbloqueo hecho con el reloj adelantado no anula un
 * bloqueo nuevo (TST-F6-139).
 */
async function escribirBloqueo(
  db: ArgFitDb,
  serie: Serie,
  reaccion: ReaccionDolor,
  ahora: Instante,
  dolorNuevo: boolean,
): Promise<void> {
  if (!reaccion.bloquear) return;
  const existente = await db.bloqueos.get(serie.id);
  const desbloqueo = await db.confirmaciones.get(`${CONFIRMACION_DESBLOQUEO}:${serie.ejercicioId}`);
  // DES-F5-09: la serie se borró (o se corrigió), el ejercicio se desbloqueó y ahora duele de nuevo con el mismo id de
  // serie: es otro dolor, así que el bloqueo vuelve a valer desde ahora. Sin un desbloqueo en el medio no se reescribe.
  if (existente !== undefined && !(dolorNuevo && desbloqueo !== undefined && desbloqueo.fecha >= existente.fecha))
    return;
  const fecha = desbloqueo !== undefined && desbloqueo.fecha >= ahora ? desbloqueo.fecha + 1 : ahora;
  await db.bloqueos.put({ id: serie.id, ejercicioId: serie.ejercicioId, fecha });
}

/** Se registró por encima del tope semanal (REQ-F6-03): su confirmación, con id fijo y una sola vez. */
async function confirmarSobreTope(db: ArgFitDb, serie: Serie): Promise<void> {
  const id = `${serie.id}:sobre-tope`;
  if ((await db.confirmaciones.get(id)) !== undefined) return;
  await db.confirmaciones.put({
    id,
    tipo: "sobre-tope",
    ejercicioId: serie.ejercicioId,
    zona: null,
    fecha: serie.confirmadaEn,
  });
}

/**
 * Confirmar una serie. Si ya existe (doble toque, otra pestaña) no se escribe de nuevo: queda la fila de la primera
 * escritura y se devuelve con `yaExistia`. Cualquier falla aborta todo: nada a medias (REQ-F5-03, REQ-F5-13).
 */
export async function guardarSerie(c: Contexto, d: DatosSerie): Promise<ResultadoSerie> {
  validar(d.serie, d.modo);
  // La hora de confirmación no puede adelantarse a la hora real de esta escritura más de 5 minutos: así una serie no
  // empuja `meta.maxAhora` al futuro.
  if (d.serie.confirmadaEn > d.ahora + MARGEN_CONFIRMACION_MS) throw new ErrorSerie("ARGFIT-D2-SERIE-INVALIDA");
  const { db, generacion } = c;
  return conLockDeEscritura(c, () =>
    escribir(db, tablasSerie(db), { generacion, hechoEn: d.serie.confirmadaEn }, () => guardarAdentro(c, d)),
  );
}

async function guardarAdentro(c: Contexto, d: DatosSerie): Promise<ResultadoSerie> {
  const { db } = c;
  const sesion = await exigirSesion(c, d.serie.sesionId, true);
  if (sesion !== undefined && sesion.diaLogico !== d.serie.diaLogico) throw new ErrorSerie("ARGFIT-D2-SERIE-INVALIDA");
  const existente = await db.series.get(d.serie.id);
  if (existente !== undefined) {
    return { serie: existente, yaExistia: true, reaccion: await reaccionDe(db, existente, d.ejercicios) };
  }
  // Más de 12 h sin series nuevas a la hora de esta escritura: la sesión ya cuenta como cerrada (REQ-F5-04) y la serie de
  // hoy no cae en la de ayer. La cierra la revisión de abandono; acá solo se rechaza, dentro de la misma transacción.
  if (sesion !== undefined && sesion.estado === "en curso") {
    const previas = await db.series.where("sesionId").equals(sesion.id).toArray();
    if (esAbandonada(sesion, previas, d.ahora)) throw new ErrorSerie("ARGFIT-D2-SESION-CERRADA");
  }
  await db.series.put(d.serie);
  const reaccion = await reaccionDe(db, d.serie, d.ejercicios);
  await escribirBloqueo(db, d.serie, reaccion, d.ahora, true);
  if (d.sobreTope === true) await confirmarSobreTope(db, d.serie);
  const ahoraEf = horaEfectiva(d.ahora, Math.max(await leerNumero(db, "maxAhora"), d.serie.confirmadaEn));
  await reescribirPuntajes(db, d.serie.diaLogico, ahoraEf, atributosDe(sesion));
  return { serie: d.serie, yaExistia: false, reaccion };
}

/**
 * Editar una serie registrada (también en una sesión cerrada, sin pedir el candado). La serie conserva su sesión, su
 * ejercicio, su día lógico y la hora en que se confirmó. Puede sumar su bloqueo si ahora corresponde (DES-D2-01).
 */
export async function editarSerie(c: Contexto, d: DatosSerie): Promise<ResultadoSerie> {
  validar(d.serie, d.modo);
  const { db, generacion } = c;
  return conLockDeEscritura(c, () =>
    escribir(db, tablasSerie(db), { generacion }, async () => {
      const existente = await db.series.get(d.serie.id);
      if (existente === undefined) throw new ErrorSerie("ARGFIT-D2-SERIE-NO-EXISTE");
      const sesion = await exigirSesion(c, existente.sesionId, false);
      const nueva: Serie = {
        ...d.serie,
        sesionId: existente.sesionId,
        ejercicioId: existente.ejercicioId,
        diaLogico: existente.diaLogico,
        confirmadaEn: existente.confirmadaEn,
      };
      await db.series.put(nueva);
      const reaccion = await reaccionDe(db, nueva, d.ejercicios);
      await escribirBloqueo(db, nueva, reaccion, d.ahora, !hayCorteDolor(existente));
      if (d.sobreTope === true) await confirmarSobreTope(db, nueva);
      const ahoraEf = horaEfectiva(d.ahora, await leerNumero(db, "maxAhora"));
      await reescribirPuntajes(db, nueva.diaLogico, ahoraEf, atributosDe(sesion));
      // Quitar el RIR de una serie puede dejar sin sostén a "Anotá el RIR" (D32).
      await reevaluarMisionesDelDia(db, nueva.diaLogico);
      return { serie: nueva, yaExistia: true, reaccion };
    }),
  );
}

/**
 * Borrar una serie es borrar su fila: su bloqueo se queda (DES-D3-04) y los puntajes de ese día se reescriben. Una sesión
 * terminada como completa a la que ahora le faltan series del plan pasa a incompleta (REQ-F5-09): así tampoco conserva la
 * XP de una completa (REQ-F5-08).
 */
export async function borrarSerie(c: Contexto, id: string, ahora: Instante): Promise<void> {
  const { db, generacion } = c;
  await conLockDeEscritura(c, () =>
    escribir(db, tablasSerie(db), { generacion }, async () => {
      const existente = await db.series.get(id);
      if (existente === undefined) return;
      const sesion = await exigirSesion(c, existente.sesionId, false);
      await db.series.delete(id);
      const { posicion } = posicionYNumero(existente);
      const pedidas = sesion?.fotoPlan[posicion]?.series ?? 0;
      if (sesion?.tipo === "fuerza" && sesion.estado === "completa" && !existente.calentamiento) {
        const quedan = (await db.series.where("sesionId").equals(sesion.id).toArray()).filter(
          (s) => !s.calentamiento && posicionYNumero(s).posicion === posicion,
        ).length;
        if (quedan < pedidas) await db.sesiones.put({ ...sesion, estado: "incompleta" });
      }
      const ahoraEf = horaEfectiva(ahora, await leerNumero(db, "maxAhora"));
      await reescribirPuntajes(db, existente.diaLogico, ahoraEf, atributosDe(sesion));
      await reevaluarMisionesDelDia(db, existente.diaLogico);
    }),
  );
}

/**
 * La zona del dolor se agrega después de confirmar la serie, con otra escritura (DES-D2-02). D145: al confirmar la serie
 * la zona todavía no se sabía, así que acá se vuelve a mirar la regla con la zona elegida: si la sesión vecina tuvo dolor
 * de 4 o más en la misma zona (en cualquier ejercicio), el bloqueo del ejercicio se agrega en esta misma transacción, con
 * el id de la serie y la fecha de esta escritura, solo si no existe (como al confirmarla). Devuelve si la serie tiene su
 * bloqueo: con él se sugiere consultar a un profesional.
 */
export async function asignarZonaDolor(
  c: Contexto,
  id: string,
  zona: string,
  ahora: Instante = Date.now(),
): Promise<{ bloqueado: boolean }> {
  const { db, generacion } = c;
  if (zona.trim() === "") throw new ErrorSerie("ARGFIT-D2-SERIE-INVALIDA");
  return conLockDeEscritura(c, () =>
    escribir(db, tablasSerie(db), { generacion }, async () => {
      const existente = await db.series.get(id);
      if (existente === undefined) throw new ErrorSerie("ARGFIT-D2-SERIE-NO-EXISTE");
      await exigirSesion(c, existente.sesionId, false);
      const nueva: Serie = { ...existente, zonaDolor: zona };
      await db.series.put(nueva);
      // La alternativa no hace falta acá (la busca la pantalla): solo se decide el bloqueo.
      await escribirBloqueo(db, nueva, await reaccionDe(db, nueva, []), ahora, false);
      return { bloqueado: (await db.bloqueos.get(id)) !== undefined };
    }),
  );
}
