// REQ-F2-14 · TST-F2-035 · TST-F2-036 · TASK-D4-27 · DES-D4-27
// Ilustraciones que se descargan aparte (D100): no vienen con la app ni cuentan para PAR-72. Los archivos están en
// `public/ilustraciones/` con su LICENCIA.md; la persona los baja con "Descargar ilustraciones" (DES-D4-27). Este catálogo solo
// lleva la lista: no trae ningún dibujo. Mismo set, licencia y cambios que las de `ilustracionesAbiertas.ts` (CC BY-SA 4.0).
// [SUPUESTO D100] La lista la eligió Claude y la revisa Mauro. Entran en la revisión profesional de PAR-45.

type Aparte = {
  /** Nombre del ejercicio en Workout Guide. */
  origen: string;
  /** Cuadro del conjunto de origen que se usa en la posición de inicio y en la final. */
  cuadros: readonly [number, number];
};

export const APARTE: Readonly<Record<string, Aparte>> = {
  "EJ-014": { origen: "hip-abduction-machine", cuadros: [3, 1] },
  "EJ-063": { origen: "cycling", cuadros: [1, 3] },
  "EJ-064": { origen: "trap-bar-deadlift", cuadros: [1, 3] },
  "EJ-081": { origen: "doorway-chest-stretch", cuadros: [3, 1] },
  "EJ-087": { origen: "kneeling-hip-flexor-stretch", cuadros: [1, 3] },
  "EJ-094": { origen: "wall-calf-stretch", cuadros: [1, 3] },
  "EJ-095": { origen: "arm-circles", cuadros: [2, 1] },
  "EJ-098": { origen: "dead-hang", cuadros: [1, 3] },
  "EJ-103": { origen: "childs-pose", cuadros: [3, 1] },
  "EJ-106": { origen: "worlds-greatest-stretch", cuadros: [3, 1] },
  "EJ-107": { origen: "butterfly-stretch", cuadros: [1, 2] },
  "EJ-108": { origen: "leg-swings-stretch", cuadros: [1, 3] },
  "EJ-154": { origen: "prone-y-raise", cuadros: [3, 1] },
  "EJ-158": { origen: "band-pull-apart", cuadros: [3, 1] },
};

/** Peso de todos los archivos, sin comprimir, en KB: lo dice el botón de descarga. Un test lo compara con los archivos. */
export const PESO_APARTE_KB = 357;

/** Dirección de cada archivo en el mismo origen que la app, sin parámetros (DES-D1-05). */
export const rutaAparte = (id: string, posicion: "inicio" | "final") => `/ilustraciones/${id}-${posicion}.svg`;

export const RUTAS_APARTE: readonly string[] = Object.keys(APARTE).flatMap((id) => [
  rutaAparte(id, "inicio"),
  rutaAparte(id, "final"),
]);
