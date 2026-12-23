// REQ-F4-39 · TASK-F4-36 · DES-F4-17
// Qué dice cada objetivo al elegirlo. Borrador hasta la revisión profesional (PAR-45): sin metas de peso, de calorías ni de dieta.
import type { OBJETIVOS } from "../domain/puedeEntrenar";

export const DESCRIPCION_OBJETIVO: Readonly<Record<(typeof OBJETIVOS)[number], string>> = {
  fuerza: "Más peso y menos repeticiones con barra, desde nivel intermedio.",
  hipertrofia: "Ganar músculo: más series y más repeticiones en los ejercicios chicos.",
  "perder grasa":
    "Como hipertrofia, con aeróbico al final si entrenás en gimnasio. Lo que comés pesa más que la rutina: consultalo con un profesional.",
  "movilidad y postura": "Menos pesas y más días de movilidad.",
  equilibrado: "Un poco de todo.",
};
