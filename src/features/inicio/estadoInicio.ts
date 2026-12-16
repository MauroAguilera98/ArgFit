// REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · TST-F1-036 · TASK-D1-05 · REQ-F1-03 · TST-F1-102 · TST-F1-104 · TASK-F1-15 · REQ-F1-24 · TST-F1-115 · TST-F1-118 · TASK-F1-18
// REQ-F9-15 · TST-F9-071 · TASK-D2-10
// Lo que el arranque necesita del inicio sin bajar las pantallas (PAR-62): el tipo de los servicios y "¿terminó el inicio?".
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { faltaPreguntaEmbarazo, ultimaAptitud } from "../../domain/aptitud";
import { perfilListo, type RespuestaPerfil } from "../../domain/puedeEntrenar";

export type ServiciosInicio = {
  aceptarAviso: () => Promise<void>;
  guardarMayorDeEdad: (edad: number) => Promise<void>;
  /** `sinEmbarazo`: la pregunta de embarazo no estuvo a la vista (TASK-F1-15). */
  guardarAptitud: (respuestas: boolean[], id: string, sinEmbarazo: boolean) => Promise<void>;
  /** La persona tocó "Seguir" en la recomendación médica de esa respuesta de aptitud. */
  marcarRecomendacionVista: (aptitudId: string) => Promise<void>;
  responderPerfil: (r: RespuestaPerfil) => Promise<void>;
};

/**
 * ¿Hay que (volver a) responder el cuestionario de aptitud? No hay ninguna respuesta, la última se dio sin la pregunta
 * de embarazo y con el sexo de ahora se muestra (TASK-F1-15), o la última venció (TASK-F1-18: 8 semanas sin entrenar o
 * un año, `aptitudVencida`). Sale de lo guardado: sobrevive a recargar.
 */
export function faltaAptitud(e: EstadoInicio): boolean {
  if (e.aptitudes.length === 0 || e.aptitudVencida === true) return true;
  return e.perfil !== null && faltaPreguntaEmbarazo(ultimaAptitud(e.aptitudes), e.perfil.sexo);
}

/** D146: el perfil tiene la marca de que se dijo una edad de 18 a 100 (la edad exacta no se guarda). */
export const mayorDeEdad = (e: EstadoInicio): boolean => e.perfil?.mayorDeEdad === true;

/** ¿Terminó el inicio? Aviso vigente, edad, cuestionario de aptitud (sin pregunta pendiente) y todo el perfil. */
export function inicioCompleto(e: EstadoInicio): boolean {
  return (
    e.aviso?.version === AVISO_VERSION &&
    e.perfil !== null &&
    mayorDeEdad(e) &&
    !faltaAptitud(e) &&
    perfilListo(e.respondidas, e.perfil.lugar)
  );
}

/** La recomendación médica pendiente: la última respuesta tiene un "sí", no tiene el visto bueno y no se tocó "Seguir". */
export function recomendacionPendiente(e: EstadoInicio): string | null {
  const ultima = e.aptitudes[e.aptitudes.length - 1];
  if (ultima === undefined || ultima.vistoBuenoMedico || !ultima.respuestas.some(Boolean)) return null;
  return e.recomendacionVista === ultima.id ? null : ultima.id;
}

/** ¿`Inicio` mostraría alguna pantalla antes del resumen? Es la misma condición que usa `Inicio`, para no bajarlo si no hace falta. */
export function inicioPideAlgo(e: EstadoInicio): boolean {
  return (
    e.aviso?.version !== AVISO_VERSION ||
    e.perfil === null ||
    !mayorDeEdad(e) ||
    recomendacionPendiente(e) !== null ||
    faltaAptitud(e) ||
    !perfilListo(e.respondidas, e.perfil.lugar)
  );
}
