// REQ-F5-03 · TST-F5-005 · TASK-F5-01
// Apoyo de los tests de pantallas (`features/`, que no importan `data/db`): abre una base nueva y aislada con
// `fake-indexeddb`, con la generación leída como al abrir la app. Solo se usa desde tests.
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";

export type BaseDePrueba = { db: ArgFitDb; generacion: number };

export async function abrirBaseDePrueba(): Promise<BaseDePrueba> {
  const db = crearDb(`argfit-prueba-${crypto.randomUUID()}`);
  await db.open();
  return { db, generacion: await leerGeneracion(db) };
}

export async function cerrarBaseDePrueba(base: BaseDePrueba): Promise<void> {
  base.db.close();
  await base.db.delete();
}
