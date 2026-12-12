// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TST-F10-046 · TST-F10-047 · TASK-D2-07
// Lectura de hechos con caché (DES-D1-07): `leerHechos` lee el historial entero; acá se guarda el resultado por base y
// generación, y se descarta solo cuando una transacción escribe en una tabla que `leerHechos` lee (o en las claves de `meta`
// que lee). Las pantallas montadas a la vez comparten la misma lectura. Dexie avisa de cada escritura con `storagemutated`
// al completarse la transacción, también las de otra pestaña (las reenvía por `BroadcastChannel`, DES-D2-03).
import Dexie, { RangeSet, rangesOverlap } from "dexie";
import type { NombreTabla } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { type Hechos, leerHechos } from "./progreso";

/** Tablas que lee `leerHechos`. Un test controla que sean exactamente estas. */
export const TABLAS_DE_HECHOS = [
  "sesiones",
  "series",
  "misiones",
  "plan",
  "pausas",
  "puntajesMedidos",
  "tests",
  "meta",
] as const satisfies readonly NombreTabla[];

/** De `meta`, las claves que lee `leerHechos` (`maxAhora` y `descargas`) más la generación (borrar todo e importar). */
export const CLAVES_META_DE_HECHOS = ["maxAhora", "descargas", "generacion"] as const;

const TABLAS = new Set<string>(TABLAS_DE_HECHOS);
const RANGOS_META = CLAVES_META_DE_HECHOS.map((clave) => new RangeSet(clave));

/** Lo que Dexie manda con `storagemutated`: por `idb://<base>/<tabla>/<índice>`, el rango de claves tocadas. */
type PartesTocadas = Record<string, unknown>;

/** Si la escritura avisada toca algo que `leerHechos` lee de la base `nombre`. Ante la duda, sí. */
export function tocaHechos(nombre: string, partes: PartesTocadas): boolean {
  // `all`: Dexie no sabe qué cambió (la página volvió de la caché del navegador).
  if (partes.all !== undefined && partes.all !== null && partes.all !== false) return true;
  const prefijo = `idb://${nombre}/`;
  for (const [clave, rango] of Object.entries(partes)) {
    if (!clave.startsWith(prefijo)) continue;
    const [tabla, indice] = clave.slice(prefijo.length).split("/");
    if (tabla === undefined || !TABLAS.has(tabla)) continue;
    if (tabla !== "meta") return true;
    // En `meta` solo cuentan las claves de los hechos; el rango de la clave primaria es el índice "".
    if (indice !== "") continue;
    if (typeof rango !== "object" || rango === null) return true;
    try {
      if (RANGOS_META.some((r) => rangesOverlap(rango as RangeSet, r))) return true;
    } catch {
      return true;
    }
  }
  return false;
}

type Entrada = {
  generacion: number;
  /** Sube con cada escritura que toca los hechos. */
  version: number;
  valor: { version: number; hechos: Hechos } | null;
  leyendo: { version: number; promesa: Promise<Hechos> } | null;
  oyentes: Set<() => void>;
};

const entradas = new WeakMap<ArgFitDb, Entrada>();

function invalidar(e: Entrada): void {
  e.version += 1;
  e.valor = null;
  e.leyendo = null;
  for (const oyente of [...e.oyentes]) oyente();
}

function entradaDe(db: ArgFitDb, generacion: number): Entrada {
  const previa = entradas.get(db);
  if (previa !== undefined) {
    // Otra generación (borrar todo o importar): nada de lo leído antes sirve.
    if (previa.generacion !== generacion) {
      previa.generacion = generacion;
      invalidar(previa);
    }
    return previa;
  }
  const e: Entrada = { generacion, version: 0, valor: null, leyendo: null, oyentes: new Set() };
  entradas.set(db, e);
  // La escucha no se quita nunca: `borrarTodo` cierra la instancia de la base y la vuelve a abrir, y lo que estaba suscripto
  // tiene que seguir enterándose. Como `Dexie.on("storagemutated")` es global y esta función retiene `db` y la entrada, ni la
  // instancia ni lo leído se liberan mientras dure la página (el `WeakMap` no llega a soltarlas). Alcanza porque hay una sola
  // instancia por pestaña; cada base nueva (en los tests, una por test) suma una escucha más.
  const alEscribir = (partes: PartesTocadas) => {
    if (tocaHechos(db.name, partes)) invalidar(e);
  };
  Dexie.on("storagemutated", alEscribir);
  return e;
}

/**
 * `leerHechos(db)` con caché: devuelve lo leído si nada que lo afecte se escribió desde entonces. Si hay una lectura en
 * vuelo para la versión actual, la comparte. Una lectura que termina después de una escritura que la afecta no se guarda,
 * y una que falla tampoco.
 */
export function leerHechosConCache(db: ArgFitDb, generacion: number): Promise<Hechos> {
  const e = entradaDe(db, generacion);
  if (e.valor !== null && e.valor.version === e.version) return Promise.resolve(e.valor.hechos);
  if (e.leyendo !== null && e.leyendo.version === e.version) return e.leyendo.promesa;
  const version = e.version;
  const promesa = leerHechos(db).then(
    (hechos) => {
      if (e.version === version) e.valor = { version, hechos };
      if (e.leyendo?.promesa === promesa) e.leyendo = null;
      return hechos;
    },
    (error: unknown) => {
      if (e.leyendo?.promesa === promesa) e.leyendo = null;
      throw error;
    },
  );
  e.leyendo = { version, promesa };
  return promesa;
}

/** Lo que ya está leído y sigue valiendo, sin leer; `undefined` si no hay. */
export function hechosEnCache(db: ArgFitDb, generacion: number): Hechos | undefined {
  const e = entradas.get(db);
  if (e === undefined || e.generacion !== generacion || e.valor === null || e.valor.version !== e.version)
    return undefined;
  return e.valor.hechos;
}

/** `oyente` se llama cada vez que lo leído deja de valer. Devuelve cómo dejar de escuchar. */
export function alCambiarHechos(db: ArgFitDb, generacion: number, oyente: () => void): () => void {
  const e = entradaDe(db, generacion);
  e.oyentes.add(oyente);
  return () => {
    e.oyentes.delete(oyente);
  };
}
