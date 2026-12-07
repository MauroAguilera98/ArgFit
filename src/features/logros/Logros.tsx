// TASK-D4-22 · REQ-F11-04 · REQ-F11-03 · TST-F11-007 · TST-F11-008 · TST-F11-009 · TASK-F11-01 · TASK-F7-03 · DES-D4-15
// Pantalla de logros (DES-F11-02): las insignias (la condición y el avance de una pendiente se ven al tocarla) y la lista de
// ganados con su fecha. No hay lista aparte de pendientes (D72). Sin culpa (P4).
import type { FilaLogro } from "../../domain/logros";
import { lista, pantalla } from "../estilos";
import { Insignias } from "../personaje/Insignias";

export function Logros({ filas }: { filas: readonly FilaLogro[] }) {
  const ganados = filas.filter((f) => f.fecha !== null);
  return (
    <main style={pantalla}>
      <h1>Logros</h1>
      <Insignias filas={filas} />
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
    </main>
  );
}
