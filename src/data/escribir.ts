// REQ-F8-08 · REQ-F9-06 · TST-F8-020 · TASK-D2-01
// Punto único de escritura de la app (DES-D2-02): toda escritura pasa por `escribir()`.
import type { Table } from "dexie";
import type { Instante } from "../domain/tiempo";
import type { ArgFitDb } from "./db";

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

/**
 * Una transacción `rw` sobre `tablas` más `meta`. Dentro de la transacción, antes de ejecutar `fn`, verifica que
 * `meta.generacion` sea la que leyó la pestaña; si no, no se ejecuta ni se guarda nada. Si `fn` falla, se aborta todo.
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
  return db.transaction("rw", [...tablas, db.meta], async () => {
    const filaGeneracion = await db.meta.get("generacion");
    const actual = filaGeneracion?.valor;
    if ((typeof actual === "number" ? actual : 0) !== opciones.generacion) throw new ErrorGeneracion();
    const filaMax = await db.meta.get("maxAhora");
    const resultado = await fn();
    // `generacion` y `maxAhora` son de `escribir()`: si `fn` los tocó (aunque sea por otro camino), se aborta todo.
    const [generacionDespues, maxDespues] = [await db.meta.get("generacion"), await db.meta.get("maxAhora")];
    if (JSON.stringify([generacionDespues, maxDespues]) !== JSON.stringify([filaGeneracion, filaMax])) {
      throw new ErrorEscritura("ARGFIT-D2-META");
    }
    if (opciones.hechoEn !== undefined) {
      const previo = (await db.meta.get("maxAhora"))?.valor;
      const maxPrevio = typeof previo === "number" && Number.isFinite(previo) ? previo : 0;
      if (opciones.hechoEn > maxPrevio) await db.meta.put({ clave: "maxAhora", valor: opciones.hechoEn });
    }
    return resultado;
  });
}
