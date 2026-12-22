// REQ-F1-25 · TST-F1-125 · TST-F1-126 · TST-F1-128 · TASK-F1-20
// REQ-F1-03 · REQ-F1-04 · TST-F1-007 · TST-F1-008 · TST-F1-009 · TST-F1-010 · TST-F1-011 · TST-F1-012 · TASK-F1-01 · TST-F1-050 · TASK-F1-05 · DES-D4-16 · DES-D4-44 · TASK-D4-62 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15 · TASK-D4-74
// Cuestionario de aptitud (6 o 7 preguntas: la de embarazo depende del sexo; sí o no, sin nada elegido) y salida del modo prudente (DES-F1-01). "Sí" y "No"
// son dos tarjetas de opción por pregunta, con el radio real adentro (DES-D4-16). Con sexo "hombre" la pregunta de
// embarazo no se muestra y se guarda en `false` (TASK-F1-15, regla en `domain/aptitud.ts`).
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { APTITUD, introAptitud } from "../../catalogo/aviso";
import { muestraEmbarazo, preguntasAptitud, respuestasAptitud } from "../../domain/aptitud";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { IconoTilde } from "../../ui/Iconos";
import { boton, pantalla } from "../estilos";

type Props = {
  /** El sexo del perfil (`perfil.sexo`): decide si se muestra la pregunta de embarazo. */
  sexo: string;
  /**
   * `id` lo genera esta pantalla antes de guardar y es el mismo en todos los toques y reintentos de esta respuesta.
   * `sinEmbarazo`: la pregunta de embarazo no estaba a la vista al responder (TASK-F1-15); la fila lo guarda.
   */
  alResponder: (respuestas: boolean[], id: string, sinEmbarazo: boolean) => void | Promise<void>;
};

/** "Seguir" está siempre habilitado: si falta alguna, el foco va a la primera sin responder y se anuncia. */
export function Aptitud({ sexo, alResponder }: Props) {
  const [resp, setResp] = useState<(boolean | null)[]>(() => APTITUD.preguntas.map(() => null));
  const [faltan, setFaltan] = useState<number[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState(false);
  // El id vale para todos los toques y reintentos de una misma respuesta, y se renueva cuando cambia qué preguntas hay a la
  // vista (la de embarazo): si otra pestaña pasa el sexo a "mujer" justo después de guardar sin esa pregunta, el
  // cuestionario sigue abierto y la respuesta nueva tiene que ser otra fila (con el mismo id no se guardaría y se pediría
  // sin fin). Se compara al tocar "Seguir", con lo que se mostraba cuando se generó.
  const idRespuesta = useRef({ id: `apt-${crypto.randomUUID()}`, conEmbarazo: muestraEmbarazo(sexo) });
  const primeras = useRef<(HTMLInputElement | null)[]>([]);
  // Índices en `APTITUD.preguntas` de las preguntas a la vista (numeradas 1..N en ese orden). `faltan` guarda índices
  // de `APTITUD.preguntas` (0..6), no posiciones: si el sexo cambia con la pantalla abierta, el número se recalcula.
  const visibles = preguntasAptitud(sexo);
  // La primera que falta y sigue a la vista, por su posición (para el anuncio "Falta responder la pregunta N").
  const primeraFalta = visibles.findIndex((i) => faltan.includes(i));

  async function seguir() {
    if (guardando) return;
    const sinResponder = visibles.filter((i) => resp[i] === null);
    setFaltan(sinResponder);
    const respuestas = respuestasAptitud(resp, sexo);
    if (sinResponder.length > 0 || respuestas === null) {
      return void primeras.current[sinResponder[0] ?? visibles[0] ?? 0]?.focus();
    }
    const conEmbarazo = muestraEmbarazo(sexo);
    if (idRespuesta.current.conEmbarazo !== conEmbarazo) {
      idRespuesta.current = { id: `apt-${crypto.randomUUID()}`, conEmbarazo };
    }
    setGuardando(true);
    setFallo(false);
    try {
      await alResponder(respuestas, idRespuesta.current.id, !conEmbarazo);
    } catch {
      // Sin las respuestas ni el detalle del error (DES-D1-05): solo el aviso genérico; lo elegido se conserva.
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  const elegir = (i: number, valor: boolean) => {
    setResp((r) => r.map((x, j) => (j === i ? valor : x)));
    setFaltan((f) => f.filter((j) => j !== i));
  };

  return (
    <main style={pantalla}>
      <h1>Antes de entrenar</h1>
      <p>{introAptitud(visibles.length)}</p>
      {visibles.map((i, n) => (
        // DES-D4-44: cada pregunta en una tarjeta como los otros pasos; sigue siendo un fieldset con su legend.
        <fieldset key={i} className="tarjeta aptitud-pregunta">
          <legend>
            {n + 1}. {APTITUD.preguntas[i]}
          </legend>
          <ul className="opciones-tipo opciones-eleccion opciones-fila">
            {([true, false] as const).map((valor) => (
              <li key={String(valor)}>
                <label className="opcion" data-elegida={resp[i] === valor}>
                  <input
                    ref={
                      valor
                        ? (el) => {
                            primeras.current[i] = el;
                          }
                        : undefined
                    }
                    type="radio"
                    name={`aptitud-${i}`}
                    checked={resp[i] === valor}
                    onChange={() => elegir(i, valor)}
                  />
                  <span className="opcion-texto">
                    <strong>{valor ? "Sí" : "No"}</strong>
                  </span>
                  {resp[i] === valor && (
                    <span className="opcion-tilde" aria-hidden="true">
                      <IconoTilde />
                    </span>
                  )}
                </label>
              </li>
            ))}
          </ul>
          {faltan.includes(i) && (
            <p style={{ margin: "4px 0 0" }}>
              <strong>Falta responder</strong>
            </p>
          )}
        </fieldset>
      ))}
      <div aria-live="assertive" style={{ position: "absolute", left: -9999 }}>
        {primeraFalta >= 0 ? `Falta responder la pregunta ${primeraFalta + 1}` : ""}
      </div>
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <button className="primario" type="button" style={boton} onClick={() => void seguir()}>
        Seguir
      </button>
    </main>
  );
}

/** Qué decir con algún "sí": el modo prudente o, con `sintomas`, que la fuerza queda en pausa (REQ-F1-25). */
function QueHacer({ sintomas }: { sintomas: boolean }) {
  if (!sintomas) return <p role="status">{APTITUD.conSi}</p>;
  return (
    <div role="status">
      <p>{APTITUD.conSintomas}</p>
      <p>
        <strong>{APTITUD.urgente}</strong>
      </p>
    </div>
  );
}

/** En lugar de la sesión de fuerza mientras está en pausa por síntomas (REQ-F1-25). */
export function FuerzaEnPausa({ alVolver }: { alVolver: () => void }) {
  return (
    <main style={pantalla}>
      <h1>Consultá a un médico</h1>
      <QueHacer sintomas />
      <p>
        Cuando lo tengas, marcalo en <Link href="/perfil">tu perfil</Link>. Si respondiste "sí" por error, ahí también
        podés volver a responder.
      </p>
      <button className="primario" type="button" style={boton} onClick={alVolver}>
        Volver al plan
      </button>
    </main>
  );
}

/** Pantalla con algún "sí": recomienda consultar a un médico y avisa que queda el modo prudente o la fuerza en pausa. */
export function RecomendacionMedica({
  sintomas = false,
  alSeguir,
}: {
  sintomas?: boolean;
  alSeguir: () => void | Promise<void>;
}) {
  const [fallo, setFallo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  async function seguir() {
    if (guardando) return;
    setGuardando(true);
    setFallo(false);
    try {
      await alSeguir();
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main style={pantalla}>
      <h1>Consultá a un médico</h1>
      <QueHacer sintomas={sintomas} />
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <button className="primario" type="button" style={boton} onClick={() => void seguir()}>
        Seguir
      </button>
    </main>
  );
}

type PropsVisto = {
  /** El modo prudente está activo. */
  activo: boolean;
  /** La fuerza está en pausa por dolor en el pecho, mareos o desmayos (REQ-F1-25). */
  sintomas?: boolean;
  alConfirmar: () => void | Promise<void>;
  alVolverAResponder: () => void;
};

/** En el perfil: "Tengo el visto bueno de un médico" con confirmación, y "Volver a responder el cuestionario". */
export function VistoBueno({ activo, sintomas = false, alConfirmar, alVolverAResponder }: PropsVisto) {
  const [confirmando, setConfirmando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const cancelar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (confirmando) cancelar.current?.focus();
  }, [confirmando]);
  async function confirmar() {
    setFallo(false);
    try {
      await alConfirmar();
      setConfirmando(false);
    } catch {
      // Sin detalle del error (DES-D1-05): el aviso genérico y la confirmación sigue abierta para reintentar.
      setFallo(true);
    }
  }
  return (
    <section>
      {activo && (
        <>
          <p role="status">
            {sintomas
              ? "Las sesiones de fuerza están en pausa hasta que un médico te dé el visto bueno."
              : "El modo prudente está activo: las cargas suben a la mitad de lo normal."}
          </p>
          {!confirmando && (
            <button type="button" style={boton} onClick={() => setConfirmando(true)}>
              Tengo el visto bueno de un médico
            </button>
          )}
          {confirmando && (
            <div role="alertdialog" aria-label="Confirmar el visto bueno">
              <p>¿Confirmás que un médico te dio el visto bueno para entrenar?</p>
              {fallo && (
                <p role="alert">
                  <strong>{MENSAJE_ERROR_GUARDAR}</strong>
                </p>
              )}
              {/* AF-06 (DES-D4-50): "Cancelar" primero y con el foco al abrir. */}
              <div className="fila-botones">
                <button type="button" style={boton} ref={cancelar} onClick={() => setConfirmando(false)}>
                  Cancelar
                </button>
                <button type="button" style={boton} onClick={() => void confirmar()}>
                  Confirmo
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <p>
        <button type="button" style={boton} onClick={alVolverAResponder}>
          Volver a responder el cuestionario
        </button>
      </p>
    </section>
  );
}
