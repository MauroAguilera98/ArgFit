// REQ-F1-23 · TST-F1-112 · TASK-F1-17 · DES-F1-11
// REQ-F2-17 · TST-F2-051 · TASK-F2-16 · DES-F2-07
// REQ-F4-31 · TST-F4-104 · TASK-F4-23 · TASK-D4-53 · DES-D4-36 · TASK-D4-54
// REQ-F1-10 · TST-F1-027 · TASK-D4-02 · TASK-D4-14 · DES-D4-03 · TASK-D4-53 · DES-D4-36 · TASK-D4-54 · DES-D4-37
// Encabezado con el emblema, navegación inferior de 5 pestañas (DES-D4-03).
import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { borrarBusqueda } from "../features/biblioteca/busquedaBiblioteca";
import { Emblema } from "../ui/Emblema";

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...trazo}>
      {children}
    </svg>
  );
}

export const PESTANAS = [
  {
    ruta: "/",
    nombre: "Plan",
    icono: (
      <Icono>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </Icono>
    ),
  },
  {
    ruta: "/biblioteca",
    nombre: "Biblioteca",
    icono: (
      <Icono>
        <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />
      </Icono>
    ),
  },
  {
    ruta: "/evolucion",
    nombre: "Evolución",
    icono: (
      <Icono>
        <path d="M4 19V5M4 19h16" />
        <path d="M8 15l3-4 3 2 5-6" />
      </Icono>
    ),
  },
  {
    ruta: "/personaje",
    nombre: "Mi perfil",
    icono: (
      <Icono>
        <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
        <path d="M9 12l2 2 4-4" />
      </Icono>
    ),
  },
  {
    ruta: "/mis-datos",
    nombre: "Ajustes",
    icono: (
      <Icono>
        {/* Tuerca de 8 dientes dibujada a mano (DES-D4-37): contorno y círculo al centro. */}
        <path d="M10.3 5L10.6 2.1H13.4L13.7 5L15.7 5.8L18 4L20 6L18.2 8.3L19 10.3L21.9 10.6V13.4L19 13.7L18.2 15.7L20 18L18 20L15.7 18.2L13.7 19L13.4 21.9H10.6L10.3 19L8.3 18.2L6 20L4 18L5.8 15.7L5 13.7L2.1 13.4V10.6L5 10.3L5.8 8.3L4 6L6 4L8.3 5.8z" />
        <circle cx="12" cy="12" r="3" />
      </Icono>
    ),
  },
] as const;

/** Rutas que cuelgan de otra pestaña: Logros y Preferencias son de Mi perfil; Pausas, Mis rutinas y el creador son del Plan (D63, D66). */
const ALIAS: Readonly<Record<string, string>> = {
  "/logros": "/personaje",
  "/perfil": "/personaje",
  "/semana": "/",
  "/plan/rutinas": "/",
  "/plan/rutinas/importar": "/",
  "/plan/rutina": "/",
};

/** La pestaña activa: la de la ruta exacta, o la que es prefijo de la ruta (la ficha `/biblioteca/EJ-001` es Biblioteca). */
export function pestanaActiva(ruta: string): string | null {
  const alias = ALIAS[ruta];
  if (alias !== undefined) return alias;
  const exacta = PESTANAS.find((p) => p.ruta === ruta);
  if (exacta) return exacta.ruta;
  const prefijo = PESTANAS.find((p) => p.ruta !== "/" && ruta.startsWith(`${p.ruta}/`));
  return prefijo?.ruta ?? null;
}

export function Encabezado() {
  return (
    <header className="encabezado">
      {/* Tocar el emblema o el nombre lleva al plan (D65). */}
      <Link href="/" className="marca-enlace" aria-label="ArgFit, ir al plan">
        <Emblema />
        {/* Es un título (h2) porque los e2e de sin conexión lo usan como señal de que la app cargó. */}
        <h2 className="marca">
          Arg<span>Fit</span>
        </h2>
      </Link>
    </header>
  );
}

export function NavegacionInferior() {
  const [ruta] = useLocation();
  const activa = pestanaActiva(ruta);
  return (
    <nav className="nav-inferior" aria-label="Principal">
      {PESTANAS.map((p) => (
        // Tocar cualquier pestaña, la de la Biblioteca incluida, borra la búsqueda de la Biblioteca (REQ-F2-17).
        // `data-recorrido`: a qué pestaña apunta cada paso del recorrido de bienvenida (REQ-F1-23).
        <Link
          key={p.ruta}
          href={p.ruta}
          aria-current={activa === p.ruta ? "page" : undefined}
          onClick={borrarBusqueda}
          data-recorrido={p.ruta}
        >
          {p.icono}
          {p.nombre}
        </Link>
      ))}
    </nav>
  );
}
