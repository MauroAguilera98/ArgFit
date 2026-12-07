// REQ-F4-19 · TST-F4-055 · TASK-F4-10
// REQ-F1-10 · TST-F1-027 · TST-F1-040 · TASK-D4-20 · TASK-F7-03 · DES-D4-03 · DES-D4-15
// Barra de secciones de un grupo: Mi perfil (Personaje, Logros, Preferencias) y Plan (Plan, Semana y pausas). Son links a
// las mismas URL de siempre; la activa lleva `aria-current` (D63).
import { Link, useLocation } from "wouter";

type Seccion = { ruta: string; nombre: string };

const PERFIL: readonly Seccion[] = [
  { ruta: "/personaje", nombre: "Personaje" },
  { ruta: "/logros", nombre: "Logros" },
  { ruta: "/movilidad", nombre: "Movilidad" },
  { ruta: "/perfil", nombre: "Preferencias" },
];
const PLAN: readonly Seccion[] = [
  { ruta: "/", nombre: "Plan" },
  { ruta: "/semana", nombre: "Semana y pausas" },
  { ruta: "/plan/rutinas", nombre: "Mis rutinas" },
];

function Barra({ etiqueta, secciones }: { etiqueta: string; secciones: readonly Seccion[] }) {
  const [ruta] = useLocation();
  return (
    <nav className="secciones" aria-label={etiqueta}>
      {secciones.map((s) => (
        <Link key={s.ruta} href={s.ruta} aria-current={ruta === s.ruta ? "page" : undefined}>
          {s.nombre}
        </Link>
      ))}
    </nav>
  );
}

export const SeccionesPerfil = () => <Barra etiqueta="Secciones de Mi perfil" secciones={PERFIL} />;
export const SeccionesPlan = () => <Barra etiqueta="Secciones del plan" secciones={PLAN} />;
