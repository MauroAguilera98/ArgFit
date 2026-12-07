// REQ-F4-10 · REQ-F4-11 · REQ-F4-24 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · TST-F4-074 · TST-F4-075 · TASK-F4-12
// "Días de tu rutina" (D61): un día por sesión. Los días de movilidad y postura viven en Mi perfil (D103).
import { useState } from "react";
import { NOMBRES_DIA, validarDiasPorSesion } from "../../domain/dias";
import type { Plan, VersionRutina } from "../../domain/tipos";
import { boton, campo, lista } from "../estilos";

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
  guardarDias: (diasSemana: number[]) => Promise<void>;
};

export function DiasRutina({ version, plan, guardarDias }: Props) {
  const [dias, setDias] = useState<number[]>(() => [...plan.diasSemana].sort((a, b) => a - b));
  const [errorDias, setErrorDias] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviarDias() {
    setAviso(null);
    const v = validarDiasPorSesion(dias);
    if (!v.ok) return setErrorDias(v.motivo);
    setErrorDias(null);
    try {
      await guardarDias(dias);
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
      {aviso !== null && <p role="status">{aviso}</p>}
    </section>
  );
}
