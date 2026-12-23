// REQ-F4-19 · REQ-F3-07 · REQ-F5-15 · TST-F4-054 · TST-F5-031 · TASK-F4-10 · TASK-D1-07
// Lecturas que necesita el progreso de la pantalla inicial (misiones de hoy y festejo), sin el catálogo de ejercicios
// (DES-D1-06, PAR-62): `rutinas.ts` y `tests.ts` las vuelven a exportar, así quien ya las importaba de ahí no cambia.
import type { Instante, Plan, Rutina, VersionRutina } from "../domain/tipos";
import type { ArgFitDb } from "./db";

export type RutinaVigente = {
  rutina: Rutina;
  version: VersionRutina;
  /** El plan guardado. `alternaDesde` no se guarda: se calcula acá (D156). */
  plan: Plan & { alternaDesde?: Instante };
};

/** Cuerpo completo A, B y A: el único tipo que alterna las semanas (PAR-58, DES-F4-03). */
const ID_CUERPO_COMPLETO_3 = "plantilla-T3a";

/** El plan más reciente con su versión de rutina y su rutina, o null si todavía no hay. */
export async function leerRutinaVigente(db: ArgFitDb): Promise<RutinaVigente | null> {
  const planes = await db.plan.orderBy("desde").toArray();
  const plan = planes[planes.length - 1];
  if (plan === undefined) return null;
  const version = await db.versionesRutina.get(plan.versionRutinaId);
  const rutina = version === undefined ? undefined : await db.rutinas.get(version.rutinaId);
  if (version === undefined || rutina === undefined) return null;
  if (rutina.id !== ID_CUERPO_COMPLETO_3 || version.dias.length !== 3) return { rutina, version, plan };
  // Aceptar una propuesta escribe un plan nuevo de la misma rutina: la cuenta sigue desde el primero de la seguidilla.
  const versiones = await db.versionesRutina.bulkGet(planes.map((p) => p.versionRutinaId));
  let alternaDesde = plan.desde;
  for (let i = planes.length - 1; i >= 0 && versiones[i]?.rutinaId === rutina.id; i--)
    alternaDesde = planes[i]?.desde ?? alternaDesde;
  return { rutina, version, plan: { ...plan, alternaDesde } };
}

/** La semana en que se descartó la sugerencia de re-test (`meta.retestDescartado`, DES-F3-03), o null. */
export async function leerRetestDescartado(db: ArgFitDb): Promise<string | null> {
  const v = (await db.meta.get("retestDescartado"))?.valor;
  return typeof v === "string" ? v : null;
}
