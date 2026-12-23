// REQ-F2-02 · TST-F2-003 · REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · REQ-F4-12 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-015 · TST-F4-016 · TST-F4-021 · TST-F4-022 · REQ-F1-07 · TST-F1-020 · TASK-F4-03 · TASK-F1-03
// REQ-F4-23 · TST-F4-152 · TASK-D4-78
// Rutina propia (DES-F4-05): validación con los rangos de REQ-F4-03, patrones faltantes con sugerencias, duración
// estimada, ejercicios bloqueados y edición. Funciones puras sobre `VersionRutina["dias"]`; la UI no calcula reglas.
import { BIBLIOTECA, nombreDe, PATRONES_FUERZA, zonasDeclaradas } from "../catalogo/biblioteca";
import { medidaDe, rangoPropio, seriesPropias } from "../catalogo/medida";
import { HUECOS, type IdHueco } from "../catalogo/plantillas";
import { alternativaPara, disponiblesPara, mochilaDeMas } from "./disponible";
import { duracionSeg, minutosDe, type PerfilPlan, patronesDe, proponible } from "./plan";
import { SEGUNDOS_MAX_RUTINA } from "./progresion/topeVigente";
import { marcarCargaAlta } from "./progresion/zonas";
import type { Confirmacion, EjercicioDeRutina, EjercicioPropio, ModoEjercicio, Perfil, VersionRutina } from "./tipos";

export type DiaRutina = VersionRutina["dias"][number];

export const SERIES_MIN = 1;
export const SERIES_MAX = 10;
export const REPS_MIN = 1;
export const REPS_MAX = 100;
/** D142: el mismo tope que el de los objetivos por segundos guardados con la sesión (`SEGUNDOS_MAX_RUTINA`). */
export const SEGUNDOS_MAX = SEGUNDOS_MAX_RUTINA;
export const DESCANSO_MAX = 600;
export const NOMBRE_RUTINA_MAX = 60;
/** Margen de REQ-F4-09: avisa si la duración estimada supera en más de 10 % los minutos del perfil. */
export const MARGEN_DURACION_PCT = 10;

export type Validacion = { ok: true } | { ok: false; motivo: string };
const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);

/** Los cuatro valores de un ejercicio de la rutina, en el orden de la pantalla. */
export type CampoEjercicio = "series" | "repsMin" | "repsMax" | "descansoSeg";

/**
 * Rangos de REQ-F4-03: el primer valor fuera de rango, en el orden de la pantalla, con el motivo que dice el rango válido
 * (REQ-F4-23: el creador marca solo ese campo). `null` si los cuatro están bien. En los ejercicios por tiempo, los reps
 * son segundos (1 a 600).
 */
export function campoConError(
  e: EjercicioDeRutina,
  modo: ModoEjercicio = "reps",
): { campo: CampoEjercicio; motivo: string } | null {
  if (!entero(e.series) || e.series < SERIES_MIN || e.series > SERIES_MAX)
    return { campo: "series", motivo: `Las series van de ${SERIES_MIN} a ${SERIES_MAX}.` };
  const medida = medidaDe(e.ejercicioId);
  const enMinutos = medida === "minutos" && modo === "segundos";
  const tope = modo === "segundos" ? SEGUNDOS_MAX : REPS_MAX;
  const unidad = enMinutos ? "minutos" : modo === "segundos" ? "segundos" : (medida ?? "repeticiones");
  // Lo que se escribe en minutos se nombra en minutos: 60 a 600 segundos son 1 a 10.
  const en = (n: number) => (enMinutos ? n / 60 : n);
  if (!entero(e.repsMin) || e.repsMin < 1 || e.repsMin > tope)
    return { campo: "repsMin", motivo: `El mínimo de ${unidad} va de 1 a ${en(tope)}.` };
  if (!entero(e.repsMax) || e.repsMax < e.repsMin || e.repsMax > tope)
    return { campo: "repsMax", motivo: `El máximo de ${unidad} va de ${en(e.repsMin)} (el mínimo) a ${en(tope)}.` };
  if (!entero(e.descansoSeg) || e.descansoSeg < 0 || e.descansoSeg > DESCANSO_MAX)
    return { campo: "descansoSeg", motivo: `El descanso va de 0 a ${DESCANSO_MAX} segundos.` };
  return null;
}

/** Rangos de REQ-F4-03; dice el rango válido en el motivo. En los ejercicios por tiempo, los reps son segundos (1 a 600). */
export function validarEjercicioDeRutina(e: EjercicioDeRutina, modo: ModoEjercicio = "reps"): Validacion {
  const error = campoConError(e, modo);
  return error === null ? { ok: true } : { ok: false, motivo: error.motivo };
}

/** Modo de un ejercicio por su ficha: por tiempo (segundos) o por repeticiones. Los que no están, por repeticiones. */
export function modoDe(id: string, propios: readonly { id: string; modo: ModoEjercicio }[] = []): ModoEjercicio {
  const f = BIBLIOTECA.find((e) => e.id === id);
  if (f !== undefined) return f.paso === "segundos" ? "segundos" : "reps";
  return propios.find((p) => p.id === id)?.modo ?? "reps";
}

export type EntradaRutina = { nombre: string; dias: readonly DiaRutina[] };

/** La rutina entera: nombre, de 1 a 6 días con al menos un ejercicio cada uno y cada ejercicio dentro de rango. */
export function validarRutinaPropia(r: EntradaRutina, modos: (id: string) => ModoEjercicio = modoDe): Validacion {
  const nombre = r.nombre.trim();
  if (nombre === "" || nombre.length > NOMBRE_RUTINA_MAX)
    return { ok: false, motivo: `El nombre va de 1 a ${NOMBRE_RUTINA_MAX} letras.` };
  if (r.dias.length < 1) return { ok: false, motivo: "Armá al menos 1 día." };
  if (r.dias.length > 6)
    return { ok: false, motivo: "Hace falta al menos 1 día de descanso: la rutina va de 1 a 6 días." };
  for (const d of r.dias) {
    if (d.ejercicios.length < 1) return { ok: false, motivo: "Cada día necesita al menos 1 ejercicio." };
    for (const e of d.ejercicios) {
      const v = validarEjercicioDeRutina(e, modos(e.ejercicioId));
      if (!v.ok) return v;
    }
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------------------------------------------
// Patrones faltantes (REQ-F4-06)
// ---------------------------------------------------------------------------------------------------------------

/** Huecos de plantilla que sirven de fuente de sugerencias para cada patrón, en orden (de lo más simple a lo técnico). */
const HUECOS_DE_PATRON: Readonly<Record<string, readonly IdHueco[]>> = {
  empuje: ["EMP_H", "EMP_INC", "EMP_V"],
  tirón: ["TIR_H", "TIR_V"],
  piernas: ["PIE_B", "PIE_A"],
  "bisagra de cadera": ["BIS_B", "BIS_A", "BIS_ACC"],
  core: ["CORE1", "CORE2"],
};
export const MAX_SUGERENCIAS = 3;

export type PatronFaltante = { patron: string; sugerencias: string[] };

/** Ids de toda la rutina, en orden. */
export const idsDeRutina = (dias: readonly DiaRutina[]): string[] =>
  dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId));

/**
 * Los patrones que no aparecen en la semana y hasta 3 sugerencias por patrón, con el mismo filtro del armador (sin carga
 * alta para las zonas declaradas, con el equipo disponible, sin bloqueados) (DES-F4-05).
 */
export function patronesFaltantes(
  dias: readonly DiaRutina[],
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  patronDe?: (id: string) => string | undefined,
): PatronFaltante[] {
  const presentes = new Set(idsDeRutina(dias));
  const hay = new Set(patronesDe([...presentes], patronDe));
  return PATRONES_FUERZA.filter((p) => !hay.has(p)).map((patron) => {
    const vistos = new Set<string>();
    for (const h of HUECOS_DE_PATRON[patron] ?? []) {
      for (const id of HUECOS[h].candidatos) {
        const e = BIBLIOTECA.find((x) => x.id === id);
        if (e === undefined || presentes.has(id) || mochilaDeMas(e, perfil)) continue;
        if (proponible(e, perfil, bloqueados)) vistos.add(id);
      }
    }
    return { patron, sugerencias: [...vistos].slice(0, MAX_SUGERENCIAS) };
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Duración (REQ-F4-09)
// ---------------------------------------------------------------------------------------------------------------

export type AvisoDuracion = { aviso: boolean; minutos: number; texto: string | null };

/** Duración estimada de un día y si pasa del margen del perfil (sin impedir guardarlo). */
export function avisoDuracion(
  dia: DiaRutina,
  minutosPerfil: number,
  conCierre = false,
  conAproximacion = true,
): AvisoDuracion {
  const seg = duracionSeg(dia.ejercicios, conCierre, conAproximacion);
  const minutos = minutosDe(seg);
  const pasa = seg * 100 > minutosPerfil * 60 * (100 + MARGEN_DURACION_PCT);
  return { aviso: pasa, minutos, texto: pasa ? `${minutos} min estimados` : null };
}

// ---------------------------------------------------------------------------------------------------------------
// Ejercicios marcados y bloqueados
// ---------------------------------------------------------------------------------------------------------------

/**
 * Carga alta para zonas declaradas, con su alternativa; no reemplaza nada solo (REQ-F6-08). Un ejercicio propio se marca
 * por las zonas que la persona dijo que le cargan mucho (`zonasCargaAlta`); no trae alternativas de ficha. La alternativa sale
 * solo de lo que la persona puede hacer con su lugar y equipo (REQ-F2-02).
 */
export function marcasDeRutina(
  dias: readonly DiaRutina[],
  perfil: Pick<Perfil, "lugar" | "equipo" | "zonasSensibles">,
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[],
  bloqueados: readonly string[],
  propios: readonly Pick<EjercicioPropio, "id" | "zonasCargaAlta">[] = [],
) {
  const ids = new Set(idsDeRutina(dias));
  const deFicha = BIBLIOTECA.filter((e) => ids.has(e.id));
  // Los propios van sin `patron` a propósito: se marcan, pero sin sugerencia del mismo patrón (D94, TST-F4-007).
  const deLaPersona = propios
    .filter((p) => ids.has(p.id))
    .map((p) => ({ id: p.id, cargaAltaPara: p.zonasCargaAlta, alternativas: {} }));
  return marcarCargaAlta(
    [...deFicha, ...deLaPersona],
    zonasDeclaradas(perfil.zonasSensibles),
    confirmaciones,
    disponiblesPara(BIBLIOTECA, perfil),
    bloqueados,
  );
}

export type EjercicioDeHoy = {
  ejercicio: EjercicioDeRutina;
  /** Id del ejercicio bloqueado al que reemplaza por hoy. */
  sustituyeA?: string;
  marca?: ReturnType<typeof marcasDeRutina>[number];
};

/**
 * La sesión de hoy tal como se muestra (REQ-F4-08): un ejercicio bloqueado por dolor no figura como planeado; se cambia por
 * su alternativa (sin pedir aceptación) o, si no hay ninguna, sale de hoy, y en los dos casos se avisa. La rutina guardada no
 * se toca. Un ejercicio de carga alta para una zona declarada después va marcado, sin reemplazarlo solo.
 */
export function ejerciciosDeHoy(
  dia: DiaRutina,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[],
  propios: readonly EjercicioPropio[],
): { ejercicios: EjercicioDeHoy[]; avisos: string[] } {
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const avisos: string[] = [];
  const nombre = (id: string) => nombreDe(id, propios) ?? "un ejercicio tuyo";
  const usados = new Set(dia.ejercicios.map((e) => e.ejercicioId));
  const ejercicios: EjercicioDeHoy[] = [];
  for (const e of dia.ejercicios) {
    if (!bloqueados.includes(e.ejercicioId)) {
      ejercicios.push({ ejercicio: e });
      continue;
    }
    const ficha = BIBLIOTECA.find((x) => x.id === e.ejercicioId);
    const alt = ficha === undefined ? null : alternativaPara(ficha, zonas, perfil, bloqueados);
    if (alt !== null && !usados.has(alt.id)) {
      usados.add(alt.id);
      ejercicios.push({ ejercicio: { ...e, ejercicioId: alt.id }, sustituyeA: e.ejercicioId });
      avisos.push(`${nombre(e.ejercicioId)} está bloqueado por dolor: hoy hacés ${alt.nombre}.`);
    } else {
      avisos.push(`${nombre(e.ejercicioId)} está bloqueado por dolor y no hay una alternativa: hoy no va.`);
    }
  }
  const marcas = marcasDeRutina(
    [{ nombre: dia.nombre, ejercicios: ejercicios.map((x) => x.ejercicio) }],
    perfil,
    confirmaciones,
    bloqueados,
    propios,
  );
  return {
    ejercicios: ejercicios.map((x) => {
      const marca = marcas.find((m) => m.ejercicioId === x.ejercicio.ejercicioId);
      return marca === undefined ? x : { ...x, marca };
    }),
    avisos,
  };
}

export type ResultadoAgregar =
  | { ok: true; dia: DiaRutina }
  | { ok: false; requiereDesbloqueo: true; motivo: string }
  | { ok: false; requiereDesbloqueo: false; motivo: string };

export const MOTIVO_BLOQUEADO =
  "Este ejercicio está bloqueado por dolor. Para sumarlo tenés que desbloquearlo: arranca con 30 % menos de carga y topes estrictos por 14 días.";

/**
 * Un ejercicio recién sumado, con el rango de su unidad (D154): 3 × 8 a 12 en repeticiones, 3 × 20 a 45 s si se sostiene,
 * 3 × 20 a 40 pasos si se camina y 1 × 5 a 10 minutos si es acondicionamiento. [SUPUESTO] editables.
 */
export const ejercicioNuevo = (ejercicioId: string, modo: ModoEjercicio = modoDe(ejercicioId)): EjercicioDeRutina => ({
  ejercicioId,
  series: seriesPropias(ejercicioId, 3),
  ...(rangoPropio(ejercicioId, modo === "segundos") ?? { repsMin: 8, repsMax: 12 }),
  descansoSeg: 60,
});

/**
 * Suma a mano un ejercicio al final del día con los rangos por defecto de un accesorio. Uno bloqueado por dolor pasa por el
 * desbloqueo (REQ-F6-05): sin `desbloqueado`, no se agrega. `modo` es el del ejercicio propio, que no está en la biblioteca.
 */
export function agregarEjercicio(
  dia: DiaRutina,
  ejercicioId: string,
  bloqueados: readonly string[],
  desbloqueado = false,
  modo: ModoEjercicio = modoDe(ejercicioId),
): ResultadoAgregar {
  if (dia.ejercicios.length >= 30)
    return { ok: false, requiereDesbloqueo: false, motivo: "Un día admite hasta 30 ejercicios." };
  if (bloqueados.includes(ejercicioId) && !desbloqueado)
    return { ok: false, requiereDesbloqueo: true, motivo: MOTIVO_BLOQUEADO };
  return { ok: true, dia: { ...dia, ejercicios: [...dia.ejercicios, ejercicioNuevo(ejercicioId, modo)] } };
}

// ---------------------------------------------------------------------------------------------------------------
// Edición (REQ-F4-07): cada una devuelve una rutina nueva; la versión anterior no se toca.
// ---------------------------------------------------------------------------------------------------------------

export function sacarEjercicio(dia: DiaRutina, posicion: number): DiaRutina {
  return { ...dia, ejercicios: dia.ejercicios.filter((_e, i) => i !== posicion) };
}

/**
 * Cambia el ejercicio de una fila por otro por el mismo camino que sumar a mano: uno bloqueado por dolor pide el
 * desbloqueo y, sin confirmar, no se cambia (REQ-F6-05). Si no cambia el ejercicio, no hay nada que controlar.
 */
export function reemplazarControlado(
  dia: DiaRutina,
  posicion: number,
  ejercicioId: string,
  bloqueados: readonly string[],
  desbloqueado = false,
  modos: (id: string) => ModoEjercicio = modoDe,
): ResultadoAgregar {
  const actual = dia.ejercicios[posicion];
  if (actual === undefined)
    return { ok: false, requiereDesbloqueo: false, motivo: "Ese ejercicio ya no está en el día." };
  if (actual.ejercicioId !== ejercicioId && bloqueados.includes(ejercicioId) && !desbloqueado)
    return { ok: false, requiereDesbloqueo: true, motivo: MOTIVO_BLOQUEADO };
  return { ok: true, dia: reemplazarEjercicio(dia, posicion, ejercicioId, modos) };
}

/** Los días de la rutina como quedan hoy: cada ejercicio bloqueado por dolor, cambiado por su alternativa o sacado (REQ-F4-08). */
export function rutinaSinBloqueados(
  dias: readonly DiaRutina[],
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  propios: readonly EjercicioPropio[] = [],
): DiaRutina[] {
  return dias.map((d) => ({
    ...d,
    ejercicios: ejerciciosDeHoy(d, perfil, bloqueados, [], propios).ejercicios.map((x) => x.ejercicio),
  }));
}

export function reemplazarEjercicio(
  dia: DiaRutina,
  posicion: number,
  ejercicioId: string,
  modos: (id: string) => ModoEjercicio = modoDe,
): DiaRutina {
  return {
    ...dia,
    ejercicios: dia.ejercicios.map((e, i) => (i === posicion ? enUnidadDe(e, ejercicioId, modos) : e)),
  };
}

/** La fila con otro ejercicio: conserva sus valores, salvo el rango si el nuevo se cuenta en otra cosa (D154). */
function enUnidadDe(e: EjercicioDeRutina, id: string, modos: (id: string) => ModoEjercicio): EjercicioDeRutina {
  const de = (x: string) => rangoPropio(x, modos(x) === "segundos");
  if (de(e.ejercicioId) === de(id)) return { ...e, ejercicioId: id };
  const { repsMin, repsMax } = ejercicioNuevo(id, modos(id));
  return { ...e, ejercicioId: id, series: seriesPropias(id, e.series), repsMin, repsMax };
}

export function reordenarEjercicio(dia: DiaRutina, de: number, a: number): DiaRutina {
  if (de === a || de < 0 || a < 0 || de >= dia.ejercicios.length || a >= dia.ejercicios.length) return dia;
  const lista = [...dia.ejercicios];
  const [movido] = lista.splice(de, 1);
  if (movido === undefined) return dia;
  lista.splice(a, 0, movido);
  return { ...dia, ejercicios: lista };
}

export function cambiarEjercicio(
  dia: DiaRutina,
  posicion: number,
  cambios: Partial<Omit<EjercicioDeRutina, "ejercicioId">>,
): DiaRutina {
  return { ...dia, ejercicios: dia.ejercicios.map((e, i) => (i === posicion ? { ...e, ...cambios } : e)) };
}

export type PerfilRutina = Pick<PerfilPlan, "lugar" | "equipo" | "experiencia" | "zonasSensibles" | "sinAproximacion">;
export const sinCambios = (a: readonly DiaRutina[], b: readonly DiaRutina[]): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------------------------------------------------------
// Sacar una zona sensible (REQ-F1-07): qué ejercicios vuelven a proponerse.
// ---------------------------------------------------------------------------------------------------------------

export type VuelvenAProponerse = { enRutina: string[]; enBiblioteca: string[] };

/**
 * Al sacar `zonasQueSalen`, los ejercicios de carga alta para esas zonas que ya no chocan con ninguna zona que queda: los
 * que están en la rutina (dejan de ir marcados) y el resto de la biblioteca (vuelven a salir en las propuestas).
 */
export function ejerciciosQueVuelven(
  zonasQueSalen: readonly string[],
  zonasHoy: readonly string[],
  idsEnRutina: readonly string[],
): VuelvenAProponerse {
  const quedan = zonasHoy.filter((z) => !zonasQueSalen.includes(z));
  const vuelven = BIBLIOTECA.filter(
    (e) => e.cargaAltaPara.some((z) => zonasQueSalen.includes(z)) && !e.cargaAltaPara.some((z) => quedan.includes(z)),
  ).map((e) => e.id);
  return {
    enRutina: vuelven.filter((id) => idsEnRutina.includes(id)),
    enBiblioteca: vuelven.filter((id) => !idsEnRutina.includes(id)),
  };
}
