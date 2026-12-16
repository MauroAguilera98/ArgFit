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
import { ejercicioCarga, pasoDe } from "../../data/ajustes";
import type { ArgFitDb } from "../../data/db";
import type { EstadoInicio } from "../../data/inicio";
import { leerDescargas } from "../../data/progreso";
import { leerBloqueados, leerRutinaVigente } from "../../data/rutinas";
import { ahoraEfectiva, leerTests } from "../../data/tests";
import { EJERCICIOS_BASE, ultimoPesoCorporal } from "../../domain/atributos";
import {
  armarCalentamiento,
  calentamientoVigente,
  cierrePostura,
  type PasoMovilidad,
  patronesDeLaSesion,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../../domain/calentamiento";
import { ejerciciosDeLaSemana, esSemanaDeDescarga } from "../../domain/descarga";
import { alternativaPara } from "../../domain/disponible";
import { mejorUnoRm } from "../../domain/marcaNueva";
import {
  desbloqueosDe,
  type SeguidillaZona,
  seguidillasPorZona,
  zonasDolorSinDesbloquear,
} from "../../domain/progresion/dolor";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import { rangoDeLaFoto } from "../../domain/progresion/topeVigente";
import {
  DIAS_ESTRICTOS_DOLOR_ZONA,
  type DolorZona,
  modoPrudenteActivo,
  ZONA_OTRA,
  zonasDolorNoDeclaradas,
  zonasDolorVigentes,
} from "../../domain/progresion/zonas";
import { ejerciciosDeHoy } from "../../domain/rutinaPropia";
import { diaLogico, semanaDe, sumarDias } from "../../domain/tiempo";
import {
  type Bloqueo,
  type Confirmacion,
  type ContextoCarga,
  type DiaLogico,
  type EjercicioBase,
  type EjercicioDeRutina,
  type EjercicioPlanificado,
  ordenarSesiones,
  posicionYNumero,
  type Serie,
  type Sesion,
  type VersionRutina,
} from "../../domain/tipos";
import { fotoEnSegundos } from "../../domain/unidadesCatalogo";
import { propioComoFicha } from "../../features/biblioteca/buscar";
import type { BloqueSesion, FichaSesion } from "../../features/sesion/Sesion";

export type Perfil = NonNullable<EstadoInicio["perfil"]>;

/** Descanso de partida si el ejercicio ya no está en la rutina (una alternativa o una sesión retomada) `[SUPUESTO]`. */
export const DESCANSO_POR_DEFECTO_SEG = 90;

export type PlanDeEjercicio = EjercicioDeRutina;

export type Entorno = { perfil: Perfil; aptitudes: EstadoInicio["aptitudes"] };

const terminada = (x: Sesion) => x.estado === "completa" || x.estado === "incompleta";

/**
 * Las series de los últimos días con una zona de dolor anotada (D38), leídas por el índice de las sesiones recientes: de
 * ahí sale, sin guardar nada más, en qué zonas no declaradas dolió hace poco. Quedan unos días de más; el corte de 14 días
 * lo hace `zonasDolorVigentes`. D145: también las zonas del dolor repetido que la sesión del día evita (`repetidas`), que
 * rigen hasta desbloquear lo que bloqueó la seguidilla ("Hasta desbloquear", `zonasDolorSinDesbloquear`).
 */
async function leerSeriesConZonaReciente(
  db: ArgFitDb,
  ahora: number,
  leyendo: Promise<readonly [readonly Bloqueo[], readonly Confirmacion[]]>,
): Promise<{ conZona: Serie[]; repetidas: string[] }> {
  const desde = sumarDias(diaLogico(ahora), -(DIAS_ESTRICTOS_DOLOR_ZONA + 2));
  const recientes = await db.sesiones.where("diaLogico").aboveOrEqual(desde).toArray();
  const series =
    recientes.length === 0
      ? []
      : await db.series
          .where("sesionId")
          .anyOf(recientes.map((x) => x.id))
          .toArray();
  // D145: la sesión terminada con series anterior a las de estos días, por si su par cae dentro de los 16 días. Solo hace
  // falta si la primera sesión terminada con series de estos días tuvo dolor de 4 o más con una zona anotada.
  const primera = ordenarSesiones(recientes).find((x) => terminada(x) && series.some((t) => t.sesionId === x.id));
  const conZonaAlta = (t: Serie) => t.sesionId === primera?.id && t.zonaDolor !== null && t.dolor >= 4;
  const anterior = series.some(conZonaAlta) ? await sesionAnteriorConSeries(db, desde) : null;
  const seguidillas = seguidillasPorZona(
    anterior === null ? recientes : [anterior.sesion, ...recientes],
    anterior === null ? series : [...anterior.series, ...series],
  );
  // "Hasta desbloquear": una seguidilla con un bloqueo sin desbloquear rige aunque haya quedado fuera de estos días. Se
  // buscan solo las de esos bloqueos, cada una con su tramo (la sesión de la serie y sus vecinas terminadas con series).
  // Las de la sesión anterior a estos días no cuentan como leídas: su vecina de antes no se leyó.
  const leidas = new Set(series.map((t) => t.id));
  // Los bloqueos y las confirmaciones los lee `leerEntorno` a la vez que las sesiones: se esperan recién acá.
  const [bloqueos, confirmaciones] = await leyendo;
  const desbloqueos = desbloqueosDe(confirmaciones);
  const pendientes = bloqueos.filter(
    (b) => !leidas.has(b.id) && !desbloqueos.some((d) => d.ejercicioId === b.ejercicioId && d.fecha > b.fecha),
  );
  seguidillas.push(...(await seguidillasDeBloqueos(db, pendientes)));
  return {
    conZona: series.filter((x) => x.zonaDolor !== null),
    repetidas: zonasDolorSinDesbloquear(seguidillas, bloqueos, desbloqueos, ahora),
  };
}

/**
 * D145, "Hasta desbloquear": las seguidillas por zona de las series de estos bloqueos (las que tuvieron dolor de 4 o más con
 * una zona conocida), cada una armada con su tramo: la sesión de la serie y la terminada con series de antes y la de
 * después. Cada tramo va por separado, así no se juntan sesiones que no son seguidas. Sin bloqueos así, no lee sesiones.
 */
async function seguidillasDeBloqueos(db: ArgFitDb, bloqueos: readonly { id: string }[]): Promise<SeguidillaZona[]> {
  if (bloqueos.length === 0) return [];
  const conZona = (await db.series.bulkGet(bloqueos.map((b) => b.id))).filter(
    (t): t is Serie => t !== undefined && t.zonaDolor !== null && t.zonaDolor !== ZONA_OTRA && t.dolor >= 4,
  );
  if (conZona.length === 0) return [];
  const todas = ordenarSesiones(await db.sesiones.toArray());
  const seriesDe = new Map<string, Serie[]>();
  const leer = async (x: Sesion) => {
    const propias = seriesDe.get(x.id) ?? (await db.series.where("sesionId").equals(x.id).toArray());
    seriesDe.set(x.id, propias);
    return propias;
  };
  /** La primera sesión terminada con series en ese sentido, desde la posición `i` (sin contarla). */
  const vecina = async (i: number, paso: 1 | -1): Promise<Sesion | null> => {
    for (let j = i + paso; j >= 0 && j < todas.length; j += paso) {
      const x = todas[j];
      if (x !== undefined && terminada(x) && (await leer(x)).length > 0) return x;
    }
    return null;
  };
  const salida: SeguidillaZona[] = [];
  const vistas = new Set<string>();
  for (const serie of conZona) {
    if (vistas.has(serie.sesionId)) continue;
    vistas.add(serie.sesionId);
    const i = todas.findIndex((x) => x.id === serie.sesionId);
    const sesion = todas[i];
    if (sesion === undefined) continue;
    const tramo = [await vecina(i, -1), sesion, await vecina(i, 1)].filter((x): x is Sesion => x !== null);
    const deTramo = (await Promise.all(tramo.map(leer))).flat();
    salida.push(...seguidillasPorZona(tramo, deTramo));
  }
  return salida;
}

/** D145: la última sesión terminada con al menos una serie de antes del día `desde`, con sus series (o `null`). */
async function sesionAnteriorConSeries(
  db: ArgFitDb,
  desde: DiaLogico,
): Promise<{ sesion: Sesion; series: Serie[] } | null> {
  const previas = ordenarSesiones(await db.sesiones.where("diaLogico").below(desde).toArray()).reverse();
  for (const sesion of previas) {
    if (!terminada(sesion)) continue;
    const series = await db.series.where("sesionId").equals(sesion.id).toArray();
    if (series.length > 0) return { sesion, series };
  }
  return null;
}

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
  const { conZona: recientes, repetidas } = zona;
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
  const fichasSesion: FichaSesion[] = [];
  for (const it of items) {
    const ficha = e.fichas.find((x) => x.id === it.ejercicioId);
    if (ficha === undefined) continue;
    const ajuste = e.ajustes.find((a) => a.ejercicioId === ficha.id) ?? null;
    // D138: en los ejercicios con barra, la carga mínima es el peso de la barra de Preferencias (salvo un ajuste propio).
    const base = ejercicioCarga(ficha, ajuste, null, entorno.perfil);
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
      // REQ-F6-17: en una semana de descarga no se sube, también sin una sesión marcada en curso (la previa, o las
      // próximas cargas del resumen al terminar la sesión de descarga).
      enDescarga: e.enDescarga,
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
      paso: pasoDe(ficha, ajuste),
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
  const ahora = await ahoraEfectiva(db);
  const e = await leerEntorno(db, ahora);
  const ficha = e.fichas.find((x) => x.id === serie.ejercicioId);
  if (ficha === undefined) return null;
  const declaradas = zonasDeclaradas(perfil.zonasSensibles);
  const cercanas = zonasDolorVigentes(zonasDolorDe(e, declaradas), ahora);
  const delEjercicio = zona === ZONA_OTRA ? ficha.cargaAltaPara : [];
  return alternativaPara(
    ficha,
    [...new Set([...declaradas, ...cercanas, ...delEjercicio])],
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

export const nombreCorto = (e: EntornoLeido, id: string) => nombreDe(id, e.propios) ?? "un ejercicio tuyo";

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
 * Calentamiento, estiramientos (antes "vuelta a la calma") y refuerzo de postura (antes "cierre de postura") de la sesión. D128: las zonas salen de la foto del plan de la sesión (los
 * ejercicios planificados al empezar, con sus propios), no de lo que se hace después (reemplazos por dolor) ni de las
 * series: la sesión nueva y la retomada dan los mismos bloques y las mismas claves `cal:` y `calma:`. Entre esas zonas van
 * primero las débiles vigentes (las que aceptó la persona, REQ-F3-08).
 */
export function bloquesDe(
  e: EntornoLeido,
  perfil: Perfil,
  sesion: Pick<Sesion, "fotoPlan">,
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
  const cal = armarCalentamiento(perfil, e.tests, e.bloqueados, vigentes, zonas);
  const cierre = cierrePostura(perfil, e.tests, e.bloqueados, refuerzo);
  // REQ-F5-25: después de la fuerza, estiramientos que no repiten lo del calentamiento ni lo del cierre.
  const calma = vueltaALaCalma(
    perfil,
    e.tests,
    e.bloqueados,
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
 * Retoma una sesión en curso: una ficha por posición de la foto, con el ejercicio que se está haciendo en cada una. Una
 * alternativa por dolor ya empezada se arma como al elegirla (`rangoDeAlternativa`, `conObjetivoPropio`), con los días de
 * la versión de rutina de la sesión (`dias`; sin ellos, la vigente si es la de la sesión).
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
  const items = sesion.fotoPlan.map((f, posicion) => {
    // El ejercicio de la posición es el último que tuvo series ahí (la alternativa por dolor lo reemplaza).
    const delPuesto = series
      .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === posicion)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
    const ultima = delPuesto[delPuesto.length - 1];
    const id = ultima?.ejercicioId ?? f.ejercicioId;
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
  const conMarca = items.map((it) => (alternativas.has(it.posicion) ? { ...it, alternativa: true } : it));
  const fichas = armarFichas(e, entorno, conMarca, ahora, sesion.id).map((f) => {
    const objetivo = guardado(f);
    if (alternativas.has(f.posicion)) return objetivo === undefined ? conObjetivoPropio(f) : conObjetivo(f, objetivo);
    return objetivo === undefined || objetivo.repsMax >= f.repsMax ? f : conObjetivo(f, { ...f, ...objetivo });
  });
  return { items, fichas };
}
