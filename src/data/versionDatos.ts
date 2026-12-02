// REQ-F5-15 · TST-F5-031 · TASK-F5-03
// Una "versión" de los datos de esta pestaña: sube con cada escritura en la base, la haga esta pestaña u otra. Sirve para
// reusar lo ya leído (la sesión que se retoma) solo mientras nada cambió. Sin datos de la persona: solo un contador.
import Dexie from "dexie";

let version = 0;
Dexie.on("storagemutated", () => {
  version += 1;
});

/** Número que cambia cada vez que algo se escribe en cualquier base de la app, de esta pestaña o de otra. */
export const versionDeDatos = (): number => version;
