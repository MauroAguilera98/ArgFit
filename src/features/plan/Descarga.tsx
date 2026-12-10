// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TST-F6-065 · TASK-D3-13 · TASK-D3-14 · REQ-F1-10 · TST-F1-077 · TASK-D4-48 · DES-D4-44 · TASK-D4-62
// Semana de descarga (DES-D3-09): la tarjeta del plan que la propone y la sección de "Semana y pausas" que la empieza o la
// cancela a mano. Solo pide y muestra: la regla de cuándo se ofrece es `ofrecerDescarga` y la escritura es de `data/`.
import { useEffect, useRef, useState } from "react";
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

/** D121: con una sesión de fuerza en la semana, empezar la descarga ya no tiene vuelta atrás. */
export const TEXTO_CONFIRMAR_EMPEZAR =
  "Ya entrenaste fuerza esta semana: si empezás la descarga, esta semana ya no se va a poder cancelar.";

export function Descarga({ enCurso, ofrecida, puedeCancelar, lugar, alEmpezar, alCancelar }: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const freno = useRef(false);
  // D121: con una sesión de fuerza en la semana (la condición que impide cancelar) "Empezar" pide confirmar antes.
  const [confirmando, setConfirmando] = useState(false);
  const botonConfirmar = useRef<HTMLButtonElement>(null);
  const botonEmpezar = useRef<HTMLButtonElement>(null);
  const volverAEmpezar = useRef(false);
  useEffect(() => {
    if (confirmando) botonConfirmar.current?.focus();
    else if (volverAEmpezar.current) {
      // Al cerrar el aviso sin confirmar, el foco vuelve a "Empezar la semana de descarga".
      volverAEmpezar.current = false;
      botonEmpezar.current?.focus();
    }
  }, [confirmando]);
  if (lugar === "plan" && !enCurso && !ofrecida) return null;
  const pideConfirmar = !puedeCancelar;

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

  function cerrarAviso() {
    if (freno.current) return; // con el guardado en curso el aviso no se cierra
    volverAEmpezar.current = true;
    setError(null);
    setConfirmando(false);
  }

  const idTitulo = `titulo-descarga-${lugar}`;
  const idAviso = `aviso-descarga-${lugar}`;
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
            // D121: con una sesión de fuerza ya hecha no se cancela. El botón queda a la vista, apagado y con el motivo,
            // para que se entienda por qué no se puede (pedido de Mauro, DES-D4-34).
            <>
              <button
                type="button"
                style={boton}
                className="boton-apagado"
                aria-disabled="true"
                aria-describedby={`motivo-descarga-${lugar}`}
              >
                Cancelar la descarga
              </button>
              <p id={`motivo-descarga-${lugar}`} className="descarga-motivo">
                Como ya entrenaste esta semana, la descarga sigue hasta que cierre.
              </p>
            </>
          )}
        </>
      ) : (
        <>
          {ofrecida && <p>Llevás varias semanas seguidas entrenando fuerza. Es opcional.</p>}
          <p>{TEXTO_PARA_QUE_SIRVE}</p>
          {!ofrecida && <p>Podés empezarla cuando quieras, solo en la semana actual.</p>}
          {confirmando ? (
            <div
              role="alertdialog"
              aria-labelledby={idAviso}
              aria-busy={ocupado}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  cerrarAviso();
                }
              }}
            >
              <p id={idAviso}>{TEXTO_CONFIRMAR_EMPEZAR}</p>
              <button
                ref={botonConfirmar}
                type="button"
                className="primario"
                style={boton}
                disabled={ocupado}
                onClick={() =>
                  void hacer(async () => {
                    await alEmpezar();
                    setConfirmando(false);
                  })
                }
              >
                Empezar igual
              </button>{" "}
              <button type="button" style={boton} disabled={ocupado} onClick={cerrarAviso}>
                No, seguir sin descarga
              </button>
            </div>
          ) : (
            // DES-D4-44: en el Plan va secundario, para no competir con "Empezar sesión"; en "Pausas y descarga", principal.
            <button
              ref={botonEmpezar}
              type="button"
              className={lugar === "plan" ? undefined : "primario"}
              style={boton}
              disabled={ocupado}
              onClick={() => (pideConfirmar ? setConfirmando(true) : void hacer(alEmpezar))}
            >
              Empezar la semana de descarga
            </button>
          )}
        </>
      )}
      {error !== null && <p role="alert">{error}</p>}
    </section>
  );
}
