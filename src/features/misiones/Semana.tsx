// REQ-F8-03 · REQ-F8-04 · TST-F8-007 · TST-F8-008 · TST-F8-021 · TASK-F8-02
// Misión semanal, racha y pausas en pantalla (DES-D3-07): cuántas sesiones llevás, cuántas hacen falta (2/3 redondeado para
// arriba, PAR-53) y qué pasa al cerrar la semana. El estado va en texto; sin culpa si la semana no se cumplió (P4).
import type { EstadoSemana } from "../../domain/semana";
import { lista } from "../estilos";

type Props = {
  /** La semana en curso. */
  actual: EstadoSemana;
  /** Las últimas semanas cerradas, de la más nueva a la más vieja. */
  anteriores: readonly EstadoSemana[];
  racha: number;
  /** XP de la misión semanal de PAR-05, aparte del tope diario. */
  xpSemanal: number;
};

const TEXTO_ESTADO: Record<EstadoSemana["estado"], string> = {
  cumplida: "cumplida",
  "no cumplida": "sin cumplir",
  "en pausa": "en pausa",
  "sin plan": "sin plan",
};

export function Semana({ actual, anteriores, racha, xpSemanal }: Props) {
  return (
    <section aria-labelledby="titulo-semana">
      <h2 id="titulo-semana">Tu semana</h2>
      {actual.planificadas === 0 ? (
        <p>Esta semana no tiene sesiones planificadas.</p>
      ) : (
        <p role="status">
          Llevás {actual.hechas} de {actual.planificadas} sesiones. Con {actual.minimo} la semana queda cumplida y suma{" "}
          {xpSemanal} XP al cerrar (lunes 04:00), aparte del tope diario.
          {actual.estado === "en pausa" ? " Esta semana está en pausa." : ""}
        </p>
      )}
      <p>
        Racha: {racha} {racha === 1 ? "semana" : "semanas"}. Las semanas en pausa no la cortan.
      </p>
      {anteriores.length > 0 && (
        <ul style={lista} aria-label="Semanas anteriores">
          {anteriores.map((s) => (
            <li key={s.semana}>
              Semana del {s.semana}: {s.hechas} de {s.planificadas} sesiones, {TEXTO_ESTADO[s.estado]}.
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
