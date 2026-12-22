// REQ-F5-08 · TST-F5-016 · TST-F5-017 · TST-F5-140 · TST-F5-141 · TST-F5-143 · TASK-F5-27
// Corregir o borrar una serie ya guardada (DES-F5-09): el mismo formulario de la serie, con lo que se había anotado, y
// "Borrar serie" con su confirmación. La usan la sesión en curso y el detalle de un día en Evolución. No escribe: pide.

import { useEffect, useRef, useState } from "react";
import { medidaDe } from "../../catalogo/medida";
import { hayCorteDolor } from "../../domain/progresion/bajadas";
import type { Centesimas, EjercicioBase, ModoCarga, Serie } from "../../domain/tipos";
import { mostrarCarga } from "../../domain/unidades";
import { mensajeDeGuardar } from "../errorGuardar";
import { boton } from "../estilos";
import { SerieForm, type SerieValida, type ValoresSerie } from "./Serie";

/** Cómo se anota un ejercicio: por kg, por segundos o por repeticiones. */
export const modoDe = (e: Pick<EjercicioBase, "paso"> | undefined): ModoCarga =>
  e === undefined || typeof e.paso === "number" ? "kg" : e.paso;

/**
 * El modo de una serie ya guardada: si está en segundos o en repeticiones lo dice ella, no la ficha de hoy (una plancha
 * de antes de D143 quedó en repeticiones y así se corrige).
 */
export function modoDeSerie(s: Pick<Serie, "segundos">, deLaFicha: ModoCarga): ModoCarga {
  if (s.segundos !== null) return "segundos";
  return deLaFicha === "segundos" ? "reps" : deLaFicha;
}

/** Lo anotado en la serie, como texto para el formulario y en la unidad en que se cargó: así lo que no se toca no cambia. */
export function valoresDeSerie(s: Serie, modo: ModoCarga, unilateral: boolean): ValoresSerie {
  return {
    carga: modo === "kg" ? mostrarCarga(s, s.unidad) : "",
    reps: String(s.reps ?? s.segundos ?? ""),
    rir: s.rir === null ? "" : String(s.rir),
    ...(unilateral && s.porLado !== undefined ? { izq: String(s.porLado.izq), der: String(s.porLado.der) } : {}),
  };
}

/** La serie con los valores corregidos. Sin dolor que corte, la zona del dolor ya no corresponde y se va. */
export function serieCorregida(s: Serie, v: SerieValida, dolor: number, punzante: boolean): Serie {
  const { porLado: _antes, ...resto } = s;
  const nueva: Serie = {
    ...resto,
    carga: v.carga,
    cargaIngresada: v.cargaIngresada,
    reps: v.reps,
    segundos: v.segundos,
    // Una serie por segundos no pide RIR (D142), pero una vieja que lo tiene lo conserva.
    rir: v.segundos === null ? v.rir : s.rir,
    dolor,
    punzante,
    ...(v.porLado === undefined ? {} : { porLado: v.porLado }),
  };
  return hayCorteDolor(nueva) ? nueva : { ...nueva, zonaDolor: null };
}

type Props = {
  serie: Serie;
  etiqueta: string;
  modo: ModoCarga;
  /** Paso del equipo en centésimas de kg. */
  paso: number;
  unilateral?: boolean;
  /** El tope de la semana del ejercicio en la sesión en curso (REQ-F6-03); en una sesión pasada no hay aviso. */
  topeSemana?: Centesimas | null;
  alGuardar: (serie: Serie, sobreTope: boolean) => Promise<void>;
  alBorrar: (serie: Serie) => Promise<void>;
  alCancelar: () => void;
};

export function CorregirSerie(p: Props) {
  const { serie, modo } = p;
  const unilateral = p.unilateral === true;
  const [borrando, setBorrando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const ocupado = useRef(false);
  const marco = useRef<HTMLDivElement>(null);
  const cancelarBorrar = useRef<HTMLButtonElement>(null);
  // El foco entra al formulario al abrirse y a la confirmación al pedir el borrado (REQ-F5-16).
  useEffect(() => {
    if (borrando) cancelarBorrar.current?.focus();
    else marco.current?.focus();
  }, [borrando]);

  async function borrar() {
    if (ocupado.current) return; // un doble toque borra una vez
    ocupado.current = true;
    setFallo(null);
    try {
      await p.alBorrar(serie);
    } catch (e) {
      setFallo(mensajeDeGuardar(e));
    } finally {
      ocupado.current = false;
    }
  }

  return (
    <div ref={marco} tabIndex={-1} className="corregir-serie">
      {borrando ? (
        <div role="alertdialog" aria-label={`Borrar ${p.etiqueta}`} className="corregir-confirmar">
          <p>¿Borrar esta serie? No se puede deshacer.</p>
          <div className="corregir-acciones">
            <button ref={cancelarBorrar} type="button" style={boton} onClick={() => setBorrando(false)}>
              No, dejarla
            </button>
            <button type="button" className="peligro" style={boton} onClick={() => void borrar()}>
              Sí, borrar
            </button>
          </div>
          {fallo !== null && <p role="alert">{fallo}</p>}
        </div>
      ) : (
        <>
          <SerieForm
            etiqueta={p.etiqueta}
            modo={modo}
            unidad={serie.unidad}
            medida={medidaDe(serie.ejercicioId)}
            paso={p.paso}
            inicial={valoresDeSerie(serie, modo, unilateral)}
            correccion={{ dolor: serie.dolor, punzante: serie.punzante }}
            // Una carga que ya estaba sobre el tope ya se confirmó: solo se avisa si la corrección lo pasa.
            topeSemana={p.topeSemana != null && serie.carga <= p.topeSemana ? p.topeSemana : null}
            soloLectura={false}
            unilateral={unilateral}
            alConfirmar={(v, extra) =>
              p.alGuardar(serieCorregida(serie, v, extra.dolor, extra.punzante), extra.sobreTope)
            }
          />
          <div className="corregir-acciones">
            <button type="button" style={boton} onClick={p.alCancelar}>
              Cancelar
            </button>
            <button type="button" style={boton} onClick={() => setBorrando(true)}>
              Borrar serie
            </button>
          </div>
        </>
      )}
    </div>
  );
}
