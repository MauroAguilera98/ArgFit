// REQ-F7-11 · REQ-F11-04 · TST-F7-028 · TST-F7-029 · TASK-D4-22 · DES-D4-12
// REQ-F11-04 · TST-F11-007 · TST-F11-008 · TST-F11-009 · TASK-F7-03 · DES-D4-15
// Insignias de logros: una cuadrícula con todos; los ganados con una medalla y los pendientes con un candado y atenuados.
// El estado va escrito (no solo el ícono). Cada insignia es un botón: al tocarla se abre debajo un panel con la condición y
// el avance (pendiente) o la fecha (ganada); tocarla de nuevo o "Cerrar" lo cierra (D72).
import { useId, useRef, useState } from "react";
import type { FilaLogro } from "../../domain/logros";

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Medalla() {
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

export function Insignias({ filas }: { filas: readonly FilaLogro[] }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const idPanel = useId();
  const botones = useRef(new Map<string, HTMLButtonElement>());
  if (filas.length === 0) return null;
  const ganados = filas.filter((f) => f.fecha !== null).length;
  const elegida = filas.find((f) => f.id === abierta);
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
      <ul className="insignias">
        {filas.map((f) => (
          <li key={f.id} className={f.fecha === null ? "insignia bloqueada" : "insignia ganada"}>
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
              {f.fecha === null ? <Candado /> : <Medalla />}
              <span>{f.titulo}</span>
              <span className="solo-lector">{f.fecha === null ? ", pendiente" : ", ganada"}</span>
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
              <p>Ganada el {elegida.fecha}.</p>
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
