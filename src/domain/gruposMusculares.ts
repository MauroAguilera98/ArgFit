// REQ-F4-19 · REQ-F4-21 · REQ-F4-22 · REQ-F10-09 · TST-F4-058 · TST-F4-066 · TST-F10-017 · TASK-F4-09 · TASK-F4-11 · TASK-D1-06
// Grupos musculares (DES-F4-07): 13 grupos y una tabla fija músculo → grupo para toda la biblioteca. El grupo principal de un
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
  "Antebrazos",
  "Cuádriceps",
  "Isquiotibiales",
  "Glúteos",
  "Pantorrillas",
  "Tibiales",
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
  "trapecio medio": "Espalda",
  romboides: "Espalda",
  "infraespinoso y redondos": "Espalda",
  "espalda baja": "Espalda",
  dorsales: "Espalda",
  trapecio: "Espalda",
  "trapecio superior": "Espalda",
  serrato: "Espalda",
  lumbar: "Espalda",
  hombros: "Hombros",
  "hombros anteriores": "Hombros",
  "hombros laterales": "Hombros",
  "hombros posteriores": "Hombros",
  bíceps: "Bíceps",
  // Aparte (D156): un paseo del granjero no entrena el bíceps, y levantar las puntas trabaja lo opuesto a la pantorrilla.
  antebrazos: "Antebrazos",
  tríceps: "Tríceps",
  cuádriceps: "Cuádriceps",
  piernas: "Cuádriceps",
  isquiotibiales: "Isquiotibiales",
  glúteos: "Glúteos",
  aductores: "Glúteos",
  pantorrillas: "Pantorrillas",
  sóleo: "Pantorrillas",
  tibial: "Tibiales",
  abdomen: "Core",
  oblicuos: "Core",
  diafragma: "Core",
  // El flexor de cadera es un músculo propio con sus 4 ejercicios de fuerza (pedido de Mauro, 2026-12-12): va con el core,
  // como la elevación de rodillas colgado. Sus estiramientos siguen en Movilidad, como toda ficha que no es de fuerza.
  "flexores de cadera": "Core",
  // El resto va a Movilidad, escrito uno por uno para que un músculo nuevo de la biblioteca rompa el test y no caiga solo.
  cadera: "Movilidad",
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
 * Zonas de la figura del cuerpo (DES-F10-05, pedidos de Mauro): cada músculo dibujado es una zona con sus propias
 * series. La espalda se divide según dónde está cada músculo, el core en abdominales y oblicuos, y los músculos que la
 * biblioteca suma a otro grupo (aductores, serrato, flexores de cadera) tienen su zona. Solo dibujan la figura; los
 * grupos y el creador de rutinas siguen con el grupo entero.
 */
export const ZONAS_ESPALDA = [
  "Trapecio superior",
  "Trapecio medio",
  "Romboides",
  "Infraespinoso y redondos",
  "Dorsales",
  "Lumbares",
] as const;

/** El grupo al que pertenece cada zona, en el orden de `GRUPOS`. */
const GRUPO_DE_ZONA = {
  Pecho: "Pecho",
  "Trapecio superior": "Espalda",
  "Trapecio medio": "Espalda",
  Romboides: "Espalda",
  "Infraespinoso y redondos": "Espalda",
  Dorsales: "Espalda",
  Serrato: "Espalda",
  Lumbares: "Espalda",
  "Hombros anteriores": "Hombros",
  "Hombros laterales": "Hombros",
  "Hombros posteriores": "Hombros",
  Bíceps: "Bíceps",
  Tríceps: "Tríceps",
  Antebrazo: "Antebrazos",
  Cuádriceps: "Cuádriceps",
  Isquiotibiales: "Isquiotibiales",
  Glúteos: "Glúteos",
  Aductores: "Glúteos",
  Pantorrillas: "Pantorrillas",
  Tibial: "Tibiales",
  Abdominales: "Core",
  Oblicuos: "Core",
  "Flexores de cadera": "Core",
} as const satisfies Record<string, Exclude<Grupo, "Movilidad">>;
export type ZonaCuerpo = keyof typeof GRUPO_DE_ZONA;
export const ZONAS_CUERPO = Object.keys(GRUPO_DE_ZONA) as readonly ZonaCuerpo[];

/** El grupo al que pertenece cada zona. */
export const grupoDeZona = (zona: ZonaCuerpo): Exclude<Grupo, "Movilidad"> => GRUPO_DE_ZONA[zona];

/**
 * Las zonas que se pintan con otra aunque no tengan series propias (pedido de Mauro): el antebrazo con el bíceps, los
 * aductores con los glúteos y el serrato con los dorsales. Van siempre más claras que la zona a la que acompañan. El
 * tibial no está: es un músculo propio, con sus 4 ejercicios de fuerza, y se pinta solo con ellos (pedido de Mauro).
 */
export const ACOMPANA: Readonly<Partial<Record<ZonaCuerpo, ZonaCuerpo>>> = {
  Antebrazo: "Bíceps",
  Aductores: "Glúteos",
  Serrato: "Dorsales",
};

const ZONAS_POR_MUSCULO: Readonly<Record<string, readonly ZonaCuerpo[]>> = {
  pecho: ["Pecho"],
  pectoral: ["Pecho"],
  // El trapecio superior es el de los encogimientos; también lo suman, como secundario, el press por encima de la
  // cabeza, las elevaciones laterales, el peso muerto y los paseos con carga (pedido de Mauro: "El trapecio superior no
  // se marca").
  trapecio: ["Trapecio superior"],
  "trapecio superior": ["Trapecio superior"],
  // La franja entre los omóplatos va en dos músculos, cada uno con sus 4 ejercicios (pedido de Mauro, 2026-12-12: "el
  // trapecio y el romboide deben estar separados y deben marcarse cada uno por separado"). Lo que la biblioteca llama
  // espalda alta, sin precisar, son los dos.
  "trapecio medio": ["Trapecio medio"],
  romboides: ["Romboides"],
  "espalda alta": ["Trapecio medio", "Romboides"],
  "infraespinoso y redondos": ["Infraespinoso y redondos"],
  dorsales: ["Dorsales"],
  serrato: ["Serrato"],
  lumbar: ["Lumbares"],
  "espalda baja": ["Lumbares"],
  // Sin precisar, es la espalda entera.
  espalda: ZONAS_ESPALDA,
  // El deltoides va en sus tres cabezas, cada una con sus ejercicios (pedido de Mauro, 2026-12-12: "Igual que los
  // deltoides"). Sin precisar, son la anterior y la lateral, las que trabaja un press.
  hombros: ["Hombros anteriores", "Hombros laterales"],
  "hombros anteriores": ["Hombros anteriores"],
  "hombros laterales": ["Hombros laterales"],
  "hombros posteriores": ["Hombros posteriores"],
  bíceps: ["Bíceps"],
  antebrazos: ["Antebrazo"],
  tríceps: ["Tríceps"],
  cuádriceps: ["Cuádriceps"],
  piernas: ["Cuádriceps"],
  isquiotibiales: ["Isquiotibiales"],
  glúteos: ["Glúteos"],
  aductores: ["Aductores"],
  pantorrillas: ["Pantorrillas"],
  sóleo: ["Pantorrillas"],
  tibial: ["Tibial"],
  // El recto abdominal va en una sola zona (Mauro): los ejercicios no separan bien la parte alta de la baja.
  abdomen: ["Abdominales"],
  diafragma: ["Abdominales"],
  oblicuos: ["Oblicuos"],
  "flexores de cadera": ["Flexores de cadera"],
};
const ZONAS_POR_CLAVE: ReadonlyMap<string, readonly ZonaCuerpo[]> = new Map(
  Object.entries(ZONAS_POR_MUSCULO).map(([m, z]) => [clave(m), z]),
);

/** Zonas de la figura de un músculo; ninguna si es de movilidad. */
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
