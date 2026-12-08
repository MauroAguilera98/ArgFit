// REQ-F5-23 · TST-F5-061 · TST-F5-063 · TASK-F5-13 · DES-F5-05
// Apartado "Series de aproximación (opcional)" arriba del formulario de la serie (DES-F5-05). Es solo texto: sin estado,
// sin escrituras, sin descanso. Las cargas se muestran en la unidad de la persona con la conversión de la carga sugerida.
import type { SerieAproximacion } from "../../domain/aproximacion";
import type { Unidad } from "../../domain/tipos";
import { etiquetaUnidad } from "../../domain/unidades";
import { cargaSugeridaComoTexto } from "./Serie";

export const TITULO_APROXIMACION = "Series de aproximación (opcional)";

type Props = { series: readonly SerieAproximacion[]; unidad: Unidad };

export function Aproximacion({ series, unidad }: Props) {
  // REQ-F5-23: si ninguna serie queda después del redondeo, no se muestra el apartado.
  if (series.length === 0) return null;
  return (
    <section aria-label={TITULO_APROXIMACION} style={{ margin: "8px 0" }}>
      <h3 style={{ margin: "0 0 4px" }}>{TITULO_APROXIMACION}</h3>
      <ul style={{ margin: 0 }}>
        {series.map((s) => (
          <li key={s.reps}>
            {s.reps} repeticiones con {cargaSugeridaComoTexto(s.carga, unidad)} {etiquetaUnidad(unidad)}
          </li>
        ))}
      </ul>
      <p style={{ margin: "4px 0 0" }}>No se registran.</p>
    </section>
  );
}
