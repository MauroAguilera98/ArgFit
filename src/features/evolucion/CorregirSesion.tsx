// REQ-F5-08 · TST-F5-016 · TST-F5-017 · TST-F5-141 · TASK-F5-27
// Corregir o borrar lo de una sesión ya terminada (DES-F5-09), al pie de su detalle en Evolución: plegado, con cada serie
// por separado (en el detalle van juntas las iguales) y el borrado de la sesión entera, las dos cosas con confirmación.

import { useEffect, useRef, useState } from "react";
import { TEXTO_PECHO_DESPUES, TEXTO_SENALES_ALARMA } from "../../catalogo/alarma";
import { BIBLIOTECA, nombreDe, unilateral } from "../../catalogo/biblioteca";
import { tiempoDe } from "../../catalogo/medida";
import { hayCorteDolor } from "../../domain/progresion/bajadas";
import { ZONA_PECHO } from "../../domain/progresion/zonas";
import { type EjercicioPropio, posicionYNumero, type Serie, type Unidad } from "../../domain/tipos";
import { mostrarCarga } from "../../domain/unidades";
import { mensajeDeGuardar } from "../errorGuardar";
import { boton } from "../estilos";
import { CorregirSerie, modoDe, modoDeSerie } from "../sesion/CorregirSerie";
import { CONSULTAR_PROFESIONAL, PreguntaZona } from "../sesion/Dolor";

export type ServiciosCorreccion = {
  editarSerie: (serie: Serie) => Promise<void>;
  /** La zona de un dolor que corta (REQ-F6-04); dice si el ejercicio quedó en pausa. */
  asignarZona: (serie: Serie, zona: string) => Promise<{ bloqueado: boolean }>;
  borrarSerie: (serie: Serie) => Promise<void>;
  borrarSesion: (sesionId: string) => Promise<void>;
};

type Props = {
  sesionId: string;
  /** Todas las series guardadas; se muestran las de trabajo de esta sesión. */
  series: readonly Serie[];
  propios: readonly (Pick<EjercicioPropio, "id" | "nombre"> & Partial<Pick<EjercicioPropio, "modo" | "paso">>)[];
  unidad: Unidad;
  servicios: ServiciosCorreccion;
};

const PASO_POR_DEFECTO = 250;

export function CorregirSesion({ sesionId, series, propios, unidad, servicios }: Props) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const [borrando, setBorrando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  // La serie corregida a un dolor que corta: se le pregunta la zona, como en la sesión (REQ-F6-04).
  const [zonaDe, setZonaDe] = useState<string | null>(null);
  const [pechoDe, setPechoDe] = useState<string | null>(null);
  const [enPausa, setEnPausa] = useState<string | null>(null);
  const ocupado = useRef(false);
  const volver = useRef<string | null>(null);
  const marco = useRef<HTMLDetailsElement>(null);
  const dejar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (borrando) dejar.current?.focus();
  }, [borrando]);
  // Al cerrar una corrección el foco vuelve a su botón o, si la serie se borró, al título del plegable (REQ-F5-16).
  useEffect(() => {
    if (abierta !== null || volver.current === null) return;
    const id = volver.current;
    volver.current = null;
    const suyo = [...(marco.current?.querySelectorAll<HTMLElement>("[data-corregir]") ?? [])].find(
      (b) => b.dataset.corregir === id,
    );
    (suyo ?? marco.current?.querySelector("summary"))?.focus();
  }, [abierta]);
  const cerrar = (id: string) => {
    volver.current = id;
    setAbierta(null);
  };
  const propias = series
    .filter((s) => s.sesionId === sesionId && !s.calentamiento)
    .sort((a, b) => a.confirmadaEn - b.confirmadaEn || (a.id < b.id ? -1 : 1));

  async function elegirZona(s: Serie, zona: string) {
    if (ocupado.current) return;
    ocupado.current = true;
    setFallo(null);
    try {
      const { bloqueado } = await servicios.asignarZona(s, zona);
      setPechoDe(zona === ZONA_PECHO ? s.id : null);
      setEnPausa(bloqueado && zona !== ZONA_PECHO ? s.id : null);
      setZonaDe(null);
    } catch (e) {
      setFallo(mensajeDeGuardar(e));
    } finally {
      ocupado.current = false;
    }
  }

  async function borrar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setFallo(null);
    // La tarjeta de la sesión se va con ella: el foco queda en el título de la pantalla, sin moverla (REQ-F5-16).
    const titulo = marco.current?.closest("main")?.querySelector<HTMLElement>("h1");
    try {
      await servicios.borrarSesion(sesionId);
      if (titulo != null) {
        titulo.tabIndex = -1;
        titulo.focus({ preventScroll: true });
      }
    } catch (e) {
      setFallo(mensajeDeGuardar(e));
    } finally {
      ocupado.current = false;
    }
  }

  return (
    <details ref={marco} className="corregir-sesion">
      <summary className="desplegable">Corregir o borrar</summary>
      {propias.length > 0 && (
        <ul className="corregir-lista">
          {propias.map((s) => {
            const ficha = BIBLIOTECA.find((e) => e.id === s.ejercicioId);
            const propio = propios.find((e) => e.id === s.ejercicioId);
            const modo = modoDeSerie(s, ficha !== undefined ? modoDe(ficha) : (propio?.modo ?? "kg"));
            const nombre = nombreDe(s.ejercicioId, propios) ?? "Un ejercicio tuyo";
            const etiqueta = `${nombre}, serie ${posicionYNumero(s).numero}`;
            if (abierta === s.id) {
              return (
                <li key={s.id}>
                  <CorregirSerie
                    serie={s}
                    etiqueta={etiqueta}
                    modo={modo}
                    paso={typeof ficha?.paso === "number" ? ficha.paso : (propio?.paso ?? PASO_POR_DEFECTO)}
                    unilateral={ficha !== undefined && unilateral(ficha)}
                    alGuardar={async (nueva) => {
                      await servicios.editarSerie(nueva);
                      setEnPausa(null);
                      setPechoDe(null);
                      setZonaDe(hayCorteDolor(nueva) && nueva.zonaDolor === null ? s.id : null);
                      cerrar(s.id);
                    }}
                    alBorrar={async (x) => {
                      await servicios.borrarSerie(x);
                      cerrar(x.id);
                    }}
                    alCancelar={() => cerrar(s.id)}
                  />
                </li>
              );
            }
            return (
              <li key={s.id} className="serie-hecha-fila">
                <span>
                  {etiqueta}: {modo === "kg" ? `${mostrarCarga(s, unidad)} ${unidad} × ` : ""}
                  {s.reps ?? tiempoDe(s.ejercicioId, s.segundos ?? 0)}
                </span>
                <button
                  type="button"
                  className="corregir-boton"
                  data-corregir={s.id}
                  aria-label={`Corregir ${etiqueta}`}
                  onClick={() => setAbierta(s.id)}
                >
                  Corregir
                </button>
                {zonaDe === s.id && hayCorteDolor(s) && s.zonaDolor === null && (
                  <PreguntaZona soloLectura={false} alElegir={(z) => void elegirZona(s, z)} />
                )}
                {pechoDe === s.id && (
                  <p role="alert">
                    {TEXTO_SENALES_ALARMA} {TEXTO_PECHO_DESPUES}
                  </p>
                )}
                {enPausa === s.id && (
                  <p role="status">Este ejercicio quedó en pausa por el dolor. {CONSULTAR_PROFESIONAL}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {borrando ? (
        <div role="alertdialog" aria-label="Borrar la sesión" className="corregir-confirmar">
          <p>¿Borrar la sesión con todas sus series? También se resta la XP que dio. No se puede deshacer.</p>
          <div className="corregir-acciones">
            <button ref={dejar} type="button" style={boton} onClick={() => setBorrando(false)}>
              No, dejarla
            </button>
            <button type="button" className="peligro" style={boton} onClick={() => void borrar()}>
              Sí, borrar
            </button>
          </div>
          {fallo !== null && <p role="alert">{fallo}</p>}
        </div>
      ) : (
        <button type="button" style={boton} onClick={() => setBorrando(true)}>
          Borrar la sesión
        </button>
      )}
      {fallo !== null && !borrando && <p role="alert">{fallo}</p>}
    </details>
  );
}
