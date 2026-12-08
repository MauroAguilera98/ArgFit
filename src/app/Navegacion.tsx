// REQ-F4-31 · TST-F4-104 · TASK-F4-23 · TASK-D4-53 · DES-D4-36
// REQ-F1-10 · TST-F1-027 · TASK-D4-02 · TASK-D4-14 · DES-D4-03 · TASK-D4-53 · DES-D4-36
// Encabezado con el emblema, navegación inferior de 5 pestañas (DES-D4-03).
import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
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
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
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
        <Link key={p.ruta} href={p.ruta} aria-current={activa === p.ruta ? "page" : undefined}>
          {p.icono}
          {p.nombre}
        </Link>
      ))}
    </nav>
  );
}
