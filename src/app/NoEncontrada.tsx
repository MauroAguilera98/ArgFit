// REQ-F1-15 · TST-F1-041 · TASK-F1-09 · TASK-D1-05
// Pantalla de dirección desconocida: la usa el arranque y la ficha de la biblioteca (PAR-62).
import { Link } from "wouter";

export function NoEncontrada() {
  return (
    <main>
      <h1>No encontramos esa pantalla</h1>
      <p>
        <Link href="/" className="boton-enlace">
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}
