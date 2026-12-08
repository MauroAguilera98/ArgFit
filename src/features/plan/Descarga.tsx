// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13
// Semana de descarga (DES-D3-09): la tarjeta del plan que la propone y la sección de "Semana y pausas" que la empieza o la
// cancela a mano. Solo pide y muestra: la regla de cuándo se ofrece es `ofrecerDescarga` y la escritura es de `data/`.
import { useRef, useState } from "react";
import { TEXTO_PARA_QUE_SIRVE } from "../../domain/descarga";
import { boton } from "../estilos";

export type EstadoDescarga = {
  /** La semana actual es de descarga. */
  enCurso: boolean;
  /** Se cumplen las condiciones de PAR-78 y no hay descarga en la semana actual. */
  ofrecida: boolean;
  /** No hay sesiones de fuerza en la semana actual (con una, la descarga sigue hasta cerrar la semana). */
  puedeCancelar: boolean;
};

type Props = EstadoDescarga & {
  /** "plan": solo aparece si se ofrece o está en curso. "semana": siempre, para empezarla a mano. */
  lugar: "plan" | "semana";
  alEmpezar: () => Promise<void>;
  alCancelar: () => Promise<void>;
};

const MOTIVO_GENERICO = "No se pudo guardar. Probá de nuevo.";

export function Descarga({ enCurso, ofrecida, puedeCancelar, lugar, alEmpezar, alCancelar }: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const freno = useRef(false);
  if (lugar === "plan" && !enCurso && !ofrecida) return null;

  async function hacer(accion: () => Promise<void>) {
    if (freno.current) return; // un doble toque no escribe dos veces
    freno.current = true;
    setOcupado(true);
    setError(null);
    try {
      await accion();
    } catch (e) {
      const motivo = (e as { motivo?: unknown } | null)?.motivo;
      setError(typeof motivo === "string" ? motivo : MOTIVO_GENERICO);
    } finally {
      freno.current = false;
      setOcupado(false);
    }
  }

  const idTitulo = `titulo-descarga-${lugar}`;
  return (
    <section aria-labelledby={idTitulo} className="tarjeta descarga-tarjeta">
      <h2 id={idTitulo}>{enCurso ? "Estás en semana de descarga" : "Semana de descarga"}</h2>
      {enCurso ? (
        <>
          <p>Esta semana cada ejercicio de fuerza va con la mitad de las series, el mismo peso y el mismo rango.</p>
          <p>Termina sola al cerrar la semana y después vuelven las series de tu rutina.</p>
          {puedeCancelar ? (
            <button type="button" style={boton} disabled={ocupado} onClick={() => void hacer(alCancelar)}>
              Cancelar la descarga
            </button>
          ) : (
            <p>Como ya entrenaste esta semana, la descarga sigue hasta que cierre.</p>
          )}
        </>
      ) : (
        <>
          {ofrecida && <p>Llevás varias semanas seguidas entrenando fuerza. Es opcional.</p>}
          <p>{TEXTO_PARA_QUE_SIRVE}</p>
          {!ofrecida && <p>Podés empezarla cuando quieras, solo en la semana actual.</p>}
          <button
            type="button"
            className="primario"
            style={boton}
            disabled={ocupado}
            onClick={() => void hacer(alEmpezar)}
          >
            Empezar la semana de descarga
          </button>
        </>
      )}
      {error !== null && <p role="alert">{error}</p>}
    </section>
  );
}
