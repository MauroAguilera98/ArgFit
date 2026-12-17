// REQ-F4-06 · REQ-F4-21 · TST-F4-064 · TST-F4-068 · TASK-F4-11 · REQ-F4-12 · REQ-F4-24 · TST-F4-070 · TST-F4-076 · TASK-F4-12 · DES-D4-13 · DES-D4-14 · REQ-F4-25 · TST-F4-081 · TASK-F4-13 · DES-D4-18 · TASK-D4-57 · TASK-D4-73 · REQ-F2-19 · TASK-F2-18 · TASK-F2-26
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

/** Tres puntos verticales (Lucide `ellipsis-vertical`): "Más acciones" de una tarjeta (DES-D4-18). */
export const IconoMasAcciones = (p: Props) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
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

// REQ-F4-12 · REQ-F4-24 · TST-F4-070 · TST-F4-076 · TASK-F4-12 · DES-D4-14
export const IconoTilde = (p: Props) => (
  <Icono {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icono>
);

export const IconoFlechaDerecha = (p: Props) => (
  <Icono {...p}>
    <path d="m9 18 6-6-6-6" />
  </Icono>
);

/** Flecha a la izquierda (Lucide `chevron-left`): "Antes" del mapa de constancia (DES-D4-50). */
export const IconoFlechaIzquierda = (p: Props) => (
  <Icono {...p}>
    <path d="m15 18-6-6 6-6" />
  </Icono>
);

/** Cruz (Lucide `x`): cerrar un panel y marcar un error (DES-D4-50). */
export const IconoCerrar = (p: Props) => (
  <Icono {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Icono>
);

/** Embudo (Lucide `filter`): el filtro Equipo de la Biblioteca en los grupos de la guía de máquinas (DES-F2-08). */
export const IconoFiltro = (p: Props) => (
  <Icono {...p}>
    <path d="M22 3H2l8 9.46V19l4 2v-8.54z" />
  </Icono>
);

export const IconoChevronAbajo = (p: Props) => (
  <Icono {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icono>
);

export const IconoPersona = (p: Props) => (
  <Icono {...p}>
    <circle cx="12" cy="5" r="1" />
    <path d="m9 20 3-6 3 6" />
    <path d="m6 8 6 2 6-2" />
    <path d="M12 10v4" />
  </Icono>
);

/** Reloj (Lucide `clock`): la duración junto al título de la tarjeta "Movilidad de hoy" (DES-D4-45). */
export const IconoReloj = (p: Props) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Icono>
);

export const IconoPlanilla = (p: Props) => (
  <Icono {...p}>
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4" />
    <path d="M12 16h4" />
    <path d="M8 11h.01" />
    <path d="M8 16h.01" />
  </Icono>
);

export const IconoPulso = (p: Props) => (
  <Icono {...p}>
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
  </Icono>
);

/** Medalla (Lucide `medal`): el círculo del festejo (DES-D4-40). */
export const IconoMedalla = (p: Props) => (
  <Icono {...p}>
    <path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" />
    <path d="M11 12 5.12 2.2" />
    <path d="m13 12 5.88-9.8" />
    <path d="M8 7h8" />
    <circle cx="12" cy="17" r="5" />
    <path d="M12 18v-2h-.5" />
  </Icono>
);

// "book" de Lucide con el signo de pregunta de "circle-help" adentro: la guía para empezar de la Biblioteca, con las máquinas
// y los apartados para principiantes (REQ-F2-19, REQ-F2-21).
export const IconoGuiaMaquinas = (p: Props) => (
  <Icono {...p}>
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
    <path d="M10.3 7.5a2.2 2.2 0 0 1 4.3.7c0 1.5-2.2 2.2-2.2 2.2" />
    <path d="M12.4 13.5h.01" />
  </Icono>
);
