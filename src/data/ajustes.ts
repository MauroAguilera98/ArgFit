// REQ-F2-06 · TST-F2-096 · TASK-D3-29 · REQ-F2-07 · TST-F2-012 · TST-F2-013 · TST-F2-014 · TST-F2-016 · TASK-F2-03 · TASK-D1-06 · REQ-F6-14 · TST-F6-074 · TST-F6-075 · TST-F6-076 · TASK-D3-15 · REQ-F9-14 · TST-F9-040 · TASK-D2-08
// Paso y carga mínima del equipo, y ejercicios propios (DES-F2-04). Toda escritura pasa por `escribir()`.
// Las reglas de F6 solo usan `pasoDe` y `cargaMinimaDe` (vía `ejercicioCarga`); lo guardado vale más que la ficha.
import { BIBLIOTECA, ZONAS_CARGA } from "../catalogo/biblioteca";
import { partidaDeCarga } from "../catalogo/partida";
import { BARRA_POR_DEFECTO, BARRA_PROPIA, barraYDiscos } from "../domain/discos";
import { type PerfilDisponible, vaSinPeso } from "../domain/disponible";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import type {
  AjusteEjercicio,
  BarraDiscos,
  Centesimas,
  Ejercicio,
  EjercicioBase,
  EjercicioCarga,
  EjercicioPropio,
  Unidad,
} from "../domain/tipos";
import { lbACentesimas } from "../domain/unidades";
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

/**
 * Un paso guardado (en centésimas) que la ficha deja guardar: el que devuelve `validarPaso`, tal cual. La tolerancia de
 * `validarPaso` es para el texto en kg; un valor guardado tiene que ser ese número entero (2500,0000001 no lo es).
 */
export function pasoGuardable(centesimas: number): boolean {
  const v = validarPaso(centesimas / 100);
  return v.ok && v.centesimas === centesimas;
}

/** Lo mismo para el peso más liviano guardado (en centésimas), con `validarCargaMinima`. */
export function cargaMinimaGuardable(centesimas: number): boolean {
  const v = validarCargaMinima(centesimas / 100);
  return v.ok && v.centesimas === centesimas;
}

/** Lo que hace falta del perfil para saber el peso de la barra (Preferencias, REQ-F1-20). */
export type PreferenciasBarra = { unidades: Unidad; barraDiscos?: BarraDiscos | undefined };

/** Ids de la biblioteca con equipo "barra": un ejercicio propio con barra no cuenta (DES-F2-04). */
let conBarra: ReadonlySet<string> | null = null;
const esDeBibliotecaConBarra = (id: string): boolean => {
  conBarra ??= new Set(BIBLIOTECA.filter((e) => e.equipo === "barra").map((e) => e.id));
  return conBarra.has(id);
};

/**
 * Peso de la barra de Preferencias en centésimas de kg (D138): `barraYDiscos(perfil).barra` está en centésimas de la
 * unidad de la barra; en lb se pasa a kg con la conversión de `unidades.ts` (45 lb → 20,41 kg). Sin perfil, la barra por
 * defecto en kg (20 kg).
 */
export function barraEnKg(perfil?: PreferenciasBarra | null): Centesimas {
  if (perfil === undefined || perfil === null) return BARRA_POR_DEFECTO.kg;
  const { unidad, barra } = barraYDiscos(perfil);
  return unidad === "lb" ? lbACentesimas(barra) : barra;
}

/**
 * Paso en centésimas de kg (DES-F2-04): el ajuste de la persona; sin ajuste, en un ejercicio de la biblioteca con barra, lo
 * menos que se puede sumar con los discos de Preferencias, uno de cada lado (D156: con discos de 1,25 kg, 2,5 kg); si no, el
 * de la ficha. Sin perfil no se conocen los discos: vale la ficha. 0 si el ejercicio no lleva kg.
 */
export function pasoDe(
  ejercicio: Pick<Ejercicio, "id" | "paso">,
  ajuste?: Pick<AjusteEjercicio, "paso"> | null,
  perfil?: PreferenciasBarra | null,
): Centesimas {
  if (typeof ejercicio.paso !== "number") return 0;
  if (ajuste?.paso !== undefined && ajuste.paso !== null) return ajuste.paso;
  if (perfil === undefined || perfil === null || !esDeBibliotecaConBarra(ejercicio.id)) return ejercicio.paso;
  const { unidad, discos } = barraYDiscos(perfil);
  const dosDiscos = 2 * Math.min(...discos);
  return unidad === "lb" ? lbACentesimas(dosDiscos) : dosDiscos;
}

/**
 * Carga mínima del equipo (DES-F2-04): el ajuste de la persona; sin ajuste, en un ejercicio de la biblioteca con barra,
 * el peso de la barra de Preferencias (D138) o el de su barra si es otra (D162); si no, la de la ficha. 0 si el ejercicio no lleva kg.
 */
export function cargaMinimaDe(
  ejercicio: Pick<Ejercicio, "id" | "paso" | "cargaMinima">,
  ajuste?: Pick<AjusteEjercicio, "cargaMinima"> | null,
  perfil?: PreferenciasBarra | null,
): Centesimas {
  if (typeof ejercicio.paso !== "number") return 0;
  if (ajuste?.cargaMinima !== undefined && ajuste.cargaMinima !== null) return ajuste.cargaMinima;
  if (!esDeBibliotecaConBarra(ejercicio.id)) return ejercicio.cargaMinima;
  const propia = BARRA_PROPIA[ejercicio.id];
  if (propia === undefined) return barraEnKg(perfil);
  return perfil?.unidades === "lb" ? lbACentesimas(propia.lb) : propia.kg;
}

/**
 * D156: un "con o sin mancuernas" se hace por repeticiones, sin kg, en casa de quien no tiene mancuernas. Si la persona le
 * puso un salto de peso propio en la ficha, tiene con qué cargarlo: sigue en kg. Sin lugar ni equipo no se sabe: vale la ficha.
 */
const sinPeso = (
  ejercicio: Pick<Ejercicio, "id">,
  ajuste?: Pick<AjusteEjercicio, "paso"> | null,
  perfil?: Partial<PerfilDisponible> | null,
): boolean =>
  typeof perfil?.lugar === "string" &&
  Array.isArray(perfil.equipo) &&
  (ajuste?.paso ?? null) === null &&
  vaSinPeso(ejercicio, { lugar: perfil.lugar, equipo: perfil.equipo });

/**
 * Lo que las reglas de carga (D3) necesitan de un ejercicio, con el paso y la carga mínima del equipo ya resueltos.
 * `estandar` (PAR-25) no está en la ficha de la biblioteca: lo pasa quien arma la sesión con `estandarDeCarga` (D156); en null,
 * la primera vez usa la carga mínima.
 */
export function ejercicioCarga(
  ejercicio: EjercicioBase,
  ajuste?: Pick<AjusteEjercicio, "paso" | "cargaMinima"> | null,
  estandar: number | null = null,
  perfil?: (PreferenciasBarra & Partial<PerfilDisponible>) | null,
): EjercicioCarga {
  const e = sinPeso(ejercicio, ajuste, perfil) ? { ...ejercicio, paso: "reps" as const } : ejercicio;
  return {
    id: e.id,
    patron: e.patron,
    modo: typeof e.paso === "number" ? "kg" : e.paso,
    paso: pasoDe(e, ajuste, perfil),
    cargaMinima: cargaMinimaDe(e, ajuste, perfil),
    cargaAltaPara: e.cargaAltaPara,
    estandar: typeof e.paso === "number" ? estandar : null,
    // D157: sin estándar, el punto de partida de la primera vez.
    partida: typeof e.paso === "number" ? partidaDeCarga(e.id) : null,
  };
}

export const leerAjuste = (db: ArgFitDb, ejercicioId: string): Promise<AjusteEjercicio | undefined> =>
  db.ajustesEjercicio.get(ejercicioId);

/** Guarda (o pisa) el ajuste de un ejercicio. La validación de rangos es de la UI y de `validarPaso`; acá se re-controla, en centésimas exactas. */
export async function guardarAjuste(db: ArgFitDb, generacion: number, ajuste: AjusteEjercicio): Promise<void> {
  if (ajuste.paso !== null && !pasoGuardable(ajuste.paso)) throw new RangeError("ARGFIT-F2-PASO");
  if (ajuste.cargaMinima !== null && !cargaMinimaGuardable(ajuste.cargaMinima)) {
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
