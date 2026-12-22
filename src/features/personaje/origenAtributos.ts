// REQ-F7-10 · TST-F7-039 · TST-F7-027 · TASK-F7-08 · DES-D4-15
// Textos de "¿De dónde salen tus atributos?" en palabras de la persona (pedido de Mauro, 2026-12-17): de dónde sale
// cada atributo y, debajo, lo que cuenta ahora o qué falta para medirlo. Sin nombres de variables ni fórmulas con
// símbolos, y sin repetir lo que ya dice la lista de arriba (DES-D4-54).
import type { ResistenciaProvisoria } from "../../domain/atributos";
import type { AtributoVista } from "../../domain/personaje";
import type { Atributo } from "../../domain/tipos";

/** Nombres de los ejercicios base de Fuerza, por clave de PAR-25 (un test controla que sean las mismas claves). */
export const NOMBRES_BASE: Readonly<Record<string, string>> = {
  sentadilla: "sentadilla",
  "peso-muerto": "peso muerto",
  "press-banca": "press de banca",
  "press-militar": "press militar",
  "remo-con-apoyo": "remo con apoyo",
  dominada: "dominadas",
  prensa: "prensa",
  "hip-thrust": "hip thrust",
};

const enLista = (xs: readonly string[]) =>
  xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;

/** Una vez arriba de los cinco: qué es el número y qué es el rango (la regla de `rangoMostrado`, D153, en palabras). */
export const TEXTO_NUMERO_Y_RANGO =
  "El número es tu última medida, de 0 a 100, y el rango sale de ese número, también cuando baja. Si pasan 8 semanas sin medir, el rango se ve atenuado hasta la medida siguiente.";

/** De dónde sale cada atributo, en el orden de la lista. */
export const DE_DONDE: Readonly<Record<Atributo, string>> = {
  fuerza: `Compara lo que levantás en ${enLista(Object.values(NOMBRES_BASE))} con tu peso corporal. Cuentan las series de hasta 10 repeticiones, sumando las que te quedaban en reserva, de las últimas 8 semanas. Una marca nueva del test de fuerza reemplaza lo anterior de ese ejercicio.`,
  movilidad:
    "Tu último test de movilidad: hombros, columna torácica, cadera, isquiotibiales y tobillos, de 0 a 4 cada zona y con el lado más flojo.",
  postura: "Tu último chequeo de postura: cabeza, hombros y zona lumbar, de 0 a 3 cada uno.",
  resistencia:
    "Tu último test de resistencia: el promedio entre las flexiones (40 valen 100) y la plancha (3 minutos valen 100).",
  disciplina:
    "Las sesiones que hiciste de las que tenías planificadas en las últimas 4 semanas completas. Las semanas en pausa o sin plan no cuentan.",
};

/** Qué falta para medir un atributo que está sin medir. */
export const PARA_MEDIR: Readonly<Record<Atributo, string>> = {
  fuerza: "Para medirla, cargá tu peso en el test de fuerza y anotá series de alguno de esos ejercicios.",
  movilidad: "Para medirla, hacé el test de movilidad.",
  postura: "Para medirla, hacé el chequeo de postura.",
  resistencia: "Para medirla, hacé el test de resistencia.",
  disciplina: "Se mide cuando termina tu primera semana completa con plan.",
};

/** REQ-F7-10, TST-F7-027: qué prueba faltó en el último test de Resistencia. */
export const TEXTO_FALTA: Readonly<Record<Exclude<ResistenciaProvisoria, null>, string>> = {
  plancha: "Las flexiones no se midieron, así que se calculó con la plancha.",
  flexiones: "La plancha no se midió, así que se calculó con las flexiones.",
};

/** REQ-F7-10: los ejercicios que promedia Fuerza, con su puntaje, y el peso corporal que usa, ya en la unidad de la persona. */
export type DetalleFuerza = { ejercicios: readonly { ejercicioId: string; puntaje: number }[]; pesoCorporal: string };

const dato = (a: AtributoVista, clave: string): number | null => {
  const v = a.datos.find(([k]) => k === clave)?.[1];
  const n = v === undefined ? Number.NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Lo que cuenta ahora para el atributo, con los datos de su última medida, o qué falta para medirlo. null cuando la
 * última medida no trae nada que agregar a lo que ya se ve arriba (el puntaje y el rango).
 */
export function ahoraDe(
  a: AtributoVista,
  provisoria: ResistenciaProvisoria = null,
  detalle?: DetalleFuerza,
): string | null {
  if (a.puntaje === null) return PARA_MEDIR[a.atributo];
  if (a.atributo === "fuerza") {
    if (detalle !== undefined && detalle.ejercicios.length > 0) {
      const lista = enLista(detalle.ejercicios.map((e) => `${NOMBRES_BASE[e.ejercicioId] ?? "otro"} ${e.puntaje}`));
      const verbo = detalle.ejercicios.length === 1 ? "Ahora cuenta" : "Ahora se promedian";
      return `${verbo} ${lista}, con un peso corporal de ${detalle.pesoCorporal}.`;
    }
    const n = dato(a, "ejercicios");
    if (n === null || n < 1) return null;
    const total = Object.keys(NOMBRES_BASE).length;
    return n === 1 ? `Ahora cuenta 1 de esos ${total} ejercicios.` : `Ahora cuentan ${n} de esos ${total} ejercicios.`;
  }
  if (a.atributo === "disciplina") {
    const hechas = dato(a, "hechas");
    const planificadas = dato(a, "planificadas");
    if (hechas === null || planificadas === null || planificadas < 1) return null;
    return `Llevás ${hechas} de ${planificadas} ${planificadas === 1 ? "sesión" : "sesiones"}.`;
  }
  if (a.atributo === "resistencia" && provisoria !== null) return TEXTO_FALTA[provisoria];
  return null;
}
