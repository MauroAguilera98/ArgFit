// REQ-F1-02 · REQ-F1-05 · REQ-F1-06 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-018 · TST-F1-019 · TASK-F1-02 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-069 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TST-F1-055 · TASK-F1-07
// Qué falta para entrenar, parseo de la edad y validación de las respuestas del cuestionario (DES-F1-02, DES-F1-03).
// Funciones puras. Las zonas sensibles se guardan como `[]` (sin responder), `["ninguna"]` o la lista de zonas.
import { AVISO_VERSION } from "../catalogo/aviso";
import { ZONAS_CARGA } from "../catalogo/biblioteca";
import { IDS_CONDICIONES } from "../catalogo/condiciones";
import type { Aptitud, Perfil } from "./tipos";

export const ZONA_NINGUNA = "ninguna";
export const EDAD_MIN = 18;
export const EDAD_MAX = 100;
export const MENSAJE_EDAD = `La edad va de ${EDAD_MIN} a ${EDAD_MAX} años.`;
/** [SUPUESTO] Texto genérico cuando una escritura falla: no lleva datos de la persona ni el detalle del error. */
export const MENSAJE_ERROR_GUARDAR = "No se pudo guardar. Probá de nuevo; si sigue, recargá la app.";
export const MENSAJE_EQUIPO = "El MVP necesita al menos mancuernas, bandas, barra de dominadas o máquina multiuso.";
export const EQUIPOS_EN_CASA = ["mancuernas", "bandas", "barra de dominadas", "máquina multiuso"] as const;
export const OBJETIVOS = ["fuerza", "movilidad y postura", "equilibrado"] as const;
export const NIVELES = ["principiante", "intermedio", "avanzado"] as const;
export const SEXOS = ["mujer", "hombre", "prefiero no decirlo"] as const;
/** Hora de entrenamiento de 24 horas, exacta: `00:00` a `23:59` (REQ-F1-19, DES-F1-06). */
export const HORA_ENTRENAMIENTO = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
/** [SUPUESTO] Texto del rechazo de la hora: dice el formato y el rango (TST-F1-068). */
export const MENSAJE_HORARIO = "Elegí una hora en formato HH:MM, de 00:00 a 23:59.";
export const MENSAJE_CONDICIONES = "Marcá tus condiciones o elegí Ninguna.";

export type ResultadoEdad = { tipo: "ok"; edad: number } | { tipo: "menor" } | { tipo: "invalida" };

/**
 * Parseo de la edad (D2): solo dígitos, sin decimales, signo ni exponente. De 18 a 100 es válida; de 1 a 17 es "menor"
 * (pantalla de edad mínima, PAR-48); todo lo demás (0, 101, 25,5, vacío) es un error de formato con el rango válido.
 */
export function validarEdad(texto: string): ResultadoEdad {
  const t = texto.trim();
  if (!/^\d+$/.test(t)) return { tipo: "invalida" };
  const n = Number(t);
  if (!Number.isSafeInteger(n) || n < 1 || n > EDAD_MAX) return { tipo: "invalida" };
  return n < EDAD_MIN ? { tipo: "menor" } : { tipo: "ok", edad: n };
}

export type Falta = "aviso" | "edad" | "aptitud" | "zonas";

type PerfilMinimo = Pick<Perfil, "avisoAceptado" | "edad" | "zonasSensibles">;

/** Lo que falta para entrenar, en el orden en que se pide: aviso vigente, edad, cuestionario de aptitud, zonas. */
export function faltaParaEntrenar(
  perfil: PerfilMinimo | null | undefined,
  aptitudes: readonly Pick<Aptitud, "id">[],
  versionVigente: string = AVISO_VERSION,
): Falta[] {
  const falta: Falta[] = [];
  // `avisoAceptado` puede faltar en una fila vieja o dañada: se trata como aviso sin aceptar.
  if (perfil?.avisoAceptado?.version !== versionVigente) falta.push("aviso");
  if (perfil === null || perfil === undefined || !(perfil.edad >= EDAD_MIN && perfil.edad <= EDAD_MAX))
    falta.push("edad");
  if (aptitudes.length === 0) falta.push("aptitud");
  if (perfil !== null && perfil !== undefined && perfil.zonasSensibles.length === 0) falta.push("zonas");
  return falta;
}

/** Falsa mientras falten aviso vigente, edad, una fila de aptitud o la respuesta de zonas (REQ-F1-06). */
export function puedeEntrenar(
  perfil: PerfilMinimo | null | undefined,
  aptitudes: readonly Pick<Aptitud, "id">[],
  versionVigente: string = AVISO_VERSION,
): boolean {
  return faltaParaEntrenar(perfil, aptitudes, versionVigente).length === 0;
}

/** Las preguntas del cuestionario de perfil, en orden (DES-F1-02, DES-F1-06); el equipo solo se pregunta en casa. */
export const CAMPOS_PERFIL = [
  "objetivo",
  "experiencia",
  "lugar",
  "equipo",
  "dias",
  "horario",
  "minutos",
  "sentado",
  "zonas",
  "condiciones",
  "sexo",
  "unidades",
] as const;
export type CampoPerfil = (typeof CAMPOS_PERFIL)[number];

export type RespuestaPerfil =
  | { campo: "objetivo"; valor: (typeof OBJETIVOS)[number] }
  /** En el cuestionario lleva la casilla de series de aproximación (REQ-F1-16); sin ella se conserva la guardada. */
  | { campo: "experiencia"; valor: (typeof NIVELES)[number]; seriesAproximacion?: boolean }
  | { campo: "lugar"; valor: "gimnasio" | "casa" }
  | { campo: "equipo"; valor: string[] }
  | { campo: "dias"; valor: number }
  /** `""` es "Saltear": sin horario (REQ-F1-19). */
  | { campo: "horario"; valor: string }
  | { campo: "minutos"; valor: 30 | 45 | 60 }
  | { campo: "sentado"; valor: boolean }
  | { campo: "zonas"; valor: string[] }
  | { campo: "condiciones"; valor: string[] }
  | { campo: "sexo"; valor: (typeof SEXOS)[number] | "" }
  | { campo: "unidades"; valor: "kg" | "lb" }
  /** Cambia solo la preferencia, desde las preferencias del perfil (DES-F1-05). No es una pregunta del cuestionario. */
  | { campo: "seriesAproximacion"; valor: boolean };

/** Niveles con los que se ofrecen las series de aproximación (REQ-F1-16, D109). */
export const NIVELES_CON_APROXIMACION: readonly string[] = ["intermedio", "avanzado"];
export const admiteAproximacion = (experiencia: string): boolean => NIVELES_CON_APROXIMACION.includes(experiencia);

const FALTA = "Falta responder esta pregunta.";

/** Mensaje de error de una respuesta, o null si es válida. */
export function validarRespuesta(r: RespuestaPerfil): string | null {
  switch (r.campo) {
    case "objetivo":
      return OBJETIVOS.includes(r.valor) ? null : FALTA;
    case "experiencia":
      if (r.seriesAproximacion !== undefined && typeof r.seriesAproximacion !== "boolean") return FALTA;
      return NIVELES.includes(r.valor) ? null : FALTA;
    case "lugar":
      return r.valor === "gimnasio" || r.valor === "casa" ? null : FALTA;
    case "equipo":
      return r.valor.length > 0 && r.valor.every((e) => (EQUIPOS_EN_CASA as readonly string[]).includes(e))
        ? null
        : MENSAJE_EQUIPO;
    case "dias":
      return Number.isInteger(r.valor) && r.valor >= 1 && r.valor <= 6 ? null : "Los días por semana van de 1 a 6.";
    case "horario":
      return r.valor === "" || HORA_ENTRENAMIENTO.test(r.valor) ? null : MENSAJE_HORARIO;
    case "minutos":
      return r.valor === 30 || r.valor === 45 || r.valor === 60 ? null : "Los minutos por sesión son 30, 45 o 60.";
    case "sentado":
      return typeof r.valor === "boolean" ? null : FALTA;
    case "zonas": {
      if (r.valor.length === 1 && r.valor[0] === ZONA_NINGUNA) return null;
      const reales = r.valor.every((z) => (ZONAS_CARGA as readonly string[]).includes(z));
      return r.valor.length > 0 && reales ? null : "Marcá tus zonas sensibles o elegí Ninguna.";
    }
    case "condiciones": {
      // Respuesta explícita (D114): solo "ninguna", o condiciones de la lista sin repetir; nunca vacía ni mezclada.
      if (r.valor.length === 1 && r.valor[0] === ZONA_NINGUNA) return null;
      const conocidas = r.valor.every((c) => IDS_CONDICIONES.includes(c));
      return r.valor.length > 0 && conocidas && new Set(r.valor).size === r.valor.length ? null : MENSAJE_CONDICIONES;
    }
    case "sexo":
      return r.valor === "" || (SEXOS as readonly string[]).includes(r.valor) ? null : FALTA;
    case "unidades":
      return r.valor === "kg" || r.valor === "lb" ? null : FALTA;
    case "seriesAproximacion":
      return typeof r.valor === "boolean" ? null : FALTA;
  }
}

/** Campos que se preguntan según el lugar. */
export const camposDelPerfil = (lugar: string): CampoPerfil[] =>
  CAMPOS_PERFIL.filter((c) => c !== "equipo" || lugar === "casa");

/** La primera pregunta sin responder (retomar, REQ-F1-06), o null si ya respondió todas. */
export function primeraSinResponder(respondidas: readonly string[], lugar: string): CampoPerfil | null {
  return camposDelPerfil(lugar).find((c) => !respondidas.includes(c)) ?? null;
}

/** El perfil está listo solo con todas las preguntas respondidas; nunca "a medias" (TST-F1-019). */
export function perfilListo(respondidas: readonly string[], lugar: string): boolean {
  return primeraSinResponder(respondidas, lugar) === null;
}
