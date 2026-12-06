// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · TST-F4-074 · TST-F4-075 · TASK-F4-12
// "Días de tu rutina" (D61): un día por sesión y, aparte, el recuadro opcional de movilidad y postura con días propios.
import { useId, useState } from "react";
import { diasDeMovilidadDelPlan, NOMBRES_DIA, validarDiasMovilidad, validarDiasPorSesion } from "../../domain/dias";
import type { Plan, VersionRutina } from "../../domain/tipos";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { boton, campo, lista } from "../estilos";

/** "lunes", "lunes y sábado", "lunes, miércoles y sábado"; "sin días" si no hay ninguno (REQ-F4-11, D70). */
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
  guardarDias: (diasSemana: number[]) => Promise<void>;
  guardarMovilidad: (dias: number[]) => Promise<void>;
};

export function DiasRutina({ version, plan, guardarDias, guardarMovilidad }: Props) {
  const [dias, setDias] = useState<number[]>(() => [...plan.diasSemana].sort((a, b) => a - b));
  const [movilidad, setMovilidad] = useState<number[]>(() => diasDeMovilidadDelPlan(plan));
  const [errorDias, setErrorDias] = useState<string | null>(null);
  const [errorMovilidad, setErrorMovilidad] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // El panel arranca cerrado, se cierra al guardar con éxito y su título resume los días guardados (REQ-F4-11, D70).
  const [abierto, setAbierto] = useState(false);
  const [guardados, setGuardados] = useState<number[]>(() => diasDeMovilidadDelPlan(plan));
  const idPanel = useId();
  const idBoton = useId();

  async function enviarDias() {
    setAviso(null);
    const v = validarDiasPorSesion(dias);
    if (!v.ok) return setErrorDias(v.motivo);
    setErrorDias(null);
    try {
      await guardarDias(dias);
      // Si nunca eligió movilidad, las casillas siguen a los días propuestos para los días nuevos.
      if (plan.diasMovilidad === undefined) {
        const propuestos = diasDeMovilidadDelPlan({ diasSemana: dias });
        setMovilidad(propuestos);
        setGuardados(propuestos);
      }
      setAviso(
        plan.movimientos.length > 0
          ? "Días de la rutina guardados. Se borraron los cambios de día de semanas sueltas."
          : "Días de la rutina guardados.",
      );
    } catch {
      setErrorDias(MENSAJE_GUARDAR_DIAS);
    }
  }
  async function enviarMovilidad() {
    setAviso(null);
    const ordenados = [...movilidad].sort((a, b) => a - b);
    const v = validarDiasMovilidad(ordenados);
    if (!v.ok) return setErrorMovilidad(v.motivo);
    setErrorMovilidad(null);
    try {
      await guardarMovilidad(ordenados);
      setGuardados(ordenados);
      setAbierto(false);
      setAviso("Días de movilidad y postura guardados.");
    } catch {
      setErrorMovilidad(MENSAJE_GUARDAR_DIAS);
    }
  }
  const alternar = (n: number) => setMovilidad((m) => (m.includes(n) ? m.filter((d) => d !== n) : [...m, n]));

  return (
    <section aria-labelledby="titulo-dias-rutina">
      <h2 id="titulo-dias-rutina">Días de tu rutina</h2>
      <p>Elegí el día de cada sesión, en orden.</p>
      <ul style={lista}>
        {version.dias.map((d, i) => (
          // La posición identifica la sesión: Sesión 1, 2… en el orden de la rutina.
          // biome-ignore lint/suspicious/noArrayIndexKey: sesiones ordenadas por posición
          <li key={i} className="tarjeta">
            <label style={{ display: "grid", gap: 4 }}>
              Sesión {i + 1}: {d.nombre}
              <select
                style={{ ...campo, width: "100%", minWidth: 0 }}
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
      <div className="panel-plegable tarjeta">
        <h3>
          <button
            type="button"
            id={idBoton}
            className="panel-encabezado"
            aria-expanded={abierto}
            aria-controls={idPanel}
            onClick={() => setAbierto((a) => !a)}
          >
            <span>Movilidad y postura (opcional) · {resumenDias(guardados)}</span>
            <IconoChevronAbajo />
          </button>
        </h3>
        <section id={idPanel} aria-labelledby={idBoton} hidden={!abierto} className="panel-cuerpo">
          <p>Podés repetir los días de tus sesiones de fuerza.</p>
          <fieldset className="panel-dias">
            <legend className="solo-lector">Días de movilidad y postura</legend>
            {NOMBRES_DIA.map((nombre, i) => (
              <label
                key={nombre}
                style={{ display: "inline-flex", gap: 8, alignItems: "center", minHeight: 44, marginRight: 16 }}
              >
                <input
                  type="checkbox"
                  style={{ width: 24, height: 24 }}
                  checked={movilidad.includes(i + 1)}
                  onChange={() => {
                    alternar(i + 1);
                    setErrorMovilidad(null);
                    setAviso(null);
                  }}
                />
                {nombre}
              </label>
            ))}
          </fieldset>
          {errorMovilidad !== null && (
            <p role="alert">
              <strong>{errorMovilidad}</strong>
            </p>
          )}
          <p>
            <button type="button" style={boton} onClick={() => void enviarMovilidad()}>
              Guardar movilidad y postura
            </button>
          </p>
        </section>
      </div>
      {aviso !== null && <p role="status">{aviso}</p>}
    </section>
  );
}
