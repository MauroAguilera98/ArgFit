// REQ-F1-15 · TST-F1-041 · TASK-F1-09 · TASK-D1-05 · TASK-D4-60 · DES-D4-43
// Pantalla de dirección desconocida: la usa el arranque y la ficha de la biblioteca (PAR-62).
// Mismo contenedor y márgenes que las demás pantallas (DES-D4-43), con una línea que dice qué pasó y la salida.
import { Link } from "wouter";
import { pantalla } from "../features/estilos";

export function NoEncontrada() {
  return (
    <main style={pantalla}>
      <h1>No encontramos esa pantalla</h1>
      <p>Puede que la dirección esté mal escrita o que la pantalla ya no exista.</p>
      <p>
        <Link href="/" className="boton-enlace">
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}
