// REQ-F5-23 · TST-F5-061 · TST-F5-063 · TST-F5-064 · TASK-F5-13 · DES-F5-05
// Series de aproximación (PAR-75, D109): hasta 2 series livianas antes de la primera serie de trabajo, solo informativas.
// Funciones puras, con aritmética entera en centésimas de kg: nada de coma flotante al calcular los porcentajes.
import type { Centesimas, ModoCarga } from "./tipos";

/** Una serie de aproximación de PAR-75: tantas repeticiones con ese porcentaje de la carga de trabajo. */
export type PasoAproximacion = { porcentaje: number; reps: number };

/** PAR-75 `[SUPUESTO]`: 8 repeticiones con el 50 % de la carga de trabajo. */
export const APROXIMACION_PRIMERA: PasoAproximacion = { porcentaje: 50, reps: 8 };
/** PAR-75 `[SUPUESTO]`: 4 repeticiones con el 75 % de la carga de trabajo. */
export const APROXIMACION_SEGUNDA: PasoAproximacion = { porcentaje: 75, reps: 4 };
const PASOS: readonly PasoAproximacion[] = [APROXIMACION_PRIMERA, APROXIMACION_SEGUNDA];

export type SerieAproximacion = { reps: number; carga: Centesimas };

const enteroValido = (v: number, minimo: number): boolean => Number.isSafeInteger(v) && v >= minimo;

/**
 * Las series de aproximación para una carga de trabajo (DES-F5-05). Cada carga se redondea hacia abajo a lo que el equipo
 * permite (`cargaMinima + n × paso`); se descarta la que queda en 0 kg o bajo la carga mínima, la que iguala a la anterior y la que no
 * queda por debajo de la carga de trabajo. Con una carga de trabajo o un paso que no sean enteros mayores que 0, o una carga
 * mínima que no sea un entero de 0 o más, devuelve la lista vacía.
 */
export function seriesDeAproximacion(
  cargaDeTrabajo: Centesimas,
  cargaMinima: Centesimas,
  paso: Centesimas,
): SerieAproximacion[] {
  if (!enteroValido(cargaDeTrabajo, 1) || !enteroValido(cargaMinima, 0) || !enteroValido(paso, 1)) return [];
  const series: SerieAproximacion[] = [];
  for (const { porcentaje, reps } of PASOS) {
    // En centésimas de centésima: `cargaDeTrabajo × porcentaje` es la carga × 100, sin dividir todavía.
    const objetivo = cargaDeTrabajo * porcentaje;
    const sobreMinima = objetivo - cargaMinima * 100;
    if (sobreMinima < 0) continue;
    const carga = cargaMinima + Math.floor(sobreMinima / (paso * 100)) * paso;
    // Sin carga no hay serie de aproximación: 0 kg aparece con carga mínima 0 y un paso grande.
    if (carga <= 0 || carga >= cargaDeTrabajo) continue;
    if (series[series.length - 1]?.carga === carga) continue;
    series.push({ reps, carga });
  }
  return series;
}

/** La app las propone salvo que la persona las haya apagado (REQ-F1-16, D159). */
export const proponeAproximacion = (perfil: { sinAproximacion?: boolean | undefined }): boolean =>
  perfil.sinAproximacion !== true;

/** Lo que hace falta de cada ejercicio de la sesión para saber si lleva series de aproximación. */
export type FilaAproximacion = { posicion: number; patron: string; modo: ModoCarga; equipo: string };

/** Las posiciones del primer ejercicio con barra de cada patrón de movimiento, en el orden de la sesión (D159). */
export function ejerciciosConAproximacion(filas: readonly FilaAproximacion[]): ReadonlySet<number> {
  const patrones = new Set<string>();
  const posiciones = new Set<number>();
  for (const f of filas) {
    if (f.equipo !== "barra" || f.modo !== "kg" || patrones.has(f.patron)) continue;
    patrones.add(f.patron);
    posiciones.add(f.posicion);
  }
  return posiciones;
}
