// REQ-F1-17 · REQ-F2-03 · REQ-F5-15 · TST-F1-058 · TST-F5-031 · TASK-F1-08 · TASK-F2-01 · TASK-D1-07
// Las zonas sensibles y los patrones de fuerza, sin el catálogo de ejercicios (DES-D1-06, PAR-62): el arranque los usa
// (qué falta para entrenar) y así no arrastra los 255 ejercicios de `biblioteca.ts`, que los vuelve a exportar.

/** Las 8 zonas sensibles (PAR-38, REQ-F1-05); codo y muñeca van separadas desde D113 (REQ-F1-17). */
export const ZONAS_CARGA = ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"] as const;

/** Patrones de fuerza que cubren las alternativas (REQ-F2-03). */
export const PATRONES_FUERZA = ["empuje", "tirón", "piernas", "bisagra de cadera", "core"] as const;

/** Las zonas reales de una lista de respuestas del perfil: saca "ninguna" y cualquier valor que no sea una de las 8 zonas. */
export function zonasDeclaradas(respuestas: readonly string[]): string[] {
  return respuestas.filter((z) => (ZONAS_CARGA as readonly string[]).includes(z));
}
