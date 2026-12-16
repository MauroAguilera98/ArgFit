// REQ-F8-08 · REQ-F9-06 · REQ-F5-13 · REQ-F9-02 · REQ-F9-03 · TST-F8-020 · TST-F5-027 · TST-F9-006 · TASK-D2-01 · TASK-D2-02 · TASK-D2-04 · REQ-F9-11 · TASK-F9-06
// Punto único de escritura de la app (DES-D2-02): toda escritura pasa por `escribir()`.
import type { Table } from "dexie";
import type { Instante } from "../domain/tiempo";
import type { ArgFitDb } from "./db";
import { ESQUEMA_ACTUAL } from "./migraciones";

/** La generación cambió desde que la pestaña la leyó (importar o borrar todo en otra pestaña): no se guardó nada. */
export class ErrorGeneracion extends Error {
  readonly codigo = "ARGFIT-D2-GENERACION" as const;
  constructor() {
    // Solo un código: los datos de salud no van a los mensajes de error (DES-D1-05).
    super("ARGFIT-D2-GENERACION");
    this.name = "ErrorGeneracion";
  }
}

/** Uso indebido de `escribir()`: `hechoEn` no finito, o un `fn` que tocó `meta.generacion` o `meta.maxAhora`. */
export class ErrorEscritura extends Error {
  readonly codigo: "ARGFIT-D2-HECHO" | "ARGFIT-D2-META";
  constructor(codigo: "ARGFIT-D2-HECHO" | "ARGFIT-D2-META") {
    super(codigo);
    this.name = "ErrorEscritura";
    this.codigo = codigo;
  }
}

/**
 * El dispositivo no pudo guardar (REQ-F5-13): sin espacio, o base cerrada (por una actualización o por importar o borrar
 * desde otra pestaña). La transacción se abortó entera. Solo un código: sin datos de salud.
 */
export class ErrorGuardado extends Error {
  readonly codigo: "ARGFIT-D2-SIN-ESPACIO" | "ARGFIT-D2-BASE-CERRADA";
  constructor(codigo: "ARGFIT-D2-SIN-ESPACIO" | "ARGFIT-D2-BASE-CERRADA") {
    super(codigo);
    this.name = "ErrorGuardado";
    this.codigo = codigo;
  }
}

const nombreDe = (e: unknown): string =>
  typeof e === "object" && e !== null && typeof (e as { name?: unknown }).name === "string"
    ? (e as { name: string }).name
    : "";
const internoDe = (e: unknown): unknown =>
  typeof e === "object" && e !== null ? (e as { inner?: unknown }).inner : undefined;

/** Nombres con que los navegadores dicen "sin espacio": el estándar, el de Safari viejo y el de Firefox viejo. */
const NOMBRES_SIN_ESPACIO = new Set(["QuotaExceededError", "QUOTA_EXCEEDED_ERR", "NS_ERROR_DOM_QUOTA_REACHED"]);
/** Hasta dónde se busca dentro de una falla envuelta (Dexie envuelve en `inner`, `failures` y a veces `cause`). */
const NIVELES_SIN_ESPACIO = 5;

/**
 * ¿La falla es porque el dispositivo se quedó sin espacio (REQ-F5-13, DES-D2-02)? Mira el error y lo que lleva adentro
 * (`inner`, `cause` y `failures`), hasta 5 niveles y sin repetir: Dexie puede envolver la `QuotaExceededError` de
 * IndexedDB en un `AbortError`, un `BulkError` o los dos. Nunca mira el texto del mensaje.
 */
export function esSinEspacio(e: unknown): boolean {
  const vistos = new Set<unknown>();
  let nivel: unknown[] = [e];
  for (let n = 0; n <= NIVELES_SIN_ESPACIO && nivel.length > 0; n++) {
    const siguiente: unknown[] = [];
    for (const x of nivel) {
      if (typeof x !== "object" || x === null || vistos.has(x)) continue;
      vistos.add(x);
      if (x instanceof ErrorGuardado) {
        if (x.codigo === "ARGFIT-D2-SIN-ESPACIO") return true;
        continue;
      }
      if (NOMBRES_SIN_ESPACIO.has(nombreDe(x))) return true;
      if (typeof DOMException !== "undefined" && x instanceof DOMException && x.code === 22) return true;
      const r = x as { inner?: unknown; cause?: unknown; failures?: unknown };
      siguiente.push(r.inner, r.cause);
      if (Array.isArray(r.failures)) siguiente.push(...r.failures);
      else if (typeof r.failures === "object" && r.failures !== null) siguiente.push(...Object.values(r.failures));
    }
    nivel = siguiente;
  }
  return false;
}

/** Convierte las fallas de almacenamiento en `ErrorGuardado`; cualquier otro error pasa tal cual. */
export function traducirFalla(e: unknown): unknown {
  if (e instanceof ErrorGuardado) return e;
  if (esSinEspacio(e)) return new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO");
  const nombres = [nombreDe(e), nombreDe(internoDe(e))];
  if (nombres.some((n) => n === "DatabaseClosedError" || n === "InvalidStateError" || n === "BlockedError")) {
    return new ErrorGuardado("ARGFIT-D2-BASE-CERRADA");
  }
  return e;
}

export type OpcionesEscritura = {
  /** La `meta.generacion` que la pestaña leyó al abrir. */
  generacion: number;
  /**
   * Instante del hecho que se escribe (serie, sesión, test, misión). Si viene, `meta.maxAhora` sube a
   * `máx(actual, hechoEn)` en la misma transacción; atrasar el reloj nunca lo baja. Sin él, no se toca.
   * [SUPUESTO] DES-D2-07 dice "al abrir y en cada escritura" y DES-D3-01 (más nuevo) dice "solo con hechos": se sigue D3-01.
   */
  hechoEn?: Instante;
};

type Reglas = {
  /** Importar y borrar todo pueden cambiar `meta.generacion` y `meta.maxAhora`; las demás escrituras, nunca. */
  puedeCambiarMeta: boolean;
};

const esEnteroSeguro = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);
const numeroDe = (fila: { valor: unknown } | undefined): number => {
  const v = fila?.valor;
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
};

/**
 * Transacción común: verifica la generación que leyó la pestaña, ejecuta `fn` y revisa `meta`. Interna a `src/data/`:
 * `escribir()` la usa con `puedeCambiarMeta: false`; solo `reemplazarTodo` y `vaciarTodo` la usan de otra forma.
 */
function transaccion<T>(
  db: ArgFitDb,
  tablas: readonly Table[],
  generacion: number,
  reglas: Reglas,
  fn: () => Promise<T>,
  hechoEn?: Instante,
  despues?: (antes: { generacion: number; maxAhora: number }) => Promise<void>,
): Promise<T> {
  const conMeta = tablas.includes(db.meta) ? tablas : [...tablas, db.meta];
  return db
    .transaction("rw", [...conMeta], async () => {
      const filaGeneracion = await db.meta.get("generacion");
      const actual = filaGeneracion?.valor;
      if ((typeof actual === "number" ? actual : 0) !== generacion) throw new ErrorGeneracion();
      const filaMax = await db.meta.get("maxAhora");
      const resultado = await fn();
      const [generacionDespues, maxDespues] = [await db.meta.get("generacion"), await db.meta.get("maxAhora")];
      if (!reglas.puedeCambiarMeta) {
        // `generacion` y `maxAhora` son de `escribir()`: si `fn` los tocó (aunque sea por otro camino), se aborta todo.
        if (JSON.stringify([generacionDespues, maxDespues]) !== JSON.stringify([filaGeneracion, filaMax])) {
          throw new ErrorEscritura("ARGFIT-D2-META");
        }
      } else if (despues !== undefined) {
        await despues({ generacion, maxAhora: numeroDe(filaMax) });
      }
      if (hechoEn !== undefined) {
        const maxPrevio = numeroDe(await db.meta.get("maxAhora"));
        if (hechoEn > maxPrevio) await db.meta.put({ clave: "maxAhora", valor: hechoEn });
      }
      return resultado;
    })
    .catch((e: unknown) => {
      throw traducirFalla(e);
    });
}

/**
 * Una transacción `rw` sobre `tablas` más `meta`. Dentro de la transacción, antes de ejecutar `fn`, verifica que
 * `meta.generacion` sea la que leyó la pestaña; si no, no se ejecuta ni se guarda nada. Si `fn` falla, se aborta todo.
 * `fn` no puede tocar `meta.generacion` ni `meta.maxAhora`.
 */
export function escribir<T>(
  db: ArgFitDb,
  tablas: readonly Table[],
  opciones: OpcionesEscritura,
  fn: () => Promise<T>,
): Promise<T> {
  if (opciones.hechoEn !== undefined && !Number.isFinite(opciones.hechoEn)) {
    return Promise.reject(new ErrorEscritura("ARGFIT-D2-HECHO"));
  }
  return transaccion(db, tablas, opciones.generacion, { puedeCambiarMeta: false }, fn, opciones.hechoEn);
}

/**
 * Importar (DES-D2-04): `fn` vacía y carga todas las tablas, `meta` incluida. Se aborta todo si la generación no sube a un
 * entero seguro o si `maxAhora` baja. Interna a `src/data/`: ninguna feature puede pisar `generacion` ni `maxAhora`.
 */
export function reemplazarTodo<T>(db: ArgFitDb, generacion: number, fn: () => Promise<T>): Promise<T> {
  return transaccion(db, db.tables, generacion, { puedeCambiarMeta: true }, fn, undefined, async (antes) => {
    const nueva = (await db.meta.get("generacion"))?.valor;
    const max = (await db.meta.get("maxAhora"))?.valor;
    const maxValido = max === undefined || (typeof max === "number" && Number.isFinite(max) && max >= antes.maxAhora);
    if (!esEnteroSeguro(nueva) || nueva <= antes.generacion || !maxValido) throw new ErrorEscritura("ARGFIT-D2-META");
  });
}

/**
 * "Mi reloj estaba mal" (DES-D3-01, REQ-F9-11): la única escritura que puede bajar `meta.maxAhora`. Se aborta todo si
 * `fn` cambió la generación, o si `maxAhora` quedó en algo que no es un número finito o subió. Interna a `src/data/`.
 */
export function bajarMaxAhora<T>(
  db: ArgFitDb,
  tablas: readonly Table[],
  generacion: number,
  fn: () => Promise<T>,
): Promise<T> {
  return transaccion(db, tablas, generacion, { puedeCambiarMeta: true }, fn, undefined, async (antes) => {
    const fila = await db.meta.get("maxAhora");
    const generacionDespues = (await db.meta.get("generacion"))?.valor;
    const maxValido =
      fila === undefined ||
      (typeof fila.valor === "number" && Number.isFinite(fila.valor) && fila.valor <= antes.maxAhora);
    if ((typeof generacionDespues === "number" ? generacionDespues : 0) !== antes.generacion || !maxValido) {
      throw new ErrorEscritura("ARGFIT-D2-META");
    }
  });
}

/**
 * Borrar todo (DES-D2-04): en una transacción vacía todas las tablas y deja solo `esquema` y la generación siguiente
 * (`máx(actual + 1, minima)`), que devuelve. `maxAhora` se descarta: no queda ningún hecho. Interna a `src/data/`.
 */
export async function vaciarTodo(db: ArgFitDb, generacion: number, minima = 0): Promise<number> {
  const siguiente = Math.max(generacion + 1, minima);
  if (!esEnteroSeguro(siguiente)) throw new ErrorEscritura("ARGFIT-D2-META");
  await transaccion(db, db.tables, generacion, { puedeCambiarMeta: true }, async () => {
    for (const tabla of db.tables) await tabla.clear();
    await db.meta.bulkAdd([
      { clave: "esquema", valor: ESQUEMA_ACTUAL },
      { clave: "generacion", valor: siguiente },
    ]);
  });
  return siguiente;
}
