// REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09
// [SUPUESTO] textos escritos sin un profesional: los revisa el profesional de la salud antes del lanzamiento (PAR-45).
// Condiciones que cambian cómo conviene moverse (D113, DES-F1-06): la lista, los textos de "Textos de condiciones" de la
// spec, tal cual, y `notasDeCondiciones`, pura. Las notas son informativas: no cambian cargas, topes ni ejercicios.
import type { TipoSesion } from "../domain/tipos";

/** Respuesta explícita de "no tengo ninguna" (mismo valor que la de zonas sensibles). */
export const CONDICION_NINGUNA = "ninguna";

export type Condicion = {
  id: string;
  nombre: string;
  /** Debajo del nombre, en la tarjeta de la pregunta. */
  detalle: string;
  /** Nota a mostrar por tipo de ejercicio; sin entrada, ninguna. */
  notas: Partial<Record<TipoSesion, string>>;
};

export const PREGUNTA_CONDICIONES = "¿Tenés alguna de estas condiciones?";
export const AYUDA_CONDICIONES =
  'No es un diagnóstico. Si no estás seguro, elegí "Ninguna": lo podés cambiar después en Mi perfil.';

export const CONDICIONES: readonly Condicion[] = [
  {
    id: "hiperlaxitud",
    nombre: "Hiperlaxitud",
    detalle:
      "Tus articulaciones se mueven más de lo habitual; por ejemplo, los codos o las rodillas se te van hacia atrás al estirarlos.",
    notas: {
      movilidad:
        "Declaraste hiperlaxitud: no busques llegar más lejos. Quedate en un rango cómodo y sostenelo con control.",
      fuerza: "Declaraste hiperlaxitud: al final del movimiento, no trabes los codos ni las rodillas hacia atrás.",
    },
  },
];

/** Los ids de la lista, para validar lo guardado y lo importado. */
export const IDS_CONDICIONES: readonly string[] = CONDICIONES.map((c) => c.id);

/**
 * Las notas a mostrar para un tipo de ejercicio, en el orden de la lista y sin repetir. Sin responder (`[]`), con
 * "ninguna" o con un id desconocido no hay nota. La sesión de movilidad y postura y el test de movilidad usan "movilidad";
 * los ejercicios de postura no llevan nota (DES-F1-06).
 */
export function notasDeCondiciones(condiciones: readonly string[], tipo: TipoSesion): string[] {
  const notas: string[] = [];
  for (const c of CONDICIONES) {
    const nota = c.notas[tipo];
    if (condiciones.includes(c.id) && nota !== undefined && !notas.includes(nota)) notas.push(nota);
  }
  return notas;
}
