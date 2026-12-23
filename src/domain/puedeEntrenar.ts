// REQ-F1-02 · REQ-F1-05 · REQ-F1-06 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-018 · TST-F1-019 · TASK-F1-02 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TST-F1-055 · TASK-F1-07 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · DES-F1-08 · TST-F1-101 · TST-F1-104 · TASK-F1-15 · TASK-D1-07 · REQ-F1-24 · TST-F1-118 · TASK-F1-18
// REQ-F9-15 · TST-F9-067 · TST-F9-068 · TASK-D2-10
// Qué falta para entrenar, parseo de la edad y validación de las respuestas del cuestionario (DES-F1-02, DES-F1-03).
// Funciones puras. Las zonas sensibles se guardan como `[]` (sin responder), `["ninguna"]` o la lista de zonas.
import { AVISO_VERSION } from "../catalogo/aviso";
import { IDS_CONDICIONES } from "../catalogo/condiciones";
import { ZONAS_CARGA } from "../catalogo/zonas";
import { faltaPreguntaEmbarazo, ultimaAptitud } from "./aptitud";
import type { Aptitud, ArmadaCon, Perfil } from "./tipos";

export const ZONA_NINGUNA = "ninguna";
export const EDAD_MIN = 18;
export const EDAD_MAX = 100;
export const MENSAJE_EDAD = `La edad va de ${EDAD_MIN} a ${EDAD_MAX} años.`;
/** [SUPUESTO] Texto genérico cuando una escritura falla: no lleva datos de la persona ni el detalle del error. */
export const MENSAJE_ERROR_GUARDAR = "No se pudo guardar. Probá de nuevo; si sigue, recargá la app.";
export const MENSAJE_EQUIPO = "Marcá lo que tenés en casa, o Sin equipo.";
export const EQUIPOS_EN_CASA = ["mancuernas", "bandas", "barra de dominadas", "máquina multiuso"] as const;
/**
 * El banco (REQ-F1-05, D154) se pregunta con el equipo, pero se guarda la respuesta negativa: `sin banco`. Así un perfil o un
 * respaldo de antes, que nunca lo contestó, sigue como estaba (con banco), y no hace falta migrar nada.
 */
export const BANCO = "banco o cajón firme";
export const SIN_BANCO = "sin banco";
/**
 * D164: entrenar en casa solo con el cuerpo. Se guarda como una respuesta más, y no como `[]`, que es "sin responder". Con un
 * banco y nada más también es sin equipo: ahí se guarda sin `sin banco`.
 */
export const SIN_EQUIPO = "sin equipo";
export const OPCIONES_DE_EQUIPO: readonly string[] = [SIN_EQUIPO, ...EQUIPOS_EN_CASA, BANCO];
export const entrenaSinEquipo = (perfil: Pick<Perfil, "lugar" | "equipo">): boolean =>
  perfil.lugar === "casa" && perfil.equipo.includes(SIN_EQUIPO);
/** Marcar o desmarcar una opción: "Sin equipo" no va con ninguna otra. */
export const alternarEquipo = (elegido: readonly string[], opcion: string): string[] => {
  if (elegido.includes(opcion)) return elegido.filter((e) => e !== opcion);
  return opcion === SIN_EQUIPO ? [SIN_EQUIPO] : [...elegido.filter((e) => e !== SIN_EQUIPO), opcion];
};
/** Lo guardado → lo que se ve marcado. Sin responder (`[]`), nada marcado. */
export const equipoParaElegir = (guardado: readonly string[]): string[] => {
  if (guardado.includes(SIN_EQUIPO)) return [guardado.includes(SIN_BANCO) ? SIN_EQUIPO : BANCO];
  const equipo = guardado.filter((e) => e !== SIN_BANCO);
  return equipo.length === 0 || guardado.includes(SIN_BANCO) ? equipo : [...equipo, BANCO];
};
/** Lo marcado → lo que se guarda. */
export const equipoParaGuardar = (elegido: readonly string[]): string[] => {
  if (elegido.length === 1 && elegido[0] === BANCO) return [SIN_EQUIPO];
  const equipo = elegido.filter((e) => e !== BANCO);
  return equipo.length === 0 || elegido.includes(BANCO) ? equipo : [...equipo, SIN_BANCO];
};
/** D156: hipertrofia y perder grasa se sumaron a pedido de Mauro; los perfiles de antes conservan el suyo. */
export const OBJETIVOS = ["fuerza", "hipertrofia", "perder grasa", "movilidad y postura", "equilibrado"] as const;
export const NIVELES = ["principiante", "intermedio", "avanzado"] as const;
export const SEXOS = ["mujer", "hombre", "prefiero no decirlo"] as const;
/** Hora de entrenamiento de 24 horas, exacta: `00:00` a `23:59` (REQ-F1-19, DES-F1-06). */
export const HORA_ENTRENAMIENTO = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
/** [SUPUESTO] Texto del rechazo de la hora: dice el formato y el rango (TST-F1-068). */
export const MENSAJE_HORARIO = "Elegí una hora en formato HH:MM, de 00:00 a 23:59.";
export const MENSAJE_CONDICIONES = "Marcá tus condiciones o elegí Ninguna.";
/** Minutos por sesión (REQ-F1-22, DES-F1-08): las tres tarjetas fijas y el rango de "Personalizado". [SUPUESTO] */
export const MINUTOS_FIJOS = [30, 45, 60] as const;
export const MINUTOS_MIN = 20;
export const MINUTOS_MAX = 180;
export const MINUTOS_PASO = 5;
export const MINUTOS_DE_ENTRADA = 90;
export const MENSAJE_MINUTOS = `Los minutos por sesión van de ${MINUTOS_MIN} a ${MINUTOS_MAX}.`;

/** El campo de "Personalizado": solo dígitos (sin signo, coma ni punto); si no, NaN y `validarRespuesta` lo rechaza. */
export function parsearMinutos(texto: string): number {
  const t = texto.trim();
  return /^\d{1,4}$/.test(t) ? Number(t) : Number.NaN;
}

/** D161: lo que se guarda al armar una plantilla con este perfil. */
export const armadaConDe = (
  perfil: Pick<Perfil, "minutosPorSesion" | "experiencia" | "lugar" | "equipo">,
): ArmadaCon => ({
  minutos: perfil.minutosPorSesion,
  nivel: perfil.experiencia,
  lugar: entrenaSinEquipo(perfil) ? SIN_EQUIPO : perfil.lugar,
});
/** D161: lo que se guarda con una plantilla son respuestas válidas de minutos, nivel y lugar. */
export const armadaConValida = (a: ArmadaCon): boolean =>
  Number.isInteger(a.minutos) &&
  a.minutos >= MINUTOS_MIN &&
  a.minutos <= MINUTOS_MAX &&
  (NIVELES as readonly string[]).includes(a.nivel) &&
  ["gimnasio", "casa", SIN_EQUIPO].includes(a.lugar);

/** "−" y "+" de "Personalizado": de a `MINUTOS_PASO`, sin salir del rango; desde un valor inválido parte del de entrada. */
export function sumarMinutos(texto: string, signo: 1 | -1): number {
  const n = parsearMinutos(texto);
  const base = Number.isInteger(n) ? n : MINUTOS_DE_ENTRADA;
  return Math.min(MINUTOS_MAX, Math.max(MINUTOS_MIN, base + signo * MINUTOS_PASO));
}

export type ResultadoEdad = { tipo: "ok"; edad: number } | { tipo: "menor" } | { tipo: "invalida" };

/**
 * Parseo de la edad (D2): solo dígitos, sin decimales, signo ni exponente. De 18 a 100 es válida; de 1 a 17 es "menor"
 * (pantalla de edad mínima, PAR-48); todo lo demás (0, 101, 25,5, vacío) es un error de formato con el rango válido.
 */
// D146 (REQ-F9-15): la edad que devuelve vive solo en memoria para decidir; lo que se guarda es `mayorDeEdad: true`.
export function validarEdad(texto: string): ResultadoEdad {
  const t = texto.trim();
  if (!/^\d+$/.test(t)) return { tipo: "invalida" };
  const n = Number(t);
  if (!Number.isSafeInteger(n) || n < 1 || n > EDAD_MAX) return { tipo: "invalida" };
  return n < EDAD_MIN ? { tipo: "menor" } : { tipo: "ok", edad: n };
}

export type Falta = "aviso" | "edad" | "aptitud" | "zonas";

type PerfilMinimo = Pick<Perfil, "avisoAceptado" | "mayorDeEdad" | "zonasSensibles" | "sexo">;
type AptitudMinima = Pick<Aptitud, "id" | "fecha" | "sinEmbarazo">;

/**
 * Lo que falta para entrenar, en el orden en que se pide: aviso vigente, edad, cuestionario de aptitud, zonas. La aptitud
 * falta sin ninguna respuesta, si la última se dio sin la pregunta de embarazo y con el sexo de ahora se muestra
 * (TASK-F1-15), o si la última venció (`aptitudVencida`, TASK-F1-18: 8 semanas sin entrenar o un año; lo calcula quien lee
 * los datos, con la hora efectiva): la misma regla que `faltaAptitud` del inicio, que es adonde lleva lo que falta.
 */
export function faltaParaEntrenar(
  perfil: PerfilMinimo | null | undefined,
  aptitudes: readonly AptitudMinima[],
  versionVigente: string = AVISO_VERSION,
  aptitudVencida = false,
): Falta[] {
  const falta: Falta[] = [];
  // `avisoAceptado` puede faltar en una fila vieja o dañada: se trata como aviso sin aceptar.
  if (perfil?.avisoAceptado?.version !== versionVigente) falta.push("aviso");
  // D146: la edad exacta no se guarda; cuenta la marca de que se dijo una edad de 18 a 100 (`mayorDeEdad`).
  if (perfil === null || perfil === undefined || perfil.mayorDeEdad !== true) falta.push("edad");
  if (
    aptitudes.length === 0 ||
    aptitudVencida ||
    (perfil !== null && perfil !== undefined && faltaPreguntaEmbarazo(ultimaAptitud(aptitudes), perfil.sexo))
  )
    falta.push("aptitud");
  if (perfil !== null && perfil !== undefined && perfil.zonasSensibles.length === 0) falta.push("zonas");
  return falta;
}

/**
 * Falsa mientras falten aviso vigente, edad, una fila de aptitud (o la pregunta de embarazo pendiente, TASK-F1-15, o una
 * respuesta vigente, TASK-F1-18) o la respuesta de zonas (REQ-F1-06).
 */
export function puedeEntrenar(
  perfil: PerfilMinimo | null | undefined,
  aptitudes: readonly AptitudMinima[],
  versionVigente: string = AVISO_VERSION,
  aptitudVencida = false,
): boolean {
  return faltaParaEntrenar(perfil, aptitudes, versionVigente, aptitudVencida).length === 0;
}

/**
 * Las preguntas del cuestionario de perfil, en orden (DES-F1-02, DES-F1-06); el equipo solo se pregunta en casa. El sexo
 * va primero: el inicio lo pregunta antes de la aptitud, que lo usa para la pregunta de embarazo (TASK-F1-15).
 */
export const CAMPOS_PERFIL = [
  "sexo",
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
  /** Un entero de `MINUTOS_MIN` a `MINUTOS_MAX` (REQ-F1-22). */
  | { campo: "minutos"; valor: number }
  | { campo: "sentado"; valor: boolean }
  | { campo: "zonas"; valor: string[] }
  | { campo: "condiciones"; valor: string[] }
  | { campo: "sexo"; valor: (typeof SEXOS)[number] | "" }
  | { campo: "unidades"; valor: "kg" | "lb" }
  /** Cambia solo la preferencia, desde las preferencias del perfil (DES-F1-05). No es una pregunta del cuestionario. */
  | { campo: "seriesAproximacion"; valor: boolean };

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
      if (r.valor.includes(SIN_EQUIPO))
        return r.valor.every((e) => e === SIN_EQUIPO || e === SIN_BANCO) ? null : MENSAJE_EQUIPO;
      return r.valor.some((e) => e !== SIN_BANCO) &&
        r.valor.every((e) => e === SIN_BANCO || (EQUIPOS_EN_CASA as readonly string[]).includes(e))
        ? null
        : MENSAJE_EQUIPO;
    case "dias":
      return Number.isInteger(r.valor) && r.valor >= 1 && r.valor <= 6 ? null : "Los días por semana van de 1 a 6.";
    case "horario":
      return r.valor === "" || HORA_ENTRENAMIENTO.test(r.valor) ? null : MENSAJE_HORARIO;
    case "minutos":
      return Number.isInteger(r.valor) && r.valor >= MINUTOS_MIN && r.valor <= MINUTOS_MAX ? null : MENSAJE_MINUTOS;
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
