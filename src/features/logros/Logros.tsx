// TASK-D4-51 · TASK-D4-22 · REQ-F11-04 · REQ-F11-03 · TST-F11-007 · TST-F11-008 · TST-F11-009 · TASK-F11-01 · TASK-F7-03 · DES-D4-15 · TASK-D4-79 · DES-D4-54
// Pantalla de logros (DES-F11-02): las insignias (la condición y el avance de una pendiente se ven al tocarla) y la lista de
// ganados con su fecha. No hay lista aparte de pendientes (D72). Sin culpa (P4).
import type { FilaLogro } from "../../domain/logros";
import { fechaLegible } from "../../ui/fechas";
import { pantalla } from "../estilos";
import { Insignias, Medalla } from "../personaje/Insignias";

export function Logros({ filas }: { filas: readonly FilaLogro[] }) {
  // Del más nuevo al más viejo (pedido de Mauro: lista con medalla y fecha legible).
  const ganados = filas
    .filter((f) => f.fecha !== null)
    .sort((a, b) => ((a.fecha ?? "") < (b.fecha ?? "") ? 1 : (a.fecha ?? "") > (b.fecha ?? "") ? -1 : 0));
  return (
    <main style={pantalla}>
      <h1>Logros</h1>
      <Insignias filas={filas} />
      {ganados.length === 0 && <p>Todavía no ganaste logros. El primero llega con tu primera sesión.</p>}
      {ganados.length > 0 && (
        <section aria-labelledby="titulo-ganados">
          <h2 id="titulo-ganados">Ganados</h2>
          <ul className="lista-ganados">
            {ganados.map((f) => (
              <li key={f.id}>
                <span className="lista-ganados-medalla" aria-hidden="true">
                  <Medalla />
                </span>
                <span className="lista-ganados-titulo">{f.titulo}</span>
                <span className="lista-ganados-fecha">
                  <span className="solo-lector">, ganado el </span>
                  {fechaLegible(f.fecha ?? "")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
