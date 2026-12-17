// REQ-F2-21 · REQ-F2-19 · TST-F2-080 · TST-F2-065 · TASK-F2-23 · TASK-F2-25 · DES-F2-10
// Índice de la guía para empezar (DES-F2-10): lo abre el libro de la Biblioteca. Primero la guía de máquinas, que ya existía,
// y los apartados para principiantes en el orden que eligió Mauro. Cada fila es un acceso con estilo de botón a todo el ancho,
// con el título, una línea de qué tiene y la flecha de que abre otra pantalla (DES-D4-34). Sin texto de introducción: el
// título y las filas ya dicen qué es (TASK-F2-25).
import { Link } from "wouter";
import { APARTADOS_GUIA, rutaApartado } from "../../catalogo/guiaPrincipiantes";
import { IconoFlechaDerecha } from "../../ui/Iconos";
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
      <ul className="guia-indice" aria-label="Apartados de la guía">
        {FILAS.map((f) => (
          <li key={f.ruta}>
            <Link href={f.ruta} className="boton-enlace guia-indice-fila">
              <span className="guia-indice-texto">
                <span className="guia-indice-titulo">{f.titulo}</span>
                <span className="texto-suave guia-indice-resumen">{f.resumen}</span>
              </span>
              <IconoFlechaDerecha />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
