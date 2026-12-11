// REQ-F4-19 · REQ-F4-21 · REQ-F4-22 · REQ-F10-09 · TST-F4-058 · TST-F4-066 · TST-F10-017 · TASK-F4-09 · TASK-F4-11 · TASK-D1-06
// Grupos musculares (DES-F4-07): 11 grupos y una tabla fija músculo → grupo para toda la biblioteca. El grupo principal de un
// ejercicio es el del primer músculo de su ficha [SUPUESTO: la biblioteca lista primero el músculo principal]; los demás son
// secundarios. Funciones puras: las usan el creador de rutinas y Evolución.
import { BIBLIOTECA } from "../catalogo/biblioteca";
import type { Ejercicio, EjercicioBase } from "./tipos";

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

const FICHA_POR_ID: ReadonlyMap<string, EjercicioBase> = new Map(BIBLIOTECA.map((e) => [e.id, e]));

/** Grupos de un ejercicio por id; `null` si es un ejercicio propio (no tiene músculos). */
export function gruposDeId(id: string): GruposDeEjercicio | null {
  const ficha = FICHA_POR_ID.get(id);
  return ficha === undefined ? null : gruposDeEjercicio(ficha);
}

const capitalizar = (t: string): string => (t === "" ? t : t.charAt(0).toUpperCase() + t.slice(1));

/**
 * De qué parte del cuerpo es un ejercicio que no es de fuerza (DES-F4-07): en movilidad, la zona de la ficha (`patron`);
 * en postura, su primer músculo. Con la primera letra en mayúscula. Fuerza: `null` (ahí va el grupo muscular).
 */
export function parteDelCuerpo(e: Pick<Ejercicio, "tipo" | "patron" | "musculos">): string | null {
  if (e.tipo === "movilidad") return capitalizar(e.patron.trim());
  if (e.tipo === "postura") return capitalizar((e.musculos[0] ?? "").trim());
  return null;
}

/**
 * Zonas de la figura del cuerpo (DES-F10-05, pedidos de Mauro): la espalda se divide según dónde está cada músculo y
 * el core en abdominales y oblicuos. Solo dibujan la figura; los grupos y el creador de rutinas siguen con el grupo
 * entero.
 */
export const ZONAS_ESPALDA = ["Trapecio", "Espalda alta", "Dorsales", "Lumbares"] as const;
export type ZonaEspalda = (typeof ZONAS_ESPALDA)[number];
export const ZONAS_CORE = ["Abdominales", "Oblicuos"] as const;
export type ZonaCore = (typeof ZONAS_CORE)[number];
export const ZONAS_CUERPO = [...ZONAS_ESPALDA, ...ZONAS_CORE] as const;
export type ZonaCuerpo = ZonaEspalda | ZonaCore;

/** El grupo al que pertenece cada zona. */
export const grupoDeZona = (zona: ZonaCuerpo): "Espalda" | "Core" =>
  (ZONAS_CORE as readonly string[]).includes(zona) ? "Core" : "Espalda";

const ZONAS_POR_MUSCULO: Readonly<Record<string, readonly ZonaCuerpo[]>> = {
  trapecio: ["Trapecio"],
  "trapecio superior": ["Trapecio"],
  "espalda alta": ["Espalda alta"],
  dorsales: ["Dorsales"],
  serrato: ["Dorsales"],
  lumbar: ["Lumbares"],
  "espalda baja": ["Lumbares"],
  // Sin precisar, es la espalda entera.
  espalda: ZONAS_ESPALDA,
  // El recto abdominal va en una sola zona (Mauro): los ejercicios no separan bien la parte alta de la baja.
  abdomen: ["Abdominales"],
  diafragma: ["Abdominales"],
  oblicuos: ["Oblicuos"],
};
const ZONAS_POR_CLAVE: ReadonlyMap<string, readonly ZonaCuerpo[]> = new Map(
  Object.entries(ZONAS_POR_MUSCULO).map(([m, z]) => [clave(m), z]),
);

/** Zonas de la figura de un músculo; ninguna si no es de la espalda ni del core. */
export const zonasDeMusculo = (musculo: string): readonly ZonaCuerpo[] => ZONAS_POR_CLAVE.get(clave(musculo)) ?? [];

export type ZonasDeEjercicio = { principales: ZonaCuerpo[]; secundarias: ZonaCuerpo[] };

/**
 * Qué zonas de la figura trabaja una ficha, con la misma regla que los grupos: las del primer músculo son las
 * principales y las de los demás, secundarias. Solo fuerza: movilidad y postura no suman series a la figura.
 */
export function zonasDeEjercicio(e: Pick<Ejercicio, "tipo" | "musculos">): ZonasDeEjercicio {
  if (e.tipo !== "fuerza") return { principales: [], secundarias: [] };
  const [primero, ...resto] = e.musculos;
  const principales = [...zonasDeMusculo(primero ?? "")];
  const secundarias = [...new Set(resto.flatMap(zonasDeMusculo))].filter((z) => !principales.includes(z));
  return { principales, secundarias };
}

/** Zonas de la figura de un ejercicio por id; `null` si es un ejercicio propio. */
export function zonasDeId(id: string): ZonasDeEjercicio | null {
  const ficha = FICHA_POR_ID.get(id);
  return ficha === undefined ? null : zonasDeEjercicio(ficha);
}
