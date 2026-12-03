// REQ-F4-19 · REQ-F4-21 · REQ-F10-09 · TST-F4-058 · TST-F10-017 · TASK-F4-09
// Grupos musculares (DES-F4-07): 11 grupos y una tabla fija músculo → grupo para toda la biblioteca. El grupo principal de un
// ejercicio es el del primer músculo de su ficha [SUPUESTO: la biblioteca lista primero el músculo principal]; los demás son
// secundarios. Funciones puras: las usan el creador de rutinas y Evolución.
import { BIBLIOTECA } from "../catalogo/biblioteca";
import type { Ejercicio } from "./tipos";

export const GRUPOS = [
  "Pecho",
  "Espalda",
  "Hombros",
  "Bíceps",
  "Tríceps",
  "Cuádriceps",
  "Isquiotibiales",
  "Glúteos",
  "Pantorrillas",
  "Core",
  "Movilidad",
] as const;
export type Grupo = (typeof GRUPOS)[number];

/** Un ejercicio propio no tiene músculos: se muestra así y no suma grupos. */
export const EJERCICIO_PROPIO = "Ejercicio propio";

const GRUPO_POR_MUSCULO: Readonly<Record<string, Grupo>> = {
  pecho: "Pecho",
  pectoral: "Pecho",
  espalda: "Espalda",
  "espalda alta": "Espalda",
  "espalda baja": "Espalda",
  dorsales: "Espalda",
  trapecio: "Espalda",
  "trapecio superior": "Espalda",
  serrato: "Espalda",
  lumbar: "Espalda",
  hombros: "Hombros",
  "hombros posteriores": "Hombros",
  bíceps: "Bíceps",
  antebrazos: "Bíceps",
  tríceps: "Tríceps",
  cuádriceps: "Cuádriceps",
  piernas: "Cuádriceps",
  isquiotibiales: "Isquiotibiales",
  glúteos: "Glúteos",
  aductores: "Glúteos",
  pantorrillas: "Pantorrillas",
  sóleo: "Pantorrillas",
  tibial: "Pantorrillas",
  abdomen: "Core",
  oblicuos: "Core",
  diafragma: "Core",
  // El resto va a Movilidad, escrito uno por uno para que un músculo nuevo de la biblioteca rompa el test y no caiga solo.
  cadera: "Movilidad",
  "flexores de cadera": "Movilidad",
  "flexores profundos": "Movilidad",
  tobillos: "Movilidad",
  "columna torácica": "Movilidad",
  columna: "Movilidad",
  cuello: "Movilidad",
  "elevador de la escápula": "Movilidad",
  muñecas: "Movilidad",
  "corazón y pulmón": "Movilidad",
};

const clave = (musculo: string): string =>
  musculo
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
const POR_CLAVE: ReadonlyMap<string, Grupo> = new Map(Object.entries(GRUPO_POR_MUSCULO).map(([m, g]) => [clave(m), g]));

/** El músculo está en la tabla fija (sin caer al valor por defecto). */
export const musculoConocido = (musculo: string): boolean => POR_CLAVE.has(clave(musculo));

/** Grupo de un músculo; el que no está en la tabla va a Movilidad. */
export const grupoDeMusculo = (musculo: string): Grupo => POR_CLAVE.get(clave(musculo)) ?? "Movilidad";

export type GruposDeEjercicio = { principal: Grupo; secundarios: Grupo[] };

/** Principal y secundarios de una ficha. Los de movilidad o postura van a Movilidad, sin secundarios. */
export function gruposDeEjercicio(e: Pick<Ejercicio, "tipo" | "musculos">): GruposDeEjercicio {
  if (e.tipo !== "fuerza") return { principal: "Movilidad", secundarios: [] };
  const [primero, ...resto] = e.musculos;
  const principal = grupoDeMusculo(primero ?? "");
  const secundarios = [...new Set(resto.map(grupoDeMusculo))].filter((g) => g !== principal);
  return { principal, secundarios };
}

const FICHA_POR_ID: ReadonlyMap<string, Ejercicio> = new Map(BIBLIOTECA.map((e) => [e.id, e]));

/** Grupos de un ejercicio por id; `null` si es un ejercicio propio (no tiene músculos). */
export function gruposDeId(id: string): GruposDeEjercicio | null {
  const ficha = FICHA_POR_ID.get(id);
  return ficha === undefined ? null : gruposDeEjercicio(ficha);
}
