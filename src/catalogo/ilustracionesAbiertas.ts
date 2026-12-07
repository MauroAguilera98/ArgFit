// REQ-F2-13 · TST-F2-032 · TST-F2-033 · TASK-D4-25 · TASK-D4-26 · DES-D4-26
// Ilustraciones de fuente abierta (D98): dibujos de Everkinetic y de Workout Guide (Bryl Lim), con licencia CC BY-SA 4.0, para
// los ejercicios básicos de cada grupo muscular. Los archivos están en `./abiertas/` con su LICENCIA.md; van en el empaquetado y
// el service worker los guarda con el resto, así que se ven sin conexión (REQ-F2-08).
// [SUPUESTO D98] La lista de básicos la eligió Claude y la revisa Mauro. Entran en la revisión profesional de PAR-45.
import type { Grupo } from "../domain/gruposMusculares";

/** Tope de ejercicios básicos con ilustración incluida por grupo muscular (pedido de Mauro, D98). */
export const BASICOS_POR_GRUPO = 3;

type Basico = {
  grupo: Grupo;
  /** Nombre del ejercicio en Workout Guide. */
  origen: string;
  /** Cuadro del conjunto de origen que se usa en cada posición; un ejercicio que se sostiene quieto lleva uno solo. */
  cuadros: readonly [number] | readonly [number, number];
};

export const BASICOS: Readonly<Record<string, Basico>> = {
  "EJ-025": { grupo: "Pecho", origen: "bench-press", cuadros: [1, 3] },
  "EJ-027": { grupo: "Pecho", origen: "incline-dumbbell-press", cuadros: [1, 3] },
  "EJ-029": { grupo: "Pecho", origen: "push-up", cuadros: [1, 3] },
  "EJ-047": { grupo: "Espalda", origen: "lat-pulldown", cuadros: [3, 1] },
  "EJ-042": { grupo: "Espalda", origen: "seated-row", cuadros: [3, 1] },
  "EJ-044": { grupo: "Espalda", origen: "pull-up", cuadros: [3, 1] },
  "EJ-034": { grupo: "Hombros", origen: "overhead-press", cuadros: [3, 1] },
  "EJ-036": { grupo: "Hombros", origen: "machine-shoulder-press", cuadros: [3, 1] },
  "EJ-037": { grupo: "Hombros", origen: "lateral-raise", cuadros: [3, 1] },
  "EJ-053": { grupo: "Bíceps", origen: "bicep-curl", cuadros: [3, 1] },
  "EJ-054": { grupo: "Bíceps", origen: "hammer-curl", cuadros: [3, 1] },
  "EJ-068": { grupo: "Bíceps", origen: "cable-curl", cuadros: [3, 1] },
  // Tríceps y pantorrillas e isquiotibiales quedan con 2: el press francés del conjunto no muestra los brazos extendidos, el
  // peso muerto convencional tiene la espalda redondeada y la biblioteca solo tiene 2 ejercicios de pantorrillas.
  "EJ-056": { grupo: "Tríceps", origen: "rope-tricep-pushdown", cuadros: [3, 1] },
  "EJ-032": { grupo: "Tríceps", origen: "dip", cuadros: [1, 3] },
  "EJ-001": { grupo: "Cuádriceps", origen: "squat", cuadros: [1, 3] },
  "EJ-003": { grupo: "Cuádriceps", origen: "goblet-squat", cuadros: [3, 1] },
  "EJ-011": { grupo: "Cuádriceps", origen: "leg-extension", cuadros: [3, 1] },
  "EJ-017": { grupo: "Isquiotibiales", origen: "dumbbell-romanian-deadlift", cuadros: [3, 1] },
  "EJ-022": { grupo: "Isquiotibiales", origen: "leg-curl", cuadros: [3, 1] },
  "EJ-018": { grupo: "Glúteos", origen: "hip-thrust", cuadros: [3, 1] },
  "EJ-020": { grupo: "Glúteos", origen: "glute-bridge", cuadros: [3, 1] },
  "EJ-007": { grupo: "Glúteos", origen: "bulgarian-split-squat", cuadros: [3, 1] },
  "EJ-012": { grupo: "Pantorrillas", origen: "standing-calf-raise", cuadros: [3, 1] },
  "EJ-013": { grupo: "Pantorrillas", origen: "seated-calf-raise", cuadros: [1, 3] },
  "EJ-058": { grupo: "Core", origen: "plank", cuadros: [1] },
  "EJ-059": { grupo: "Core", origen: "side-plank", cuadros: [1] },
};

/**
 * Los demás ejercicios de fuerza con ilustración de fuente abierta (D99): también van incluidos en la app, sin grupo ni tope
 * por grupo. Quedan afuera los dibujos que no muestran lo mismo que la ficha, los de otra variante y los más pesados (DES-D4-26).
 */
export const OTRAS: Readonly<Record<string, Omit<Basico, "grupo">>> = {
  "EJ-002": { origen: "front-squat", cuadros: [1, 3] },
  "EJ-005": { origen: "banded-squat", cuadros: [3, 1] },
  "EJ-008": { origen: "reverse-lunge", cuadros: [3, 1] },
  "EJ-009": { origen: "walking-lunge", cuadros: [3, 1] },
  "EJ-010": { origen: "step-up", cuadros: [3, 1] },
  "EJ-016": { origen: "good-morning", cuadros: [3, 1] },
  "EJ-019": { origen: "dumbbell-hip-thrust", cuadros: [3, 1] },
  "EJ-021": { origen: "single-leg-glute-bridge", cuadros: [3, 1] },
  "EJ-023": { origen: "cable-kickback", cuadros: [3, 1] },
  "EJ-024": { origen: "single-leg-romanian-deadlift", cuadros: [3, 1] },
  "EJ-028": { origen: "machine-chest-press", cuadros: [3, 1] },
  "EJ-033": { origen: "cable-fly", cuadros: [3, 1] },
  "EJ-035": { origen: "seated-dumbbell-press", cuadros: [3, 1] },
  "EJ-038": { origen: "incline-push-up", cuadros: [1, 3] },
  "EJ-039": { origen: "barbell-row", cuadros: [3, 1] },
  "EJ-041": { origen: "one-arm-dumbbell-row", cuadros: [3, 1] },
  "EJ-043": { origen: "banded-row", cuadros: [3, 1] },
  "EJ-045": { origen: "weighted-pull-up", cuadros: [3, 1] },
  "EJ-048": { origen: "close-grip-lat-pulldown", cuadros: [3, 1] },
  "EJ-049": { origen: "face-pull", cuadros: [3, 1] },
  "EJ-050": { origen: "banded-face-pull", cuadros: [3, 1] },
  "EJ-051": { origen: "shrug", cuadros: [1, 3] },
  "EJ-052": { origen: "ez-bar-curl", cuadros: [3, 1] },
  "EJ-060": { origen: "dead-bug", cuadros: [3, 1] },
  "EJ-061": { origen: "bird-dog", cuadros: [2, 1] },
  "EJ-062": { origen: "pallof-press", cuadros: [1, 3] },
  "EJ-065": { origen: "inverted-row", cuadros: [3, 1] },
  "EJ-066": { origen: "bent-over-rear-delt-raise", cuadros: [3, 1] },
  "EJ-067": { origen: "banded-lat-pulldown", cuadros: [3, 1] },
  "EJ-069": { origen: "straight-arm-pulldown", cuadros: [3, 1] },
  "EJ-070": { origen: "cable-lateral-raise", cuadros: [2, 1] },
  "EJ-072": { origen: "dumbbell-sumo-squat", cuadros: [3, 1] },
  "EJ-073": { origen: "dumbbell-lateral-lunge", cuadros: [3, 1] },
  "EJ-074": { origen: "banded-standing-hip-abduction", cuadros: [3, 1] },
  "EJ-076": { origen: "hanging-knee-raise", cuadros: [3, 1] },
  "EJ-077": { origen: "cable-woodchop", cuadros: [2, 1] },
  "EJ-078": { origen: "farmer-carry", cuadros: [1, 3] },
};

// Dirección de cada archivo ya empaquetado (la resuelve Vite; los más chicos quedan dentro del propio chunk).
const ARCHIVOS = import.meta.glob("./abiertas/*.svg", { query: "?url", import: "default", eager: true }) as Record<
  string,
  string
>;

export type IlustracionAbierta = { inicio: string; final: string | undefined };

/** La ilustración de fuente abierta de un ejercicio, si está en el catálogo (básicos u otras) y su archivo está. */
export function ilustracionAbiertaDe(id: string): IlustracionAbierta | undefined {
  const enCatalogo = BASICOS[id] !== undefined || OTRAS[id] !== undefined;
  const inicio = enCatalogo ? ARCHIVOS[`./abiertas/${id}-inicio.svg`] : undefined;
  return inicio === undefined ? undefined : { inicio, final: ARCHIVOS[`./abiertas/${id}-final.svg`] };
}
