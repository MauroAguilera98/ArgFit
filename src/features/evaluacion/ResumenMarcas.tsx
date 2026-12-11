// REQ-F3-04 · TST-F3-036 · TASK-D4-57 · DES-D4-40 · TST-F3-038 · TST-F3-039 · TASK-D4-58 · DES-D4-41 · TASK-F3-09
// Marcas de fuerza guardadas: una fila por ejercicio con el 1RM estimado en grande (fuente de títulos) y la unidad chica.
// Acá viven también las funciones puras que arman esas filas, para que las use igual el resultado de los tests (D134).
import { BIBLIOTECA, dosMancuernas, nombreDe } from "../../catalogo/biblioteca";
import { kgTexto } from "../../domain/progresion/topes";
import type { Unidad } from "../../domain/tipos";
import { centesimasALb } from "../../domain/unidades";

/** `leyenda`: "1RM estimado", o la frase entera de D132 (lastre con el total al lado, o "por mancuerna"). */
type Fila = { clave: string; nombre: string; valor: string; unidad: string; leyenda: string };

/** 1RM para mostrar con un decimal, hacia abajo ("101,3"). */
export const unRMTexto = (centesimas: number): string => kgTexto(Math.floor(centesimas / 10) * 10);
/** 1RM en la unidad del perfil, con un decimal hacia abajo ("101,3 kg" o "223,3 lb"). */
export const rmEnUnidad = (centesimasKg: number, unidades: Unidad): string =>
  unidades === "kg"
    ? `${unRMTexto(centesimasKg)} kg`
    : `${kgTexto(Math.floor(centesimasALb(centesimasKg) / 10) * 10)} lb`;

/** Ejercicios cuya carga es peso corporal + lastre (PAR-25). */
export const CON_PESO_CORPORAL: readonly string[] = ["dominada"];

/** Un ejercicio que se hace con dos mancuernas: su carga se pide y se muestra por mancuerna (`dosMancuernas`, D133). */
export const porMancuerna = (ejercicioId: string): boolean => {
  const ficha = BIBLIOTECA.find((e) => e.id === ejercicioId);
  return ficha !== undefined && dosMancuernas(ficha);
};

/**
 * El texto del resultado de una marca. Dominadas: el lastre (1RM − peso corporal, nunca menos de 0) con el total al lado;
 * dos mancuernas: por mancuerna; el resto, el 1RM. `rm` en centésimas de kg; `pesoCorporalKg` el que se guardó.
 */
export function resultadoMarca(m: {
  clave: string;
  ejercicioId: string;
  rm: number;
  pesoCorporalKg: number;
  unidades: Unidad;
}): string {
  const total = rmEnUnidad(m.rm, m.unidades);
  if (CON_PESO_CORPORAL.includes(m.clave)) {
    const lastre = Math.max(0, m.rm - Math.round(m.pesoCorporalKg * 100));
    return `1RM estimado con ${rmEnUnidad(lastre, m.unidades)} de lastre (${total} contando tu peso corporal)`;
  }
  return porMancuerna(m.ejercicioId) ? `1RM estimado ${total} por mancuerna` : `1RM estimado ${total}`;
}

/**
 * Las filas del resumen (D132): en las dominadas el número grande es el lastre y con dos mancuernas es por mancuerna; la
 * leyenda lo dice entero. `rm`: clave → 1RM en centésimas de kg. Una clave sin ejercicio o sin nombre conocido no sale.
 * `pesoCorporalKg` null (no se guardó): la dominada se muestra como una marca común, con su total y sin lastre.
 */
export function filasDeMarcas(d: {
  rm: Readonly<Record<string, number>>;
  ejercicioDe: (clave: string) => string | undefined;
  pesoCorporalKg: number | null;
  unidades: Unidad;
}): Fila[] {
  const filas: Fila[] = [];
  for (const [clave, rm] of Object.entries(d.rm)) {
    const ejercicioId = d.ejercicioDe(clave);
    const nombre = ejercicioId === undefined ? undefined : nombreDe(ejercicioId);
    if (ejercicioId === undefined || nombre === undefined) continue;
    const conLastre = CON_PESO_CORPORAL.includes(clave) && d.pesoCorporalKg !== null;
    const aMostrar = conLastre ? Math.max(0, rm - Math.round((d.pesoCorporalKg ?? 0) * 100)) : rm;
    const [valor = "", unidad = ""] = rmEnUnidad(aMostrar, d.unidades).split(" ");
    filas.push({
      clave,
      nombre,
      valor,
      unidad,
      leyenda:
        conLastre || porMancuerna(ejercicioId)
          ? resultadoMarca({ clave, ejercicioId, rm, pesoCorporalKg: d.pesoCorporalKg ?? 0, unidades: d.unidades })
          : "1RM estimado",
    });
  }
  return filas;
}

export const NOTA_ESTIMACION = "Es una estimación a partir de tu serie: no hace falta probarla.";

/** `enTarjeta` (por defecto): las filas en su tarjeta; sin ella, las filas sueltas para ir dentro de otra tarjeta. Siempre con la nota al pie. */
export function ResumenMarcas({ filas, enTarjeta = true }: { filas: readonly Fila[]; enTarjeta?: boolean }) {
  const lista = (
    <ul className="resultado-lista">
      {filas.map((f) => (
        <li key={f.clave} className="marcas-fila">
          <span className="marcas-fila-nombre">
            <span>{f.nombre}</span>
            <span className="texto-suave">{f.leyenda}</span>
          </span>
          <span className="marcas-fila-valor">
            {f.valor}
            <span className="marcas-fila-unidad">{f.unidad}</span>
          </span>
        </li>
      ))}
    </ul>
  );
  // La nota va también dentro de la tarjeta de Fuerza del resultado: desde TASK-F3-09 es donde se ven las marcas recién
  // guardadas, y el aviso de no probar el máximo no se pierde.
  return (
    <>
      {enTarjeta ? <section className="tarjeta">{lista}</section> : lista}
      <p className="texto-suave">{NOTA_ESTIMACION}</p>
    </>
  );
}
