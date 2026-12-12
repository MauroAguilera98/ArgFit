// REQ-F2-04 · TST-F2-048 · TST-F2-049 · TASK-F2-15
// Parte del cuerpo de cada músculo y de cada zona de movilidad, solo para el filtro de la Biblioteca (DES-F2-03).
import type { EjercicioBase } from "../../domain/tipos";

/** Minúsculas y sin tildes ni diacríticos (la misma normalización de `buscar.ts`). */
const normalizar = (texto: string): string =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** Las 16 partes del cuerpo, con los músculos y zonas de cada una. [SUPUESTO] los nombres y el agrupado (DES-F2-03). */
const MUSCULOS_POR_PARTE: Readonly<Record<string, readonly string[]>> = {
  abdomen: ["abdomen", "oblicuos", "diafragma"],
  aductores: ["aductores"],
  "antebrazos y muñecas": ["antebrazos", "muñecas"],
  bíceps: ["bíceps"],
  cadera: ["cadera", "flexores de cadera"],
  "columna torácica": ["columna torácica", "columna"],
  cuádriceps: ["cuádriceps", "piernas"],
  cuello: ["cuello", "trapecio superior", "elevador de la escápula", "flexores profundos"],
  espalda: [
    "espalda",
    "espalda alta",
    "trapecio medio",
    "romboides",
    "infraespinoso y redondos",
    "dorsales",
    "trapecio",
    "serrato",
  ],
  "espalda baja": ["espalda baja", "lumbar"],
  glúteos: ["glúteos"],
  hombros: ["hombros", "hombros anteriores", "hombros laterales", "hombros posteriores"],
  isquiotibiales: ["isquiotibiales"],
  "pantorrillas y tobillos": ["pantorrillas", "sóleo", "tibial", "tobillos"],
  pecho: ["pecho", "pectoral"],
  tríceps: ["tríceps"],
};

/** Las 16 partes, en el orden de la tabla. */
export const PARTES: readonly string[] = Object.keys(MUSCULOS_POR_PARTE);

/** Músculo (normalizado) → parte del cuerpo. */
export const PARTE_POR_MUSCULO: ReadonlyMap<string, string> = new Map(
  Object.entries(MUSCULOS_POR_PARTE).flatMap(([parte, musculos]) =>
    musculos.map((m) => [normalizar(m), parte] as const),
  ),
);

/** Músculos que no pertenecen a ninguna parte: no aparecen en el filtro. */
export const MUSCULOS_SIN_PARTE: readonly string[] = ["corazón y pulmón"];

/** Partes (sin repetir) de todos los músculos del ejercicio y, si es de movilidad, la de su zona (`patron`). */
export function partesDeEjercicio(e: Pick<EjercicioBase, "tipo" | "patron" | "musculos">): string[] {
  const claves = e.tipo === "movilidad" ? [...e.musculos, e.patron] : e.musculos;
  const partes = new Set<string>();
  for (const c of claves) {
    const parte = PARTE_POR_MUSCULO.get(normalizar(c));
    if (parte !== undefined) partes.add(parte);
  }
  return [...partes];
}
