// REQ-F4-19 · REQ-F4-23 · TST-F4-054 · TST-F4-055 · TST-F4-062 · TST-F4-063 · TASK-F4-10
// REQ-F4-03 · REQ-F4-07 · REQ-F4-10 · REQ-F4-08 · TST-F4-005 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-023 · TASK-F4-03
// Rutinas, versiones y plan (DES-D2-01, DES-F4-05). Toda escritura pasa por `escribir()`. Cada edición guarda una versión
// nueva y un plan nuevo que rige desde `ahora`: las sesiones tienen su foto del plan y el historial no cambia. También
// guarda las confirmaciones (mantener, desbloquear, sacar zona, calentamiento), que son decisiones de la persona.
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import {
  CONFIRMACION_CALENTAMIENTO_ACEPTADO,
  CONFIRMACION_CALENTAMIENTO_RECHAZADO,
  unirZonas,
} from "../domain/calentamiento";
import { diasPropuestos, validarDiasMovilidad } from "../domain/dias";
import { CONFIRMACION_DESBLOQUEO, desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import { CONFIRMACION_MANTENER } from "../domain/progresion/zonas";
import { CONFIRMACION_RECHAZADA, type Propuesta } from "../domain/recomendaciones";
import type { DiaRutina } from "../domain/rutinaPropia";
import { validarRutinaPropia } from "../domain/rutinaPropia";
import type { Confirmacion, Instante, Plan, Rutina, VersionRutina } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";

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
   * Editar una rutina que no es el plan activo (REQ-F4-23): guarda solo `rutinas` y `versionesRutina`, sin `plan` nuevo. Con
   * esto `planId`, `diasSemana` y `diasMovilidad` no se usan ni se validan. Las demás validaciones siguen iguales.
   */
  sinPlan?: boolean;
};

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
 * Guarda la rutina, su versión nueva y el plan que rige desde ahora, en una transacción. Idempotente por ids. */
export async function guardarRutina(db: ArgFitDb, generacion: number, e: EntradaGuardar): Promise<void> {
  const v = validarRutinaPropia({ nombre: e.rutina.nombre, dias: e.dias });
  const conPlan = e.sinPlan !== true;
  if (!v.ok || (conPlan && e.diasSemana.length !== e.dias.length) || !Number.isFinite(e.ahora))
    throw new RangeError("ARGFIT-F4-RUTINA");
  if (
    conPlan &&
    (new Set(e.diasSemana).size !== e.diasSemana.length ||
      e.diasSemana.some((d) => !Number.isInteger(d) || d < 1 || d > 7))
  )
    throw new RangeError("ARGFIT-F4-RUTINA");
  if (conPlan && e.diasMovilidad !== undefined && !validarDiasMovilidad(e.diasMovilidad).ok)
    throw new RangeError("ARGFIT-F4-RUTINA");
  const tablas = [db.rutinas, db.versionesRutina, db.plan, db.ejerciciosPropios, db.bloqueos, db.confirmaciones];
  await escribir(db, tablas, { generacion }, async () => {
    // Dentro de la transacción: todos los ids existen y ninguno está bloqueado por dolor sin un desbloqueo posterior.
    const ids = new Set(e.dias.flatMap((d) => d.ejercicios.map((x) => x.ejercicioId)));
    const propios = new Set((await db.ejerciciosPropios.toArray()).map((p) => p.id));
    if ([...ids].some((id) => !ID_DE_BIBLIOTECA.has(id) && !propios.has(id)))
      throw new RangeError("ARGFIT-F4-EJERCICIO");
    const bloqueados = await leerBloqueados(db);
    if ([...ids].some((id) => bloqueados.includes(id))) throw new RangeError("ARGFIT-F4-BLOQUEADO");
    await db.rutinas.put(e.rutina);
    await db.versionesRutina.put({ id: e.versionId, rutinaId: e.rutina.id, creadaEn: e.ahora, dias: e.dias });
    if (!conPlan) return;
    // `plan` nuevo: conserva los días y movimientos del vigente si no se cambian; los días de semana los manda la pantalla.
    await db.plan.put({
      id: e.planId,
      desde: e.ahora,
      versionRutinaId: e.versionId,
      diasSemana: [...e.diasSemana],
      ...(e.diasMovilidad === undefined ? {} : { diasMovilidad: [...e.diasMovilidad] }),
      movimientos: [],
    });
  });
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

export type EntradaEmpezar = { rutinaId: string; planId: string; ahora: Instante };

/**
 * "Empezar" una rutina propia guardada (REQ-F4-19): escribe un `plan` nuevo con su última versión y los días propuestos para
 * esa cantidad, sin días de movilidad ni movimientos. No crea versiones ni toca sesiones. Idempotente: el `planId` lo genera la
 * pantalla al tocar y repetirlo no escribe nada. [SUPUESTO] No revisa los bloqueos por dolor: la sesión de hoy ya cambia o saca
 * lo bloqueado (REQ-F4-08); sí exige que la rutina y sus ejercicios existan.
 */
export async function empezarRutina(db: ArgFitDb, generacion: number, e: EntradaEmpezar): Promise<void> {
  if (e.planId.trim() === "" || !Number.isFinite(e.ahora)) throw new RangeError("ARGFIT-F4-RUTINA");
  await escribir(db, [db.rutinas, db.versionesRutina, db.plan, db.ejerciciosPropios], { generacion }, async () => {
    if ((await db.plan.get(e.planId)) !== undefined) return;
    const rutina = await db.rutinas.get(e.rutinaId);
    if (rutina === undefined || rutina.origen !== "propia") throw new RangeError("ARGFIT-F4-RUTINA");
    const versiones = (await db.versionesRutina.where("rutinaId").equals(e.rutinaId).toArray()).sort(
      (a, b) => a.creadaEn - b.creadaEn || (a.id < b.id ? -1 : 1),
    );
    const version = versiones[versiones.length - 1];
    if (version === undefined) throw new RangeError("ARGFIT-F4-RUTINA");
    const propios = new Set((await db.ejerciciosPropios.toArray()).map((p) => p.id));
    const ids = version.dias.flatMap((d) => d.ejercicios.map((x) => x.ejercicioId));
    if (ids.some((id) => !ID_DE_BIBLIOTECA.has(id) && !propios.has(id))) throw new RangeError("ARGFIT-F4-EJERCICIO");
    // El plan nuevo rige después del vigente, aunque el reloj no avance entre dos escrituras.
    const planes = await db.plan.orderBy("desde").toArray();
    const ultimo = planes[planes.length - 1];
    await db.plan.put({
      id: e.planId,
      desde: ultimo === undefined ? e.ahora : Math.max(e.ahora, ultimo.desde + 1),
      versionRutinaId: version.id,
      diasSemana: diasPropuestos(version.dias.length),
      movimientos: [],
    });
  });
}

export type RutinaVigente = { rutina: Rutina; version: VersionRutina; plan: Plan };

/** El plan más reciente con su versión de rutina y su rutina, o null si todavía no hay. */
export async function leerRutinaVigente(db: ArgFitDb): Promise<RutinaVigente | null> {
  const planes = await db.plan.orderBy("desde").toArray();
  const plan = planes[planes.length - 1];
  if (plan === undefined) return null;
  const version = await db.versionesRutina.get(plan.versionRutinaId);
  const rutina = version === undefined ? undefined : await db.rutinas.get(version.rutinaId);
  return version === undefined || rutina === undefined ? null : { rutina, version, plan };
}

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

/** Cambia los días de entrenamiento de la semana (REQ-F4-10) sin tocar la versión de rutina. */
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
    if (diasSemana.some((d, i) => i > 0 && d <= (diasSemana[i - 1] ?? 0))) throw new RangeError("ARGFIT-F4-RUTINA");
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

/** La persona confirmó desbloquear un ejercicio (REQ-F6-05): arranca con carga menor y topes estrictos. */
export function desbloquearEjercicio(
  db: ArgFitDb,
  generacion: number,
  ejercicioId: string,
  fecha: Instante,
): Promise<void> {
  return decision(db, generacion, `${CONFIRMACION_DESBLOQUEO}:${ejercicioId}`, {
    tipo: CONFIRMACION_DESBLOQUEO,
    ejercicioId,
    zona: null,
    fecha,
  });
}
