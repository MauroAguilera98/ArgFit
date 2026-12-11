// REQ-F4-31 · TST-F4-104 · TST-F4-105 · TST-F4-106 · TST-F4-107 · TASK-F4-23 · DES-F4-11 · TASK-D4-61 · TASK-D4-73
// "Importar rutina" (DES-F4-11): un cuadro para pegar el texto, "Revisar" y la rutina día por día antes de guardar. Cada
// ejercicio que no cuadra (zona, dolor, equipo o lugar) dice el motivo y pregunta "Cambiar por <alternativa>" (elegida) o
// "Dejar el original"; un pausado por dolor sin alternativa, "Quitarlo de la rutina" (elegida) o "Dejar el original". Presenta y pide: leer, revisar y armar están en `domain/rutinaTexto.ts` y `domain/importarRutina.ts`.
import { useEffect, useId, useRef, useState } from "react";
import {
  armarImportada,
  claveDe,
  type Eleccion,
  eleccionDe,
  esPorDolor,
  nombreImportado,
  type PerfilImportar,
  type Revision,
  revisarRutina,
  validarImportada,
} from "../../domain/importarRutina";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { DiaRutina } from "../../domain/rutinaPropia";
import { leerRutinaTexto } from "../../domain/rutinaTexto";
import type { EjercicioDeRutina } from "../../domain/tipos";
import { IconoTilde } from "../../ui/Iconos";
import { pantalla } from "../estilos";

export type RutinaParaGuardar = { nombre: string; dias: DiaRutina[]; desbloquear: string[] };

type Props = {
  perfil: PerfilImportar;
  /** Ids pausados por dolor (REQ-F6-05). */
  bloqueados: readonly string[];
  /** Nombres de las rutinas guardadas: uno repetido suma " (importada)". */
  nombresExistentes: readonly string[];
  /** Desbloquea lo que se deja pausado por dolor y guarda sin volverla el plan activo; rechaza si no se pudo. */
  alGuardar: (rutina: RutinaParaGuardar) => Promise<void>;
};

/** Id del título de cada día (la lista de días no se reordena en esta pantalla). */
const claveDia = (i: number) => `importar-dia-${i}`;
const series = (e: EjercicioDeRutina) => `${e.series} × ${e.repsMin}-${e.repsMax} · ${e.descansoSeg} s de descanso`;

/** Una tarjeta de radio (DES-D4-14), como las del perfil: la elegida con borde y tilde. */
function Opcion(p: { nombre: string; texto: string; detalle?: string; elegida: boolean; alElegir: () => void }) {
  return (
    <li>
      <label className="opcion" data-elegida={p.elegida}>
        <input type="radio" name={p.nombre} checked={p.elegida} onChange={p.alElegir} />
        <span className="opcion-texto">
          <strong>{p.texto}</strong>
          {p.detalle !== undefined && <span className="opcion-dias">{p.detalle}</span>}
        </span>
        {p.elegida && (
          <span className="opcion-tilde" aria-hidden="true">
            <IconoTilde />
          </span>
        )}
      </label>
    </li>
  );
}

export function ImportarRutina({ perfil, bloqueados, nombresExistentes, alGuardar }: Props) {
  const idError = useId();
  const idMotivo = useId();
  const [texto, setTexto] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState<Revision | null>(null);
  const [elecciones, setElecciones] = useState<Record<string, Eleccion>>({});
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  // Además del estado: dos toques antes de que se pinte el botón deshabilitado guardan una sola vez (como en Mis rutinas).
  const guardando = useRef(false);
  const tituloRevision = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (revision !== null) tituloRevision.current?.focus();
  }, [revision]);

  function revisar() {
    if (texto.trim() === "") return;
    setFallo(null);
    const r = leerRutinaTexto(texto);
    if (!r.ok) {
      setRevision(null);
      setError(r.motivo);
      return;
    }
    setError(null);
    setElecciones({});
    setRevision(revisarRutina(r.rutina, perfil, bloqueados));
  }

  const armada = revision === null ? null : armarImportada(revision, elecciones);
  const nombre = revision === null ? "" : nombreImportado(revision.nombre, nombresExistentes);
  // La misma validación que "Guardar rutina": lo que el guardado rechazaría no pasa la revisión (DES-F4-11).
  const validacion = armada === null ? null : validarImportada(nombre, armada);
  const sePuedeGuardar = validacion?.ok === true;
  const afuera =
    revision?.dias.flatMap((d, i) =>
      d.ejercicios.flatMap((e, j) => (e.estado === "afuera" ? [{ ...e, clave: claveDe(i, j) }] : [])),
    ) ?? [];

  async function guardar() {
    if (armada === null || !sePuedeGuardar || ocupado || guardando.current) return;
    guardando.current = true;
    setOcupado(true);
    setFallo(null);
    try {
      await alGuardar({ nombre, dias: armada.dias, desbloquear: armada.desbloquear });
    } catch {
      setFallo(MENSAJE_ERROR_GUARDAR);
    } finally {
      guardando.current = false;
      setOcupado(false);
    }
  }

  return (
    <main style={pantalla} className="importar-rutina">
      <h1>Importar rutina</h1>
      <p>Pegá el texto de una rutina exportada de ArgFit. Antes de guardar te la mostramos para revisarla.</p>
      <label className="creador-campo">
        Texto de la rutina
        <textarea
          className="campo-ancho"
          rows={8}
          aria-invalid={error !== null}
          aria-describedby={error !== null ? idError : undefined}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setRevision(null);
            setError(null);
          }}
        />
      </label>
      <p className="tarjeta-rutina-acciones">
        <button
          type="button"
          className={texto.trim() === "" ? "primario boton-apagado" : "primario"}
          onClick={revisar}
          aria-disabled={texto.trim() === "" ? "true" : undefined}
          aria-describedby={texto.trim() === "" ? idMotivo : undefined}
        >
          Revisar
        </button>
      </p>
      {/* PV-16: el botón sigue a la vista y la línea dice por qué está apagado (DES-D4-34). [SUPUESTO] texto. */}
      {texto.trim() === "" && (
        <p id={idMotivo} className="descarga-motivo">
          Pegá el texto de la rutina para revisarlo.
        </p>
      )}
      {error !== null && (
        <p id={idError} role="alert">
          <strong>{error}</strong> No se guardó nada.
        </p>
      )}

      {revision !== null && armada !== null && (
        <section aria-labelledby="revision-titulo">
          <h2 id="revision-titulo" ref={tituloRevision} tabIndex={-1}>
            {nombre}
          </h2>
          {nombre !== revision.nombre.trim() && (
            <p>
              Ya tenés una rutina que se llama {revision.nombre.trim()}: esta se guarda como {nombre}.
            </p>
          )}
          {afuera.length > 0 && (
            <div role="note" className="tarjeta-rutina-aviso">
              <p>Estos ejercicios quedan afuera:</p>
              <ul>
                {afuera.map((e) => (
                  <li key={e.clave}>
                    {e.nombre}:{" "}
                    {e.razon === "propio"
                      ? "es un ejercicio propio de otro dispositivo."
                      : "ArgFit no lo conoce en esta versión."}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {revision.dias.map((d, i) => (
            <section key={claveDia(i)} aria-labelledby={claveDia(i)} className="tarjeta">
              <h3 id={claveDia(i)}>
                Día {i + 1} · {d.nombre}
              </h3>
              <ul>
                {d.ejercicios.map((e, j) => {
                  if (e.estado === "afuera") return null;
                  if (e.estado === "ok")
                    return (
                      <li key={claveDe(i, j)}>
                        <strong>{e.nombre}</strong> · {series(e.ejercicio)}
                      </li>
                    );
                  const clave = claveDe(i, j);
                  const eleccion = eleccionDe(e, elecciones[clave]);
                  const elegir = (v: Eleccion) => setElecciones((x) => ({ ...x, [clave]: v }));
                  // "Dejar el original" dice qué pasa si se deja; en un pausado por dolor es el aviso de desbloqueo.
                  const dejar = (
                    <Opcion
                      nombre={`importar-${clave}`}
                      texto="Dejar el original"
                      detalle={e.siSeDeja}
                      elegida={eleccion === "dejar"}
                      alElegir={() => elegir("dejar")}
                    />
                  );
                  return (
                    <li key={clave}>
                      <fieldset>
                        <legend>
                          <strong>{e.nombre}</strong> · {series(e.ejercicio)}
                        </legend>
                        {e.motivos.map((m) => (
                          <p key={m.tipo}>{m.texto}</p>
                        ))}
                        {e.alternativa !== null ? (
                          <ul className="opciones-tipo opciones-eleccion">
                            <Opcion
                              nombre={`importar-${clave}`}
                              texto={`Cambiar por ${e.alternativa.nombre}`}
                              elegida={eleccion === "cambiar"}
                              alElegir={() => elegir("cambiar")}
                            />
                            {dejar}
                          </ul>
                        ) : esPorDolor(e) ? (
                          <>
                            <p>No hay una alternativa que puedas hacer.</p>
                            <ul className="opciones-tipo opciones-eleccion">
                              <Opcion
                                nombre={`importar-${clave}`}
                                texto="Quitarlo de la rutina"
                                elegida={eleccion === "quitar"}
                                alElegir={() => elegir("quitar")}
                              />
                              {dejar}
                            </ul>
                          </>
                        ) : (
                          <p>No hay una alternativa que puedas hacer. {e.siSeDeja}</p>
                        )}
                      </fieldset>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {armada.diasVacios.length > 0 && (
            <p role="alert">
              <strong>
                {armada.diasVacios.length === 1
                  ? `El día ${armada.diasVacios[0]} quedó sin ejercicios.`
                  : `Los días ${armada.diasVacios.join(", ")} quedaron sin ejercicios.`}
              </strong>{" "}
              Así no se puede guardar: corregí el texto y revisalo de nuevo.
            </p>
          )}
          {armada.diasVacios.length === 0 && validacion !== null && !validacion.ok && (
            <p role="alert">
              <strong>{validacion.motivo}</strong> Así no se puede guardar: corregí el texto y revisalo de nuevo.
            </p>
          )}
          <p className="tarjeta-rutina-acciones">
            <button
              type="button"
              className="primario"
              disabled={!sePuedeGuardar || ocupado}
              onClick={() => void guardar()}
            >
              Guardar rutina
            </button>
          </p>
          <p>Se guarda en Mis rutinas. Tu plan activo no cambia.</p>
          {fallo !== null && (
            <p role="alert">
              <strong>{fallo}</strong>
            </p>
          )}
        </section>
      )}
    </main>
  );
}
