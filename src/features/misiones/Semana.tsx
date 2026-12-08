// REQ-F8-03 · REQ-F8-04 · REQ-F8-10 · TST-F8-007 · TST-F8-008 · TST-F8-021 · TST-F8-024 · TASK-F8-02 · TASK-F8-03 · DES-D4-14 · TASK-D4-51 · TASK-D4-53 · DES-D4-36
// Misión semanal, racha y semanas anteriores en tarjetas (DES-D3-07, DES-D4-14): cuántas sesiones llevás, cuántas hacen falta
// (2/3 redondeado para arriba, PAR-53) y qué pasa al cerrar la semana. El estado va en texto; sin culpa si la semana no se
// cumplió (P4): "sin cumplir" usa el mismo estilo neutro que el resto.
import type { EstadoSemana } from "../../domain/semana";
import { rangoSemana } from "../../ui/fechas";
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

const porcentaje = (n: number, de: number) => `${Math.min(100, Math.max(0, (n / de) * 100))}%`;

export function Semana({ actual, anteriores, racha, xpSemanal }: Props) {
  const planificadas = actual.planificadas;
  return (
    <section aria-labelledby="titulo-semana" className="tarjeta semana-tarjeta">
      <h2 id="titulo-semana">Tu semana</h2>
      {planificadas === 0 ? (
        <p>Esta semana no tiene sesiones planificadas.</p>
      ) : (
        <>
          <p role="status" className="semana-llevas">
            Llevás {actual.hechas} de {planificadas} sesiones.
            {actual.estado === "en pausa" ? " Esta semana está en pausa." : ""}
          </p>
          <div className="semana-barra-grupo">
            <div
              className="semana-barra"
              role="progressbar"
              aria-label="Sesiones de la semana"
              aria-valuemin={0}
              aria-valuenow={Math.min(actual.hechas, planificadas)}
              aria-valuemax={planificadas}
              aria-valuetext={`${actual.hechas} de ${planificadas} sesiones`}
              data-minimo-alcanzado={actual.hechas >= actual.minimo}
            >
              <span className="semana-barra-relleno" style={{ width: porcentaje(actual.hechas, planificadas) }} />
            </div>
            <span
              className="semana-minimo-raya"
              style={{ left: porcentaje(actual.minimo, planificadas) }}
              aria-hidden="true"
            />
            <span className="semana-minimo-rotulo" style={{ left: porcentaje(actual.minimo, planificadas) }}>
              Mínimo: {actual.minimo}
            </span>
          </div>
          <p className="texto-suave">
            Con {actual.minimo} la semana queda cumplida y suma {xpSemanal} XP al cerrar (lunes 04:00), aparte del tope
            diario.
          </p>
        </>
      )}
      <p className="semana-racha">
        <span>Racha</span>{" "}
        <span className="chip chip-racha">
          {racha} {racha === 1 ? "semana" : "semanas"}
        </span>
      </p>
      <p className="texto-suave">Las semanas en pausa no la cortan.</p>
      {anteriores.length > 0 && (
        // Plegadas (DES-D4-36): la tarjeta de la semana vive en Evolución y las anteriores son historial.
        <details className="semana-anteriores">
          <summary className="desplegable">Semanas anteriores</summary>
          <ul style={lista} aria-label="Semanas anteriores" className="semana-filas">
            {anteriores.map((s) => (
              <li key={s.semana} className="semana-fila">
                <span className="semana-fila-fecha">
                  <span className="solo-lector">Semana del </span>
                  {rangoSemana(s.semana)}
                </span>
                <span className="texto-suave semana-fila-sesiones">{sesionesDeLaSemana(s)}</span>
                {s.planificadas > 0 && (
                  <span className="semana-fila-barra" data-estado={s.estado} aria-hidden="true">
                    <span style={{ width: porcentaje(s.hechas, s.planificadas) }} />
                  </span>
                )}
                <span className="chip semana-chip-estado" data-estado={s.estado}>
                  {TEXTO_ESTADO[s.estado]}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** "2 de 3 sesiones"; si la semana no tenía plan, solo cuántas hizo (antes decía "3 de 0"). */
function sesionesDeLaSemana(s: EstadoSemana): string {
  if (s.planificadas > 0) return `${s.hechas} de ${s.planificadas} sesiones`;
  return `${s.hechas} ${s.hechas === 1 ? "sesión" : "sesiones"}`;
}
