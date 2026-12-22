// REQ-F1-25 · TST-F1-125 · TST-F1-126 · TST-F1-128 · TASK-F1-20
// REQ-F1-03 · REQ-F1-05 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15 · REQ-F1-24 · TST-F1-115 · TST-F1-116 · TST-F1-120 · TASK-F1-18
// Qué preguntas del cuestionario de aptitud se muestran según el sexo del perfil (TASK-F1-15) y cuándo vence la última
// respuesta (TASK-F1-18, D144). Funciones puras.
// La pregunta de embarazo se oculta solo con "hombre": con "mujer", "prefiero no decirlo" o sin cargar (salteado) se
// muestra, que es lo más seguro. La respuesta guardada sigue teniendo las 7 en el mismo orden; la oculta va en `false` y
// la fila lleva `sinEmbarazo: true`. Si el sexo deja de ser "hombre", falta esa pregunta: se deriva de lo guardado (la
// última fila y el sexo del perfil), así que sobrevive a recargar o cerrar la app.
import { APTITUD, APTITUD_BLOQUEAN, APTITUD_EMBARAZO } from "../catalogo/aviso";
import { diasSinEntrenar } from "./progresion/bajadas";
import { diaLogico } from "./tiempo";
import type { Aptitud, DiaLogico, Instante } from "./tipos";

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
 * ¿La fuerza está en pausa por síntomas (REQ-F1-25, D155)? La última respuesta tiene un "sí" en dolor de pecho o en mareos y
 * desmayos, y ningún médico dio el visto bueno. Los otros "sí" siguen con el modo prudente.
 */
export function bloqueadaPorSintomas(
  aptitudes: readonly Pick<Aptitud, "fecha" | "id" | "respuestas" | "vistoBuenoMedico">[],
): boolean {
  const ultima = ultimaAptitud(aptitudes);
  return (
    ultima !== undefined && !ultima.vistoBuenoMedico && APTITUD_BLOQUEAN.some((i) => ultima.respuestas[i] === true)
  );
}

/**
 * ¿Falta responder la pregunta de embarazo? Hay una última respuesta, se dio sin esa pregunta a la vista
 * (`sinEmbarazo === true`) y con el sexo de ahora se muestra. Mientras sea verdad se vuelve a pedir el cuestionario.
 */
export const faltaPreguntaEmbarazo = (ultima: Pick<Aptitud, "sinEmbarazo"> | null | undefined, sexo: string): boolean =>
  ultima != null && ultima.sinEmbarazo === true && muestraEmbarazo(sexo);

/**
 * PAR-83 (D144, decisión de Mauro): días sin ninguna sesión de fuerza terminada (ni una respuesta de aptitud) con los que
 * el cuestionario se vuelve a pedir al volver a entrenar. El mismo tramo de 56 días de PAR-37, contado igual que
 * `diasSinEntrenar` (días lógicos, PAR-55).
 */
export const DIAS_SIN_ENTRENAR_APTITUD = 56;

/**
 * PAR-84 (D144, decisión de Mauro): días lógicos desde la última respuesta con los que el cuestionario se vuelve a pedir.
 * `[SUPUESTO]` 365 días lógicos, no "la misma fecha del año siguiente": un año bisiesto lo adelanta un día, que es lo prudente.
 */
export const DIAS_VIGENCIA_APTITUD = 365;

/** El día lógico de un instante, o null si no es una fecha que se pueda contar (un respaldo raro: 1e300, NaN). */
function diaContable(instante: Instante): DiaLogico | null {
  if (!Number.isFinite(instante) || Number.isNaN(new Date(instante).getTime())) return null;
  return diaLogico(instante);
}

/**
 * ¿Venció la última respuesta de aptitud (D144, REQ-F1-24)? Vence si pasaron `DIAS_VIGENCIA_APTITUD` días lógicos desde
 * esa respuesta, o `DIAS_SIN_ENTRENAR_APTITUD` desde lo último entre esa respuesta y la última sesión de fuerza terminada
 * (`ultimoEntreno`, su día lógico; null si no hay ninguna). `ahora` es la hora efectiva (`máx(ahora, maxAhora)`), así un
 * reloj atrasado no la estira. Sin respuesta no vence (falta, que es otra cosa); una fecha que no se puede contar o que
 * queda en el futuro no vence: así una respuesta nueva siempre la apaga.
 */
export function aptitudVencida(
  ultima: Pick<Aptitud, "fecha"> | null | undefined,
  ultimoEntreno: DiaLogico | null,
  ahora: Instante,
): boolean {
  if (ultima == null) return false;
  const respuesta = diaContable(ultima.fecha);
  const hoy = diaContable(ahora);
  if (respuesta === null || hoy === null) return false;
  if (diasSinEntrenar(respuesta, ahora) >= DIAS_VIGENCIA_APTITUD) return true;
  // Los días lógicos son "AAAA-MM-DD": se comparan como texto.
  const desde = ultimoEntreno !== null && ultimoEntreno > respuesta ? ultimoEntreno : respuesta;
  return diasSinEntrenar(desde, ahora) >= DIAS_SIN_ENTRENAR_APTITUD;
}
