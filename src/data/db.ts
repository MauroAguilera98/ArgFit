// REQ-F2-20 · TST-F2-074 · TASK-D3-19
// REQ-F9-15 · TST-F9-070 · TASK-D2-10
// REQ-F8-08 · REQ-F9-06 · TST-F8-019 · TST-F8-020 · TST-F9-014 · TASK-D2-01 · TASK-D2-03 · REQ-F1-17 · TST-F1-059 · TST-F1-060 · TASK-F1-08
// Esquema de IndexedDB (DES-D2-01). Todas las tablas, con la clave y los índices del diseño. Las versiones 2 (DES-D2-08)
// y 3 (DES-D2-11) declaran las mismas tablas, claves e índices y corren `migrarAe2` y `migrarAe3`.
import Dexie, { type Table } from "dexie";
import type { FilasPorTabla, NombreTabla } from "../domain/tipos";
import { versionEnUnidadesVigentes } from "../domain/unidadesCatalogo";
import { ESQUEMA_ACTUAL, migrarAe2, migrarAe3, migrarDentroDelUpgrade } from "./migraciones";

export const NOMBRE_BASE = "argfit";

/**
 * Clave e índices de cada tabla en la versión 1. La primera entrada es la clave; los índices con corchetes son compuestos.
 * Ninguno es único: p. ej. puede haber varias confirmaciones del mismo tipo y ejercicio (DES-D2-01).
 * Tipado por tabla: sumar una tabla a `FilasPorTabla` obliga a declararla acá.
 */
export const ESQUEMA_V1: { readonly [T in NombreTabla]: string } = {
  meta: "clave",
  perfil: "id",
  aptitud: "id, fecha",
  confirmaciones: "id, [tipo+ejercicioId], fecha",
  bloqueos: "id, ejercicioId, fecha",
  ejerciciosPropios: "id",
  ajustesEjercicio: "ejercicioId",
  rutinas: "id",
  versionesRutina: "id, rutinaId",
  plan: "id, desde",
  sesiones: "id, diaLogico, estado, [tipo+diaLogico]",
  series: "id, sesionId, [ejercicioId+diaLogico]",
  tests: "id, [tipo+fecha]",
  misionesDia: "diaLogico",
  misiones: "id",
  puntajesMedidos: "id, [atributo+fecha]",
  pausas: "id, semanaDesde",
};

type TablaDe<T extends NombreTabla> = Table<FilasPorTabla[T], string>;

export class ArgFitDb extends Dexie {
  // Dexie crea estas propiedades al declarar el esquema; `declare` evita que la clase las pise con `undefined`.
  declare meta: TablaDe<"meta">;
  declare perfil: TablaDe<"perfil">;
  declare aptitud: TablaDe<"aptitud">;
  declare confirmaciones: TablaDe<"confirmaciones">;
  declare bloqueos: TablaDe<"bloqueos">;
  declare ejerciciosPropios: TablaDe<"ejerciciosPropios">;
  declare ajustesEjercicio: TablaDe<"ajustesEjercicio">;
  declare rutinas: TablaDe<"rutinas">;
  declare versionesRutina: TablaDe<"versionesRutina">;
  declare plan: TablaDe<"plan">;
  declare sesiones: TablaDe<"sesiones">;
  declare series: TablaDe<"series">;
  declare tests: TablaDe<"tests">;
  declare misionesDia: TablaDe<"misionesDia">;
  declare misiones: TablaDe<"misiones">;
  declare puntajesMedidos: TablaDe<"puntajesMedidos">;
  declare pausas: TablaDe<"pausas">;

  /**
   * Generación con la que nace una base nueva. 0 en una instalación nueva; `borrarTodo` la sube por encima de la de la base
   * que borra, así una base recién borrada nunca coincide con la generación que una pestaña vieja todavía recuerda.
   */
  generacionAlCrear = 0;

  constructor(nombre: string) {
    super(nombre);
    // Cada versión nueva suma acá su `this.version(N).stores(…).upgrade(…)` con su `migrarAeN` (DES-D2-05).
    this.version(1).stores({ ...ESQUEMA_V1 });
    // Versión 2 (DES-D2-08): mismo esquema de tablas; el upgrade separa codo y muñeca y suma los campos nuevos del perfil.
    // Corre dentro de la transacción `versionchange`: si falla, la base queda en la versión 1, intacta (REQ-F9-06).
    this.version(2)
      .stores({ ...ESQUEMA_V1 })
      .upgrade((tx) => migrarDentroDelUpgrade(tx, migrarAe2));
    // Versión 3 (DES-D2-11, D146): mismo esquema de tablas; el upgrade cambia la edad del perfil por la marca de mayor de
    // edad y el motivo de cada pausa por su código. Si falla, la base queda en la versión 2, intacta (REQ-F9-06).
    this.version(3)
      .stores({ ...ESQUEMA_V1 })
      .upgrade((tx) => migrarDentroDelUpgrade(tx, migrarAe3));
    // D143 (REQ-F2-20): una versión de rutina guardada antes de que las planchas pasaran a segundos se lee con el rango
    // por defecto en segundos en esas planchas. Lo guardado no se toca (sin migración): cada lectura la pone al día.
    // Dexie llama al hook también con `undefined` cuando `get` no encuentra la fila: queda `undefined`.
    this.versionesRutina.hook("reading", (fila?: FilasPorTabla["versionesRutina"]) =>
      fila === undefined ? fila : versionEnUnidadesVigentes(fila),
    );
    // Base nueva: esquema actual y generación 0 (la generación sube al importar o borrar todo, DES-D2-03). Dexie no corre
    // los upgrades al crear una base: nace directo con la última versión.
    this.on("populate", (tx) => {
      tx.table("meta").bulkAdd([
        { clave: "esquema", valor: ESQUEMA_ACTUAL },
        { clave: "generacion", valor: this.generacionAlCrear },
      ]);
    });
  }
}

/**
 * Abre la base de la app y compara `meta.esquema` con la versión del código. Dexie abre sin error una base más nueva que la
 * declarada, así que se la trata acá como `VersionError`: `abrirConRespaldo` la devuelve como "versión más nueva" y la app
 * pide actualizar en vez de escribir con un esquema viejo (REQ-F9-06). Va como `abrir` de `abrirConRespaldo`.
 */
export async function abrirBase(db: ArgFitDb): Promise<ArgFitDb> {
  await db.open();
  const esquema = (await db.meta.get("esquema"))?.valor;
  if (typeof esquema === "number" && esquema > ESQUEMA_ACTUAL) {
    db.close();
    throw Object.assign(new Error("ARGFIT-D2-VERSION-NUEVA"), { name: "VersionError" });
  }
  return db;
}

export function crearDb(nombre: string = NOMBRE_BASE): ArgFitDb {
  return new ArgFitDb(nombre);
}

/**
 * Otra pestaña abrió la base con una versión más nueva (`versionchange`, DES-D1-04): esta cierra su conexión
 * para no escribir con el esquema viejo y avisa a la UI para que pida recargar (REQ-F9-06, TST-F9-015).
 */
export function alCambiarVersion(db: ArgFitDb, aviso: () => void): void {
  db.on("versionchange", () => {
    db.close();
    aviso();
    return false; // el cierre ya se hizo acá; que Dexie no lo repita
  });
}

async function leerNumeroDeMeta(db: ArgFitDb, clave: "generacion" | "maxAhora"): Promise<number> {
  const valor = (await db.meta.get(clave))?.valor;
  return typeof valor === "number" && Number.isFinite(valor) ? valor : 0;
}

/** `meta.generacion`: sube al importar o borrar todo; 0 si todavía no hay fila. */
export const leerGeneracion = (db: ArgFitDb): Promise<number> => leerNumeroDeMeta(db, "generacion");

/** `meta.maxAhora`: el instante más alto de un hecho escrito; 0 si todavía no hay ninguno. */
export const leerMaxAhora = (db: ArgFitDb): Promise<number> => leerNumeroDeMeta(db, "maxAhora");
