// REQ-F2-21 · REQ-F2-19 · TST-F2-080 · TST-F2-065 · TASK-F2-23 · DES-F2-10
// Índice de la guía para empezar (DES-F2-10): lo abre el libro de la Biblioteca. Primero la guía de máquinas, que ya existía,
// y los apartados para principiantes en el orden que eligió Mauro. Cada fila es un acceso con estilo de botón a todo el ancho,
// con el título y una línea de qué tiene (DES-D4-34).
import { Link } from "wouter";
import { APARTADOS_GUIA, rutaApartado } from "../../catalogo/guiaPrincipiantes";
import { pantalla } from "../estilos";

type Fila = { readonly ruta: string; readonly titulo: string; readonly resumen: string };

const FILAS: readonly Fila[] = [
  {
    ruta: "/biblioteca/maquinas",
    titulo: "Máquinas",
    resumen: "Para reconocer las máquinas y las barras del gimnasio.",
  },
  ...APARTADOS_GUIA.map((a) => ({ ruta: rutaApartado(a.id), titulo: a.titulo, resumen: a.resumen })),
];

export default function GuiaIndice() {
  return (
    <main style={pantalla}>
      <h1>Guía para empezar</h1>
      <p className="texto-suave guia-maquinas-intro">Lo básico para entrenar con la app, para leer cuando quieras.</p>
      <ul className="guia-indice" aria-label="Apartados de la guía">
        {FILAS.map((f) => (
          <li key={f.ruta}>
            <Link href={f.ruta} className="boton-enlace guia-indice-fila">
              <span className="guia-indice-titulo">{f.titulo}</span>
              <span className="texto-suave guia-indice-resumen">{f.resumen}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
