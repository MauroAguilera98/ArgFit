// REQ-F4-10 · REQ-F4-11 · REQ-F4-24 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · TST-F4-074 · TST-F4-075 · TASK-F4-12 · REQ-F4-32 · TST-F4-108 · TST-F4-109 · TASK-F4-24
// "Días de tu rutina" (D61): un día por sesión, en cualquier orden (D152). Los días de movilidad y postura viven en Mi perfil (D103).
// Panel plegable como el de movilidad (REQ-F4-32): arranca cerrado y su título resume los días guardados.
import { useId, useState } from "react";
import { NOMBRES_DIA, validarDiasPorSesion } from "../../domain/dias";
import type { Plan, VersionRutina } from "../../domain/tipos";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { boton, campoSelect, lista } from "../estilos";

/** "lunes", "lunes y sábado", "lunes, miércoles y sábado"; "sin días" si no hay ninguno (REQ-F4-11, D71). */
export function resumenDias(dias: readonly number[]): string {
  const nombres = [...dias].sort((a, b) => a - b).map((d) => NOMBRES_DIA[d - 1] ?? "");
  if (nombres.length === 0) return "sin días";
  if (nombres.length === 1) return nombres[0] ?? "";
  return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

export const MENSAJE_GUARDAR_DIAS = "No pudimos guardar los días. Probá de nuevo.";

type Props = {
  version: VersionRutina;
  plan: Plan;
  /** El nombre de la sesión `i` esta semana, si no es siempre el mismo (cuerpo completo de 3 días alterna, D156). */
  nombreDeSesion?: (i: number) => string | undefined;
  guardarDias: (diasSemana: number[]) => Promise<void>;
};

export function DiasRutina({ version, plan, nombreDeSesion, guardarDias }: Props) {
  const [dias, setDias] = useState<number[]>(() => [...plan.diasSemana]);
  const [errorDias, setErrorDias] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Arranca cerrado, se cierra al guardar con éxito y el título dice los días guardados (REQ-F4-32).
  const [abierto, setAbierto] = useState(false);
  const [guardados, setGuardados] = useState<number[]>(() => [...plan.diasSemana]);
  const idBoton = useId();
  const idPanel = useId();

  async function enviarDias() {
    setAviso(null);
    const v = validarDiasPorSesion(dias);
    if (!v.ok) return setErrorDias(v.motivo);
    setErrorDias(null);
    try {
      await guardarDias(dias);
      setGuardados(dias);
      setAbierto(false);
      setAviso(
        plan.movimientos.length > 0
          ? "Días de la rutina guardados. Se borraron los cambios de día de semanas sueltas."
          : "Días de la rutina guardados.",
      );
    } catch {
      setErrorDias(MENSAJE_GUARDAR_DIAS);
    }
  }
  return (
    <section aria-label="Días de tu rutina" className="panel-plegable tarjeta dias-rutina">
      <h2>
        <button
          type="button"
          id={idBoton}
          className="panel-encabezado"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={() => setAbierto((a) => !a)}
        >
          <span>
            Días de tu rutina
            {/* Abierto, los días ya están en los selectores: el encabezado no los repite (pedido de Mauro). */}
            {!abierto && <span className="panel-atributo-estado"> · {resumenDias(guardados)}</span>}
          </span>
          <IconoChevronAbajo />
        </button>
      </h2>
      <div id={idPanel} hidden={!abierto} className="panel-cuerpo">
        <p>Elegí el día de cada sesión.</p>
        <ul style={lista}>
          {version.dias.map((d, i) => (
            // La posición identifica la sesión: Sesión 1, 2… en el orden de la rutina.
            // biome-ignore lint/suspicious/noArrayIndexKey: sesiones ordenadas por posición
            <li key={i} className="tarjeta dias-sesion">
              <label className="dias-sesion-fila">
                <span className="dias-sesion-numero" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="dias-sesion-texto">
                  <span className="dias-sesion-etiqueta">Sesión {i + 1}</span>
                  <span className="dias-sesion-nombre">{nombreDeSesion?.(i) ?? d.nombre}</span>
                </span>
                <select
                  className="dias-sesion-dia"
                  style={{ ...campoSelect, width: "100%", minWidth: 0 }}
                  aria-label={`Sesión ${i + 1}: ${nombreDeSesion?.(i) ?? d.nombre}`}
                  value={dias[i] ?? ""}
                  onChange={(ev) => {
                    const n = Number(ev.target.value);
                    setDias((ds) => ds.map((x, k) => (k === i ? n : x)));
                    setErrorDias(null);
                    setAviso(null);
                  }}
                >
                  {NOMBRES_DIA.map((nombre, k) => (
                    <option key={nombre} value={k + 1}>
                      {nombre}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
        {plan.movimientos.length > 0 && <p>Al guardar, se borran los cambios de día que hiciste en semanas sueltas.</p>}
        {errorDias !== null && (
          <p role="alert">
            <strong>{errorDias}</strong>
          </p>
        )}
        <button type="button" className="dias-rutina-guardar" style={boton} onClick={() => void enviarDias()}>
          Guardar días de la rutina
        </button>
      </div>
      {aviso !== null && <p role="status">{aviso}</p>}
    </section>
  );
}
