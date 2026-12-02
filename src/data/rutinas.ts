// REQ-F4-03 · REQ-F4-07 · REQ-F4-10 · REQ-F4-08 · TST-F4-005 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-023 · TASK-F4-03
// Rutinas, versiones y plan (DES-D2-01, DES-F4-05). Toda escritura pasa por `escribir()`. Cada edición guarda una versión
// nueva y un plan nuevo que rige desde `ahora`: las sesiones tienen su foto del plan y el historial no cambia. También
// guarda las confirmaciones (mantener, desbloquear, sacar zona, calentamiento), que son decisiones de la persona.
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
  ahora: Instante;
};

/** Guarda la rutina, su versión nueva y el plan que rige desde ahora, en una transacción. Idempotente por ids. */
export async function guardarRutina(db: ArgFitDb, generacion: number, e: EntradaGuardar): Promise<void> {
  const v = validarRutinaPropia({ nombre: e.rutina.nombre, dias: e.dias });
  if (!v.ok || e.diasSemana.length !== e.dias.length || !Number.isFinite(e.ahora))
    throw new RangeError("ARGFIT-F4-RUTINA");
  if (
    new Set(e.diasSemana).size !== e.diasSemana.length ||
    e.diasSemana.some((d) => !Number.isInteger(d) || d < 1 || d > 7)
  )
    throw new RangeError("ARGFIT-F4-RUTINA");
  await escribir(db, [db.rutinas, db.versionesRutina, db.plan], { generacion }, async () => {
    await db.rutinas.put(e.rutina);
    await db.versionesRutina.put({ id: e.versionId, rutinaId: e.rutina.id, creadaEn: e.ahora, dias: e.dias });
    // `plan` nuevo: conserva los días y movimientos del vigente si no se cambian; los días de semana los manda la pantalla.
    await db.plan.put({
      id: e.planId,
      desde: e.ahora,
      versionRutinaId: e.versionId,
      diasSemana: [...e.diasSemana],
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
  await escribir(db, [db.plan], { generacion }, async () => {
    const plan = await db.plan.get(planId);
    if (plan === undefined) throw new Error("ARGFIT-F4-PLAN");
    if (diasSemana.length !== (await db.versionesRutina.get(plan.versionRutinaId))?.dias.length)
      throw new RangeError("ARGFIT-F4-RUTINA");
    await db.plan.put({ ...plan, diasSemana: [...diasSemana], movimientos: [] });
  });
}

/** Una decisión de la persona (id determinista: repetirla no duplica). */
export async function guardarConfirmacion(db: ArgFitDb, generacion: number, c: Confirmacion): Promise<void> {
  if (c.id.trim() === "" || !Number.isFinite(c.fecha)) throw new RangeError("ARGFIT-F4-CONFIRMACION");
  await escribir(db, [db.confirmaciones], { generacion }, async () => {
    await db.confirmaciones.put(c);
  });
}
