// REQ-F9-11 · TST-F9-029 · TST-F9-030 · TST-F9-075 · TASK-F9-06 · TASK-F9-09 · DES-D3-01
// "Mi reloj estaba mal" (DES-D3-01, D93): si la app registró hechos con el reloj adelantado, `meta.maxAhora` quedó en el
// futuro y la hora efectiva no vuelve sola. Con la confirmación de la persona, `maxAhora` baja al instante del último hecho
// que no está en el futuro. No borra ni cambia ningún registro: los de fecha futura quedan como están (Mauro, opción a). El plan y las versiones de
// la rutina, que no son registros, vuelven a hoy (TASK-F9-09).
import type { ArgFitDb } from "./db";
import { leerMaxAhora } from "./db";
import { bajarMaxAhora } from "./escribir";

/** Cuánto tiene que pasar `maxAhora` a la hora del dispositivo para ofrecer la corrección: 1 día `[SUPUESTO]`, como importar. */
export const MARGEN_RELOJ_MS = 86_400_000;

/** La hora del dispositivo no sirve para corregir (no es un número finito). */
export class ErrorReloj extends Error {
  readonly codigo = "ARGFIT-D2-RELOJ";
  constructor() {
    super("ARGFIT-D2-RELOJ");
    this.name = "ErrorReloj";
  }
}

const adelantado = (maxAhora: number, ahora: number): boolean =>
  Number.isFinite(ahora) && maxAhora > ahora + MARGEN_RELOJ_MS;

/** `true` si la hora más alta que la app registró pasa a la del dispositivo por más de 1 día. Con una hora que no sirve, `false`. */
export async function relojAdelantado(db: ArgFitDb, ahora: number): Promise<boolean> {
  return adelantado(await leerMaxAhora(db), ahora);
}

/** Las filas con fecha futura, traídas a `ahora` en su orden (1 ms entre una y otra) y siempre después de las pasadas. */
function traerAHoy<T extends { id: string }>(
  filas: readonly T[],
  fecha: (fila: T) => number,
  con: (fila: T, fecha: number) => T,
  ahora: number,
): T[] {
  let ultima = filas.reduce((m, f) => (fecha(f) <= ahora ? Math.max(m, fecha(f)) : m), Number.NEGATIVE_INFINITY);
  const futuras = filas.filter((f) => fecha(f) > ahora).sort((a, b) => fecha(a) - fecha(b) || (a.id < b.id ? -1 : 1));
  return futuras.map((f, i) => {
    ultima = Math.max(ultima + 1, ahora - (futuras.length - 1 - i));
    return con(f, ultima);
  });
}

/**
 * Baja `meta.maxAhora` al instante más alto de los hechos (serie, sesión, test, misión) que no supera a `ahora`, o lo quita
 * si no hay ninguno. Devuelve `false`, sin escribir, si el reloj no está adelantado (también en un segundo toque). Todo en
 * una transacción que verifica la generación; las tablas de hechos solo se leen.
 */
export function corregirReloj(c: { db: ArgFitDb; generacion: number }, ahora: number): Promise<boolean> {
  const { db, generacion } = c;
  if (!Number.isFinite(ahora)) return Promise.reject(new ErrorReloj());
  const tablas = [db.series, db.sesiones, db.tests, db.misiones, db.plan, db.versionesRutina];
  return bajarMaxAhora(db, tablas, generacion, async () => {
    if (!adelantado(await leerMaxAhora(db), ahora)) return false;
    let ultimo: number | null = null;
    const ver = (instante: number | null) => {
      if (
        instante !== null &&
        Number.isFinite(instante) &&
        instante <= ahora &&
        (ultimo === null || instante > ultimo)
      ) {
        ultimo = instante;
      }
    };
    // Los mismos instantes de los que sale `maxAhora` al importar (`instantesDeHechos`).
    await db.series.each((x) => ver(x.confirmadaEn));
    await db.sesiones.each((x) => {
      ver(x.inicio);
      ver(x.fin);
      ver(x.creadaEn);
    });
    await db.tests.each((x) => ver(x.fecha));
    await db.misiones.each((x) => ver(x.hechaEn));
    if (ultimo === null) await db.meta.delete("maxAhora");
    else await db.meta.put({ clave: "maxAhora", valor: ultimo });
    // El plan y las versiones de la rutina no son registros de lo hecho: con la fecha en el futuro, las semanas que se
    // entrenan desde ahora figurarían sin plan (TST-F9-075). Se traen a hoy, en el mismo orden.
    await db.versionesRutina.bulkPut(
      traerAHoy(
        await db.versionesRutina.toArray(),
        (v) => v.creadaEn,
        (v, creadaEn) => ({ ...v, creadaEn }),
        ahora,
      ),
    );
    await db.plan.bulkPut(
      traerAHoy(
        await db.plan.toArray(),
        (x) => x.desde,
        (x, desde) => ({ ...x, desde }),
        ahora,
      ),
    );
    return true;
  });
}
