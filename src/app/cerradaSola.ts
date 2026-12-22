// REQ-F5-04 · TST-F5-147 · TST-F5-148 · TASK-F5-30 · DES-F5-10
// Una sesión con más de 12 h sin series se cierra y se avisa al abrir la app, en cualquier pantalla. Sin esto quedaba en curso
// hasta que la persona entraba a ella: sin su XP y sin dejar pasar las actualizaciones (DES-D1-04). Las pantallas de la sesión
// ya hacen su propia revisión, con su aviso.
import { entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import type { Instante } from "../domain/tipos";

/** El aviso de una sesión que se cerró sola por abandono, en fuerza, en movilidad y al abrir. */
export const AVISO_CERRADA_SOLA =
  "La sesión anterior quedó 12 horas sin tocar, así que la cerramos como incompleta. Lo que anotaste quedó guardado.";

/** `true` si cerró una. Sin una sesión en curso solo cuenta: no escribe ni baja el código de las sesiones. */
export async function cerrarAbandonadaAlAbrir(
  base: { db: ArgFitDb; generacion: number },
  ruta: string,
  ahora: Instante,
): Promise<boolean> {
  if (ruta.startsWith("/sesion")) return false;
  if ((await base.db.sesiones.where("estado").equals("en curso").count()) === 0) return false;
  const { revisarAbandonada } = await import("../data/sesiones");
  const { locks } = entornoDelNavegador();
  return (await revisarAbandonada({ ...base, candado: { esDueno: () => false }, locks }, ahora)) !== null;
}
