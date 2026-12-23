// TASK-D3-29 · REQ-F6-05 · TST-F6-152 · TST-F6-153 · TST-F6-155 · TST-F6-156 · TASK-D3-22
// REQ-F6-05 · TST-F6-140 · TST-F6-141 · TST-F6-142 · TASK-D3-21
// REQ-F6-05 · TST-F6-138 · TASK-D3-20
// REQ-F6-02 · TST-F6-130 · TASK-D3-19
// REQ-F5-27 · TST-F5-112 · TASK-F5-26
// REQ-F6-02 · TST-F6-110 · TST-F6-113 · TST-F6-114 · TST-F6-116 · TST-F6-118 · TST-F6-120 · TASK-D3-18
// REQ-F5-01 · REQ-F5-04 · REQ-F5-15 · TST-F5-001 · TST-F5-031 · TST-F9-016 · TASK-F5-24 · DES-D1-02
// REQ-F5-01 · TST-F5-106 · TST-F5-108 · TST-F5-110 · TASK-F5-23
// REQ-F5-03 · REQ-F5-09 · REQ-F5-13 · TST-F5-100 · TST-F5-102 · TST-F5-104 · TASK-F5-22
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-140 · TASK-F4-30 · TASK-F5-19 · DES-D4-28 · REQ-F6-14 · TST-F6-074 · TASK-D3-15
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · REQ-F7-06 · TASK-F7-05 · TST-F5-092 · DES-D4-53
// REQ-F8-02 · REQ-F5-01 · REQ-F5-04 · TST-F5-008 · TST-F5-018 · TST-F6-030 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F6-10 · TST-F5-001 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F5-023 · TST-F6-029 · REQ-F5-16 · TST-F5-044 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04 · TASK-F5-06 · REQ-F2-03 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F5-23 · TST-F5-061 · TASK-F5-13 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TASK-D3-13 · REQ-F5-24 · TST-F5-069 · TASK-F5-15 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · REQ-F8-11 · REQ-F7-16 · TST-F8-033 · TST-F7-046 · TST-F7-047 · TST-F5-058 · TASK-F8-04 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TST-F5-077 · TASK-F5-17 · DES-F5-07 · TASK-D1-06 · REQ-F4-04 · TST-F4-008 · TST-F4-009 · TST-F4-132 · TST-F4-134 · TST-F5-080 · TASK-F4-29
// Lectura y armado de la sesión de fuerza (TASK-F5-24, movido sin cambios de `rutasSesion.tsx`): el entorno liviano, el
// historial por índice, las fichas con su carga sugerida, la alternativa por dolor y los bloques de calentamiento y cierre.
import Dexie from "dexie";
import { BIBLIOTECA, dosMancuernas, nombreDe, unilateral, zonasDeclaradas } from "../../catalogo/biblioteca";
import { CLASES } from "../../catalogo/plantillas";
import { ejercicioCarga } from "../../data/ajustes";
import type { ArgFitDb } from "../../data/db";
import { leerSeriesConZonaReciente } from "../../data/dolorZona";
import type { EstadoInicio } from "../../data/inicio";
import { chequeoDeSesiones, leerDescargas } from "../../data/progreso";
import { leerBloqueados, leerRutinaVigente } from "../../data/rutinas";
import { ahoraEfectiva, leerTests } from "../../data/tests";
import { type CambioEnCurso, cambiosPorZonaEnCurso, zonasSinMovilidad } from "../../domain/adaptarDia";
import { EJERCICIOS_BASE, estandarDeCarga, ultimoPesoCorporal } from "../../domain/atributos";
import {
  armarCalentamiento,
  calentamientoVigente,
  cierrePostura,
  movilidadAEvitar,
  type PasoMovilidad,
  patronesDeLaSesion,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../../domain/calentamiento";
import { ejerciciosDeLaSemana, esSemanaDeDescarga } from "../../domain/descarga";
import { alternativaPara } from "../../domain/disponible";
import { mejorUnoRm } from "../../domain/marcaNueva";
import { desbloqueosDe } from "../../domain/progresion/dolor";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import { rangoDeLaFoto } from "../../domain/progresion/topeVigente";
import {
  type DolorZona,
  modoPrudenteActivo,
  ZONA_OTRA,
  ZONA_PECHO,
  zonasDolorNoDeclaradas,
  zonasDolorVigentes,
} from "../../domain/progresion/zonas";
import type { VarianteDeRutina } from "../../domain/recomendaciones";
import { ejerciciosDeHoy } from "../../domain/rutinaPropia";
import { semanaDe } from "../../domain/tiempo";
import {
  type ContextoCarga,
  type EjercicioBase,
  type EjercicioDeRutina,
  type EjercicioPlanificado,
  posicionYNumero,
  type Serie,
  type Sesion,
  type VersionRutina,
} from "../../domain/tipos";
import { fotoEnSegundos } from "../../domain/unidadesCatalogo";
import { varianteDe, vieneDe } from "../../domain/variantes";
import { propioComoFicha } from "../../features/biblioteca/buscar";
import type { AvisoZonaHoy } from "../../features/sesion/CambiosPorZona";
import type { BloqueSesion, FichaSesion } from "../../features/sesion/Sesion";

export type Perfil = NonNullable<EstadoInicio["perfil"]>;

/** Descanso de partida si el ejercicio ya no está en la rutina (una alternativa o una sesión retomada) `[SUPUESTO]`. */
export const DESCANSO_POR_DEFECTO_SEG = 90;

export type PlanDeEjercicio = EjercicioDeRutina;

export type Entorno = { perfil: Perfil; aptitudes: EstadoInicio["aptitudes"] };

/** Lo liviano: plan, tests, bloqueos, ajustes y ejercicios propios. El historial (sesiones y series) se lee aparte. */
export async function leerEntorno(db: ArgFitDb, ahora: number) {
  // D145: los bloqueos y las confirmaciones también los usa el dolor repetido por zona (una sola lectura de cada tabla).
  const leyendo = Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()] as const);
  const [tests, [, confirmaciones], propios, ajustes, bloqueados, vigente, zona, descargas] = await Promise.all([
    leerTests(db),
    leyendo,
    db.ejerciciosPropios.toArray(),
    db.ajustesEjercicio.toArray(),
    leerBloqueados(db),
    leerRutinaVigente(db),
    leerSeriesConZonaReciente(db, ahora, leyendo),
    leerDescargas(db),
  ]);
  const { conZona: recientes, repetidas, repetidasEnCurso, repetidasEn } = zona;
  const fichas: readonly EjercicioBase[] = [...BIBLIOTECA, ...propios.map(propioComoFicha)];
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  // REQ-F6-17: la semana de `ahora` es de descarga → la sesión de hoy va con la mitad de las series (DES-D3-09).
  const enDescarga = esSemanaDeDescarga(semanaDe(ahora), descargas);
  return {
    ahora,
    sesiones,
    series,
    recientes,
    /** D145: zonas con dolor de 4 o más en 2 sesiones seguidas; se evitan hasta desbloquear (`adaptarDia`). */
    repetidas,
    /**
     * D145, "También hoy": las mismas contando la sesión en curso como terminada; una zona que empieza a regir hoy también
     * se evita en lo que falta de la sesión (`cambiosDeHoy`). Sin sesión en curso, igual que `repetidas`.
     */
    repetidasEnCurso,
    repetidasEn,
    tests,
    confirmaciones,
    propios,
    ajustes,
    bloqueados,
    vigente,
    fichas,
    descargas,
    enDescarga,
  };
}
export type EntornoLeido = Awaited<ReturnType<typeof leerEntorno>>;

const INDICE_SERIES = "[ejercicioId+diaLogico]";

/**
 * Los ids de ejercicio que tienen series, uno por uno saltando de un id al siguiente por el índice
 * `[ejercicioId+diaLogico]`: son unas pocas consultas (una por ejercicio con historial), no un recorrido de las 5.000 series
 * ni una consulta por cada ejercicio de la biblioteca (REQ-F5-15).
 */
async function idsConSeries(db: ArgFitDb): Promise<string[]> {
  return db.transaction("r", db.series, async () => {
    const ids: string[] = [];
    let fila = await db.series.orderBy(INDICE_SERIES).first();
    while (fila !== undefined) {
      ids.push(fila.ejercicioId);
      fila = await db.series.where(INDICE_SERIES).above([fila.ejercicioId, Dexie.maxKey]).first();
    }
    return ids;
  });
}

/**
 * El historial que usan las cargas sugeridas. Con `ids` solo las series de los ejercicios de los mismos patrones que ellos
 * (el freno por dolor mira todo el patrón, DES-D3-03) y las de los ejercicios que la biblioteca no conoce, que frenan por
 * `dolorSinPatron` (fail-closed): con 1 año de datos son una fracción de las 5.000 series (REQ-F5-15). Sin `ids`, todo.
 */
export async function conHistoria(db: ArgFitDb, e: EntornoLeido, ids: readonly string[] | null): Promise<EntornoLeido> {
  const patrones = new Set(e.fichas.filter((f) => ids?.includes(f.id)).map((f) => f.patron));
  const conocidos = new Set(e.fichas.map((f) => f.id));
  const delPatron = new Set(e.fichas.filter((f) => ids === null || patrones.has(f.patron)).map((f) => f.id));
  // Solo se piden los ejercicios que tienen series, y las de los ids que la biblioteca no conoce se leen todas.
  const conSeries = ids === null ? [] : await idsConSeries(db);
  const aLeer = conSeries.filter((id) => delPatron.has(id) || !conocidos.has(id));
  const [sesiones, porEjercicio] = await Promise.all([
    db.sesiones.toArray(),
    ids === null
      ? db.series.toArray()
      : Promise.all(
          aLeer.map((id) => db.series.where(INDICE_SERIES).between([id, Dexie.minKey], [id, Dexie.maxKey]).toArray()),
        ).then((lotes) => lotes.flat()),
  ]);
  return { ...e, sesiones, series: porEjercicio };
}

/** Dolores en zonas no declaradas (D38) que siguen dentro de los 14 días: se evitan como si fueran declaradas. */
export const zonasDolorDe = (e: Pick<EntornoLeido, "recientes">, declaradas: readonly string[]): DolorZona[] =>
  zonasDolorNoDeclaradas(e.recientes, declaradas);

/**
 * La carga sugerida de cada ejercicio con su historial; una ficha por posición (DES-F5-01, DES-D3-03). Con `sesionId`, el
 * mejor 1RM previo de cada ejercicio (marca nueva, DES-D4-10) deja afuera las series de esa sesión.
 */
export function armarFichas(
  e: EntornoLeido,
  entorno: Entorno,
  items: readonly (PlanDeEjercicio & { posicion: number; alternativa?: boolean })[],
  ahora: number,
  sesionId?: string,
): FichaSesion[] {
  const patrones = Object.fromEntries(e.fichas.map((x) => [x.id, x.patron]));
  const claveFuerza = Object.entries(EJERCICIOS_BASE);
  const marcas = [...e.tests].filter((t) => t.tipo === "fuerza").sort((a, b) => a.fecha - b.fecha);
  const ultimaMarcas = marcas[marcas.length - 1];
  const declaradas = zonasDeclaradas(entorno.perfil.zonasSensibles);
  const zonasDolor = zonasDolorDe(e, declaradas);
  // D156: la variante que se nombra pasa por el mismo filtro que el plan, sin las zonas que duelen hoy ni lo que ya está en el día.
  const paraVariantes = {
    ...entorno.perfil,
    zonasSensibles: [...declaradas, ...zonasDolorVigentes(zonasDolor, ahora), ...e.repetidasEnCurso],
  };
  const enElDia = items.map((it) => it.ejercicioId);
  const fichasSesion: FichaSesion[] = [];
  for (const it of items) {
    const ficha = e.fichas.find((x) => x.id === it.ejercicioId);
    if (ficha === undefined) continue;
    const ajuste = e.ajustes.find((a) => a.ejercicioId === ficha.id) ?? null;
    // D138: en los ejercicios con barra, la carga mínima es el peso de la barra de Preferencias (salvo un ajuste propio).
    // D156: con el estándar de PAR-25, la primera vez depende del nivel y del peso corporal (PAR-59, REQ-F6-14).
    const base = ejercicioCarga(ficha, ajuste, estandarDeCarga(ficha.id), entorno.perfil);
    const clave = claveFuerza.find(([, id]) => id === ficha.id)?.[0];
    const contexto: ContextoCarga = {
      zonasDeclaradas: declaradas,
      zonasDolor,
      modoPrudente: modoPrudenteActivo(entorno.aptitudes),
      patrones,
      desbloqueos: desbloqueosDe(e.confirmaciones),
      experiencia: entorno.perfil.experiencia,
      sexo: entorno.perfil.sexo,
      pesoCorporal: ultimoPesoCorporal(e.tests),
      marca1RM: clave === undefined ? null : (ultimaMarcas?.valores[clave] ?? null),
      rutina:
        e.vigente === null ? null : { repsMin: it.repsMin, repsMax: it.repsMax, creadaEn: e.vigente.version.creadaEn },
      // D142 `[SUPUESTO D142]`: el rango es el del propio puesto, salvo en una alternativa por dolor (TST-F6-126).
      rutinaPropia: it.alternativa !== true,
      otrosRangos: (e.vigente?.version.dias ?? []).flatMap((d) =>
        d.ejercicios.filter((x) => x.ejercicioId === ficha.id).map(({ repsMin, repsMax }) => ({ repsMin, repsMax })),
      ),
      // REQ-F6-17: en una semana de descarga no se sube, también sin una sesión marcada en curso (la previa, o las
      // próximas cargas del resumen al terminar la sesión de descarga).
      enDescarga: e.enDescarga,
      variantes: {
        masFacil: varianteDe(ficha.id, "masFacil", paraVariantes, e.bloqueados, enElDia),
        masDificil: varianteDe(ficha.id, "masDificil", paraVariantes, e.bloqueados, enElDia),
      },
      vieneDe: vieneDe(ficha.id),
    };
    // Del historial entran las series del mismo patrón (freno por dolor) y las de ejercicios que la biblioteca no conoce.
    const series = e.series.filter((s) => (patrones[s.ejercicioId] ?? ficha.patron) === ficha.patron);
    fichasSesion.push({
      posicion: it.posicion,
      ejercicio: ficha,
      series: it.series,
      repsMin: it.repsMin,
      repsMax: it.repsMax,
      descansoSeg: it.descansoSeg,
      modo: base.modo,
      paso: base.paso,
      cargaMinima: base.cargaMinima,
      sugerencia: sugerirCarga(base, { sesiones: e.sesiones, series }, contexto, ahora),
      mejor1RM: mejorUnoRm(e.series, ficha.id, sesionId),
      porMancuerna: dosMancuernas(ficha),
      unilateral: unilateral(ficha),
      // DES-D4-53: un ejercicio propio no lleva la etiqueta de qué peso se anota.
      deBiblioteca: !e.propios.some((p) => p.id === ficha.id),
    });
  }
  return fichasSesion;
}

/**
 * D156: los ejercicios de la rutina vigente que quedaron grandes o chicos y la variante que les sigue, para ofrecer el cambio en el
 * plan (REQ-F4-08). Sale de la misma sugerencia que ve la persona al entrenar.
 */
export function variantesDeLaRutina(e: EntornoLeido, entorno: Entorno, ahora: number): VarianteDeRutina[] {
  return (e.vigente?.version.dias ?? []).flatMap((d, dia) => {
    const items = d.ejercicios.flatMap((x, posicion) =>
      e.bloqueados.includes(x.ejercicioId) ? [] : [{ ...x, posicion }],
    );
    return armarFichas(e, entorno, items, ahora).flatMap((f): VarianteDeRutina[] => {
      const v = f.sugerencia.variante;
      if (v?.ejercicioId === undefined) return [];
      const motivo = v.criterio === "mas-facil" ? "mas-facil" : "mas-dificil";
      return [{ dia, posicion: f.posicion, de: f.ejercicio.id, a: v.ejercicioId, motivo }];
    });
  });
}

/**
 * La foto del plan al empezar la sesión (DES-F5-01): los ejercicios del día tal como se hacen hoy. D142
 * `[SUPUESTO D142]` (REQ-F6-02): en los ejercicios por segundos el tope de la foto es el tope vigente, el sugerido con el
 * historial de antes de esta sesión (`rangoDeLaFoto`), con el mínimo nunca arriba de ese tope y un solo tope por
 * ejercicio aunque aparezca dos veces; así la sesión siguiente evalúa y muestra ese tope y la cadena avanza de a +5 s por
 * sesión que cumple. Reps y kg guardan el rango del plan, como siempre.
 */
export function fotoDelPlan(
  e: EntornoLeido,
  entorno: Entorno,
  items: readonly PlanDeEjercicio[],
  ahora: number,
): EjercicioPlanificado[] {
  const fichas = armarFichas(
    e,
    entorno,
    items.map((it, posicion) => ({ ...it, posicion })),
    ahora,
  );
  const rangos = items.map((it, posicion) => {
    const f = fichas.find((x) => x.posicion === posicion);
    return { modo: f?.modo, ...(f === undefined ? it : rangoDeLaFoto(f.modo, it, f.sugerencia)) };
  });
  // D142 `[SUPUESTO D142]`: un ejercicio por segundos que aparece dos veces en el día comparte un solo tope, el menor de
  // los dos (sin historial cada aparición sugiere el tope de su rango de la rutina).
  const topeComun = (id: string): number =>
    Math.min(
      ...items.flatMap((it, i) => (it.ejercicioId === id && rangos[i]?.modo === "segundos" ? [rangos[i].repsMax] : [])),
    );
  return items.map((it, posicion) => {
    const r = rangos[posicion];
    const repsMax = r?.modo === "segundos" ? topeComun(it.ejercicioId) : (r?.repsMax ?? it.repsMax);
    return {
      ejercicioId: it.ejercicioId,
      series: it.series,
      repsMin: Math.min(r?.repsMin ?? it.repsMin, repsMax),
      repsMax,
    };
  });
}

/**
 * La alternativa a un ejercicio cortado por dolor, sin carga alta para ninguna zona declarada ni para las zonas no
 * declaradas donde dolió hace menos de 14 días (D38). Con "Otra zona" no se sabe cuál fue: `[SUPUESTO]` fail-closed, se
 * evitan todas las zonas que el ejercicio cortado carga alto. Sin ejercicio en la biblioteca, no hay alternativa.
 */
export async function alternativaDe(
  db: ArgFitDb,
  perfil: Perfil,
  serie: Pick<Serie, "ejercicioId">,
  zona: string | null,
): Promise<EjercicioBase | null> {
  // Con dolor en el pecho no hay otro ejercicio que ofrecer: se corta la sesión (REQ-F6-18).
  if (zona === ZONA_PECHO) return null;
  const ahora = await ahoraEfectiva(db);
  const e = await leerEntorno(db, ahora);
  const ficha = e.fichas.find((x) => x.id === serie.ejercicioId);
  if (ficha === undefined) return null;
  const declaradas = zonasDeclaradas(perfil.zonasSensibles);
  const cercanas = zonasDolorVigentes(zonasDolorDe(e, declaradas), ahora);
  const delEjercicio = zona === ZONA_OTRA ? ficha.cargaAltaPara : [];
  // D145: tampoco una con carga alta para una zona que se evita por dolor repetido, también la que empezó a regir hoy.
  return alternativaPara(
    ficha,
    [...new Set([...declaradas, ...cercanas, ...delEjercicio, ...e.repetidasEnCurso])],
    perfilDisponible(perfil),
    e.bloqueados,
    zona,
    e.fichas,
  );
}

const perfilDisponible = (p: Perfil) => ({ lugar: p.lugar, equipo: p.equipo });

const pasoComoLista = (prefijo: string, pasos: readonly PasoMovilidad[]): BloqueSesion["pasos"] =>
  pasos.map((p) => ({
    clave: `${prefijo}:${p.ejercicioId}`,
    ejercicioId: p.ejercicioId,
    nombre: nombreDe(p.ejercicioId) ?? "Ejercicio",
    segundos: p.segundos,
  }));

export const nombreCorto = (e: Pick<EntornoLeido, "propios">, id: string) =>
  nombreDe(id, e.propios) ?? "un ejercicio tuyo";

/** Ejercicios de un día de la rutina tal como se hacen hoy: sin los bloqueados por dolor (REQ-F4-08). */
export function itemsDelDia(e: EntornoLeido, perfil: Perfil, indice: number): PlanDeEjercicio[] {
  const dia = e.vigente?.version.dias[indice];
  if (dia === undefined) return [];
  const ejercicios = ejerciciosDeHoy(dia, perfil, e.bloqueados, e.confirmaciones, e.propios).ejercicios.map(
    (x) => x.ejercicio,
  );
  // En una semana de descarga, la mitad de las series (PAR-78); la rutina guardada no cambia.
  return ejerciciosDeLaSemana(ejercicios, e.enDescarga);
}

/**
 * Las zonas que dolían al empezar la sesión (`zonasSinMovilidad`): lo que se registra o se desbloquea después no cambia los
 * bloques ni sus claves a mitad de camino.
 */
function zonasQueDolian(
  e: Pick<EntornoLeido, "recientes" | "repetidasEn" | "ahora">,
  sesion: Partial<Pick<Sesion, "id" | "inicio" | "chequeoZonas">>,
): string[] {
  const inicio = sesion.inicio ?? e.ahora;
  const deOtras = e.recientes.filter((s) => s.sesionId !== sesion.id);
  const chequeo = chequeoDeSesiones([{ chequeoZonas: sesion.chequeoZonas ?? [] }]);
  return zonasSinMovilidad(deOtras, e.repetidasEn(inicio), chequeo, inicio);
}

/**
 * Calentamiento, estiramientos (antes "vuelta a la calma") y refuerzo de postura (antes "cierre de postura") de la sesión. D128: las zonas salen de la foto del plan de la sesión (los
 * ejercicios planificados al empezar, con sus propios), no de lo que se hace después (reemplazos por dolor) ni de las
 * series: la sesión nueva y la retomada dan los mismos bloques y las mismas claves `cal:` y `calma:`. Entre esas zonas van
 * primero las débiles vigentes (las que aceptó la persona, REQ-F3-08).
 */
export function bloquesDe(
  e: EntornoLeido,
  perfil: Perfil,
  sesion: Pick<Sesion, "fotoPlan"> & Partial<Pick<Sesion, "id" | "inicio" | "chequeoZonas">>,
  /** REQ-F4-36: la elección de la versión de rutina DE LA SESIÓN (`refuerzoDeLaSesion`); sin ella, la regla anterior. */
  refuerzo?: boolean,
): BloqueSesion[] {
  const vigentes = calentamientoVigente(e.tests, e.confirmaciones);
  const zonas = zonasDeLaSesion(
    patronesDeLaSesion(
      sesion.fotoPlan.map((f) => f.ejercicioId),
      e.fichas,
    ),
    vigentes,
  );
  // REQ-F6-10 (DES-D3-10): nada que mueva una zona que dolía al empezar la sesión.
  const evitar = [...e.bloqueados, ...movilidadAEvitar(zonasQueDolian(e, sesion))];
  const cal = armarCalentamiento(perfil, e.tests, evitar, vigentes, zonas);
  const cierre = cierrePostura(perfil, e.tests, evitar, refuerzo);
  // REQ-F5-25: después de la fuerza, estiramientos que no repiten lo del calentamiento ni lo del cierre.
  const calma = vueltaALaCalma(
    perfil,
    e.tests,
    evitar,
    [...cal.ejercicios, ...(cierre?.ejercicios ?? [])].map((p) => p.ejercicioId),
    zonas,
  );
  return [
    { titulo: "Calentamiento", pasos: pasoComoLista("cal", cal.ejercicios) },
    ...(calma.length === 0
      ? []
      : [{ titulo: "Estiramientos", id: "calma" as const, pasos: pasoComoLista("calma", calma) }]),
    ...(cierre === null
      ? []
      : [{ titulo: "Refuerzo de postura", id: "cierre" as const, pasos: pasoComoLista("cierre", cierre.ejercicios) }]),
  ];
}

/**
 * La elección del refuerzo de postura de la versión de rutina con la que empezó la sesión (REQ-F4-36, TST-F4-140): una
 * edición posterior de la rutina crea otra versión y no cambia la sesión en curso. Sin versión, o si no está, `undefined`
 * (vale la regla anterior, REQ-F4-05).
 */
export async function refuerzoDeLaSesion(
  db: ArgFitDb,
  sesion: Pick<Sesion, "versionRutinaId">,
): Promise<boolean | undefined> {
  if (sesion.versionRutinaId === null) return undefined;
  return (await db.versionesRutina.get(sesion.versionRutinaId))?.refuerzoPostura;
}

type DiasDeRutina = VersionRutina["dias"];

/** Los días de la versión de rutina DE LA SESIÓN (la vigente al empezarla), o `null` si no tiene o ya no está. */
export async function diasDeLaSesion(
  db: ArgFitDb,
  e: Pick<EntornoLeido, "vigente">,
  sesion: Pick<Sesion, "versionRutinaId">,
): Promise<DiasDeRutina | null> {
  if (sesion.versionRutinaId === null) return null;
  if (e.vigente?.version.id === sesion.versionRutinaId) return e.vigente.version.dias;
  return (await db.versionesRutina.get(sesion.versionRutinaId))?.dias ?? null;
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): el ejercicio de la rutina de la sesión que corresponde al puesto `posicion`: el mismo
 * ejercicio de la foto en el día de la rutina (la misma aparición, si se repite; `mismo`). Si no está (lo cambió el
 * chequeo del día o un bloqueo), entre los ejercicios del día que no quedaron en la foto el de menor tope, prefiriendo los
 * de su mismo mínimo (`otro`). Ante la duda, la opción que sube menos. `null` sin rutina o sin candidatos.
 */
function entradaDelPuesto(
  dias: DiasDeRutina | null | undefined,
  sesion: Pick<Sesion, "fotoPlan" | "diaDeRutina">,
  posicion: number,
): { entrada: EjercicioDeRutina; mismo: boolean } | null {
  const foto = sesion.fotoPlan[posicion];
  if (foto === undefined) return null;
  const dia = dias?.[sesion.diaDeRutina ?? -1]?.ejercicios ?? [];
  const vez = sesion.fotoPlan.slice(0, posicion).filter((f) => f.ejercicioId === foto.ejercicioId).length;
  const mismo = dia.filter((d) => d.ejercicioId === foto.ejercicioId)[vez];
  if (mismo !== undefined) return { entrada: mismo, mismo: true };
  const enLaFoto = new Set(sesion.fotoPlan.map((f) => f.ejercicioId));
  const fuera = dia.filter((d) => !enLaFoto.has(d.ejercicioId));
  const delMismoMinimo = fuera.filter((d) => d.repsMin === foto.repsMin);
  const candidatos = delMismoMinimo.length > 0 ? delMismoMinimo : fuera;
  const menor = candidatos.reduce<EjercicioDeRutina | null>(
    (m, d) => (m === null || d.repsMax < m.repsMax ? d : m),
    null,
  );
  return menor === null ? null : { entrada: menor, mismo: false };
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): el tope de la rutina para el puesto `posicion` de la sesión, el que da la versión de
 * rutina de la sesión, no el tope vigente de la foto (que la cadena de segundos puede haber subido) (`entradaDelPuesto`).
 * Si el ejercicio no está en el día, el de los candidatos y nunca debajo del mínimo de la foto; sin rutina, el mínimo del
 * rango de la foto. `null` si el puesto no está en la foto.
 */
export function topeDeRutinaDelPuesto(
  dias: DiasDeRutina | null | undefined,
  sesion: Pick<Sesion, "fotoPlan" | "diaDeRutina">,
  posicion: number,
): number | null {
  const foto = sesion.fotoPlan[posicion];
  if (foto === undefined) return null;
  const r = entradaDelPuesto(dias, sesion, posicion);
  if (r === null) return foto.repsMin;
  return r.mismo ? r.entrada.repsMax : Math.max(foto.repsMin, r.entrada.repsMax);
}

/** El ejercicio es por segundos según su ficha (de la biblioteca o propio). */
const esPorSegundos = (e: Pick<EntornoLeido, "fichas">, id: string): boolean =>
  e.fichas.find((x) => x.id === id)?.paso === "segundos";

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): el rango por segundos de un ejercicio por segundos que no tiene puesto propio (una
 * alternativa en un puesto por reps o kg, o el resumen de una alternativa vieja sin objetivo guardado): el suyo en la
 * rutina de la sesión (si está en varios días, el de menor tope) o, si no está, el rango por defecto de los ejercicios por
 * segundos de las plantillas (`CLASES.C`, 20 a 45 s, DES-F4-01). Nunca las reps del puesto.
 */
export function rangoPorSegundosDe(
  dias: DiasDeRutina | null | undefined,
  ejercicioId: string,
): { repsMin: number; repsMax: number } {
  const suyos = (dias ?? []).flatMap((d) => d.ejercicios.filter((x) => x.ejercicioId === ejercicioId));
  const menor = suyos.reduce<EjercicioDeRutina | null>((m, d) => (m === null || d.repsMax < m.repsMax ? d : m), null);
  const r = menor ?? CLASES.C;
  return { repsMin: Math.min(r.repsMin, r.repsMax), repsMax: r.repsMax };
}

/**
 * El rango con el que se arma la alternativa `alternativaId` por dolor del puesto `posicion`. `null` si el puesto no está
 * en la foto.
 * - Puesto por reps o kg: el rango de la foto, que es el de la rutina, como en main; D142 `[SUPUESTO D142]`: si la
 *   alternativa es por segundos, su rango por segundos (`rangoPorSegundosDe`), nunca las reps del puesto.
 * - Puesto por segundos (su tope en la foto puede venir subido o bajado por la cadena): una alternativa por segundos
 *   arranca del tope de la rutina del puesto (`topeDeRutinaDelPuesto`); una por reps o kg usa el rango de la rutina del
 *   puesto, el mismo que daba main (allá la foto guardaba el rango de la rutina).
 * - D142 `[SUPUESTO D142]`: una alternativa por segundos sin historial (ninguna serie de trabajo suya en `e.series`) que
 *   también está en la rutina de la sesión nunca pasa de su propio tope ahí (`rangoPorSegundosDe`): el menor entre ese y
 *   el del puesto que reemplaza. Sin esto heredaba el tope del puesto (133 s) y lo llevaba a su propio puesto (20 a 40 s).
 */
export function rangoDeAlternativa(
  e: Pick<EntornoLeido, "fichas"> & Partial<Pick<EntornoLeido, "series">>,
  dias: DiasDeRutina | null | undefined,
  sesion: Pick<Sesion, "fotoPlan" | "diaDeRutina">,
  posicion: number,
  alternativaId: string,
): { repsMin: number; repsMax: number } | null {
  const foto = sesion.fotoPlan[posicion];
  if (foto === undefined) return null;
  const alternativaSeg = esPorSegundos(e, alternativaId);
  if (!esPorSegundos(e, foto.ejercicioId))
    return alternativaSeg ? rangoPorSegundosDe(dias, alternativaId) : { repsMin: foto.repsMin, repsMax: foto.repsMax };
  if (!alternativaSeg) {
    const r = entradaDelPuesto(dias, sesion, posicion);
    return r === null
      ? { repsMin: foto.repsMin, repsMax: foto.repsMax }
      : { repsMin: r.entrada.repsMin, repsMax: r.entrada.repsMax };
  }
  const delPuesto = topeDeRutinaDelPuesto(dias, sesion, posicion) ?? foto.repsMin;
  const sinHistorial = !(e.series ?? []).some((s) => s.ejercicioId === alternativaId && !s.calentamiento);
  const enLaRutina = (dias ?? []).some((d) => d.ejercicios.some((x) => x.ejercicioId === alternativaId));
  const repsMax =
    sinHistorial && enLaRutina ? Math.min(delPuesto, rangoPorSegundosDe(dias, alternativaId).repsMax) : delPuesto;
  // El mínimo nunca pasa del tope (`rangoDeLaFoto`).
  return { repsMin: Math.min(foto.repsMin, repsMax), repsMax };
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): una alternativa por dolor por segundos tiene como objetivo su propio tope vigente
 * (`rangoDeLaFoto`: su sugerencia con su historial, también si su última sesión fue como alternativa; sin historial, el
 * tope de la rutina del puesto), con el mínimo nunca arriba de ese tope. Es el `repsMax` de la ficha, el que muestra la
 * tarjeta en "Objetivo de hoy". Con reps o kg la ficha queda igual.
 */
export const conObjetivoPropio = (f: FichaSesion): FichaSesion =>
  f.modo === "segundos" ? { ...f, ...rangoDeLaFoto(f.modo, f, f.sugerencia) } : f;

/**
 * D142 `[SUPUESTO D142]` (REQ-F6-02): la ficha por segundos con el objetivo que quedó fijado en la sesión (`objetivo`):
 * el rango, que es lo que muestra la tarjeta, y el tope de la sugerencia. Sin objetivo, o con reps o kg, igual.
 */
export const conObjetivo = (f: FichaSesion, objetivo: { repsMin: number; repsMax: number } | undefined): FichaSesion =>
  f.modo !== "segundos" || objetivo === undefined
    ? f
    : {
        ...f,
        repsMin: Math.min(objetivo.repsMin, objetivo.repsMax),
        repsMax: objetivo.repsMax,
        sugerencia: { ...f.sugerencia, segMax: objetivo.repsMax },
      };

/**
 * D145, decisión de Mauro (2026-12-16: "También hoy"): qué puestos de la sesión en curso que todavía no empezaron (sin
 * series de trabajo en ese puesto) cambian hoy porque su ejercicio tiene carga alta para una zona que se evita por dolor
 * repetido, contando la sesión en curso (`repetidasEnCurso`): su alternativa o, sin una válida, salen. La alternativa
 * tampoco carga las zonas declaradas ni las de dolor reciente (D38), como al empezar, ni repite un ejercicio de la sesión
 * (la foto, las series y los de `usados`, lo que muestra la pantalla). Se deriva de lo guardado: sin datos nuevos, una
 * sesión retomada llega a los mismos cambios (`cambiosPorZonaEnCurso`).
 */
export function cambiosDeHoy(
  e: Pick<EntornoLeido, "repetidasEnCurso" | "fichas" | "bloqueados" | "recientes" | "ahora">,
  perfil: Perfil,
  sesion: Pick<Sesion, "fotoPlan">,
  series: readonly Serie[],
  usados: readonly string[] = [],
): CambioEnCurso[] {
  const zonas = e.repetidasEnCurso ?? [];
  if (zonas.length === 0) return [];
  const empezados = new Set(series.filter((s) => !s.calentamiento).map((s) => posicionYNumero(s).posicion));
  const declaradas = zonasDeclaradas(perfil.zonasSensibles);
  const cercanas = zonasDolorVigentes(zonasDolorDe(e, declaradas), e.ahora);
  return cambiosPorZonaEnCurso(
    sesion.fotoPlan.map((f, posicion) => ({ posicion, ejercicioId: f.ejercicioId })),
    empezados,
    zonas,
    {
      perfil: perfilDisponible(perfil),
      evitar: [...declaradas, ...cercanas],
      bloqueados: e.bloqueados,
      biblioteca: e.fichas,
      usados: [...series.map((s) => s.ejercicioId), ...usados],
    },
  );
}

/**
 * D145, "También hoy": el aviso de los cambios de hoy, con los nombres de los ejercicios y las zonas que se evitan y carga
 * alguno de los que cambiaron (sin ficha, todas). Sin cambios, `null`.
 */
export function avisoDeCambios(
  e: Pick<EntornoLeido, "repetidasEnCurso" | "fichas" | "propios">,
  cambios: readonly CambioEnCurso[],
): AvisoZonaHoy | null {
  if (cambios.length === 0) return null;
  const cargan = (id: string) => e.fichas.find((x) => x.id === id)?.cargaAltaPara;
  return {
    zonas: e.repetidasEnCurso.filter((z) => cambios.some((c) => cargan(c.ejercicioId)?.includes(z) ?? true)),
    cambios: cambios.map((c) => ({
      posicion: c.posicion,
      de: nombreCorto(e, c.ejercicioId),
      a: c.sustitutoId === null ? null : nombreCorto(e, c.sustitutoId),
    })),
  };
}

/**
 * Retoma una sesión en curso: una ficha por posición de la foto, con el ejercicio que se está haciendo en cada una. Una
 * alternativa por dolor ya empezada se arma como al elegirla (`rangoDeAlternativa`, `conObjetivoPropio`), con los días de
 * la versión de rutina de la sesión (`dias`; sin ellos, la vigente si es la de la sesión). D145 ("También hoy"): un puesto
 * sin empezar que cambia por la zona del dolor repetido (`cambiosDeHoy`) va con su alternativa, armada igual, o sale de
 * las fichas (`fuera`, su posición en la foto); `items` sigue teniendo un ítem por puesto de la foto.
 */
export function fichasDeSesion(
  e: EntornoLeido,
  entorno: Entorno,
  guardada: Sesion,
  series: readonly Serie[],
  ahora: number,
  dias?: DiasDeRutina | null,
) {
  // D143 `[SUPUESTO D143]` (REQ-F6-02): en una sesión empezada antes de que las planchas pasaran a segundos, su foto está
  // en reps: el objetivo en segundos es el rango por defecto (20 a 45 s), nunca "llegar a 90 s" (`fotoEnSegundos`).
  const sesion = fotoEnSegundos(guardada);
  const diasSesion =
    dias !== undefined ? dias : e.vigente?.version.id === sesion.versionRutinaId ? e.vigente.version.dias : null;
  const dia = e.vigente?.version.dias[sesion.diaDeRutina ?? -1]?.ejercicios ?? [];
  const alternativas = new Set<number>();
  // D145, "También hoy": los puestos sin empezar que cambian por la zona del dolor repetido.
  const cambios = cambiosDeHoy(e, entorno.perfil, sesion, series);
  const fuera = new Set(cambios.filter((c) => c.sustitutoId === null).map((c) => c.posicion));
  const items = sesion.fotoPlan.map((f, posicion) => {
    // El ejercicio de la posición es el último que tuvo series ahí (la alternativa por dolor lo reemplaza); sin series,
    // la alternativa por la zona del dolor repetido, si la hay.
    const delPuesto = series
      .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === posicion)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
    const ultima = delPuesto[delPuesto.length - 1];
    const cambio = cambios.find((c) => c.posicion === posicion)?.sustitutoId ?? undefined;
    const id = ultima?.ejercicioId ?? cambio ?? f.ejercicioId;
    const descansoSeg = dia.find((d) => d.ejercicioId === f.ejercicioId)?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG;
    if (id !== f.ejercicioId) alternativas.add(posicion);
    const rango = id === f.ejercicioId ? null : rangoDeAlternativa(e, diasSesion, sesion, posicion, id);
    return {
      posicion,
      ejercicioId: id,
      series: f.series,
      repsMin: rango?.repsMin ?? f.repsMin,
      repsMax: rango?.repsMax ?? f.repsMax,
      descansoSeg,
    };
  });
  // D142 `[SUPUESTO D142]`: lo que quedó guardado al elegir una alternativa por segundos es lo que se muestra, sin volver a
  // calcularlo (un solo objetivo por ejercicio: también baja el del puesto del plan con ese ejercicio, si es menor). Una
  // alternativa de antes de guardarlo se arma como al elegirla.
  const guardado = (f: FichaSesion) => sesion.objetivosAlternativa?.find((o) => o.ejercicioId === f.ejercicio.id);
  const conMarca = items
    .filter((it) => !fuera.has(it.posicion))
    .map((it) => (alternativas.has(it.posicion) ? { ...it, alternativa: true } : it));
  const fichas = armarFichas(e, entorno, conMarca, ahora, sesion.id).map((f) => {
    const objetivo = guardado(f);
    if (alternativas.has(f.posicion)) return objetivo === undefined ? conObjetivoPropio(f) : conObjetivo(f, objetivo);
    return objetivo === undefined || objetivo.repsMax >= f.repsMax ? f : conObjetivo(f, { ...f, ...objetivo });
  });
  return { items, fichas, cambios, fuera: [...fuera].sort((a, b) => a - b) };
}
