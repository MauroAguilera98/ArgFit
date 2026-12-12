// REQ-F4-05 · REQ-F5-15 · TST-F4-009 · TST-F5-031 · TASK-F4-02 · TASK-D1-07
// La regla del cierre de postura (REQ-F4-05), sin el catálogo de ejercicios: la usan las misiones de la pantalla inicial y
// así el arranque no arrastra la biblioteca (DES-D1-06, PAR-62). `calentamiento.ts` la vuelve a exportar. Función pura.
import { postura } from "./atributos";
import type { PerfilPlan } from "./plan";
import type { TestFisico } from "./tipos";

/** Postura por debajo de este puntaje pide cierre (REQ-F4-05). */
export const POSTURA_BAJA = 60;

/** ¿Corresponde el cierre de postura? Puntaje menor a 60 o trabajo sentado (REQ-F4-05). Sin test y sin trabajo sentado, no. */
export function correspondeCierre(perfil: Pick<PerfilPlan, "trabajoSentado">, tests: readonly TestFisico[]): boolean {
  const v = postura(tests).valor;
  return perfil.trabajoSentado === true || (v !== null && v < POSTURA_BAJA);
}
