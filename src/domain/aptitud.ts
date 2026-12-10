// REQ-F1-03 · REQ-F1-05 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15
// Qué preguntas del cuestionario de aptitud se muestran según el sexo del perfil (TASK-F1-15). Funciones puras.
// La pregunta de embarazo se oculta solo con "hombre": con "mujer", "prefiero no decirlo" o sin cargar (salteado) se
// muestra, que es lo más seguro. La respuesta guardada sigue teniendo las 7 en el mismo orden; la oculta va en `false` y
// la fila lleva `sinEmbarazo: true`. Si el sexo deja de ser "hombre", falta esa pregunta: se deriva de lo guardado (la
// última fila y el sexo del perfil), así que sobrevive a recargar o cerrar la app.
import { APTITUD, APTITUD_EMBARAZO } from "../catalogo/aviso";
import type { Aptitud } from "./tipos";

/** El único valor de sexo que oculta la pregunta de embarazo. */
export const SEXO_SIN_EMBARAZO = "hombre";

/** ¿Se muestra la pregunta de embarazo con este sexo? */
export const muestraEmbarazo = (sexo: string): boolean => sexo !== SEXO_SIN_EMBARAZO;

/** Los índices (en `APTITUD.preguntas`) de las preguntas a la vista, en orden. Se numeran 1..N en ese orden. */
export function preguntasAptitud(sexo: string): number[] {
  return APTITUD.preguntas.flatMap((_, i) => (i === APTITUD_EMBARAZO && !muestraEmbarazo(sexo) ? [] : [i]));
}

/**
 * Las 7 respuestas para guardar a partir de las elegidas (una por pregunta de `APTITUD.preguntas`, `null` sin elegir):
 * las que no están a la vista van en `false`. Devuelve null si falta alguna de las visibles.
 */
export function respuestasAptitud(elegidas: readonly (boolean | null)[], sexo: string): boolean[] | null {
  const visibles = preguntasAptitud(sexo);
  if (visibles.some((i) => typeof elegidas[i] !== "boolean")) return null;
  return APTITUD.preguntas.map((_, i) => visibles.includes(i) && elegidas[i] === true);
}

/** La última respuesta de aptitud (la que rige), con el mismo orden que `modoPrudenteActivo`: fecha y después id. */
export function ultimaAptitud<T extends Pick<Aptitud, "fecha" | "id">>(aptitudes: readonly T[]): T | undefined {
  return [...aptitudes].sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).pop();
}

/**
 * ¿Falta responder la pregunta de embarazo? Hay una última respuesta, se dio sin esa pregunta a la vista
 * (`sinEmbarazo === true`) y con el sexo de ahora se muestra. Mientras sea verdad se vuelve a pedir el cuestionario.
 */
export const faltaPreguntaEmbarazo = (ultima: Pick<Aptitud, "sinEmbarazo"> | null | undefined, sexo: string): boolean =>
  ultima != null && ultima.sinEmbarazo === true && muestraEmbarazo(sexo);
