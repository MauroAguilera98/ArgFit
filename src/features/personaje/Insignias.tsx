// REQ-F11-05 · TST-F11-010 · TST-F11-011 · TASK-D4-43 · DES-D4-31 · TASK-D4-51 · TASK-D4-73
// REQ-F7-11 · REQ-F11-04 · TST-F7-028 · TST-F7-029 · TASK-D4-22 · DES-D4-12
// REQ-F11-04 · TST-F11-007 · TST-F11-008 · TST-F11-009 · TASK-F7-03 · DES-D4-15
// Insignias de logros: una cuadrícula con todos; los ganados con una medalla y los pendientes con un candado y atenuados.
// El estado va escrito (no solo el ícono). Cada insignia es un botón: al tocarla se abre debajo un panel con la condición y
// el avance (pendiente) o la fecha (ganada); tocarla de nuevo o "Cerrar" lo cierra (D72).
import { useId, useRef, useState } from "react";
import type { FilaLogro } from "../../domain/logros";
import { fechaLegible } from "../../ui/fechas";

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function Medalla() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...trazo}>
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5L15 13.5" />
    </svg>
  );
}

function Candado() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...trazo}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  );
}

/** Fracción del anillo: de 0 a 1. Sin conteo, con meta de 0 o menos, o sin avance es 0; más que la meta es 1 (TST-F11-011). */
export function fraccionAvance(progreso: FilaLogro["progreso"]): number {
  if (progreso === null || !Number.isFinite(progreso.actual) || !Number.isFinite(progreso.meta)) return 0;
  if (progreso.meta <= 0 || progreso.actual <= 0) return 0;
  return Math.min(1, progreso.actual / progreso.meta);
}

/** La insignia pendiente por conteo con más avance (la primera de la lista en empate), o null si no hay ninguna (REQ-F11-05). */
export function masCercana(filas: readonly FilaLogro[]): FilaLogro | null {
  let mejor: FilaLogro | null = null;
  for (const f of filas) {
    if (f.fecha !== null || f.progreso === null) continue;
    if (mejor === null || fraccionAvance(f.progreso) > fraccionAvance(mejor.progreso)) mejor = f;
  }
  return mejor;
}

/** Anillo de avance: una pista y un arco proporcional. Es solo dibujo; el número va en texto al lado. */
function AnilloAvance({ fraccion, grande = false, texto }: { fraccion: number; grande?: boolean; texto?: string }) {
  const lado = grande ? 72 : 32;
  const grosor = grande ? 7 : 4;
  const r = (lado - grosor) / 2;
  const largo = 2 * Math.PI * r;
  return (
    <svg
      viewBox={`0 0 ${lado} ${lado}`}
      aria-hidden="true"
      focusable="false"
      className={grande ? "anillo-avance grande" : "anillo-avance"}
      data-fraccion={fraccion.toFixed(2)}
    >
      <circle className="anillo-pista" cx={lado / 2} cy={lado / 2} r={r} strokeWidth={grosor} />
      {fraccion > 0 && (
        <circle
          className="anillo-arco"
          cx={lado / 2}
          cy={lado / 2}
          r={r}
          strokeWidth={grosor}
          strokeDasharray={`${(largo * fraccion).toFixed(1)} ${largo.toFixed(1)}`}
          transform={`rotate(-90 ${lado / 2} ${lado / 2})`}
        />
      )}
      {texto !== undefined && (
        <text
          className={texto.length > 5 ? "anillo-texto largo" : "anillo-texto"}
          x={lado / 2}
          y={lado / 2 + (texto.length > 5 ? 5 : 7)}
          textAnchor="middle"
        >
          {texto}
        </text>
      )}
    </svg>
  );
}

export function Insignias({ filas }: { filas: readonly FilaLogro[] }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const idPanel = useId();
  const botones = useRef(new Map<string, HTMLButtonElement>());
  if (filas.length === 0) return null;
  const ganados = filas.filter((f) => f.fecha !== null).length;
  const elegida = filas.find((f) => f.id === abierta);
  const cercana = masCercana(filas);
  const falta = cercana?.progreso ? Math.max(0, cercana.progreso.meta - cercana.progreso.actual) : 0;
  const cerrar = () => {
    // Al cerrar con el botón, el foco vuelve a la insignia que se había abierto.
    const id = abierta;
    setAbierta(null);
    if (id) botones.current.get(id)?.focus();
  };
  return (
    <section aria-labelledby="titulo-insignias">
      <h2 id="titulo-insignias">Insignias</h2>
      <p>{`${ganados} de ${filas.length} ganadas.`}</p>
      {cercana?.progreso && (
        <div className="tarjeta insignia-cercana">
          <AnilloAvance
            grande
            fraccion={fraccionAvance(cercana.progreso)}
            texto={`${cercana.progreso.actual}/${cercana.progreso.meta}`}
          />
          <p>
            <span className="insignia-cercana-rotulo">La más cercana</span>
            <strong>{cercana.titulo}</strong>
            <span>{falta > 0 ? `Con ${falta} más la ganás.` : "Ya casi es tuya."}</span>
          </p>
        </div>
      )}
      <ul className="insignias">
        {filas.map((f) => (
          <li
            key={f.id}
            className={
              f.fecha !== null
                ? "insignia ganada"
                : f.progreso !== null
                  ? "insignia bloqueada con-avance"
                  : "insignia bloqueada"
            }
          >
            <button
              type="button"
              className="insignia-boton"
              aria-expanded={abierta === f.id}
              aria-controls={idPanel}
              ref={(el) => {
                if (el) botones.current.set(f.id, el);
                else botones.current.delete(f.id);
              }}
              onClick={() => setAbierta(abierta === f.id ? null : f.id)}
            >
              {f.fecha !== null ? (
                <Medalla />
              ) : f.progreso !== null ? (
                <AnilloAvance fraccion={fraccionAvance(f.progreso)} />
              ) : (
                <Candado />
              )}
              <span>{f.titulo}</span>
              <span className="solo-lector">
                {f.fecha !== null
                  ? ", ganada"
                  : f.progreso !== null
                    ? `, pendiente, ${f.progreso.actual} de ${f.progreso.meta}`
                    : ", pendiente"}
              </span>
              {f.fecha === null && f.progreso !== null && (
                <span className="insignia-avance" aria-hidden="true">
                  {f.progreso.actual}/{f.progreso.meta}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <div id={idPanel} aria-live="polite" className={elegida ? "tarjeta detalle-insignia" : undefined}>
        {elegida && (
          <>
            <h3>{elegida.titulo}</h3>
            {elegida.fecha === null ? (
              <>
                <p>Pendiente: {elegida.condicion}</p>
                {elegida.progreso !== null && (
                  <p>{`Avance: llevás ${elegida.progreso.actual} de ${elegida.progreso.meta}.`}</p>
                )}
              </>
            ) : (
              <p>Ganada el {fechaLegible(elegida.fecha)}.</p>
            )}
            <button type="button" onClick={cerrar}>
              Cerrar
            </button>
          </>
        )}
      </div>
    </section>
  );
}
