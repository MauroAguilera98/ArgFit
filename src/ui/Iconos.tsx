// REQ-F4-06 · REQ-F4-21 · TST-F4-064 · TST-F4-068 · TASK-F4-11 · DES-D4-13
// Íconos de Lucide (https://lucide.dev), licencia ISC, Copyright (c) Lucide Icons and Contributors: se permite usar, copiar, modificar y distribuir este software con o sin cargo siempre que este aviso aparezca en todas las copias. EL SOFTWARE SE ENTREGA "TAL CUAL", SIN GARANTÍA.
// SVG en línea (Lucide 0.468.0), sin dependencia. Son decorativos: el nombre accesible lo da el botón o el texto de al lado.
import type { ReactNode } from "react";

type Props = { className?: string };

function Icono({ className, children }: Props & { children: ReactNode }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconoFlechaArriba = (p: Props) => (
  <Icono {...p}>
    <path d="m5 12 7-7 7 7" />
    <path d="M12 19V5" />
  </Icono>
);

export const IconoFlechaAbajo = (p: Props) => (
  <Icono {...p}>
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </Icono>
);

export const IconoTacho = (p: Props) => (
  <Icono {...p}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </Icono>
);

export const IconoAtencion = (p: Props) => (
  <Icono {...p}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Icono>
);
