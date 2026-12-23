// REQ-F2-20 · TST-F2-074 · TST-F2-077 · TASK-D3-19
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TST-F4-139 · TASK-F4-30 · TASK-D1-07
// REQ-F4-31 · TST-F4-104 · TASK-F4-23
// REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TST-F4-083 · TASK-F4-13 · DES-D4-18
// REQ-F4-19 · REQ-F4-23 · TST-F4-054 · TST-F4-055 · TST-F4-062 · TST-F4-063 · TASK-F4-10
// REQ-F4-03 · REQ-F4-07 · REQ-F4-10 · REQ-F4-08 · TST-F4-005 · TST-F4-006 · TST-F4-020 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-023 · TASK-F4-03
// Rutinas, versiones y plan (DES-D2-01, DES-F4-05). Toda escritura pasa por `escribir()`. Cada edición guarda una versión
// nueva y un plan nuevo que rige desde `ahora`: las sesiones tienen su foto del plan y el historial no cambia. También
// guarda las confirmaciones (mantener, desbloquear, sacar zona, calentamiento), que son decisiones de la persona.
import { BIBLIOTECA, nombreDe, zonasDeclaradas } from "../catalogo/biblioteca";
import {
  CONFIRMACION_CALENTAMIENTO_ACEPTADO,
  CONFIRMACION_CALENTAMIENTO_RECHAZADO,
  unirZonas,
} from "../domain/calentamiento";
import { diasPropuestos, validarDiasMovilidad } from "../domain/dias";
import { CONFIRMACION_DESBLOQUEO, desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import { CONFIRMACION_MANTENER } from "../domain/progresion/zonas";
import { armadaConValida, OBJETIVOS } from "../domain/puedeEntrenar";
import { CONFIRMACION_RECHAZADA, type Propuesta } from "../domain/recomendaciones";
import type { DiaRutina } from "../domain/rutinaPropia";
import { modoDe, NOMBRE_RUTINA_MAX, validarRutinaPropia } from "../domain/rutinaPropia";
import { inicioDeDia } from "../domain/semana";
import { diaLogico, semanaDe, sumarDias } from "../domain/tiempo";
import type {
  ArmadaCon,
  Confirmacion,
  EjercicioPropio,
  Instante,
  Plan,
  Rutina,
  Sesion,
  VersionRutina,
} from "../domain/tipos";
import { UNIDADES_CATALOGO, versionEnUnidadesVigentes } from "../domain/unidadesCatalogo";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { leerRutinaVigente } from "./lecturas";

export type EntradaGuardar = {
  rutina: Rutina;
  /** Id de la versión nueva: lo genera la pantalla al abrir el formulario (un doble toque escribe la misma fila). */
  versionId: string;
  planId: string;
  dias: DiaRutina[];
  /** Días de entrenamiento de la semana (1 = lunes … 7 = domingo), tantos como días de rutina. */
  diasSemana: number[];
  /** Días de movilidad que se conservan (REQ-F4-11); sin el campo valen los propuestos. */
  diasMovilidad?: number[];
  ahora: Instante;
  /**
   * La pantalla abrió una rutina que ya existía (`?id=`): si otra pestaña la eliminó mientras tanto, se rechaza con
   * `ARGFIT-F4-RUTINA-ELIMINADA` y no se escribe nada (sin esto se tomaría por nueva y se volvería el plan activo).
   */
  editaExistente?: boolean;
  /**
   * Aceptar una propuesta (o elegir una plantilla) pide que el plan pase a esta rutina aunque ya exista y no sea la vigente
   * (volver a un tipo de plantilla ya usado). Sin el campo, editar otra rutina no cambia el plan (REQ-F4-23).
   * `false`: guardarla sin volverla el plan activo aunque sea nueva (una rutina importada, REQ-F4-31).
   */
  activar?: boolean;
  /**
   * Ids pausados por dolor que la persona eligió dejar (rutina importada, REQ-F4-31): sus desbloqueos (REQ-F6-05) se
   * escriben en la misma transacción que la rutina, con el formato de `desbloquearEjercicio`. Si algo falla, ninguno queda.
   */
  desbloquear?: readonly string[];
  /**
   * Respuesta de la persona a "¿Querés sumar un refuerzo de postura?" (REQ-F4-36), que se escribe en la versión nueva. Sin
   * el campo (plantillas, rutinas importadas como texto) la versión queda sin elección y vale la regla anterior (REQ-F4-05).
   */
  refuerzoPostura?: boolean;
  /** El objetivo con que la app armó la plantilla (REQ-F4-39); sin el campo en una rutina propia. */
  objetivo?: string;
  /** Los minutos, el nivel y el lugar con que la app armó la plantilla (D161); sin el campo en una rutina propia. */
  armadaCon?: ArmadaCon;
};

/** El campo `refuerzoPostura` de una versión, para copiarlo tal cual a otra: ausente si no había elección (D130). */
const refuerzoDe = (v: Pick<VersionRutina, "refuerzoPostura">): Pick<VersionRutina, "refuerzoPostura"> =>
  v.refuerzoPostura === undefined ? {} : { refuerzoPostura: v.refuerzoPostura };

/** Ids con un bloqueo por dolor que ningún desbloqueo posterior levantó (REQ-F6-05). */
export async function leerBloqueados(db: ArgFitDb): Promise<string[]> {
  const [bloqueos, confirmaciones] = await Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()]);
  const desbloqueos = desbloqueosDe(confirmaciones);
  return [...new Set(bloqueos.map((b) => b.ejercicioId))].filter(
    (id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado",
  );
}

const ID_DE_BIBLIOTECA = new Set(BIBLIOTECA.map((e) => e.id));

/**
 * Guarda la rutina y su versión nueva, en una transacción; idempotente por ids. La capa de datos decide si también escribe el
 * `plan` (REQ-F4-23): si la rutina no existía todavía o es la del plan vigente, el plan nuevo rige desde ahora; si es otra
 * rutina, queda solo en `rutinas` y `versionesRutina` y el plan no cambia, aunque el cliente mande días de la semana, salvo
 * que pida `activar` (aceptar una propuesta del plan).
 * Con `editaExistente` y la rutina ya eliminada rechaza (`ARGFIT-F4-RUTINA-ELIMINADA`) sin escribir nada.
 */
export async function guardarRutina(db: ArgFitDb, generacion: number, e: EntradaGuardar): Promise<void> {
  if (!Number.isFinite(e.ahora)) throw new RangeError("ARGFIT-F4-RUTINA");
  // Solo sí o no: lo que la copia de los datos tampoco acepta no se guarda (REQ-F4-36).
  if (e.refuerzoPostura !== undefined && typeof e.refuerzoPostura !== "boolean")
    throw new RangeError("ARGFIT-F4-RUTINA");
  if (e.objetivo !== undefined && !(OBJETIVOS as readonly string[]).includes(e.objetivo))
    throw new RangeError("ARGFIT-F4-RUTINA");
  if (e.armadaCon !== undefined && !armadaConValida(e.armadaCon)) throw new RangeError("ARGFIT-F4-RUTINA");
  const tablas = [db.rutinas, db.versionesRutina, db.plan, db.ejerciciosPropios, db.bloqueos, db.confirmaciones];
  await escribir(db, tablas, { generacion, hechoEn: e.ahora }, async () => {
    // Los rangos se validan con el modo de cada ejercicio, también de los propios (por segundos van hasta 600), como al
    // empezar una rutina: por eso los propios se leen dentro de la transacción.
    const listaPropios = await db.ejerciciosPropios.toArray();
    const v = validarRutinaPropia({ nombre: e.rutina.nombre, dias: e.dias }, (id) => modoDe(id, listaPropios));
    if (!v.ok) throw new RangeError("ARGFIT-F4-RUTINA");
    const existente = await db.rutinas.get(e.rutina.id);
    if (e.editaExistente === true && existente === undefined) throw new RangeError("ARGFIT-F4-RUTINA-ELIMINADA");
    // Dentro de la transacción: todos los ids existen y ninguno está bloqueado por dolor sin un desbloqueo posterior.
    const ids = new Set(e.dias.flatMap((d) => d.ejercicios.map((x) => x.ejercicioId)));
    const propios = new Set(listaPropios.map((p) => p.id));
    if ([...ids].some((id) => !ID_DE_BIBLIOTECA.has(id) && !propios.has(id)))
      throw new RangeError("ARGFIT-F4-EJERCICIO");
    // Los desbloqueos elegidos van antes del chequeo de bloqueados: dentro de la transacción, o se guardan con la rutina
    // o no se guarda ninguno.
    // Solo se desbloquea lo que queda en la rutina.
    if ((e.desbloquear ?? []).some((id) => !ids.has(id))) throw new RangeError("ARGFIT-F4-RUTINA");
    for (const id of e.desbloquear ?? []) await db.confirmaciones.put(confirmacionDesbloqueo(id, e.ahora));
    const bloqueados = await leerBloqueados(db);
    if ([...ids].some((id) => bloqueados.includes(id))) throw new RangeError("ARGFIT-F4-BLOQUEADO");
    const conPlan = e.activar ?? (existente === undefined || (await rutinaDelPlanVigente(db)) === e.rutina.id);
    if (conPlan) {
      if (
        e.diasSemana.length !== e.dias.length ||
        new Set(e.diasSemana).size !== e.diasSemana.length ||
        e.diasSemana.some((d) => !Number.isInteger(d) || d < 1 || d > 7) ||
        (e.diasMovilidad !== undefined && !validarDiasMovilidad(e.diasMovilidad).ok)
      )
        throw new RangeError("ARGFIT-F4-RUTINA");
    }
    await db.rutinas.put(e.rutina);
    await db.versionesRutina.put({
      id: e.versionId,
      rutinaId: e.rutina.id,
      creadaEn: e.ahora,
      dias: e.dias,
      ...refuerzoDe(e),
      ...(e.objetivo === undefined ? {} : { objetivo: e.objetivo }),
      ...(e.armadaCon === undefined ? {} : { armadaCon: { ...e.armadaCon } }),
      // D143: las unidades del catálogo con que se guarda (las planchas por segundos).
      unidadesCatalogo: UNIDADES_CATALOGO,
    });
    if (!conPlan) return;
    // `plan` nuevo: conserva los días y movimientos del vigente si no se cambian; los días de semana los manda la pantalla.
    // Rige después del vigente aunque el reloj no avance (mismo criterio que `empezarRutina`); un doble toque con el mismo
    // `planId` conserva el `desde` ya guardado solo si ese plan sigue siendo el vigente: si otro plan entró después
    // (otra pestaña), lo guardado ahora tiene que regir.
    const planes = await db.plan.orderBy("desde").toArray();
    const vigente = planes[planes.length - 1];
    const desde =
      vigente === undefined ? e.ahora : vigente.id === e.planId ? vigente.desde : Math.max(e.ahora, vigente.desde + 1);
    await db.plan.put({
      id: e.planId,
      desde,
      versionRutinaId: e.versionId,
      diasSemana: [...e.diasSemana],
      ...(e.diasMovilidad === undefined ? {} : { diasMovilidad: [...e.diasMovilidad] }),
      movimientos: [],
    });
  });
}

/** Id de la rutina del plan vigente (el más reciente por `desde`), o `null` si todavía no hay plan. */
async function rutinaDelPlanVigente(db: ArgFitDb): Promise<string | null> {
  const planes = await db.plan.orderBy("desde").toArray();
  const plan = planes[planes.length - 1];
  return plan === undefined ? null : ((await db.versionesRutina.get(plan.versionRutinaId))?.rutinaId ?? null);
}

export type RutinaGuardada = { rutina: Rutina; version: VersionRutina; activa: boolean };

/**
 * Las rutinas propias guardadas con su última versión (por `creadaEn`), las más recientes primero. `activa` es la de la
 * versión del plan vigente (REQ-F4-19). Una rutina sin versiones no se lista.
 */
export async function leerRutinasPropias(db: ArgFitDb): Promise<RutinaGuardada[]> {
  const [rutinas, versiones, vigente] = await Promise.all([
    db.rutinas.toArray(),
    db.versionesRutina.toArray(),
    leerRutinaVigente(db),
  ]);
  const ultima = new Map<string, VersionRutina>();
  for (const v of versiones) {
    const previa = ultima.get(v.rutinaId);
    if (previa === undefined || v.creadaEn > previa.creadaEn || (v.creadaEn === previa.creadaEn && v.id > previa.id))
      ultima.set(v.rutinaId, v);
  }
  return rutinas
    .filter((r) => r.origen === "propia")
    .flatMap((rutina) => {
      const version = ultima.get(rutina.id);
      return version === undefined ? [] : [{ rutina, version, activa: vigente?.rutina.id === rutina.id }];
    })
    .sort((a, b) => b.version.creadaEn - a.version.creadaEn || (a.rutina.id < b.rutina.id ? -1 : 1));
}

export type EntradaEmpezar = { rutinaId: string; planId: string; versionId: string; ahora: Instante };

/** Estados de una sesión de fuerza de hoy que impiden empezar otra rutina hasta mañana (REQ-F4-16). */
const ESTADOS_DE_HOY: readonly Sesion["estado"][] = ["en curso", "cargando despues", "completa"];

/**
 * "Empezar" una rutina propia guardada (REQ-F4-19): copia su última versión como versión nueva (los mismos días y ejercicios,
 * `creadaEn` de ahora, así sus rangos rigen la progresión desde ese momento) y escribe un `plan` nuevo con los días propuestos
 * para esa cantidad, sin días de movilidad ni movimientos. No toca sesiones. Idempotente por `planId` y no escribe nada si la
 * rutina ya es la del plan vigente. Revalida la rutina (REQ-F4-03, de 1 a 6 días) y que sus ejercicios existan; con una sesión
 * de fuerza de hoy en curso, cargando después o completa se rechaza (`ARGFIT-F4-SESION-HOY`). Los bloqueados por dolor no la
 * frenan: la sesión de hoy los cambia por una alternativa (REQ-F4-08).
 */
export async function empezarRutina(db: ArgFitDb, generacion: number, e: EntradaEmpezar): Promise<void> {
  if (e.planId.trim() === "" || e.versionId.trim() === "" || !Number.isFinite(e.ahora))
    throw new RangeError("ARGFIT-F4-RUTINA");
  const tablas = [db.rutinas, db.versionesRutina, db.plan, db.ejerciciosPropios, db.sesiones];
  await escribir(db, tablas, { generacion, hechoEn: e.ahora }, async () => {
    if ((await db.plan.get(e.planId)) !== undefined) return;
    if ((await rutinaDelPlanVigente(db)) === e.rutinaId) return;
    const rutina = await db.rutinas.get(e.rutinaId);
    if (rutina === undefined || rutina.origen !== "propia") throw new RangeError("ARGFIT-F4-RUTINA");
    const versiones = (await db.versionesRutina.where("rutinaId").equals(e.rutinaId).toArray()).sort(
      (a, b) => a.creadaEn - b.creadaEn || (a.id < b.id ? -1 : 1),
    );
    const guardada = versiones[versiones.length - 1];
    if (guardada === undefined) throw new RangeError("ARGFIT-F4-RUTINA");
    // D143 (REQ-F2-20): la copia sale en las unidades vigentes y lleva la marca, aunque la lectura no haya pasado por el
    // hook (una versión de antes con planchas en reps nunca se marca con sus reps).
    const ultima = versionEnUnidadesVigentes(guardada);
    const propios = await db.ejerciciosPropios.toArray();
    const valida = validarRutinaPropia({ nombre: rutina.nombre, dias: ultima.dias }, (id) => modoDe(id, propios));
    if (!valida.ok) throw new RangeError("ARGFIT-F4-RUTINA");
    if (ejerciciosFaltantes(ultima, propios).length > 0) throw new RangeError("ARGFIT-F4-EJERCICIO");
    const hoy = await db.sesiones
      .where("[tipo+diaLogico]")
      .equals(["fuerza", diaLogico(e.ahora)])
      .toArray();
    if (hoy.some((s) => ESTADOS_DE_HOY.includes(s.estado))) throw new RangeError("ARGFIT-F4-SESION-HOY");
    // Versión y plan rigen después de lo que ya hay, aunque el reloj no avance entre dos escrituras.
    const planes = await db.plan.orderBy("desde").toArray();
    const vigente = planes[planes.length - 1];
    const creadaEn = Math.max(e.ahora, ultima.creadaEn + 1);
    await db.versionesRutina.put({
      id: e.versionId,
      rutinaId: e.rutinaId,
      creadaEn,
      dias: ultima.dias.map((d) => ({ ...d, ejercicios: d.ejercicios.map((x) => ({ ...x })) })),
      // Es la misma rutina: conserva su respuesta al refuerzo de postura (REQ-F4-36).
      ...refuerzoDe(ultima),
      // D143: `ultima` está en las unidades vigentes: la versión nueva lleva la marca.
      unidadesCatalogo: UNIDADES_CATALOGO,
    });
    await db.plan.put({
      id: e.planId,
      desde: vigente === undefined ? creadaEn : Math.max(creadaEn, vigente.desde + 1),
      versionRutinaId: e.versionId,
      diasSemana: diasPropuestos(ultima.dias.length),
      movimientos: [],
    });
  });
}

/** La última versión de una rutina (por `creadaEn`; si empatan, el id mayor, como `leerRutinasPropias`), o undefined. */
async function ultimaVersion(db: ArgFitDb, rutinaId: string): Promise<VersionRutina | undefined> {
  const versiones = (await db.versionesRutina.where("rutinaId").equals(rutinaId).toArray()).sort(
    (a, b) => a.creadaEn - b.creadaEn || (a.id < b.id ? -1 : 1),
  );
  return versiones[versiones.length - 1];
}

export const SUFIJO_COPIA = " (copia)";

/**
 * "<nombre> (copia)" (REQ-F4-25). `[SUPUESTO]` Si no entra en NOMBRE_RUTINA_MAX, se acorta el nombre de origen (no el
 * sufijo): así la copia siempre se puede editar, guardar y empezar.
 */
export function nombreDeCopia(nombre: string): string {
  const base = nombre
    .trim()
    .slice(0, NOMBRE_RUTINA_MAX - SUFIJO_COPIA.length)
    .trimEnd();
  return `${base}${SUFIJO_COPIA}`;
}

export type EntradaDuplicar = {
  rutinaId: string;
  /** Ids de la rutina y la versión nuevas: los genera quien llama al tocar (un doble toque escribe la misma fila). */
  nuevaRutinaId: string;
  versionId: string;
  ahora: Instante;
};

/**
 * "Duplicar" una rutina propia (REQ-F4-25, DES-D4-18): una rutina nueva con el nombre "<nombre> (copia)" y una versión
 * nueva con los mismos días y ejercicios que la última versión de la original. No escribe `plan`: la copia no es el plan
 * activo. No toca sesiones, series, bloqueos ni confirmaciones. Idempotente por `nuevaRutinaId`. Devuelve el nombre de la copia.
 */
export async function duplicarRutina(db: ArgFitDb, generacion: number, e: EntradaDuplicar): Promise<string> {
  if (
    e.nuevaRutinaId.trim() === "" ||
    e.versionId.trim() === "" ||
    e.nuevaRutinaId === e.rutinaId ||
    !Number.isFinite(e.ahora)
  )
    throw new RangeError("ARGFIT-F4-RUTINA");
  return escribir(db, [db.rutinas, db.versionesRutina], { generacion, hechoEn: e.ahora }, async () => {
    const ya = await db.rutinas.get(e.nuevaRutinaId);
    if (ya !== undefined) return ya.nombre;
    const rutina = await db.rutinas.get(e.rutinaId);
    if (rutina === undefined || rutina.origen !== "propia") throw new RangeError("ARGFIT-F4-RUTINA");
    const guardada = await ultimaVersion(db, e.rutinaId);
    if (guardada === undefined) throw new RangeError("ARGFIT-F4-RUTINA");
    // D143 (REQ-F2-20): la copia sale en las unidades vigentes, como se lee el original.
    const ultima = versionEnUnidadesVigentes(guardada);
    if ((await db.versionesRutina.get(e.versionId)) !== undefined) throw new RangeError("ARGFIT-F4-RUTINA");
    const nombre = nombreDeCopia(rutina.nombre);
    await db.rutinas.put({ id: e.nuevaRutinaId, nombre, origen: "propia" });
    await db.versionesRutina.put({
      id: e.versionId,
      rutinaId: e.nuevaRutinaId,
      creadaEn: e.ahora,
      dias: ultima.dias.map((d) => ({ ...d, ejercicios: d.ejercicios.map((x) => ({ ...x })) })),
      // La copia conserva la respuesta al refuerzo de postura de la original (REQ-F4-36).
      ...refuerzoDe(ultima),
      // D143: conserva la marca de unidades. Sin ella se leía como de antes: la Copenhague de 10 a 15 s pasaba a 20 a 45.
      unidadesCatalogo: UNIDADES_CATALOGO,
    });
    return nombre;
  });
}

/**
 * ¿El plan rigió algún lunes a las 04:00? Es lo que lee la semana cumplida para contar las sesiones planificadas
 * (`planificadasDe`): un plan así es historia (racha, Disciplina, XP y logros) y no se borra. Con otro plan del mismo
 * `desde`, cuál rige depende del orden: se lo trata como usado.
 */
function rigioUnLunes(plan: Plan, planes: readonly Plan[]): boolean {
  if (planes.some((p) => p.id !== plan.id && p.desde === plan.desde)) return true;
  const siguiente = planes.filter((p) => p.desde > plan.desde).reduce((m, p) => Math.min(m, p.desde), Infinity);
  const semana = semanaDe(plan.desde);
  const lunes = inicioDeDia(semana);
  const primerLunes = lunes >= plan.desde ? lunes : inicioDeDia(sumarDias(semana, 7));
  return primerLunes < siguiente;
}

/**
 * "Eliminar" una rutina propia que no es el plan activo (REQ-F4-25, DES-D4-18). Con la rutina del plan activo rechaza
 * (`ARGFIT-F4-RUTINA-ACTIVA`) y no escribe nada. Quita la fila de `rutinas` y los planes de esa rutina que nunca rigieron
 * un lunes (los que sí, cuentan para la semana cumplida y quedan). Deja sus `versionesRutina`: las sesiones y los planes
 * que quedan las nombran. No toca sesiones, series, bloqueos, confirmaciones ni el plan activo. Una rutina que ya no
 * existe no escribe nada (un doble toque no falla); con `exigirExistente` (la pantalla, que ya evita el doble toque) se
 * rechaza con `ARGFIT-F4-RUTINA-ELIMINADA`, para decir que otra pestaña ya la había eliminado.
 */
export async function eliminarRutina(
  db: ArgFitDb,
  generacion: number,
  rutinaId: string,
  opciones: { exigirExistente?: boolean } = {},
): Promise<void> {
  if (rutinaId.trim() === "") throw new RangeError("ARGFIT-F4-RUTINA");
  await escribir(db, [db.rutinas, db.versionesRutina, db.plan], { generacion }, async () => {
    const rutina = await db.rutinas.get(rutinaId);
    if (rutina === undefined) {
      if (opciones.exigirExistente === true) throw new RangeError("ARGFIT-F4-RUTINA-ELIMINADA");
      return;
    }
    if (rutina.origen !== "propia") throw new RangeError("ARGFIT-F4-RUTINA");
    if ((await rutinaDelPlanVigente(db)) === rutinaId) throw new RangeError("ARGFIT-F4-RUTINA-ACTIVA");
    const versiones = new Set(await db.versionesRutina.where("rutinaId").equals(rutinaId).primaryKeys());
    const planes = await db.plan.toArray();
    const sinUso = planes.filter((p) => versiones.has(p.versionRutinaId) && !rigioUnLunes(p, planes)).map((p) => p.id);
    if (sinUso.length > 0) await db.plan.bulkDelete(sinUso);
    await db.rutinas.delete(rutinaId);
  });
}

/** Ids de la versión que ya no existen (ni en la biblioteca ni entre los propios). */
function ejerciciosFaltantes(version: VersionRutina, propios: readonly Pick<EjercicioPropio, "id">[]): string[] {
  const hay = new Set(propios.map((p) => p.id));
  const ids = version.dias.flatMap((d) => d.ejercicios.map((x) => x.ejercicioId));
  return [...new Set(ids)].filter((id) => !ID_DE_BIBLIOTECA.has(id) && !hay.has(id));
}

export const TEXTO_PROPIO_FALTANTE = "un ejercicio propio que ya no está";

/**
 * Los ejercicios de la última versión de la rutina que ya no existen, por su nombre (el de un retirado de la biblioteca) o
 * "un ejercicio propio que ya no está": para decir qué falta cuando `empezarRutina` rechaza con `ARGFIT-F4-EJERCICIO`.
 */
export async function nombresFaltantes(db: ArgFitDb, rutinaId: string): Promise<string[]> {
  const versiones = (await db.versionesRutina.where("rutinaId").equals(rutinaId).toArray()).sort(
    (a, b) => a.creadaEn - b.creadaEn || (a.id < b.id ? -1 : 1),
  );
  const ultima = versiones[versiones.length - 1];
  if (ultima === undefined) return [];
  return ejerciciosFaltantes(ultima, await db.ejerciciosPropios.toArray()).map(
    (id) => nombreDe(id) ?? TEXTO_PROPIO_FALTANTE,
  );
}

// `leerRutinaVigente` vive en `lecturas.ts`, sin el catálogo, porque la usa la pantalla inicial (TASK-D1-07).
export { leerRutinaVigente, type RutinaVigente } from "./lecturas";

/** Guarda los movimientos de sesión dentro de la semana en la fila del plan (REQ-F4-10). */
export async function guardarMovimientos(
  db: ArgFitDb,
  generacion: number,
  planId: string,
  movimientos: Plan["movimientos"],
): Promise<void> {
  const fechaValida = (d: string) => {
    const [a, m, dd] = d.split("-").map(Number);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const f = new Date(Date.UTC(a ?? 0, (m ?? 1) - 1, dd ?? 1));
    return f.getUTCFullYear() === a && f.getUTCMonth() === (m ?? 1) - 1 && f.getUTCDate() === dd;
  };
  if (movimientos.some((m) => !fechaValida(m.de) || !fechaValida(m.a))) throw new RangeError("ARGFIT-F4-PLAN");
  await escribir(db, [db.plan], { generacion }, async () => {
    const plan = await db.plan.get(planId);
    if (plan === undefined) throw new Error("ARGFIT-F4-PLAN");
    await db.plan.put({ ...plan, movimientos: movimientos.map((m) => ({ ...m })) });
  });
}

/** Cambia los días de entrenamiento de la semana (REQ-F4-10) sin tocar la versión de rutina: uno por sesión, en cualquier orden (D152). */
export async function guardarDiasSemana(
  db: ArgFitDb,
  generacion: number,
  planId: string,
  diasSemana: number[],
): Promise<void> {
  if (new Set(diasSemana).size !== diasSemana.length || diasSemana.some((d) => !Number.isInteger(d) || d < 1 || d > 7))
    throw new RangeError("ARGFIT-F4-RUTINA");
  await escribir(db, [db.plan, db.versionesRutina], { generacion }, async () => {
    const plan = await db.plan.get(planId);
    if (plan === undefined) throw new Error("ARGFIT-F4-PLAN");
    if (diasSemana.length !== (await db.versionesRutina.get(plan.versionRutinaId))?.dias.length)
      throw new RangeError("ARGFIT-F4-RUTINA");
    await db.plan.put({ ...plan, diasSemana: [...diasSemana], movimientos: [] });
  });
}

/** Elige los días de movilidad y postura (REQ-F4-11, D61); pueden repetir los de fuerza. Solo cambia ese campo. */
export async function guardarDiasMovilidad(
  db: ArgFitDb,
  generacion: number,
  planId: string,
  diasMovilidad: number[],
): Promise<void> {
  if (!validarDiasMovilidad(diasMovilidad).ok) throw new RangeError("ARGFIT-F4-RUTINA");
  await escribir(db, [db.plan], { generacion }, async () => {
    const plan = await db.plan.get(planId);
    if (plan === undefined) throw new Error("ARGFIT-F4-PLAN");
    await db.plan.put({ ...plan, diasMovilidad: [...diasMovilidad] });
  });
}

/** Una decisión de la persona (id determinista: repetirla no duplica). */
export async function guardarConfirmacion(db: ArgFitDb, generacion: number, c: Confirmacion): Promise<void> {
  if (c.id.trim() === "" || !Number.isFinite(c.fecha)) throw new RangeError("ARGFIT-F4-CONFIRMACION");
  await escribir(db, [db.confirmaciones], { generacion }, async () => {
    await db.confirmaciones.put(c);
  });
}

/** Id determinista de una decisión: la misma decisión repetida es la misma fila (no se duplica). */
const decision = (db: ArgFitDb, generacion: number, id: string, c: Omit<Confirmacion, "id">) =>
  guardarConfirmacion(db, generacion, { id, ...c });

/**
 * Rechazar una propuesta, en una sola escritura: si cambia un ejercicio por carga alta es la decisión de mantenerlo (con
 * topes estrictos, REQ-F6-09); el calentamiento guarda sus zonas; el resto guarda el id de la propuesta.
 */
export function rechazarPropuesta(
  db: ArgFitDb,
  generacion: number,
  p: Propuesta,
  zonasSensibles: readonly string[],
  fecha: Instante,
): Promise<void> {
  if (p.tipo === "calentamiento")
    return decision(db, generacion, `${CONFIRMACION_CALENTAMIENTO_RECHAZADO}:${unirZonas(p.a)}`, {
      tipo: CONFIRMACION_CALENTAMIENTO_RECHAZADO,
      ejercicioId: "",
      zona: unirZonas(p.a),
      fecha,
    });
  if (p.tipo === "cambiar-ejercicio" && p.motivo === "carga-alta")
    return decision(db, generacion, `${CONFIRMACION_MANTENER}:${p.de}`, {
      tipo: CONFIRMACION_MANTENER,
      ejercicioId: p.de,
      zona: zonasDeclaradas(zonasSensibles)[0] ?? null,
      fecha,
    });
  return decision(db, generacion, `${CONFIRMACION_RECHAZADA}:${p.id}`, {
    tipo: CONFIRMACION_RECHAZADA,
    ejercicioId: p.id,
    zona: null,
    fecha,
  });
}

/** El calentamiento aceptado: las zonas nuevas rigen desde `fecha` (la última aceptada manda). */
export function aceptarCalentamiento(
  db: ArgFitDb,
  generacion: number,
  zonas: readonly string[],
  fecha: Instante,
): Promise<void> {
  return decision(db, generacion, `${CONFIRMACION_CALENTAMIENTO_ACEPTADO}:${unirZonas(zonas)}`, {
    tipo: CONFIRMACION_CALENTAMIENTO_ACEPTADO,
    ejercicioId: "",
    zona: unirZonas(zonas),
    fecha,
  });
}

/** La confirmación de desbloqueo de un ejercicio, con id determinista (la misma decisión repetida es la misma fila). */
const confirmacionDesbloqueo = (ejercicioId: string, fecha: Instante): Confirmacion => ({
  id: `${CONFIRMACION_DESBLOQUEO}:${ejercicioId}`,
  tipo: CONFIRMACION_DESBLOQUEO,
  ejercicioId,
  zona: null,
  fecha,
});

/** La persona confirmó desbloquear un ejercicio (REQ-F6-05): arranca con carga menor y topes estrictos. */
export function desbloquearEjercicio(
  db: ArgFitDb,
  generacion: number,
  ejercicioId: string,
  fecha: Instante,
): Promise<void> {
  return guardarConfirmacion(db, generacion, confirmacionDesbloqueo(ejercicioId, fecha));
}
