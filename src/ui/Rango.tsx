// REQ-F3-09 · REQ-F7-12 · TST-F3-034 · TST-F3-035 · TASK-D4-57 · DES-D4-40 · TASK-D4-58 · DES-D4-41
// Insignia de rango (E a S) con los colores del tema (--rango-x-fondo y --rango-x-texto): "Rango C", o solo la letra en la
// versión compacta, con "rango C" para el lector de pantalla. Los puntos que cubre cada rango (PAR-21) no van en la insignia.
import type { Rango as TipoRango } from "../domain/atributos";

/** Puntos que cubre cada rango (PAR-21). */
export const PUNTOS_RANGO: Record<TipoRango, string> = {
  E: "0 a 19",
  D: "20 a 39",
  C: "40 a 59",
  B: "60 a 74",
  A: "75 a 89",
  S: "90 a 100",
};

/**
 * `enFrase`: la insignia con el texto de un renglón corrido, "rango C" en minúscula, para que el texto del renglón
 * ("66 de 100, rango B") siga igual que antes y el color de la letra sea el mismo en toda la app (DES-D4-41).
 */
export function Rango({
  rango,
  compacta = false,
  enFrase = false,
  atenuado = false,
}: {
  rango: TipoRango;
  compacta?: boolean;
  enFrase?: boolean;
  /** Sin medidas en 8 semanas (PAR-41): sin el color del rango y con borde cortado; el texto conserva su contraste. */
  atenuado?: boolean;
}) {
  const clase = atenuado ? "rango rango-atenuado" : `rango rango-${rango.toLowerCase()}`;
  if (enFrase) return <span className={clase}>rango {rango}</span>;
  if (!compacta) return <span className={clase}>Rango {rango}</span>;
  return (
    <span className={`${clase} rango-compacta`}>
      <span aria-hidden="true">{rango}</span>
      <span className="solo-lector">rango {rango}</span>
    </span>
  );
}
