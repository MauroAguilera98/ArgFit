// REQ-F4-04 · REQ-F4-05 · REQ-F4-11 · REQ-F3-05 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-011 · TST-F4-026 · TST-F4-035 · TST-F3-014 · TASK-F4-02 · REQ-F5-25 · TST-F5-072 · TST-F5-073 · TASK-F5-16 · TASK-D1-06 · TST-F4-132 · TST-F4-133 · TST-F4-134 · TST-F5-080 · TASK-F4-29 · REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30 · TASK-D1-07
// Calentamiento por zonas débiles, cierre de postura y sesiones o bloque de movilidad (DES-F4-04, DES-F4-03). Funciones
// puras. Todo pasa por el mismo filtro que los ejercicios de fuerza (`proponible`): zonas declaradas, bloqueos, equipo
// y nivel. Segundos enteros.
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { MUEVE_LA_ZONA } from "../catalogo/movilidadPorZona";
import { puntajeDeTest, ZONAS_MOVILIDAD } from "./atributos";
import { correspondeCierre } from "./cierrePostura";
import { type PerfilPlan, proponible } from "./plan";
import type { EjercicioBase, TestFisico } from "./tipos";

/** Clave de zona del test → patrón de la biblioteca. */
export const PATRON_DE_ZONA: Readonly<Record<string, string>> = {
  hombros: "hombros",
  toracica: "columna torácica",
  cadera: "cadera",
  isquiotibiales: "isquiotibiales",
  tobillos: "tobillos",
};
/** Zonas del calentamiento general (sin test): hombros, columna torácica, cadera y tobillos (DES-F4-04). */
export const ZONAS_GENERALES = ["hombros", "toracica", "cadera", "tobillos"] as const;

export const SEG_CALENTAMIENTO = 75;
export const SEG_CIERRE = 60;
export const SEG_MOVILIDAD = 90;
export const SEG_BLOQUE = 80;
// `POSTURA_BAJA` y `correspondeCierre` viven en `cierrePostura.ts`, sin el catálogo, porque las usan las misiones de la
// pantalla inicial (TASK-D1-07).
export { correspondeCierre, POSTURA_BAJA } from "./cierrePostura";
export const AVISO_SIN_TEST = "Calentamiento general: falta el test de movilidad.";
/** Aviso sin test cuando el calentamiento sale de los ejercicios de la sesión (DES-F4-04, D128). */
export const AVISO_SESION_SIN_TEST = "Falta el test de movilidad: el calentamiento sale de los ejercicios de hoy.";

export type PasoMovilidad = { ejercicioId: string; segundos: number };

const porFecha = (a: TestFisico, b: TestFisico) => a.fecha - b.fecha || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** El último test de movilidad completo y válido (un test a medias no lo reemplaza, REQ-F3-07). */
export function ultimoTestMovilidad(tests: readonly TestFisico[]): TestFisico | null {
  const validos = tests.filter((t) => puntajeDeTest("movilidad", t) !== null).sort(porFecha);
  return validos[validos.length - 1] ?? null;
}

/** Valor de una zona: el lado peor (menor entre `<zona>` y `<zona>_<lado>`). */
function valorDeZona(valores: Readonly<Record<string, number>>, zona: string): number {
  const v = Object.entries(valores)
    .filter(([k]) => k === zona || k.startsWith(`${zona}_`))
    .map(([, x]) => x);
  return v.length === 0 ? 4 : Math.min(...v);
}

/**
 * Las 2 zonas de movilidad más bajas del último test completo (el lado peor, PAR-26); a igual puntaje, el orden de las
 * zonas. `null` si no hay test completo: no se inventa una zona débil (REQ-F3-05).
 */
export function zonasDebiles(tests: readonly TestFisico[]): string[] | null {
  const t = ultimoTestMovilidad(tests);
  if (t === null) return null;
  return ZONAS_MOVILIDAD.map((z, i) => ({ z, i, v: valorDeZona(t.valores, z) }))
    .sort((a, b) => a.v - b.v || a.i - b.i)
    .slice(0, 2)
    .map((x) => x.z);
}

const ficha = (e: EjercicioBase): EjercicioBase => e;

/**
 * REQ-F6-10 (DES-D3-10): los ejercicios de movilidad y postura que no se proponen con dolor en esas zonas, porque las
 * mueven, estiran o apoyan. Se suman a los `bloqueados` de las funciones de este archivo.
 */
export function movilidadAEvitar(zonas: readonly string[]): string[] {
  return [...new Set(zonas.flatMap((z) => MUEVE_LA_ZONA[z] ?? []))];
}

/** Ejercicios de movilidad de una zona que la persona puede hacer, en el orden de la biblioteca. */
export function ejerciciosDeZona(zona: string, perfil: PerfilPlan, bloqueados: readonly string[]): EjercicioBase[] {
  const patron = PATRON_DE_ZONA[zona];
  return BIBLIOTECA.filter(
    (e) => e.tipo === "movilidad" && e.patron === patron && proponible(ficha(e), perfil, bloqueados),
  );
}

/**
 * Ejercicios dinámicos de cada zona, en orden de preferencia para calentar antes de fuerza (DES-F4-04).
 * [SUPUESTO] lista propia de la revisión de contenido (2026-12-07), a confirmar por Mauro y por la revisión profesional:
 * los estiramientos sostenidos quedan para el cierre y las sesiones de movilidad.
 */
export const DINAMICOS_DE_ZONA: Readonly<Record<string, readonly string[]>> = {
  hombros: ["EJ-080", "EJ-095", "EJ-079"],
  toracica: ["EJ-083", "EJ-085", "EJ-102"],
  cadera: ["EJ-106", "EJ-119", "EJ-125", "EJ-108"],
  isquiotibiales: ["EJ-092", "EJ-111", "EJ-134"],
  tobillos: ["EJ-093", "EJ-143", "EJ-117"],
};

/** Los ejercicios de la zona para calentar: primero los dinámicos, en su orden; después el resto, en el de la biblioteca. */
export function ejerciciosParaCalentar(
  zona: string,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
): EjercicioBase[] {
  const dinamicos = DINAMICOS_DE_ZONA[zona] ?? [];
  const lugar = (e: EjercicioBase) => {
    const i = dinamicos.indexOf(e.id);
    return i === -1 ? dinamicos.length : i;
  };
  return ejerciciosDeZona(zona, perfil, bloqueados)
    .map((e, i) => ({ e, i }))
    .sort((a, b) => lugar(a.e) - lugar(b.e) || a.i - b.i)
    .map((x) => x.e);
}

/**
 * Zonas de movilidad que trabaja cada patrón de fuerza (D128, DES-F4-04). Los demás patrones (core, acondicionamiento y
 * cualquier otro) no aportan zonas.
 * [SUPUESTO] tabla propia (REQ-F4-04): la confirman Mauro y la revisión profesional.
 */
export const ZONAS_DE_PATRON: Readonly<Record<string, readonly string[]>> = {
  empuje: ["hombros", "toracica"],
  tirón: ["hombros", "toracica"],
  piernas: ["cadera", "tobillos"],
  "bisagra de cadera": ["isquiotibiales", "cadera"],
};

/** Las zonas de un patrón; un patrón que no está en la tabla (también uno raro de un dato importado) no aporta nada. */
const zonasDePatron = (patron: string): readonly string[] =>
  Object.hasOwn(ZONAS_DE_PATRON, patron) ? (ZONAS_DE_PATRON[patron] ?? []) : [];

/**
 * Los patrones de los ejercicios de fuerza de la sesión, en orden, resueltos con las fichas (biblioteca y propios). Un id
 * que no está en las fichas (un ejercicio retirado) o que no es de fuerza no aporta patrón.
 */
export function patronesDeLaSesion(
  ids: readonly string[],
  fichas: readonly Pick<EjercicioBase, "id" | "patron" | "tipo">[],
): string[] {
  const patrones: string[] = [];
  for (const id of ids) {
    const f = fichas.find((x) => x.id === id);
    if (f !== undefined && f.tipo === "fuerza") patrones.push(f.patron);
  }
  return patrones;
}

/**
 * Zonas de la sesión (D128, DES-F4-04): las que nombran los patrones de sus ejercicios de fuerza. Puntos de una zona = cuántos
 * ejercicios la nombran. Primero las zonas débiles vigentes que tengan puntos (en su orden); después por puntos de mayor a
 * menor y, a igualdad, el orden de `ZONAS_MOVILIDAD`. `null` si ninguna zona tiene puntos (vale la regla anterior).
 */
export function zonasDeLaSesion(patrones: readonly string[], debiles: readonly string[] | null): string[] | null {
  const puntos = new Map<string, number>();
  for (const p of patrones) for (const z of zonasDePatron(p)) puntos.set(z, (puntos.get(z) ?? 0) + 1);
  if (puntos.size === 0) return null;
  const primero = [...new Set((debiles ?? []).filter((z) => puntos.has(z)))];
  const lugar = (z: string) => (ZONAS_MOVILIDAD as readonly string[]).indexOf(z);
  const resto = [...puntos.keys()]
    .filter((z) => !primero.includes(z))
    .sort((a, b) => (puntos.get(b) ?? 0) - (puntos.get(a) ?? 0) || lugar(a) - lugar(b));
  return [...primero, ...resto];
}

/**
 * Cuántos ejercicios de cada zona de la sesión lleva el calentamiento (DES-F4-04): con 1 o 2 zonas, 2 por zona; con 3, 2 de
 * la primera y 1 de las otras dos; con 4 o más, 1 de cada una de las primeras 4.
 * [SUPUESTO] el reparto lo confirman Mauro y la revisión profesional (D128).
 */
function repartoDeZonas(cantidad: number): number[] {
  if (cantidad <= 2) return Array.from({ length: cantidad }, () => 2);
  if (cantidad === 3) return [2, 1, 1];
  return [1, 1, 1, 1];
}

const suma = (pasos: readonly PasoMovilidad[]) => pasos.reduce((a, p) => a + p.segundos, 0);

/** Con dolor en varias zonas a la vez puede no quedar nada de las zonas del calentamiento: sale del resto, hasta 4. */
function completarCalentamiento(pasos: PasoMovilidad[], perfil: PerfilPlan, bloqueados: readonly string[]): void {
  for (const e of restoDeMovilidad(perfil, bloqueados, new Set()).slice(0, 4))
    pasos.push({ ejercicioId: e.id, segundos: SEG_CALENTAMIENTO });
}

export type Calentamiento = {
  ejercicios: PasoMovilidad[];
  /** Zonas que trabaja, en orden. Vacío si es general. */
  zonas: string[];
  general: boolean;
  duracionSeg: number;
  aviso: string | null;
};

/**
 * Calentamiento de 5 minutos (REQ-F4-04): 4 ejercicios dinámicos de 75 s, 2 por cada zona débil. Sin test de movilidad: 1 por zona
 * de hombros, columna torácica, cadera y tobillos, con el aviso de que falta el test. `zonasFijas` (las que la persona
 * aceptó, REQ-F3-08) manda sobre las del último test. Con `zonasSesion` (D128, `zonasDeLaSesion`) sale de las zonas que
 * trabajan los ejercicios de la sesión; sin ellas, como antes.
 */
export function armarCalentamiento(
  perfil: PerfilPlan,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
  zonasFijas: readonly string[] | null = null,
  zonasSesion: readonly string[] | null = null,
): Calentamiento {
  const debiles = zonasFijas ?? zonasDebiles(tests);
  if (zonasSesion !== null && zonasSesion.length > 0)
    return calentamientoDeLaSesion(perfil, bloqueados, debiles, zonasSesion);
  const general = debiles === null;
  const zonas = general ? [...ZONAS_GENERALES] : [...debiles];
  const porZona = general ? 1 : 2;
  const pasos: PasoMovilidad[] = [];
  const usados = new Set<string>();
  for (const z of zonas) {
    for (const e of ejerciciosParaCalentar(z, perfil, bloqueados).slice(0, porZona)) {
      pasos.push({ ejercicioId: e.id, segundos: SEG_CALENTAMIENTO });
      usados.add(e.id);
    }
  }
  // Con menos de 4 ejercicios (zonas con pocos candidatos) se completa con otras zonas hasta llegar a 4 minutos o más.
  for (const z of ZONAS_MOVILIDAD) {
    if (pasos.length >= 4) break;
    for (const e of ejerciciosParaCalentar(z, perfil, bloqueados)) {
      if (pasos.length >= 4) break;
      if (!usados.has(e.id)) {
        usados.add(e.id);
        pasos.push({ ejercicioId: e.id, segundos: SEG_CALENTAMIENTO });
      }
    }
  }
  if (pasos.length === 0) completarCalentamiento(pasos, perfil, bloqueados);
  return {
    ejercicios: pasos,
    zonas: general ? [] : zonas,
    general,
    duracionSeg: suma(pasos),
    aviso: general ? AVISO_SIN_TEST : null,
  };
}

/**
 * Calentamiento con las zonas de la sesión (D128): 4 ejercicios de 75 s repartidos según `repartoDeZonas`. Si una zona no
 * tiene candidatos (zonas declaradas, bloqueos, equipo, nivel), se completa primero con las zonas de la sesión, en su orden,
 * y después con el resto de las zonas, como el calentamiento de siempre. Todo sale de `ejerciciosParaCalentar`, que filtra
 * con `proponible`. Sin test de movilidad lo avisa.
 */
function calentamientoDeLaSesion(
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  debiles: readonly string[] | null,
  zonasSesion: readonly string[],
): Calentamiento {
  const cupos = repartoDeZonas(zonasSesion.length);
  const zonas = zonasSesion.slice(0, cupos.length);
  const pasos: PasoMovilidad[] = [];
  const usados = new Set<string>();
  const agregar = (zona: string, cuantos: number) => {
    let puestos = 0;
    for (const e of ejerciciosParaCalentar(zona, perfil, bloqueados)) {
      if (puestos >= cuantos || pasos.length >= 4) break;
      if (usados.has(e.id)) continue;
      usados.add(e.id);
      pasos.push({ ejercicioId: e.id, segundos: SEG_CALENTAMIENTO });
      puestos++;
    }
  };
  zonas.forEach((z, i) => {
    agregar(z, cupos[i] ?? 0);
  });
  for (const z of [...zonasSesion, ...ZONAS_MOVILIDAD]) {
    if (pasos.length >= 4) break;
    agregar(z, 4);
  }
  if (pasos.length === 0) completarCalentamiento(pasos, perfil, bloqueados);
  return {
    ejercicios: pasos,
    zonas,
    general: false,
    duracionSeg: suma(pasos),
    aviso: debiles === null ? AVISO_SESION_SIN_TEST : null,
  };
}

export type Cierre = { ejercicios: PasoMovilidad[]; duracionSeg: number };

function ejerciciosDePostura(perfil: PerfilPlan, bloqueados: readonly string[]): EjercicioBase[] {
  return BIBLIOTECA.filter((e) => e.tipo === "postura" && proponible(ficha(e), perfil, bloqueados));
}

/**
 * ¿La rutina suma el refuerzo de postura (antes "cierre de postura")? La única regla que lo decide (REQ-F4-36, DES-F4-15):
 * con la elección guardada en la versión de la rutina (sí o no) manda la elección; sin elección (plantillas, rutinas
 * importadas como texto y las guardadas antes de D130) vale la regla anterior, `correspondeCierre` (REQ-F4-05). También da
 * el valor inicial de la pregunta del creador.
 */
export function sumaRefuerzoPostura(
  eleccion: boolean | undefined,
  perfil: Pick<PerfilPlan, "trabajoSentado">,
  tests: readonly TestFisico[],
): boolean {
  // Solo un booleano estricto es una elección; cualquier otro valor (dato viejo o dañado) cae en la regla anterior.
  return typeof eleccion === "boolean" ? eleccion : correspondeCierre(perfil, tests);
}

/**
 * Refuerzo de 3 minutos: 3 ejercicios de postura de 60 s. `eleccion` es la de la versión de la rutina (sin ella, la regla
 * anterior). `null` si no se suma o no quedan al menos 2 minutos de ejercicios proponibles.
 */
export function cierrePostura(
  perfil: PerfilPlan,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
  eleccion?: boolean,
): Cierre | null {
  if (!sumaRefuerzoPostura(eleccion, perfil, tests)) return null;
  const pasos = ejerciciosDePostura(perfil, bloqueados)
    .slice(0, 3)
    .map((e) => ({ ejercicioId: e.id, segundos: SEG_CIERRE }));
  return suma(pasos) < 120 ? null : { ejercicios: pasos, duracionSeg: suma(pasos) };
}

/** Vuelta a la calma (REQ-F5-25): 3 estiramientos de 60 s después de la fuerza. `[SUPUESTO PAR-79: lo confirma Mauro.]` */
export const SEG_VUELTA_CALMA = 60;
export const EJERCICIOS_VUELTA_CALMA = 3;
/** Zonas que se completan si las débiles no alcanzan: las que más carga una sesión de fuerza común `[SUPUESTO]`. */
export const ZONAS_VUELTA_CALMA = ["isquiotibiales", "cadera", "hombros", "toracica", "tobillos"] as const;

/**
 * Vuelta a la calma (REQ-F5-25, DES-F4-04): estiramientos de movilidad que no son de los dinámicos del calentamiento, uno
 * por zona, empezando por las zonas de la sesión (`zonasSesion`, D128), después las 2 zonas débiles del último test y
 * después las de la lista. Sin repetir lo que ya
 * hace el calentamiento o el cierre (`excluir`). Mismo filtro que todo lo demás (`proponible`). Vacío si no hay candidatos.
 */
export function vueltaALaCalma(
  perfil: PerfilPlan,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
  excluir: readonly string[] = [],
  zonasSesion: readonly string[] | null = null,
): PasoMovilidad[] {
  // D128: primero las zonas de la sesión (en su orden), después las débiles y después la lista fija.
  const zonas = [...new Set([...(zonasSesion ?? []), ...(zonasDebiles(tests) ?? []), ...ZONAS_VUELTA_CALMA])];
  const dinamicos = new Set(Object.values(DINAMICOS_DE_ZONA).flat());
  const usados = new Set(excluir);
  const pasos: PasoMovilidad[] = [];
  for (const z of zonas) {
    if (pasos.length >= EJERCICIOS_VUELTA_CALMA) break;
    const e = ejerciciosDeZona(z, perfil, bloqueados).find((x) => !dinamicos.has(x.id) && !usados.has(x.id));
    if (e === undefined) continue;
    usados.add(e.id);
    pasos.push({ ejercicioId: e.id, segundos: SEG_VUELTA_CALMA });
  }
  return pasos;
}

/** `n` elementos de la lista desde `desde`, dando la vuelta si hace falta, sin repetir. */
function tomar<T>(lista: readonly T[], desde: number, n: number): T[] {
  if (lista.length === 0) return [];
  const salida: T[] = [];
  for (let i = 0; i < Math.min(n, lista.length); i++) salida.push(lista[(desde + i) % lista.length] as T);
  return salida;
}

export type SesionMovilidad = { variante: number; ejercicios: PasoMovilidad[]; duracionSeg: number };

/**
 * El resto de la movilidad y la postura que la persona puede hacer, en el orden de la biblioteca: completa un bloque cuando
 * las zonas de siempre quedan cortas (dolor en varias zonas, `movilidadAEvitar`).
 */
function restoDeMovilidad(
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  usados: ReadonlySet<string>,
): EjercicioBase[] {
  return BIBLIOTECA.filter(
    (e) =>
      (e.tipo === "movilidad" || e.tipo === "postura") && !usados.has(e.id) && proponible(ficha(e), perfil, bloqueados),
  );
}

/** Lo que dura como mínimo una sesión de movilidad (REQ-F4-11), si quedan ejercicios para completarla. */
export const MIN_MOVILIDAD_SEG = 480;

/**
 * Sesión de movilidad y postura (REQ-F4-11): de las 2 zonas débiles (o las generales sin test) 3 ejercicios por zona y 2 de
 * postura, de 90 s. La variante 1 toma otros ejercicios que la 0. Dura de 8 a 20 minutos con los candidatos de la biblioteca:
 * si las zonas quedan cortas (dolor de hoy, `movilidadAEvitar`), se completa con el resto de la movilidad y la postura. Con
 * dolor en muchas zonas a la vez puede quedar más corta.
 */
export function armarSesionMovilidad(
  variante: 0 | 1,
  perfil: PerfilPlan,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
): SesionMovilidad {
  const debiles = zonasDebiles(tests);
  const zonas = debiles ?? [...ZONAS_GENERALES];
  const porZona = debiles === null ? 2 : 3;
  const pasos: PasoMovilidad[] = [];
  for (const z of zonas) {
    const pool = ejerciciosDeZona(z, perfil, bloqueados);
    for (const e of tomar(pool, variante * porZona, porZona))
      pasos.push({ ejercicioId: e.id, segundos: SEG_MOVILIDAD });
  }
  for (const e of tomar(ejerciciosDePostura(perfil, bloqueados), variante * 2, 2)) {
    pasos.push({ ejercicioId: e.id, segundos: SEG_MOVILIDAD });
  }
  for (const e of restoDeMovilidad(perfil, bloqueados, new Set(pasos.map((p) => p.ejercicioId)))) {
    if (suma(pasos) >= MIN_MOVILIDAD_SEG) break;
    pasos.push({ ejercicioId: e.id, segundos: SEG_MOVILIDAD });
  }
  return { variante, ejercicios: pasos, duracionSeg: suma(pasos) };
}

/** Bloque opcional de 8 minutos al final de la sesión de fuerza más corta (6 días, D23): 6 ejercicios de 80 s. */
export function armarBloqueMovilidad(
  perfil: PerfilPlan,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
): SesionMovilidad {
  const zonas = zonasDebiles(tests) ?? [...ZONAS_GENERALES];
  const pools = zonas.map((z) => ejerciciosDeZona(z, perfil, bloqueados));
  const pasos: PasoMovilidad[] = [];
  // De a uno por zona, en vueltas, hasta los 6 ejercicios (8 minutos).
  for (let vuelta = 0; pasos.length < 6 && vuelta < 6; vuelta++) {
    for (const pool of pools) {
      const e = pool[vuelta];
      if (e !== undefined && pasos.length < 6) pasos.push({ ejercicioId: e.id, segundos: SEG_BLOQUE });
    }
  }
  return { variante: 0, ejercicios: pasos, duracionSeg: suma(pasos) };
}

/** Posición de la sesión con menor duración estimada (si empatan, la primera); -1 si no hay sesiones. */
export function indiceMasCorta(duracionesSeg: readonly number[]): number {
  let mejor = -1;
  duracionesSeg.forEach((d, i) => {
    if (mejor === -1 || d < (duracionesSeg[mejor] ?? Number.MAX_SAFE_INTEGER)) mejor = i;
  });
  return mejor;
}

// ---------------------------------------------------------------------------------------------------------------
// Calentamiento vigente (REQ-F3-08): un test nuevo propone cambiarlo y la persona lo acepta o lo rechaza.
// ---------------------------------------------------------------------------------------------------------------

/** Tipos de `Confirmacion` del calentamiento. [SUPUESTO] la zona guarda las zonas unidas con "|"; no hay tabla nueva. */
export const CONFIRMACION_CALENTAMIENTO_ACEPTADO = "calentamiento-aceptado";
export const CONFIRMACION_CALENTAMIENTO_RECHAZADO = "calentamiento-rechazado";
export const unirZonas = (zonas: readonly string[]): string => zonas.join("|");
const separarZonas = (z: string): string[] => z.split("|").filter((x) => x !== "");

type Decision = { tipo: string; zona: string | null; fecha: number };

/**
 * Zonas con las que se arma el calentamiento ahora: las de la última propuesta aceptada; si no hubo, las del primer test
 * completo (el que dio la base). `null` = general (sin test completo).
 */
export function calentamientoVigente(tests: readonly TestFisico[], decisiones: readonly Decision[]): string[] | null {
  const aceptadas = decisiones
    .filter((d) => d.tipo === CONFIRMACION_CALENTAMIENTO_ACEPTADO && d.zona !== null)
    .sort((a, b) => a.fecha - b.fecha);
  const ultima = aceptadas[aceptadas.length - 1];
  if (ultima?.zona != null) return separarZonas(ultima.zona);
  const primero = tests.filter((t) => puntajeDeTest("movilidad", t) !== null).sort(porFecha)[0];
  return primero === undefined ? null : zonasDebiles([primero]);
}

/** Zonas nuevas que propone el último test completo, o null si no cambia nada o ya se rechazó esa misma propuesta. */
export function calentamientoPropuesto(tests: readonly TestFisico[], decisiones: readonly Decision[]): string[] | null {
  const nuevas = zonasDebiles(tests);
  if (nuevas === null) return null;
  const vigente = calentamientoVigente(tests, decisiones);
  if (vigente !== null && unirZonas(vigente) === unirZonas(nuevas)) return null;
  const rechazada = decisiones.some(
    (d) => d.tipo === CONFIRMACION_CALENTAMIENTO_RECHAZADO && d.zona === unirZonas(nuevas),
  );
  return rechazada ? null : nuevas;
}
