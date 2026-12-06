// REQ-F8-06 · REQ-F8-10 · TST-F8-015 · TST-F8-016 · TST-F8-025 · TASK-F8-02 · TASK-F8-03 · DES-D4-14
// Pausas (DES-D3-07, DES-D4-14): se declaran por semanas completas (de 1 a 4), desde la semana actual o una futura, sin
// superponerse. Opciones táctiles de 44 px, sin listas desplegables. La validación es la de `validarPausa`; esta pantalla
// solo pide y muestra.
import { useId, useState } from "react";
import type { ResultadoPausa } from "../../domain/semana";
import { sumarDias } from "../../domain/tiempo";
import type { DiaLogico, Pausa } from "../../domain/tipos";
import { boton, campo, lista } from "../estilos";

const SEMANAS_MIN = 1;
const SEMANAS_MAX = 4;
const INICIOS = ["Esta semana", "La que viene", "En 2 semanas"] as const;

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
  const nombreInicio = useId();
  const inicio = sumarDias(semanaActual, 7 * desde);
  const fin = sumarDias(inicio, 7 * (semanas - 1));
  return (
    <section aria-labelledby="titulo-pausas" className="tarjeta pausas-tarjeta">
      <h2 id="titulo-pausas">Pausas</h2>
      {pausas.length === 0 ? (
        <p>No tenés pausas declaradas.</p>
      ) : (
        <ul style={lista} className="pausas-filas">
          {pausas.map((p) => (
            <li key={p.id} className="pausa-fila">
              <span>
                Del {p.semanaDesde} al {p.semanaHasta}
                {p.motivo === "" ? "" : ` (${p.motivo})`}
                {p.terminoAntes ? ", terminó antes" : ""}
              </span>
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
        <fieldset className="chips-tipo pausa-grupo">
          <legend className="pausa-leyenda">Empieza</legend>
          {INICIOS.map((texto, i) => (
            <label key={texto} className="chip-opcion">
              <input type="radio" name={nombreInicio} checked={desde === i} onChange={() => setDesde(i)} />
              <span>{texto}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="contador-dias pausa-grupo">
          <legend className="pausa-leyenda">Semanas</legend>
          <button
            type="button"
            className="contador-boton"
            aria-label="Menos semanas"
            disabled={semanas <= SEMANAS_MIN}
            onClick={() => setSemanas((n) => Math.max(SEMANAS_MIN, n - 1))}
          >
            −
          </button>
          <output aria-live="polite">{semanas}</output>
          <span className="contador-unidad" aria-hidden="true">
            {semanas === 1 ? "semana" : "semanas"}
          </span>
          <button
            type="button"
            className="contador-boton"
            aria-label="Más semanas"
            disabled={semanas >= SEMANAS_MAX}
            onClick={() => setSemanas((n) => Math.min(SEMANAS_MAX, n + 1))}
          >
            +
          </button>
        </fieldset>
        {error !== null && (
          <p role="alert" className="pausa-error">
            {error}
          </p>
        )}
        <p>
          <label className="pausa-motivo">
            <span className="pausa-motivo-texto">Motivo (opcional)</span>
            <input
              style={{ ...campo, width: "100%" }}
              value={motivo}
              maxLength={60}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </label>
        </p>
        <button type="submit" className="primario ancho-completo" disabled={ocupado}>
          Declarar pausa
        </button>
      </form>
    </section>
  );
}
