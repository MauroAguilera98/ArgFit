// REQ-F7-11 · REQ-F11-04 · TST-F7-028 · TST-F7-029 · TASK-D4-22 · DES-D4-12
// Insignias de logros: una cuadrícula con todos; los ganados con una medalla y los pendientes con un candado y atenuados.
// El estado va escrito (no solo el ícono). La lista con fechas y avances está en la sección Logros.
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
  if (filas.length === 0) return null;
  const ganados = filas.filter((f) => f.fecha !== null).length;
  return (
    <section aria-labelledby="titulo-insignias">
      <h2 id="titulo-insignias">Insignias</h2>
      <p>{`${ganados} de ${filas.length} ganadas.`}</p>
      <ul className="insignias">
        {filas.map((f) => (
          <li key={f.id} className={f.fecha === null ? "insignia bloqueada" : "insignia ganada"}>
            {f.fecha === null ? <Candado /> : <Medalla />}
            <span>{f.titulo}</span>
            <span className="solo-lector">{f.fecha === null ? ", pendiente" : ", ganada"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
