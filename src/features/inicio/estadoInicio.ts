// REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · TST-F1-036 · TASK-D1-05
// Lo que el arranque necesita del inicio sin bajar las pantallas (PAR-62): el tipo de los servicios y "¿terminó el inicio?".
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { perfilListo, type RespuestaPerfil } from "../../domain/puedeEntrenar";

export type ServiciosInicio = {
  aceptarAviso: () => Promise<void>;
  guardarEdad: (edad: number) => Promise<void>;
  guardarAptitud: (respuestas: boolean[], id: string) => Promise<void>;
  /** La persona tocó "Seguir" en la recomendación médica de esa respuesta de aptitud. */
  marcarRecomendacionVista: (aptitudId: string) => Promise<void>;
  responderPerfil: (r: RespuestaPerfil) => Promise<void>;
};

/** ¿Terminó el inicio? Aviso vigente, edad, cuestionario de aptitud y todas las preguntas del perfil. */
export function inicioCompleto(e: EstadoInicio): boolean {
  return (
    e.aviso?.version === AVISO_VERSION &&
    e.perfil !== null &&
    e.aptitudes.length > 0 &&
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
    recomendacionPendiente(e) !== null ||
    e.aptitudes.length === 0 ||
    !perfilListo(e.respondidas, e.perfil.lugar)
  );
}
