// REQ-F4-20 · TST-F4-056 · TST-F4-057 · TST-F4-153 · TASK-F4-33 · TASK-F4-21 · REQ-F4-33 · TST-F4-115 · TST-F4-116 · TST-F4-117 · TST-F4-118 · TST-F4-119 · TASK-F4-26
// REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TASK-F4-09
// Creador de rutinas (DES-F4-07): divisiones de PAR-58, operaciones sobre los días, grupos musculares de cada día, resumen y
// errores por campo. Todo puro y sobre copias: la UI no calcula reglas. Los ejercicios se suman, suben y sacan con las
// funciones de `rutinaPropia.ts` (`agregarEjercicio`, `reordenarEjercicio`, `sacarEjercicio`).
import { BIBLIOTECA } from "../catalogo/biblioteca";
import type { IdDia } from "../catalogo/plantillas";
import { disponiblesPara, type PerfilDisponible } from "./disponible";
import { EJERCICIO_PROPIO, GRUPOS, type Grupo, gruposDeId } from "./gruposMusculares";
import { EQUIPOS_EN_CASA, equipoParaElegir, equipoParaGuardar, SIN_BANCO, SIN_EQUIPO } from "./puedeEntrenar";
import { type DiaRutina, modoDe, NOMBRE_RUTINA_MAX, validarEjercicioDeRutina } from "./rutinaPropia";
import type { Ejercicio, ModoEjercicio, Perfil } from "./tipos";

export const MAX_NOMBRE_DIA = 30;
export const MAX_DIAS = 6;
export { EJERCICIO_PROPIO };

export type IdDivision = "cuerpo-completo" | "torso-pierna" | "empuje-tiron-pierna" | "en-blanco";
/** `plantilla`: el día de plantilla con el que se prearma el día (REQ-F4-20); `null` en "Personalizado", que arranca vacío. */
export type DiaDeDivision = { nombre: string; grupos: readonly Grupo[]; plantilla: IdDia | null };
export type Division = { id: IdDivision; nombre: string; dias: readonly DiaDeDivision[] };

const TORSO: readonly Grupo[] = ["Pecho", "Espalda", "Hombros", "Bíceps", "Tríceps"];
const PIERNA: readonly Grupo[] = ["Cuádriceps", "Isquiotibiales", "Glúteos", "Pantorrillas", "Core"];
const TODO_EL_CUERPO: readonly Grupo[] = [...TORSO, ...PIERNA];
const EMPUJE: readonly Grupo[] = ["Pecho", "Hombros", "Tríceps"];
const TIRON: readonly Grupo[] = ["Espalda", "Bíceps"];

/**
 * Las divisiones de PAR-58 y "Personalizado" (1 día; el id sigue siendo `en-blanco`). Los grupos sugeridos no se guardan.
 * `[SUPUESTO]` de REQ-F4-20: Cuerpo completo C se prearma con el día de cuerpo completo de 1 día (`CC_U`), para que no
 * repita A.
 */
export const DIVISIONES: readonly Division[] = [
  {
    id: "cuerpo-completo",
    nombre: "Cuerpo completo",
    dias: [
      { nombre: "Cuerpo completo A", grupos: TODO_EL_CUERPO, plantilla: "CC_A" },
      { nombre: "Cuerpo completo B", grupos: TODO_EL_CUERPO, plantilla: "CC_B" },
      { nombre: "Cuerpo completo C", grupos: TODO_EL_CUERPO, plantilla: "CC_U" },
    ],
  },
  {
    id: "torso-pierna",
    nombre: "Torso y pierna",
    dias: [
      { nombre: "Torso A", grupos: TORSO, plantilla: "TORSO_A" },
      { nombre: "Pierna A", grupos: PIERNA, plantilla: "PIERNAS_A" },
      { nombre: "Torso B", grupos: TORSO, plantilla: "TORSO_B" },
      { nombre: "Pierna B", grupos: PIERNA, plantilla: "PIERNAS_B" },
    ],
  },
  {
    id: "empuje-tiron-pierna",
    nombre: "Empuje, tirón y pierna",
    dias: [
      { nombre: "Empuje", grupos: EMPUJE, plantilla: "PUSH_A" },
      { nombre: "Tirón", grupos: TIRON, plantilla: "PULL_A" },
      { nombre: "Pierna", grupos: PIERNA, plantilla: "PIERNAS_A" },
    ],
  },
  { id: "en-blanco", nombre: "Personalizado", dias: [{ nombre: "Día 1", grupos: [], plantilla: null }] },
];

/**
 * Las divisiones que se ofrecen (D118): "Empuje, tirón y pierna" de 3 días entrena cada músculo una sola vez por semana,
 * así que no va para principiantes, como en "Elegí tu tipo de rutina".
 */
export const divisionesPara = (experiencia: string): readonly Division[] =>
  experiencia === "principiante" ? DIVISIONES.filter((d) => d.id !== "empuje-tiron-pierna") : DIVISIONES;

export const NOMBRE_RUTINA_AL_AZAR = "Rutina al azar";

/** El nombre lo puso la app (o está vacío): elegir otra división lo puede cambiar. Uno escrito por la persona, no. */
export const nombreAutomatico = (nombre: string): boolean => {
  const n = nombre.trim();
  return n === "" || n === NOMBRE_RUTINA_AL_AZAR || DIVISIONES.some((d) => d.nombre === n);
};

/** Grupos sugeridos del día: los de la división si el nombre coincide con uno de sus días; si no, `null`. */
export function gruposSugeridosDelDia(nombre: string, division: Division | null): readonly Grupo[] | null {
  if (division === null) return null;
  return division.dias.find((d) => d.nombre === nombre)?.grupos ?? null;
}

// ---------------------------------------------------------------------------------------------------------------
// Operaciones sobre los días: copias nuevas. Con 6 días, agregar y duplicar devuelven el mismo arreglo.
// ---------------------------------------------------------------------------------------------------------------

export const SUFIJO_COPIA = " (copia)";
const copiaDe = (d: DiaRutina): DiaRutina => ({ ...d, ejercicios: d.ejercicios.map((e) => ({ ...e })) });

export function agregarDia(dias: readonly DiaRutina[]): DiaRutina[] {
  if (dias.length >= MAX_DIAS) return dias as DiaRutina[];
  return [...dias.map(copiaDe), { nombre: `Día ${dias.length + 1}`, ejercicios: [] }];
}

/** Duplica el día (nombre + " (copia)", sin pasar de 30 letras) justo después del original. */
export function duplicarDia(dias: readonly DiaRutina[], posicion: number): DiaRutina[] {
  const origen = dias[posicion];
  if (dias.length >= MAX_DIAS || origen === undefined) return dias as DiaRutina[];
  const copia = {
    ...copiaDe(origen),
    nombre: `${origen.nombre.slice(0, MAX_NOMBRE_DIA - SUFIJO_COPIA.length)}${SUFIJO_COPIA}`,
  };
  const lista = dias.map(copiaDe);
  lista.splice(posicion + 1, 0, copia);
  return lista;
}

function mover(dias: readonly DiaRutina[], de: number, a: number): DiaRutina[] {
  if (de === a || de < 0 || a < 0 || de >= dias.length || a >= dias.length) return dias as DiaRutina[];
  const lista = dias.map(copiaDe);
  const [movido] = lista.splice(de, 1);
  if (movido === undefined) return dias as DiaRutina[];
  lista.splice(a, 0, movido);
  return lista;
}
export const subirDia = (dias: readonly DiaRutina[], posicion: number): DiaRutina[] =>
  mover(dias, posicion, posicion - 1);
export const bajarDia = (dias: readonly DiaRutina[], posicion: number): DiaRutina[] =>
  mover(dias, posicion, posicion + 1);

/** Quita el día. [SUPUESTO] La rutina necesita al menos 1 día: con uno solo no hace nada. */
export function quitarDia(dias: readonly DiaRutina[], posicion: number): DiaRutina[] {
  if (dias.length <= 1 || dias[posicion] === undefined) return dias as DiaRutina[];
  return dias.filter((_d, i) => i !== posicion).map(copiaDe);
}

export const yaEstaEnElDia = (dia: DiaRutina, ejercicioId: string): boolean =>
  dia.ejercicios.some((e) => e.ejercicioId === ejercicioId);

// ---------------------------------------------------------------------------------------------------------------
// Grupos musculares y resumen
// ---------------------------------------------------------------------------------------------------------------

export type GruposDelDia = {
  /** Grupos principales de sus ejercicios, de los más repetidos a los menos. */
  principales: Grupo[];
  /** Grupos que solo aparecen como secundarios. */
  secundarios: Grupo[];
  /** Ejercicios propios: no tienen músculos y no suman grupos. */
  propios: number;
};

const porFrecuencia = (conteo: ReadonlyMap<Grupo, number>): Grupo[] =>
  [...conteo.entries()].sort(([a, na], [b, nb]) => nb - na || GRUPOS.indexOf(a) - GRUPOS.indexOf(b)).map(([g]) => g);

export function gruposDelDia(dia: DiaRutina): GruposDelDia {
  const principales = new Map<Grupo, number>();
  const secundarios = new Set<Grupo>();
  let propios = 0;
  for (const e of dia.ejercicios) {
    const g = gruposDeId(e.ejercicioId);
    if (g === null) {
      propios += 1;
      continue;
    }
    principales.set(g.principal, (principales.get(g.principal) ?? 0) + 1);
    for (const s of g.secundarios) secundarios.add(s);
  }
  return {
    principales: porFrecuencia(principales),
    secundarios: GRUPOS.filter((g) => secundarios.has(g) && !principales.has(g)),
    propios,
  };
}

/** Grupos principales de toda la rutina, de los más repetidos a los menos (empata el orden de `GRUPOS`). */
export function gruposDeRutina(dias: readonly DiaRutina[]): Grupo[] {
  const conteo = new Map<Grupo, number>();
  for (const d of dias) {
    for (const e of d.ejercicios) {
      const g = gruposDeId(e.ejercicioId);
      if (g !== null) conteo.set(g.principal, (conteo.get(g.principal) ?? 0) + 1);
    }
  }
  return porFrecuencia(conteo);
}

/** Los que se esperan en una semana de fuerza; los demás (antebrazos, aductores, movilidad) son a gusto. */
const GRUPOS_DE_LA_SEMANA: readonly Grupo[] = TODO_EL_CUERPO;

/**
 * Músculos que ningún ejercicio de la semana trabaja, ni como secundarios (REQ-F4-06, D154). Vacío mientras se arma (algún
 * día sin ejercicios) y si hay ejercicios propios, porque de esos no se sabe qué trabajan.
 */
export function musculosSinSeries(dias: readonly DiaRutina[]): Grupo[] {
  if (dias.length === 0) return [];
  const porDia = dias.map(gruposDelDia);
  if (dias.some((d) => d.ejercicios.length === 0) || porDia.some((g) => g.propios > 0)) return [];
  const vistos = new Set(porDia.flatMap((g) => [...g.principales, ...g.secundarios]));
  return GRUPOS_DE_LA_SEMANA.filter((g) => !vistos.has(g));
}

export type ResumenRutina = { dias: number; ejercicios: number; grupos: number };

/** "N días · M ejercicios · G grupos" [SUPUESTO: los grupos son los principales distintos de toda la rutina]. */
export const resumenDeRutina = (dias: readonly DiaRutina[]): ResumenRutina => ({
  dias: dias.length,
  ejercicios: dias.reduce((n, d) => n + d.ejercicios.length, 0),
  grupos: gruposDeRutina(dias).length,
});

// ---------------------------------------------------------------------------------------------------------------
// Errores junto a cada campo (REQ-F4-23): el primero recibe el foco.
// ---------------------------------------------------------------------------------------------------------------

export type ErrorCreador = { id: string; motivo: string } & (
  | { campo: "nombre" }
  | { campo: "rutina" }
  | { campo: "nombreDia"; dia: number }
  | { campo: "dia"; dia: number }
  | { campo: "ejercicio"; dia: number; posicion: number }
);

/** Ids de los campos de la pantalla: el creador los pone en cada control y el foco va al del primer error. */
export const idCampo = {
  nombre: "campo-nombre",
  rutina: "campo-rutina",
  nombreDia: (dia: number) => `campo-dia-${dia}-nombre`,
  anadir: (dia: number) => `campo-dia-${dia}-anadir`,
  ejercicio: (dia: number, posicion: number) => `campo-dia-${dia}-ej-${posicion}`,
};

/** Todos los errores de la rutina en orden de pantalla: nombre, cantidad de días y, por día, su nombre, vacío y valores. */
export function erroresDelCreador(
  nombre: string,
  dias: readonly DiaRutina[],
  modos: (id: string) => ModoEjercicio = modoDe,
): ErrorCreador[] {
  const errores: ErrorCreador[] = [];
  const limpio = nombre.trim();
  if (limpio === "" || limpio.length > NOMBRE_RUTINA_MAX)
    errores.push({
      campo: "nombre",
      id: idCampo.nombre,
      motivo: `El nombre va de 1 a ${NOMBRE_RUTINA_MAX} letras.`,
    });
  if (dias.length < 1 || dias.length > MAX_DIAS)
    errores.push({
      campo: "rutina",
      id: idCampo.rutina,
      motivo:
        dias.length < 1 ? "Armá al menos 1 día." : "Hace falta al menos 1 día de descanso: la rutina va de 1 a 6 días.",
    });
  dias.forEach((d, dia) => {
    const largo = d.nombre.trim().length;
    if (largo < 1 || largo > MAX_NOMBRE_DIA)
      errores.push({
        campo: "nombreDia",
        dia,
        id: idCampo.nombreDia(dia),
        motivo: `El nombre del día va de 1 a ${MAX_NOMBRE_DIA} letras.`,
      });
    if (d.ejercicios.length < 1)
      errores.push({ campo: "dia", dia, id: idCampo.anadir(dia), motivo: "Este día necesita al menos 1 ejercicio." });
    d.ejercicios.forEach((e, posicion) => {
      const v = validarEjercicioDeRutina(e, modos(e.ejercicioId));
      if (!v.ok)
        errores.push({ campo: "ejercicio", dia, posicion, id: idCampo.ejercicio(dia, posicion), motivo: v.motivo });
    });
  });
  return errores;
}

// --- Lugar y equipo de la rutina (REQ-F4-33, DES-F4-13): no hay filtro nuevo, se le pasa al de siempre otro perfil ---

export type LugarRutina = "gimnasio" | "casa";

/** Con lo que dice el perfil arranca el creador: casa con su equipo (solo el que vale en casa) o gimnasio. */
export function lugarInicial(perfil: Pick<Perfil, "lugar" | "equipo">): { lugar: LugarRutina; equipo: string[] } {
  const vale = (e: string) => e === SIN_BANCO || e === SIN_EQUIPO || (EQUIPOS_EN_CASA as readonly string[]).includes(e);
  const equipo = equipoParaElegir(perfil.equipo.filter(vale));
  return { lugar: perfil.lugar === "casa" ? "casa" : "gimnasio", equipo };
}

/** Copia del perfil con el lugar y el equipo elegidos en pantalla; no toca nivel, zonas ni minutos. */
export const perfilConLugar = <P extends Pick<Perfil, "lugar" | "equipo">>(
  perfil: P,
  lugar: LugarRutina,
  equipo: readonly string[],
): P => ({ ...perfil, lugar, equipo: equipoParaGuardar(equipo) });

/** Ids de la biblioteca que están en la rutina y no se pueden hacer con ese lugar y equipo. Los propios nunca salen. */
export function fueraDeLugar(dias: readonly DiaRutina[], perfilLugar: PerfilDisponible): string[] {
  const posibles = new Set(disponiblesPara(BIBLIOTECA, perfilLugar).map((e) => e.id));
  const deBiblioteca = new Set(BIBLIOTECA.map((e) => e.id));
  const fuera = new Set<string>();
  for (const d of dias)
    for (const e of d.ejercicios)
      if (deBiblioteca.has(e.ejercicioId) && !posibles.has(e.ejercicioId)) fuera.add(e.ejercicioId);
  return [...fuera];
}

/** Las fichas que se ofrecen para añadir: las de la biblioteca que se pueden hacer así, más todas las propias. */
export function paraAnadir<T extends Pick<Ejercicio, "id" | "lugar" | "equipo">>(
  fichas: readonly T[],
  perfilLugar: PerfilDisponible,
): T[] {
  const deBiblioteca = new Set(BIBLIOTECA.map((e) => e.id));
  const posibles = new Set(
    disponiblesPara(
      fichas.filter((f) => deBiblioteca.has(f.id)),
      perfilLugar,
    ).map((f) => f.id),
  );
  return fichas.filter((f) => !deBiblioteca.has(f.id) || posibles.has(f.id));
}

/** "en el gimnasio", "en casa con mancuernas y bandas" (en el orden de `EQUIPOS_EN_CASA`) o "en casa sin equipo". */
export function textoLugar(lugar: LugarRutina, equipo: readonly string[]): string {
  if (lugar === "gimnasio") return "en el gimnasio";
  const marcados = EQUIPOS_EN_CASA.filter((e) => equipo.includes(e));
  if (marcados.length === 0) return "en casa sin equipo";
  const ultimo = marcados[marcados.length - 1];
  const lista = marcados.length === 1 ? String(ultimo) : `${marcados.slice(0, -1).join(", ")} y ${ultimo}`;
  return `en casa con ${lista}`;
}
