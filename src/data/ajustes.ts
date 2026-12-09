// REQ-F2-06 · REQ-F2-07 · TST-F2-012 · TST-F2-013 · TST-F2-014 · TST-F2-016 · TASK-F2-03 · TASK-D1-06
// Paso y carga mínima del equipo, y ejercicios propios (DES-F2-04). Toda escritura pasa por `escribir()`.
// Las reglas de F6 solo usan `pasoDe` y `cargaMinimaDe` (vía `ejercicioCarga`); lo guardado vale más que la ficha.
import { ZONAS_CARGA } from "../catalogo/biblioteca";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import type {
  AjusteEjercicio,
  Centesimas,
  Ejercicio,
  EjercicioBase,
  EjercicioCarga,
  EjercicioPropio,
} from "../domain/tipos";
import { RANGOS } from "../domain/validacion";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";

/** REQ-F2-06: el paso va de 0,25 a 5 kg, de a 0,25. */
export const PASO_MIN = 25;
export const PASO_MAX = 500;
export const MENSAJE_PASO = "El salto de peso va de 0,25 a 5 kg, de a 0,25.";
export const MENSAJE_CARGA_MINIMA = "El peso más liviano va de 0 a 500 kg, de a 0,25.";

export type Validacion = { ok: true; centesimas: Centesimas } | { ok: false; motivo: string };

const enCentesimas = (kg: number) => Math.round(kg * 100);

/** Texto escrito por la persona a kg: acepta coma o punto; todo lo que no es un número simple da null. */
export function parsearKg(texto: string): number | null {
  const t = texto.trim();
  if (!/^\d+([.,]\d+)?$/.test(t)) return null;
  return Number(t.replace(",", "."));
}

export function validarPaso(kg: number | null): Validacion {
  if (kg === null || !Number.isFinite(kg)) return { ok: false, motivo: MENSAJE_PASO };
  const c = enCentesimas(kg);
  if (c < PASO_MIN || c > PASO_MAX || c % 25 !== 0 || Math.abs(kg * 100 - c) > 1e-6)
    return { ok: false, motivo: MENSAJE_PASO };
  return { ok: true, centesimas: c };
}

export function validarCargaMinima(kg: number | null): Validacion {
  if (kg === null || !Number.isFinite(kg)) return { ok: false, motivo: MENSAJE_CARGA_MINIMA };
  const c = enCentesimas(kg);
  if (c < 0 || c > RANGOS.cargaMax || c % 25 !== 0 || Math.abs(kg * 100 - c) > 1e-6) {
    return { ok: false, motivo: MENSAJE_CARGA_MINIMA };
  }
  return { ok: true, centesimas: c };
}

/** Paso en centésimas de kg: el ajuste de la persona y, si no hay, el de la ficha. 0 si el ejercicio no lleva kg. */
export function pasoDe(ejercicio: Pick<Ejercicio, "paso">, ajuste?: Pick<AjusteEjercicio, "paso"> | null): Centesimas {
  if (typeof ejercicio.paso !== "number") return 0;
  return ajuste?.paso ?? ejercicio.paso;
}

export function cargaMinimaDe(
  ejercicio: Pick<Ejercicio, "paso" | "cargaMinima">,
  ajuste?: Pick<AjusteEjercicio, "cargaMinima"> | null,
): Centesimas {
  if (typeof ejercicio.paso !== "number") return 0;
  return ajuste?.cargaMinima ?? ejercicio.cargaMinima;
}

/**
 * Lo que las reglas de carga (D3) necesitan de un ejercicio, con el paso y la carga mínima del equipo ya resueltos.
 * [SUPUESTO] `estandar` (PAR-25) no está en la ficha de la biblioteca: queda en null y la primera vez usa la carga mínima.
 */
export function ejercicioCarga(
  ejercicio: EjercicioBase,
  ajuste?: Pick<AjusteEjercicio, "paso" | "cargaMinima"> | null,
  estandar: number | null = null,
): EjercicioCarga {
  return {
    id: ejercicio.id,
    patron: ejercicio.patron,
    modo: typeof ejercicio.paso === "number" ? "kg" : ejercicio.paso,
    paso: pasoDe(ejercicio, ajuste),
    cargaMinima: cargaMinimaDe(ejercicio, ajuste),
    cargaAltaPara: ejercicio.cargaAltaPara,
    estandar,
  };
}

export const leerAjuste = (db: ArgFitDb, ejercicioId: string): Promise<AjusteEjercicio | undefined> =>
  db.ajustesEjercicio.get(ejercicioId);

/** Guarda (o pisa) el ajuste de un ejercicio. La validación de rangos es de la UI y de `validarPaso`; acá se re-controla. */
export async function guardarAjuste(db: ArgFitDb, generacion: number, ajuste: AjusteEjercicio): Promise<void> {
  if (ajuste.paso !== null && !validarPaso(ajuste.paso / 100).ok) throw new RangeError("ARGFIT-F2-PASO");
  if (ajuste.cargaMinima !== null && !validarCargaMinima(ajuste.cargaMinima / 100).ok) {
    throw new RangeError("ARGFIT-F2-MINIMA");
  }
  await escribir(db, [db.ajustesEjercicio], { generacion }, async () => {
    await db.ajustesEjercicio.put(ajuste);
  });
}

export const NOMBRE_PROPIO_MAX = 60;

/** Código con el que `guardarPropio` rechaza un ejercicio propio incompleto (sin datos de la persona, DES-D1-05). */
export const ERROR_PROPIO = "ARGFIT-F2-PROPIO";

/**
 * Respuesta explícita sobre las zonas que carga mucho (REQ-F2-07): al menos una zona de la lista, o exactamente
 * `["ninguna"]`. Una lista vacía es "sin responder", no "ninguna".
 */
export function zonasPropioValidas(zonas: readonly string[]): boolean {
  if (!Array.isArray(zonas) || zonas.length === 0) return false;
  if (zonas.length === 1 && zonas[0] === ZONA_NINGUNA) return true;
  return zonas.every((z) => (ZONAS_CARGA as readonly string[]).includes(z));
}

/**
 * Guarda un ejercicio propio; el id se genera antes de guardar, así un doble toque no lo duplica (pisa la misma fila).
 * Rechaza con `ARGFIT-F2-PROPIO` un nombre vacío o de más de 60 caracteres, zonas sin responder o un paso que no sea un
 * número finito mayor que 0, aunque la pantalla ya lo controle.
 */
export async function guardarPropio(db: ArgFitDb, generacion: number, propio: EjercicioPropio): Promise<void> {
  const nombre = propio.nombre.trim();
  if (
    nombre === "" ||
    nombre.length > NOMBRE_PROPIO_MAX ||
    !zonasPropioValidas(propio.zonasCargaAlta) ||
    !Number.isFinite(propio.paso) ||
    !(propio.paso > 0)
  ) {
    throw new RangeError(ERROR_PROPIO);
  }
  await escribir(db, [db.ejerciciosPropios], { generacion }, async () => {
    await db.ejerciciosPropios.put(propio);
  });
}
