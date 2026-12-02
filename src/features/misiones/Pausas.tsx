// REQ-F8-06 · TST-F8-015 · TST-F8-016 · TASK-F8-02
// Pausas (DES-D3-07): se declaran por semanas completas (de 1 a 4), desde la semana actual o una futura, sin superponerse.
// La validación es la de `validarPausa`; esta pantalla solo pide y muestra.
import { useState } from "react";
import type { ResultadoPausa } from "../../domain/semana";
import { sumarDias } from "../../domain/tiempo";
import type { DiaLogico, Pausa } from "../../domain/tipos";
import { boton, campo, lista } from "../estilos";

type Props = {
  pausas: readonly Pausa[];
  /** Lunes de la semana actual. */
  semanaActual: DiaLogico;
  validar: (p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta">) => ResultadoPausa;
  alDeclarar: (p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta" | "motivo">) => Promise<void>;
  alTerminarAntes: (id: string) => Promise<void>;
};

export function Pausas({ pausas, semanaActual, validar, alDeclarar, alTerminarAntes }: Props) {
  const [desde, setDesde] = useState(0);
  const [semanas, setSemanas] = useState(1);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const inicio = sumarDias(semanaActual, 7 * desde);
  const fin = sumarDias(inicio, 7 * (semanas - 1));
  return (
    <section aria-labelledby="titulo-pausas">
      <h2 id="titulo-pausas">Pausas</h2>
      {pausas.length === 0 ? (
        <p>No tenés pausas declaradas.</p>
      ) : (
        <ul style={lista}>
          {pausas.map((p) => (
            <li key={p.id}>
              Del {p.semanaDesde} al {p.semanaHasta}
              {p.motivo === "" ? "" : ` (${p.motivo})`}
              {p.terminoAntes ? ", terminó antes" : ""}{" "}
              <button type="button" style={boton} onClick={() => void alTerminarAntes(p.id)}>
                Terminar pausa
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const p = { id: `pausa-${inicio}`, semanaDesde: inicio, semanaHasta: fin, motivo };
          const r = validar(p);
          if (!r.ok) return setError(r.motivo);
          setError(null);
          setOcupado(true);
          try {
            await alDeclarar(p);
          } finally {
            setOcupado(false);
          }
        }}
      >
        <p>
          <label>
            Empieza{" "}
            <select style={campo} value={desde} onChange={(e) => setDesde(Number(e.target.value))}>
              <option value={0}>esta semana</option>
              <option value={1}>la semana que viene</option>
              <option value={2}>en 2 semanas</option>
            </select>
          </label>
        </p>
        <p>
          <label>
            Semanas{" "}
            <select style={campo} value={semanas} onChange={(e) => setSemanas(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Motivo (opcional){" "}
            <input style={campo} value={motivo} maxLength={60} onChange={(e) => setMotivo(e.target.value)} />
          </label>
        </p>
        {error !== null && <p role="alert">{error}</p>}
        <button type="submit" style={boton} disabled={ocupado}>
          Declarar pausa
        </button>
      </form>
    </section>
  );
}
