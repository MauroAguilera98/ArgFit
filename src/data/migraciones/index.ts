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

/**
 * Lee y revisa la forma de un archivo exportado (no valida cada fila: eso es de la importación, DES-D2-04).
 * Si algo está mal lanza solo `ARGFIT-D2-ARCHIVO`: ni el mensaje del parser ni el texto del archivo (datos de salud, DES-D1-05).
 */
export function leerArchivo(texto: string): ArchivoDatos {
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch {
    throw new Error("ARGFIT-D2-ARCHIVO"); // sin `cause`: el error original puede citar un pedazo del archivo
  }
  if (typeof crudo !== "object" || crudo === null || Array.isArray(crudo)) throw new Error("ARGFIT-D2-ARCHIVO");
  const a = crudo as Record<string, unknown>;
  const datos = a.datos;
  if (
    a.formato !== "argfit" ||
    typeof a.esquema !== "number" ||
    typeof datos !== "object" ||
    datos === null ||
    Array.isArray(datos)
  ) {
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
  /** Otra pestaña con la versión vieja no soltó la base: la UI pide cerrar las otras pestañas. */
  | { estado: "bloqueada"; codigo: "ARGFIT-D2-BLOQUEADA" }
  /** La base en disco es de una versión más nueva que la app (`VersionError`): hay que actualizar, no es una migración rota. */
  | { estado: "version-mas-nueva"; codigo: "ARGFIT-D2-VERSION-NUEVA" }
  | { estado: "migracion-fallida"; codigo: "ARGFIT-D2-MIGRACION"; respaldo: Dexie }
  | { estado: "ilegible"; codigo: "ARGFIT-D2-ILEGIBLE" };

const esVersionError = (e: unknown): boolean =>
  typeof e === "object" && e !== null && (e as { name?: unknown }).name === "VersionError";

/**
 * Abre la base de la app. `abrir` recibe `alBloquear`, que tiene que enganchar a `db.on("blocked", …)`: si otra pestaña
 * vieja no suelta la base, Dexie espera sin fallar, y acá se devuelve `bloqueada` en vez de quedar colgados.
 * Si la apertura falla por la migración, los datos quedaron como estaban: se abre la misma base en modo dinámico para
 * ofrecer exportarlos. Si falla por `VersionError`, es una base más nueva que la app. Solo códigos, nunca valores.
 */
export async function abrirConRespaldo<T extends Dexie>(
  abrir: (alBloquear: () => void) => Promise<T>,
  nombre: string,
): Promise<AperturaDeBase<T>> {
  let avisarBloqueo: () => void = () => undefined;
  const bloqueo = new Promise<"bloqueada">((ok) => {
    avisarBloqueo = () => ok("bloqueada");
  });
  const intento = abrir(() => avisarBloqueo());
  const primero = await Promise.race([
    intento.then(
      (db) => ({ db }) as const,
      (error: unknown) => ({ error }) as const,
    ),
    bloqueo,
  ]);
  if (primero === "bloqueada") {
    // Cuando la otra pestaña suelte la base, la apertura pendiente termina: esa conexión sobrante se cierra.
    intento.then(
      (db) => db.close(),
      () => undefined,
    );
    return { estado: "bloqueada", codigo: "ARGFIT-D2-BLOQUEADA" };
  }
  if ("db" in primero) return { estado: "ok", db: primero.db };
  if (esVersionError(primero.error)) return { estado: "version-mas-nueva", codigo: "ARGFIT-D2-VERSION-NUEVA" };
  try {
    return { estado: "migracion-fallida", codigo: "ARGFIT-D2-MIGRACION", respaldo: await abrirDinamico(nombre) };
  } catch {
    return { estado: "ilegible", codigo: "ARGFIT-D2-ILEGIBLE" };
  }
}
