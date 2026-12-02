// REQ-F9-06 · TST-F9-013 · TST-F9-014 · TST-F9-015 · TASK-D2-06
// Migraciones del esquema (DES-D2-05). Cada versión nueva suma su `migrarAeN` pura y su fixture `fixtures/e<N>.json`.
import Dexie, { type Transaction } from "dexie";

/** Esquema vigente. Subirlo exige: su `migrarAeN` en `MIGRACIONES`, su `db.version(N)` en `db.ts` y su fixture. */
export const ESQUEMA_ACTUAL = 1;

/**
 * Datos de un archivo exportado: una lista de filas por tabla, con la forma de **esa** versión del esquema.
 * [SUPUESTO] Se tipa suelto porque cada `migrarAeN` recibe la forma de la versión N−1, que ya no es la del tipo actual.
 */
export type DatosPorTabla = Record<string, unknown[]>;

/** El archivo exportado (DES-D2-04). `calculado` se ignora al migrar y al importar. */
export type ArchivoDatos = {
  formato: "argfit";
  esquema: number;
  exportadoEn: string;
  versionApp: string;
  datos: DatosPorTabla;
};

/** `migrarAeN`: datos de la versión N−1 → datos de la versión N. Pura: sin Dexie, sin reloj, sin tocar la entrada. */
export type Migracion = (datos: DatosPorTabla) => DatosPorTabla;

/** `MIGRACIONES[N]` lleva de N−1 a N. La versión 1 es el punto de partida: no tiene migración. */
export const MIGRACIONES: Readonly<Record<number, Migracion>> = {};

/** Encadena las migraciones de `desde` a `hasta` (la importación y el upgrade usan esta misma cadena). */
export function migrarHasta(
  datos: DatosPorTabla,
  desde: number,
  hasta: number = ESQUEMA_ACTUAL,
  migraciones: Readonly<Record<number, Migracion>> = MIGRACIONES,
): DatosPorTabla {
  if (desde > hasta) throw new Error("ARGFIT-D2-ESQUEMA-NUEVO");
  let actual = datos;
  for (let n = desde + 1; n <= hasta; n++) {
    const paso = migraciones[n];
    if (paso === undefined) throw new Error("ARGFIT-D2-FALTA-MIGRACION");
    actual = paso(actual);
  }
  return actual;
}

/** Lee y revisa la forma de un archivo exportado (no valida cada fila: eso es de la importación, DES-D2-04). */
export function leerArchivo(texto: string): ArchivoDatos {
  const crudo: unknown = JSON.parse(texto);
  if (typeof crudo !== "object" || crudo === null) throw new Error("ARGFIT-D2-ARCHIVO");
  const a = crudo as Record<string, unknown>;
  const datos = a.datos;
  if (a.formato !== "argfit" || typeof a.esquema !== "number" || typeof datos !== "object" || datos === null) {
    throw new Error("ARGFIT-D2-ARCHIVO");
  }
  for (const filas of Object.values(datos)) if (!Array.isArray(filas)) throw new Error("ARGFIT-D2-ARCHIVO");
  return {
    formato: "argfit",
    esquema: a.esquema,
    exportadoEn: typeof a.exportadoEn === "string" ? a.exportadoEn : "",
    versionApp: typeof a.versionApp === "string" ? a.versionApp : "",
    datos: datos as DatosPorTabla,
  };
}

/**
 * Para usar dentro de `db.version(N).stores(…).upgrade((tx) => migrarDentroDelUpgrade(tx, MIGRACIONES[N]))`.
 * Lee todas las tablas, aplica la migración y reescribe las que cambiaron. Corre dentro de la transacción
 * `versionchange`: si algo falla, IndexedDB la aborta entera y la base queda en la versión anterior (REQ-F9-06).
 */
export async function migrarDentroDelUpgrade(tx: Transaction, migracion: Migracion): Promise<void> {
  const antes: DatosPorTabla = {};
  for (const nombre of tx.storeNames) antes[nombre] = await tx.table(nombre).toArray();
  const despues = migracion(antes);
  for (const nombre of Object.keys(despues)) {
    if (!tx.storeNames.includes(nombre)) throw new Error("ARGFIT-D2-TABLA-DESCONOCIDA");
  }
  for (const nombre of tx.storeNames) {
    const filas = despues[nombre];
    if (filas === undefined || filas === antes[nombre]) continue; // sin cambios: no se reescribe
    const tabla = tx.table(nombre);
    await tabla.clear();
    await tabla.bulkAdd(filas);
  }
}

/**
 * Modo dinámico: abre la base que ya existe **sin declarar versiones**, con el esquema que tenga en disco.
 * Sirve para leer y exportar los datos tal como estaban si una migración falla (REQ-F9-06). No crea la base.
 */
export async function abrirDinamico(nombre: string): Promise<Dexie> {
  const db = new Dexie(nombre);
  await db.open();
  return db;
}

/** Lectura de todas las tablas en una sola transacción de solo lectura (foto consistente). */
export async function leerTodoDinamico(db: Dexie): Promise<DatosPorTabla> {
  return db.transaction("r", db.tables, async () => {
    const datos: DatosPorTabla = {};
    for (const tabla of db.tables) datos[tabla.name] = await tabla.toArray();
    return datos;
  });
}

export type AperturaDeBase<T extends Dexie> =
  | { estado: "ok"; db: T }
  | { estado: "migracion-fallida"; codigo: "ARGFIT-D2-MIGRACION"; respaldo: Dexie }
  | { estado: "ilegible"; codigo: "ARGFIT-D2-ILEGIBLE" };

/**
 * Abre la base de la app. Si la apertura (la migración) falla, los datos quedaron como estaban: se abre la misma base
 * en modo dinámico para ofrecer exportarlos y la UI muestra el aviso. Solo códigos, nunca valores (DES-D1-05).
 */
export async function abrirConRespaldo<T extends Dexie>(
  abrir: () => Promise<T>,
  nombre: string,
): Promise<AperturaDeBase<T>> {
  try {
    return { estado: "ok", db: await abrir() };
  } catch {
    try {
      return { estado: "migracion-fallida", codigo: "ARGFIT-D2-MIGRACION", respaldo: await abrirDinamico(nombre) };
    } catch {
      return { estado: "ilegible", codigo: "ARGFIT-D2-ILEGIBLE" };
    }
  }
}
