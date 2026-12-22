// REQ-F2-20 · REQ-F4-01 · TST-F2-091 · TST-F2-092 · TST-F4-163 · TASK-D3-28 · DES-D3-11
// En qué se cuenta cada ejercicio que no va por repeticiones comunes, y con qué rango arranca al sumarlo a una rutina.
// Los paseos con peso se cuentan en pasos (se guardan como repeticiones, con su carga) y el acondicionamiento en máquina en
// minutos (se guarda en segundos). `[SUPUESTO D154]` los rangos; entran en la revisión profesional (PAR-45).

/** Se camina: una "repetición" es un paso. */
export const EN_PASOS: ReadonlySet<string> = new Set(["EJ-078", "EJ-167", "EJ-169"]);
/** Bicicleta, cinta, elíptico, remo y escaladora: por tiempo, y se escribe en minutos. */
export const EN_MINUTOS: ReadonlySet<string> = new Set(["EJ-063", "EJ-203", "EJ-204", "EJ-205", "EJ-206"]);

export type Rango = { readonly repsMin: number; readonly repsMax: number };
/** Lo que se sostiene (planchas): el rango de D143. */
export const RANGO_SEGUNDOS: Rango = { repsMin: 20, repsMax: 45 };
/** De 5 a 10 minutos: 10 (600 s) es lo más que admite una serie por tiempo. */
export const RANGO_MINUTOS: Rango = { repsMin: 300, repsMax: 600 };
export const RANGO_PASOS: Rango = { repsMin: 20, repsMax: 40 };

/** El rango propio del ejercicio, si no se cuenta en repeticiones comunes. `porSegundos`: su ficha va por segundos. */
export function rangoPropio(id: string, porSegundos: boolean): Rango | null {
  if (EN_MINUTOS.has(id)) return RANGO_MINUTOS;
  if (EN_PASOS.has(id)) return RANGO_PASOS;
  return porSegundos ? RANGO_SEGUNDOS : null;
}

export type Medida = "pasos" | "minutos";
export const medidaDe = (id: string): Medida | null =>
  EN_PASOS.has(id) ? "pasos" : EN_MINUTOS.has(id) ? "minutos" : null;

/** El acondicionamiento es una sola serie larga; lo demás, las que toquen. */
export const seriesPropias = (id: string, series: number): number => (EN_MINUTOS.has(id) ? 1 : series);

/** Un tiempo guardado en segundos como lo lee la persona: "8 min" en el acondicionamiento, "45 s" en lo demás. */
export const tiempoDe = (id: string, segundos: number): string =>
  EN_MINUTOS.has(id) && segundos % 60 === 0 ? `${segundos / 60} min` : `${segundos} s`;

/** "3 × 8 a 12", "3 × 20 a 40 pasos", "1 × 5 a 10 min" o "3 × 20 a 45" (las planchas dicen los segundos aparte). */
export function rangoComoTexto(id: string, series: number, r: Rango): string {
  if (EN_MINUTOS.has(id) && r.repsMin % 60 === 0 && r.repsMax % 60 === 0)
    return `${series} × ${r.repsMin / 60} a ${r.repsMax / 60} min`;
  return `${series} × ${r.repsMin} a ${r.repsMax}${EN_PASOS.has(id) ? " pasos" : ""}`;
}
