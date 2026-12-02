// REQ-F7-12 · REQ-F11-01 · TST-F7-030 · TST-F7-031 · TASK-F7-01
// Aviso de festejo al subir de nivel o de rango, y de logros nuevos (DES-D3-08, DES-F11-01): un solo aviso con todo junto, se
// cierra con 1 toque y no tapa el registro de una sesión en curso (espera a que termine). Sin sonidos.

import { tituloDeLogro } from "../../domain/logros";
import { type Festejo as DatosFestejo, NOMBRE_ATRIBUTO, sePuedeFestejar } from "../../domain/personaje";
import { boton } from "../estilos";

type Props = {
  festejo: DatosFestejo | null;
  /** Ids de logros nuevos todavía sin avisar. */
  logros?: readonly string[];
  /** Hay una sesión en curso: el aviso espera. */
  enCurso: boolean;
  alCerrar: () => void | Promise<void>;
};

export function Festejo({ festejo, logros = [], enCurso, alCerrar }: Props) {
  const hayAlgo = festejo !== null || logros.length > 0;
  if (!hayAlgo || !sePuedeFestejar(enCurso)) return null;
  return (
    <section
      role="alertdialog"
      aria-modal="false"
      aria-labelledby="titulo-festejo"
      style={{ border: "2px solid currentColor", borderRadius: 8, padding: 16, margin: 16 }}
    >
      <h2 id="titulo-festejo">¡Buen trabajo!</h2>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {festejo?.nivel != null && <li>Subiste al nivel {festejo.nivel}.</li>}
        {festejo?.rangos.map((r) => (
          <li key={r.atributo}>
            {NOMBRE_ATRIBUTO[r.atributo]} subió al rango {r.rango}.
          </li>
        ))}
        {logros.map((id) => (
          <li key={id}>Logro nuevo: {tituloDeLogro(id)}.</li>
        ))}
      </ul>
      <p>
        <button type="button" style={boton} onClick={() => void alCerrar()}>
          Cerrar
        </button>
      </p>
    </section>
  );
}
