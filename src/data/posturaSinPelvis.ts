// REQ-F3-02 · TST-F3-028 · TASK-F3-06
// Recálculo único de las filas de Postura de `puntajesMedidos` con la regla sin pelvis (D119): 3 ítems ÷ 9 en vez de 4 ÷ 12.
// Corre al abrir la app tras actualizar, una sola vez (`meta.posturaSinPelvis`). No toca `tests`: la pelvis queda guardada.
import type { Instante } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { rehacerUnaVez } from "./rehacerPuntajes";

/** Clave de `meta` que dice que las filas de Postura ya se recalcularon sin la pelvis. */
export const CLAVE_POSTURA_SIN_PELVIS = "posturaSinPelvis";

/** Reescribe todas las filas de Postura con la regla vigente, en una transacción, y deja la marca (`rehacerUnaVez`). */
export const recalcularPosturaSinPelvis = (
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
): Promise<"hecho" | "ya estaba"> => rehacerUnaVez(db, generacion, ahora, CLAVE_POSTURA_SIN_PELVIS, ["postura"]);
