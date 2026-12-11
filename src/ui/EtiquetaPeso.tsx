// REQ-F5-22 · REQ-F3-04 · TST-F5-092 · TST-F5-093 · TST-F3-048 · TASK-D3-15 · DES-D4-53
// Etiqueta de qué peso se anota (DES-D4-53, D138): píldora chica con ícono SVG propio (decorativo) y texto corto. Va como
// descripción accesible del campo de carga (`aria-describedby` apunta a su `id`). Solo presenta: no cambia ningún valor.
import type { ReactNode } from "react";

export type TipoPeso = "barra" | "por-mancuerna" | "una-mancuerna" | "lastre";

/**
 * Textos de la sesión (DES-D4-53). [NECESITA ACLARACIÓN] "por-mancuerna" sigue con el rótulo de D133 ("por mancuerna")
 * hasta que se decida el cambio a "Por mancuerna (cada una)": los tests de TST-F5-083 buscan el texto exacto en minúscula.
 */
export const TEXTO_PESO: Readonly<Record<TipoPeso, string>> = {
  barra: "Total con barra",
  "por-mancuerna": "Por mancuerna (cada una)",
  "una-mancuerna": "Una mancuerna",
  lastre: "Solo el lastre",
};

/**
 * Qué etiqueta le toca a un ejercicio de la sesión: con carga en kg, "barra" si el equipo es barra, "por-mancuerna" si es
 * de dos mancuernas (`dosMancuernas`, D133) y "una-mancuerna" si es de mancuernas con una sola. Máquina, polea, peso
 * corporal, bandas o un ejercicio sin kg no la llevan. [SUPUESTO] Un ejercicio propio tampoco: no se sabe si es con una o
 * con dos mancuernas, ni si lleva barra olímpica (D133 y D138 solo cubren la biblioteca).
 */
export function tipoPesoDe(e: {
  equipo: string;
  modo: string;
  porMancuerna: boolean;
  deBiblioteca: boolean;
}): TipoPeso | null {
  if (e.modo !== "kg" || !e.deBiblioteca) return null;
  if (e.equipo === "barra") return "barra";
  if (e.equipo === "mancuernas") return e.porMancuerna ? "por-mancuerna" : "una-mancuerna";
  return null;
}

/** Íconos propios con el trazo de los de Lucide (24 × 24, trazo 2, `currentColor`): barra, mancuerna y pesa colgada. */
function Icono({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <svg
      data-icono={nombre}
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      // Medida fija (18 px): el texto se parte en renglones, el ícono no se achica.
      style={{ flex: "none" }}
    >
      {children}
    </svg>
  );
}

const ICONOS: Readonly<Record<TipoPeso, () => ReactNode>> = {
  barra: () => (
    <Icono nombre="barra">
      <path d="M2 12h20" />
      <rect x="5" y="6" width="3" height="12" rx="1" />
      <rect x="16" y="6" width="3" height="12" rx="1" />
    </Icono>
  ),
  "por-mancuerna": () => (
    <Icono nombre="mancuerna">
      <path d="M8 12h8" />
      <rect x="3" y="8" width="5" height="8" rx="1.5" />
      <rect x="16" y="8" width="5" height="8" rx="1.5" />
    </Icono>
  ),
  "una-mancuerna": () => (
    <Icono nombre="mancuerna">
      <path d="M8 12h8" />
      <rect x="3" y="8" width="5" height="8" rx="1.5" />
      <rect x="16" y="8" width="5" height="8" rx="1.5" />
    </Icono>
  ),
  lastre: () => (
    <Icono nombre="lastre">
      <path d="M12 2v5" />
      <circle cx="12" cy="14" r="7" />
      <circle cx="12" cy="14" r="2" />
    </Icono>
  ),
};

type Props = {
  tipo: TipoPeso;
  /** Texto propio (marcas de fuerza, ficha); sin él, el de `TEXTO_PESO`. */
  texto?: string;
  id?: string;
  /** Centrada debajo del número de la carga (la serie). */
  centrada?: boolean;
  className?: string;
};

export function EtiquetaPeso({ tipo, texto, id, centrada = false, className }: Props) {
  const clases = ["etiqueta-peso", centrada ? "etiqueta-peso-centrada" : null, className ?? null]
    .filter((x) => x !== null)
    .join(" ");
  // Un solo elemento con el texto: el ícono no tiene texto, así el lector de pantalla oye solo la etiqueta.
  return (
    <p id={id} className={clases}>
      {ICONOS[tipo]()}
      {texto ?? TEXTO_PESO[tipo]}
    </p>
  );
}
