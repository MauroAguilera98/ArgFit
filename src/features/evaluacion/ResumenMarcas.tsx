// REQ-F3-04 · TST-F3-036 · TASK-D4-57 · DES-D4-40
// Marcas de fuerza guardadas: una fila por ejercicio con el 1RM estimado en grande (fuente de títulos) y la unidad chica.
/** `leyenda`: "1RM estimado", o la frase entera de D132 (lastre con el total al lado, o "por mancuerna"). */
type Fila = { clave: string; nombre: string; valor: string; unidad: string; leyenda: string };

export function ResumenMarcas({ filas }: { filas: readonly Fila[] }) {
  return (
    <>
      <section className="tarjeta">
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
      </section>
      <p className="texto-suave">Es una estimación a partir de tu serie: no hace falta probarla.</p>
    </>
  );
}
