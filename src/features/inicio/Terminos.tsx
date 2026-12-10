// REQ-F1-12 · TST-F1-031 · TASK-F1-01 · TST-F1-051 · TST-F1-052 · TASK-F1-06 · TASK-D4-48 · TASK-D4-61
// Términos de uso y privacidad: 8 puntos, solo lectura, sin conexión, con vuelta en 1 toque (DES-F1-01) y un índice de enlaces a cada punto (DES-D4-19).

import { TERMINOS } from "../../catalogo/aviso";
import { Volver } from "../../ui/Volver";
import { pantalla } from "../estilos";

/** El salto del enlace deja el foco en el punto (el navegador ya hace el scroll; sin animación si se pidió menos movimiento). */
const irAlPunto = (id: string) => document.getElementById(id)?.focus({ preventScroll: true });

export function Terminos() {
  return (
    <>
      {/* TASK-D4-61: "Volver" va fuera del <main>, como en las demás subpantallas: a 16 px del borde y no a 32. */}
      <Volver alternativa="/" />
      <main style={pantalla}>
        <h1>{TERMINOS.titulo}</h1>
        <p role="note">
          <em>{TERMINOS.borrador}</em>
        </p>
        <nav aria-label="Índice de términos" className="terminos-indice">
          <ul>
            {TERMINOS.puntos.map((p, i) => (
              <li key={p.titulo}>
                <a href={`#punto-${i + 1}`} onClick={() => irAlPunto(`punto-${i + 1}`)}>
                  {p.titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ol style={{ paddingLeft: 0, listStyle: "none" }}>
          {TERMINOS.puntos.map((p, i) => (
            <li key={p.titulo} id={`punto-${i + 1}`} tabIndex={-1} className="terminos-punto">
              <p>
                <strong>{p.titulo}</strong> {p.texto}
              </p>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
