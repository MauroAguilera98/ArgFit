// REQ-F1-12 · TST-F1-031 · TASK-F1-01
// Términos de uso y privacidad: 8 puntos, solo lectura, sin conexión, con vuelta en 1 toque (DES-F1-01).
import { Link } from "wouter";
import { TERMINOS } from "../../catalogo/aviso";
import { pantalla } from "../estilos";

export function Terminos() {
  return (
    <main style={pantalla}>
      <h1>{TERMINOS.titulo}</h1>
      <p>
        <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Volver
        </Link>
      </p>
      <p role="note">
        <em>{TERMINOS.borrador}</em>
      </p>
      <ol style={{ paddingLeft: 0, listStyle: "none" }}>
        {TERMINOS.puntos.map((p) => (
          <li key={p.titulo}>
            <p>
              <strong>{p.titulo}</strong> {p.texto}
            </p>
          </li>
        ))}
      </ol>
    </main>
  );
}
