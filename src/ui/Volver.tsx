// REQ-F1-10 · TST-F1-076 · TASK-D4-48 · DES-D4-34
// "← Volver" arriba de las subpantallas que se abren desde otra (ficha, tests, creador, Términos). Si la app ya navegó
// desde que se abrió, vuelve a la pantalla anterior; si se entró directo por la dirección, lleva a `alternativa`.
import { useEffect } from "react";
import { Link, useLocation } from "wouter";

let pantallasVistas = 0;
let ultimaRuta: string | null = null;

/** Cuenta las pantallas vistas desde que se abrió la app: sin una anterior, "Volver" no puede ir para atrás. */
export function useRegistrarNavegacion(): void {
  const [ruta] = useLocation();
  useEffect(() => {
    // Solo cuenta si la ruta cambió: en desarrollo (StrictMode) el efecto corre dos veces con la misma.
    if (ruta === ultimaRuta) return;
    ultimaRuta = ruta;
    pantallasVistas += 1;
  }, [ruta]);
}

/** Solo para tests: vuelve a la app recién abierta. */
export function reiniciarNavegacion(): void {
  pantallasVistas = 0;
  ultimaRuta = null;
}

export function Volver({ alternativa }: { alternativa: string }) {
  return (
    <p className="volver">
      <Link
        href={alternativa}
        className="boton-enlace volver-enlace"
        onClick={(e) => {
          if (pantallasVistas > 1 && window.history.length > 1) {
            e.preventDefault();
            window.history.back();
          }
        }}
      >
        <span aria-hidden="true">←</span> Volver
      </Link>
    </p>
  );
}
