// REQ-F11-04 · REQ-F11-03 · TST-F11-007 · TST-F11-008 · TASK-F11-01
// Pantalla de logros (DES-F11-02): ganados con su fecha y pendientes con la condición en palabras y el avance. El estado va
// en texto (no solo en un ícono) y cada fila es un elemento de lista completo para el lector de pantalla. Sin culpa (P4).
import { Link } from "wouter";
import type { FilaLogro } from "../../domain/logros";
import { lista, pantalla } from "../estilos";

export function Logros({ filas }: { filas: readonly FilaLogro[] }) {
  const ganados = filas.filter((f) => f.fecha !== null);
  const pendientes = filas.filter((f) => f.fecha === null);
  return (
    <main style={pantalla}>
      <h1>Logros</h1>
      {ganados.length === 0 && <p>Todavía no ganaste logros. El primero llega con tu primera sesión.</p>}
      {ganados.length > 0 && (
        <section aria-labelledby="titulo-ganados">
          <h2 id="titulo-ganados">Ganados ({ganados.length})</h2>
          <ul style={lista}>
            {ganados.map((f) => (
              <li key={f.id}>
                Ganado: {f.titulo}, el {f.fecha}.
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="titulo-pendientes">
        <h2 id="titulo-pendientes">Para ganar</h2>
        <ul style={lista}>
          {pendientes.map((f) => (
            <li key={f.id}>
              Pendiente: {f.titulo}. {f.condicion}
              {f.progreso === null ? "" : `: llevás ${f.progreso.actual} de ${f.progreso.meta}`}.
            </li>
          ))}
        </ul>
      </section>
      <p>
        <Link href="/personaje" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Volver al personaje
        </Link>
      </p>
    </main>
  );
}
