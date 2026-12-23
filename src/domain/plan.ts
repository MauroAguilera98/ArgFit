// REQ-F4-01 · REQ-F4-02 · REQ-F4-12 · REQ-F4-13 · TST-F4-001 · TST-F4-002 · TST-F4-036 · TST-F4-185 · TST-F4-186 · TASK-F4-38 · TST-F4-003 · TST-F4-004 · TST-F4-028 · TST-F4-029 · TST-F4-030 · TST-F4-031 · TST-F4-032 · TST-F4-033 · TST-F4-034 · TASK-F4-01 · TST-F4-071 · TASK-F4-12 · REQ-F4-27 · TST-F4-093 · TST-F4-096 · TASK-F4-17 · REQ-F4-28 · TST-F4-097 · TST-F4-098 · TASK-F4-18 · REQ-F4-29 · TST-F4-099 · TST-F4-100 · TST-F4-101 · TASK-F4-20 · TASK-D1-06
// El armador de plantillas (DES-F4-01, DES-F4-02). Funciones puras: arma por huecos con el filtro único de zonas y
// bloqueos (`proponibles`) y el mismo `disponible` que la biblioteca. Aritmética entera (segundos).
// [SUPUESTO] `armarSemana(tipo, perfil, bloqueos, opciones)` no recibe `zonasDebiles` como el borrador del diseño: las
// zonas débiles solo sirven al calentamiento, que arma `calentamiento.ts` (TASK-F4-02); acá no se usan.

import { BIBLIOTECA, PATRONES_FUERZA, unilateral, zonasDeclaradas } from "../catalogo/biblioteca";
import { EN_MINUTOS, RANGO_MINUTOS } from "../catalogo/medida";
import {
  CLASES,
  CUERPO_COMPLETO,
  DIAS,
  HUECOS,
  type IdDia,
  type IdHueco,
  type IdTipo,
  SOLO_SIN_EQUIPO,
  TIPOS,
  type TipoDeRutina,
  tipoPorId,
} from "../catalogo/plantillas";
import { ejerciciosConAproximacion, proponeAproximacion } from "./aproximacion";
import { disponible, mochilaDeMas, remoInvertidoSinBarra } from "./disponible";
import {
  AEROBICOS,
  cierraConAerobico,
  completaConSeries,
  dosisDe,
  esCorta,
  minutosDeFuerza,
  SERIES_CORTA_MIN,
  SERIES_POR_DEFECTO,
  SERIES_PRINCIPAL_ENTRENADO,
  seriesDe,
} from "./objetivo";
import { proponibles } from "./progresion/zonas";
import { entrenaSinEquipo } from "./puedeEntrenar";
import type { EjercicioBase, EjercicioDeRutina, Perfil } from "./tipos";

export type PerfilPlan = Pick<Perfil, "lugar" | "equipo" | "experiencia" | "minutosPorSesion" | "zonasSensibles"> &
  Partial<Pick<Perfil, "trabajoSentado" | "diasPorSemana" | "objetivo" | "sinAproximacion">>;

export { SERIES_POR_DEFECTO, SERIES_PRINCIPAL_ENTRENADO, seriesDe };
/** Calentamiento y cierre que entran en la duración estimada (DES-F4-01, punto 4). */
export const CALENTAMIENTO_SEG = 300;
export const CIERRE_SEG = 180;
/** Tiempo bajo tensión que se cuenta por serie, además del descanso. */
export const SEG_POR_SERIE = 45;

const PORID = new Map(BIBLIOTECA.map((e) => [e.id, e]));

/**
 * ¿La persona puede hacer este ejercicio y la app puede proponérselo? Lugar y equipo, nivel (PAR-59), carga alta para
 * una zona declarada (PAR-43) y bloqueo por dolor (PAR-35).
 */
export function proponible(
  ejercicio: EjercicioBase,
  perfil: Pick<PerfilPlan, "lugar" | "equipo" | "experiencia" | "zonasSensibles">,
  bloqueados: readonly string[],
): boolean {
  if (!disponible(ejercicio, perfil)) return false;
  if (remoInvertidoSinBarra(ejercicio, perfil)) return false;
  if (perfil.experiencia === "principiante" && ejercicio.nivel === "intermedio") return false;
  return proponibles([ejercicio], zonasDeclaradas(perfil.zonasSensibles), bloqueados).length === 1;
}

type FilaConDuracion = Pick<EjercicioDeRutina, "series" | "descansoSeg"> &
  Partial<Pick<EjercicioDeRutina, "ejercicioId" | "repsMax">>;

/**
 * Lo que dura una serie sin el descanso (D156): 45 s, el doble en un ejercicio de a un lado (las repeticiones van por lado) y
 * el tiempo mismo en los que se cuentan en minutos.
 */
function segDeSerie(e: FilaConDuracion): number {
  if (e.ejercicioId === undefined) return SEG_POR_SERIE;
  if (EN_MINUTOS.has(e.ejercicioId)) return e.repsMax ?? RANGO_MINUTOS.repsMax;
  return unilateral({ id: e.ejercicioId }) ? 2 * SEG_POR_SERIE : SEG_POR_SERIE;
}

/** Lo que llevan las series de aproximación (PAR-75): 2 por ejercicio, sin descanso, en el primero con barra de cada patrón. */
function aproximacionSeg(ejercicios: readonly FilaConDuracion[]): number {
  const filas = ejercicios.flatMap((e, posicion) => {
    const f = e.ejercicioId === undefined ? undefined : PORID.get(e.ejercicioId);
    return f === undefined || typeof f.paso !== "number"
      ? []
      : [{ posicion, patron: f.patron, modo: "kg" as const, equipo: f.equipo }];
  });
  return ejerciciosConAproximacion(filas).size * 2 * SEG_POR_SERIE;
}

/**
 * Duración estimada en segundos: calentamiento + series × (serie + descanso) + series de aproximación si la persona no las
 * apagó (D159) + cierre si corresponde (DES-F4-01).
 */
export function duracionSeg(
  ejercicios: readonly FilaConDuracion[],
  conCierre: boolean,
  conAproximacion = true,
): number {
  const series = ejercicios.reduce((a, e) => a + e.series * (segDeSerie(e) + e.descansoSeg), 0);
  return (
    CALENTAMIENTO_SEG + series + (conAproximacion ? aproximacionSeg(ejercicios) : 0) + (conCierre ? CIERRE_SEG : 0)
  );
}

/** Minutos para mostrar: redondeo al entero más cercano (a la mitad, hacia arriba). */
export const minutosDe = (seg: number): number => Math.floor((seg + 30) / 60);

export type SesionPlan = {
  dia: IdDia;
  nombre: string;
  ejercicios: EjercicioDeRutina[];
  /** Huecos obligatorios sin ningún candidato (todos bloqueados o fuera de zona): REQ-F4-06 avisa el patrón. */
  omitidos: string[];
  duracionSeg: number;
  conCierre: boolean;
};

export type OpcionesArmado = {
  /** La sesión termina con el cierre de postura (REQ-F4-05); lo decide `calentamiento.ts`. */
  conCierre?: boolean;
  /** Si no viene, los minutos del perfil. */
  minutos?: number;
  /**
   * Reordena los candidatos ya filtrados de cada hueco (DES-F4-08, rutina al azar). Solo puede reordenarlos: si lo que
   * devuelve no es una permutación exacta de lo que recibió, se ignora y queda el orden de la tabla.
   */
  orden?: (candidatos: readonly string[], hueco: IdHueco) => readonly string[];
  /**
   * Series de los huecos principales en lugar de las del nivel (PAR-77). Lo usan las recomendaciones para comparar una
   * rutina guardada con lo que armaría hoy con las mismas series: las guardadas no cambian por el volumen (D118). Un
   * valor que no es un entero positivo se ignora.
   */
  seriesPrincipal?: number;
};

/** `orden(candidatos)` si devuelve los mismos ids, la misma cantidad y sin repetidos; si no, los candidatos tal cual. */
function reordenar(candidatos: readonly string[], orden: OpcionesArmado["orden"], hueco: IdHueco): readonly string[] {
  if (orden === undefined) return candidatos;
  // `orden` recibe una copia: si la cambia en el lugar, la validación sigue comparando contra los candidatos de verdad.
  const devuelto: unknown = orden([...candidatos], hueco);
  if (!Array.isArray(devuelto)) return candidatos;
  // Se valida una copia ya leída, y esa misma copia es la que se usa.
  const r: unknown[] = [...devuelto];
  if (r.length !== candidatos.length) return candidatos;
  const recibidos = new Set(candidatos);
  const vistos = new Set<string>();
  for (const id of r) {
    if (typeof id !== "string" || !recibidos.has(id) || vistos.has(id)) return candidatos;
    vistos.add(id);
  }
  return recibidos.size === candidatos.length ? [...vistos] : candidatos;
}

/**
 * Elige un candidato distinto por hueco (en orden de preferencia) llenando la mayor cantidad de huecos posible. Con
 * pocos huecos (hasta 5) alcanza una búsqueda exhaustiva ordenada por preferencia.
 */
function asignarObligatorios(candidatosPorHueco: readonly (readonly string[])[]): (string | null)[] {
  let mejor: (string | null)[] = candidatosPorHueco.map(() => null);
  let mejorLlenos = -1;
  const actual: (string | null)[] = [];
  const buscar = (i: number, llenos: number, usados: Set<string>): void => {
    if (i === candidatosPorHueco.length) {
      // Solo reemplaza si llena más: a igual cantidad queda el primero hallado, que es el de mejor preferencia.
      if (llenos > mejorLlenos) {
        mejorLlenos = llenos;
        mejor = [...actual];
      }
      return;
    }
    // Cota: aunque se llenen todos los que faltan, no se supera al mejor.
    if (llenos + (candidatosPorHueco.length - i) <= mejorLlenos) return;
    for (const id of candidatosPorHueco[i] ?? []) {
      if (usados.has(id)) continue;
      usados.add(id);
      actual[i] = id;
      buscar(i + 1, llenos + 1, usados);
      usados.delete(id);
    }
    actual[i] = null;
    buscar(i + 1, llenos, usados);
  };
  buscar(0, 0, new Set());
  return mejor;
}

/** Con menos minutos, los ejercicios obligatorios ya llenan la sesión y el aeróbico la pasaría siempre. */
export const MINUTOS_CON_AEROBICO = 45;
const filaAerobica = (id: string): EjercicioDeRutina => ({
  ejercicioId: id,
  series: 1,
  ...RANGO_MINUTOS,
  descansoSeg: CLASES.A.descansoSeg,
});

export function armarSesion(
  dia: IdDia,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  opciones: OpcionesArmado = {},
): SesionPlan {
  const plantilla = DIAS[dia];
  const conCierre = opciones.conCierre ?? false;
  const minutos = opciones.minutos ?? perfil.minutosPorSesion;
  const duracion = (filas: readonly EjercicioDeRutina[]): number =>
    duracionSeg(filas, conCierre, proponeAproximacion(perfil));
  const ejercicios: EjercicioDeRutina[] = [];
  const usados = new Set<string>();
  const omitidos: string[] = [];
  const esProponible = (id: string): boolean => {
    const e = PORID.get(id);
    return e !== undefined && proponible(e, perfil, bloqueados);
  };
  /** Los candidatos que la persona puede hacer, en el orden de la tabla o en el de `opciones.orden`. */
  const candidatosDe = (hueco: IdHueco): readonly string[] =>
    reordenar(
      HUECOS[hueco].candidatos.filter((id) => esProponible(id) && !mochilaDeMas({ id }, perfil)),
      opciones.orden,
      hueco,
    );
  /** Con pesas la mochila no se propone, salvo que un hueco obligatorio quede vacío sin ella (D164). */
  const paraObligatorio = (hueco: IdHueco): readonly string[] => [
    ...candidatosDe(hueco),
    ...HUECOS[hueco].candidatos.filter((id) => mochilaDeMas({ id }, perfil) && esProponible(id)),
  ];
  const elegir = (hueco: IdHueco): string | null => candidatosDe(hueco).find((id) => !usados.has(id)) ?? null;
  const fijas = opciones.seriesPrincipal;
  // Con las series de una rutina guardada se compara sin acortar: las guardadas no cambian por esto (PAR-88).
  const corta = fijas === undefined && esCorta(minutos);
  const fila = (id: string, clase: "P" | "A" | "C"): EjercicioDeRutina => {
    const d = dosisDe(id, clase, perfil.experiencia, perfil.objetivo, PORID.get(id)?.paso === "segundos", corta);
    const fija = clase === "P" && fijas !== undefined && Number.isInteger(fijas) && fijas > 0;
    return { ejercicioId: id, ...d, series: fija ? fijas : d.series };
  };
  const agregar = (id: string, clase: "P" | "A" | "C") => {
    usados.add(id);
    ejercicios.push(fila(id, clase));
  };
  // "Perder grasa" cierra con 5 a 10 minutos de aeróbico, si la persona tiene en qué y le entra (D156): se aparta su lugar.
  const aerobico =
    cierraConAerobico(perfil.objetivo) && minutos >= MINUTOS_CON_AEROBICO ? AEROBICOS.find(esProponible) : undefined;
  const final = aerobico === undefined ? [] : [filaAerobica(aerobico)];
  const limiteSeg = minutosDeFuerza(minutos, perfil.objetivo) * 60;
  // Obligatorios: siempre todos, y con sus series completas (PAR-77) aunque pasen los minutos (D22), salvo en una sesión corta
  // (PAR-88). Se asignan de modo que ningún hueco
  // quede vacío por haber gastado el único candidato de otro: primero la asignación más completa y, entre esas, la
  // de mejor orden de preferencia (el primer hueco decide primero).
  const asignacion = asignarObligatorios(plantilla.obligatorios.map((o) => paraObligatorio(o.hueco)));
  plantilla.obligatorios.forEach((o, i) => {
    const id = asignacion[i] ?? null;
    if (id === null) omitidos.push(o.hueco);
    else agregar(id, o.clase);
  });
  const entra = (): boolean => duracion([...ejercicios, ...final]) <= limiteSeg;
  // Sesión corta (PAR-88): de a una serie menos por ejercicio, del último al primero, hasta que entra. Nunca menos de 2.
  if (corta) for (const e of [...ejercicios].reverse()) if (e.series > SERIES_CORTA_MIN && !entra()) e.series -= 1;
  // Para que el aeróbico entre en los minutos, los principales ceden su 4.ª serie, del último al primero.
  if (final.length > 0)
    for (const e of [...ejercicios].reverse()) if (e.series > SERIES_POR_DEFECTO && !entra()) e.series -= 1;
  const completa = completaConSeries(perfil.objetivo);
  // Opcionales en orden: si no entra lo saltea y sigue con el próximo.
  for (const o of plantilla.opcionales) {
    const id = elegir(o.hueco);
    if (id === null) continue;
    // El descanso real (PAR-76) y las series del nivel (PAR-77) cuentan: si con ellos un opcional ya no entra en los
    // minutos, queda afuera (REQ-F4-01).
    // Los que se completan después entran con 3 series, para que quepan más músculos antes de sumar la 4.ª.
    const base = fila(id, o.clase);
    const nueva = completa ? { ...base, series: Math.min(base.series, SERIES_POR_DEFECTO) } : base;
    if (duracion([...ejercicios, nueva, ...final]) > limiteSeg) continue;
    usados.add(id);
    ejercicios.push(nueva);
  }
  const tope = corta ? SERIES_POR_DEFECTO : SERIES_PRINCIPAL_ENTRENADO;
  if (completa)
    for (const e of ejercicios) {
      if (PORID.get(e.ejercicioId)?.patron === "core" || e.series >= tope) continue;
      e.series += 1;
      if (!entra()) e.series -= 1;
    }
  ejercicios.push(...final);
  return {
    dia,
    nombre: plantilla.nombre,
    ejercicios,
    omitidos,
    duracionSeg: duracion(ejercicios),
    conCierre,
  };
}

/** Los patrones de fuerza que aparecen en una lista de ejercicios de la biblioteca (los desconocidos no cuentan). */
export function patronesDe(
  ids: readonly string[],
  patronDe: (id: string) => string | undefined = patronBiblioteca,
): string[] {
  const vistos = new Set<string>();
  for (const id of ids) {
    const p = patronDe(id);
    if (p !== undefined) vistos.add(p);
  }
  return PATRONES_FUERZA.filter((p) => vistos.has(p));
}

const patronBiblioteca = (id: string): string | undefined => PORID.get(id)?.patron;

/** Los patrones de PAR-… (empuje, tirón, piernas, bisagra de cadera, core) que no están en la lista. */
export function patronesQueFaltan(
  ids: readonly string[],
  patronDe: (id: string) => string | undefined = patronBiblioteca,
): string[] {
  const hay = new Set(patronesDe(ids, patronDe));
  return PATRONES_FUERZA.filter((p) => !hay.has(p));
}

/** ¿La sesión cumple lo que pide su clase de día (REQ-F4-02)? Devuelve lo que le falta, o vacío. */
export function requisitosFaltantes(dia: IdDia, ids: readonly string[]): string[] {
  const hay = new Set(patronesDe(ids));
  return DIAS[dia].requisito.filter((alguno) => !alguno.some((p) => hay.has(p))).map((alguno) => alguno.join(" o "));
}

export type OpcionesSemana = OpcionesArmado & {
  /** En T3a las semanas alternan A, B, A y B, A, B (DES-F4-03): número de semana desde que empezó el plan. */
  semanaDesdeInicio?: number;
};

/** Los días del tipo, con la alternancia de T3a según la paridad de la semana. */
export function diasDelTipo(tipo: TipoDeRutina, semanaDesdeInicio = 0): readonly IdDia[] {
  if (tipo.id === "T3a" && semanaDesdeInicio % 2 === 1) return ["CC_B", "CC_A", "CC_B"];
  return tipo.sesiones;
}

/** Arma todas las sesiones de un tipo (DES-F4-01). Pura: mismo perfil y bloqueos, misma semana. */
export function armarSemana(
  tipo: IdTipo,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  opciones: OpcionesSemana = {},
): SesionPlan[] {
  const t = tipoPorId(tipo);
  if (t === undefined) throw new RangeError("ARGFIT-F4-TIPO");
  return diasDelTipo(t, opciones.semanaDesdeInicio ?? 0).map((d) => armarSesion(d, perfil, bloqueados, opciones));
}

// ---------------------------------------------------------------------------------------------------------------
// Tipos y días recomendados (DES-F4-02, PAR-58, PAR-59).
// ---------------------------------------------------------------------------------------------------------------

export const DIAS_MIN = 1;
export const DIAS_MAX = 6;
export const MENSAJE_DIAS = "Los días por semana van de 1 a 6: hace falta al menos 1 día de descanso.";
export const AVISO_PRINCIPIANTE_MUCHOS_DIAS =
  "Con 5 o 6 días conviene empezar con menos; podés seguir igual si querés.";

export function diasValidos(dias: number): boolean {
  return Number.isInteger(dias) && dias >= DIAS_MIN && dias <= DIAS_MAX;
}

/**
 * Los tipos para esos días, el recomendado primero (REQ-F4-12). Con 3 días y nivel principiante no va push, pull y
 * piernas (T3b): cada músculo una sola vez por semana (REQ-F4-29, D118). Sin equipo, solo cuerpo completo (D164).
 */
export function tiposPara(dias: number, perfil: Pick<PerfilPlan, "experiencia" | "lugar" | "equipo">): TipoDeRutina[] {
  if (!diasValidos(dias)) return [];
  const sinEquipo = entrenaSinEquipo(perfil);
  return TIPOS.filter(
    (t) =>
      t.dias === dias &&
      (sinEquipo ? CUERPO_COMPLETO.has(t.id) : !SOLO_SIN_EQUIPO.has(t.id)) &&
      !(t.id === "T3b" && perfil.experiencia === "principiante"),
  );
}

/** El primero de los que se ofrecen, el mismo en todos los niveles (D158: con 3 días, cuerpo completo también para avanzado). */
export function tipoRecomendado(dias: number, perfil: Pick<PerfilPlan, "lugar" | "equipo">): IdTipo {
  if (!diasValidos(dias)) throw new RangeError("ARGFIT-F4-DIAS");
  const primero = tiposPara(dias, { ...perfil, experiencia: "" })[0];
  if (primero === undefined) throw new RangeError("ARGFIT-F4-DIAS");
  return primero.id;
}

/** Días recomendados para el nivel (PAR-59): principiante 2 a 3, intermedio 3 a 4, avanzado 4 a 6. */
export function diasRecomendados(nivel: string): { min: number; max: number } {
  if (nivel === "principiante") return { min: 2, max: 3 };
  if (nivel === "intermedio") return { min: 3, max: 4 };
  return { min: 4, max: 6 };
}

/** Aviso sin bloqueo de REQ-F4-12: principiante con 5 o 6 días. `null` si no corresponde. */
export function avisoDias(dias: number, nivel: string): string | null {
  return nivel === "principiante" && (dias === 5 || dias === 6) ? AVISO_PRINCIPIANTE_MUCHOS_DIAS : null;
}

export type AvisoRecomendacion = { texto: string; diasSugeridos: number };

/**
 * REQ-F4-13 (D71): una sola frase cuando los días elegidos quedan fuera del rango del nivel, con el día recomendado
 * más cercano (el borde del rango). `null` si están dentro. No impide la elección.
 */
export function avisoRecomendacion(dias: number, nivel: string): AvisoRecomendacion | null {
  const { min, max } = diasRecomendados(nivel);
  if (dias >= min && dias <= max) return null;
  const rango = min === max ? `${min}` : `${min} a ${max}`;
  return { texto: `Elegiste ${dias} días; para tu nivel recomendamos ${rango}`, diasSugeridos: dias < min ? min : max };
}

/** Sumar un día más allá de 6 no se puede (REQ-F4-12, TST-F4-030). */
export function puedeSumarDia(diasActuales: number): { ok: true } | { ok: false; motivo: string } {
  return diasActuales >= DIAS_MAX ? { ok: false, motivo: MENSAJE_DIAS } : { ok: true };
}
