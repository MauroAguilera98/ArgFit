// REQ-F2-01 · REQ-F5-21 · TST-F2-001 · TST-F5-055 · TASK-D4-51 · TASK-D4-73
// Piezas de la explicación de un ejercicio (ficha y referencia en la sesión), con la misma letra que antes pero menos texto
// plano (pedido de Mauro): pasos con su número en un círculo, errores con una cruz y "Cuándo parar" como aviso destacado.
import type { ReactNode } from "react";
import { IconoCerrar } from "./Iconos";

export function PasosNumerados({ pasos }: { pasos: readonly string[] }) {
  return (
    <ol className="pasos-numerados">
      {pasos.map((p, i) => (
        <li key={p}>
          <span className="pasos-numerados-numero" aria-hidden="true">
            {i + 1}
          </span>
          <span>{p}</span>
        </li>
      ))}
    </ol>
  );
}

export function ListaDeErrores({ errores }: { errores: readonly string[] }) {
  return (
    <ul className="lista-errores">
      {errores.map((x) => (
        <li key={x}>
          <span className="lista-errores-marca" aria-hidden="true">
            <IconoCerrar />
          </span>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

/** El texto de "Cuándo parar" en una caja con borde ámbar; `titulo` es el encabezado que ya usaba cada pantalla. */
export function AvisoParar({ titulo, texto }: { titulo: ReactNode; texto: string }) {
  return (
    <div className="aviso-parar">
      {titulo}
      <p>{texto}</p>
    </div>
  );
}
