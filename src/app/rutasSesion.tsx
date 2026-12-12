// REQ-F5-03 · REQ-F5-09 · REQ-F5-13 · TST-F5-100 · TST-F5-102 · TST-F5-104 · TASK-F5-22
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-140 · TASK-F4-30 · TASK-F5-19 · DES-D4-28 · REQ-F6-14 · TST-F6-074 · TASK-D3-15
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · REQ-F7-06 · TASK-F7-05 · TST-F5-092 · DES-D4-53
// REQ-F8-02 · REQ-F5-01 · REQ-F5-04 · TST-F5-008 · TST-F5-018 · TST-F6-030 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F6-10 · TST-F5-001 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F5-023 · TST-F6-029 · REQ-F5-16 · TST-F5-044 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04 · TASK-F5-06 · REQ-F2-03 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F5-23 · TST-F5-061 · TASK-F5-13 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TASK-D3-13 · REQ-F5-24 · TST-F5-069 · TASK-F5-15 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · REQ-F8-11 · REQ-F7-16 · TST-F8-033 · TST-F7-046 · TST-F7-047 · TST-F5-058 · TASK-F8-04 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TST-F5-077 · TASK-F5-17 · DES-F5-07 · TASK-D1-06 · REQ-F4-04 · TST-F4-008 · TST-F4-009 · TST-F4-132 · TST-F4-134 · TST-F5-080 · TASK-F4-29
// Rutas de la sesión (conexión de las pantallas de `features/sesion` con los datos). [SUPUESTO] Este archivo no está en las
// filas de las TASK: las pantallas no importan la base y `rutas.tsx` no debe crecer con la lógica de cada feature.
// Toda escritura pasa por `data/series.ts` y `data/sesiones.ts`; las reglas son funciones de `domain/`.
import Dexie from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { BIBLIOTECA, dosMancuernas, nombreDe, zonasDeclaradas } from "../catalogo/biblioteca";
import { notasDeCondiciones } from "../catalogo/condiciones";
import { ejercicioCarga, pasoDe } from "../data/ajustes";
import { type Candado, crearCandado, entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { type EstadoInicio, responderPerfil } from "../data/inicio";
import { guardarChequeoDescanso, type Hechos, hechosTrasTerminar, leerDescargas, leerHechos } from "../data/progreso";
import { leerBloqueados, leerRutinaVigente } from "../data/rutinas";
import { asignarZonaDolor, type Contexto, ErrorSerie, guardarSerie } from "../data/series";
import {
  ErrorSesion,
  editarSesion,
  empezarSesion,
  esAbandonada,
  leerSesionEnCurso,
  revisarAbandonada,
  terminarSesion,
} from "../data/sesiones";
import { ahoraEfectiva, leerTests } from "../data/tests";
import { versionDeDatos } from "../data/versionDatos";
import { adaptarDia, type ChequeoZonas as ChequeoDeZonas } from "../domain/adaptarDia";
import { EJERCICIOS_BASE, ultimoPesoCorporal } from "../domain/atributos";
import {
  armarCalentamiento,
  armarSesionMovilidad,
  calentamientoVigente,
  cierrePostura,
  type PasoMovilidad,
  patronesDeLaSesion,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../domain/calentamiento";
import { ejerciciosDeLaSemana, esSemanaDeDescarga } from "../domain/descarga";
import { sesionDeHoy } from "../domain/dias";
import { barraYDiscos } from "../domain/discos";
import { alternativaPara } from "../domain/disponible";
import { ejerciciosConMarca, mejorUnoRm } from "../domain/marcaNueva";
import { desbloqueosDe } from "../domain/progresion/dolor";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import {
  DIAS_ESTRICTOS_DOLOR_ZONA,
  type DolorZona,
  modoPrudenteActivo,
  ZONA_OTRA,
  zonasDolorNoDeclaradas,
  zonasDolorVigentes,
} from "../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR, puedeEntrenar } from "../domain/puedeEntrenar";
import { ejerciciosDeHoy } from "../domain/rutinaPropia";
import { contarSemana } from "../domain/semana";
import { diaLogico, semanaDe, sumarDias } from "../domain/tiempo";
import {
  type ContextoCarga,
  type EjercicioBase,
  type EjercicioDeRutina,
  type EjercicioPlanificado,
  posicionYNumero,
  type Serie,
  type Sesion,
} from "../domain/tipos";
import { type ResultadoXp, type XpDeCierre, xpDeCierre, xpTotal } from "../domain/xp";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { boton, lista, pantalla } from "../features/estilos";
import { ChequeoZonas } from "../features/sesion/ChequeoZonas";
import { Movilidad, resumirMarcas } from "../features/sesion/Movilidad";
import { type DatosResumen, resumirSesion } from "../features/sesion/Resumen";
import { cargaComoTexto } from "../features/sesion/Serie";
import {
  type BloqueSesion,
  type DatosSesion,
  type FichaSesion,
  Sesion as PantallaSesion,
  type ServiciosSesion,
} from "../features/sesion/Sesion";
import { EVENTO_SESION_TERMINADA } from "./eventos";

type Base = { db: ArgFitDb; generacion: number };
type Perfil = NonNullable<EstadoInicio["perfil"]>;

/** Descanso de partida si el ejercicio ya no está en la rutina (una alternativa o una sesión retomada) `[SUPUESTO]`. */
const DESCANSO_POR_DEFECTO_SEG = 90;

// Un solo candado por pestaña: lo toma quien registra la sesión y lo suelta al terminarla (DES-D2-03).
let candadoUnico: Candado | null = null;
const candadoDeLaPestana = (): Candado => {
  candadoUnico ??= crearCandado(entornoDelNavegador());
  return candadoUnico;
};

const contextoDe = (base: Base, candado: Candado): Contexto => ({
  db: base.db,
  generacion: base.generacion,
  candado,
  locks: entornoDelNavegador().locks,
});

/** `zona:valor` por cada zona del chequeo, como se guarda en la sesión (D2). */
const chequeoComoTexto = (chequeo: Readonly<Record<string, number>>): string[] =>
  Object.entries(chequeo).map(([zona, dolor]) => `${zona}:${dolor}`);

export type PlanDeEjercicio = EjercicioDeRutina;

export type Entorno = { perfil: Perfil; aptitudes: EstadoInicio["aptitudes"] };

/**
 * Las series de los últimos días con una zona de dolor anotada (D38), leídas por el índice de las sesiones recientes: de
 * ahí sale, sin guardar nada más, en qué zonas no declaradas dolió hace poco. Quedan unos días de más; el corte de 14 días
 * lo hace `zonasDolorVigentes`.
 */
async function leerSeriesConZonaReciente(db: ArgFitDb, ahora: number): Promise<Serie[]> {
  const desde = sumarDias(diaLogico(ahora), -(DIAS_ESTRICTOS_DOLOR_ZONA + 2));
  const recientes = await db.sesiones.where("diaLogico").aboveOrEqual(desde).toArray();
  if (recientes.length === 0) return [];
  const series = await db.series
    .where("sesionId")
    .anyOf(recientes.map((x) => x.id))
    .toArray();
  return series.filter((x) => x.zonaDolor !== null);
}

/** Lo liviano: plan, tests, bloqueos, ajustes y ejercicios propios. El historial (sesiones y series) se lee aparte. */
export async function leerEntorno(db: ArgFitDb, ahora: number) {
  const [tests, confirmaciones, propios, ajustes, bloqueados, vigente, recientes, descargas] = await Promise.all([
    leerTests(db),
    db.confirmaciones.toArray(),
    db.ejerciciosPropios.toArray(),
    db.ajustesEjercicio.toArray(),
    leerBloqueados(db),
    leerRutinaVigente(db),
    leerSeriesConZonaReciente(db, ahora),
    leerDescargas(db),
  ]);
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
  items: readonly (PlanDeEjercicio & { posicion: number })[],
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
      // REQ-F6-17: en una semana de descarga no se sube, también sin una sesión marcada en curso (la previa, o las
      // próximas cargas del resumen al terminar la sesión de descarga).
      enDescarga: e.enDescarga,
    };
    // Del historial entran las series del mismo patrón (freno por dolor) y las de ejercicios que la biblioteca no conoce.
    const series = e.series.filter((s) => (patrones[s.ejercicioId] ?? ficha.patron) === ficha.patron);
    const propias = series
      .filter((s) => s.ejercicioId === ficha.id && !s.calentamiento && s.rir !== null)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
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
      rirPrevio: propias[propias.length - 1]?.rir ?? null,
      mejor1RM: mejorUnoRm(e.series, ficha.id, sesionId),
      porMancuerna: dosMancuernas(ficha),
      // DES-D4-53: un ejercicio propio no lleva la etiqueta de qué peso se anota.
      deBiblioteca: !e.propios.some((p) => p.id === ficha.id),
    });
  }
  return fichasSesion;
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

const nombreCorto = (e: EntornoLeido, id: string) => nombreDe(id, e.propios) ?? "un ejercicio tuyo";

/** No se pudo leer lo que hace falta para abrir la sesión: aviso sin detalles y reintento (el mismo de Evolución). */
function ErrorAlAbrir({ alReintentar }: { alReintentar: () => void }) {
  return (
    <main style={pantalla}>
      <p role="alert">No pudimos leer tus datos.</p>
      <button type="button" style={{ ...boton, width: "100%" }} onClick={alReintentar}>
        Reintentar
      </button>
    </main>
  );
}

/** El aviso de una sesión que se cerró sola por abandono (REQ-F5-04), en fuerza y en movilidad. */
const AVISO_CERRADA_SOLA =
  "La sesión anterior quedó 12 horas sin tocar, así que la cerramos como incompleta. Lo que anotaste quedó guardado.";

/**
 * La misma revisión de abandono que al abrir (REQ-F5-04), para una pestaña que quedó abierta: si la sesión pasó 12 h sin
 * series nuevas se cierra como incompleta y se devuelve cerrada. También devuelve la que otra pestaña ya cerró por
 * abandono. Primero solo lee: mientras la sesión esté viva no se escribe nada.
 */
async function abandonoDe(base: Base, candado: Candado, sesionId: string): Promise<Sesion | null> {
  const sesion = await base.db.sesiones.get(sesionId);
  if (sesion === undefined) return null;
  if (sesion.estado !== "en curso") return sesion.cerradaSola ? sesion : null;
  const series = await base.db.series.where("sesionId").equals(sesionId).toArray();
  if (!esAbandonada(sesion, series, Date.now())) return null;
  await revisarAbandonada(contextoDe(base, candado), Date.now());
  const cerrada = await base.db.sesiones.get(sesionId);
  return cerrada !== undefined && cerrada.estado !== "en curso" ? cerrada : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión de fuerza
// ---------------------------------------------------------------------------------------------------------------

/** La previa se rearmó porque la semana de descarga cambió entre abrirla y tocar "Empezar" (REQ-F6-17). */
export const AVISO_DESCARGA_CAMBIO = "Cambió tu semana de descarga: revisá las series de hoy y volvé a empezar.";

/** La línea de la semana de descarga (REQ-F6-17): en la previa y, si se entró directo desde el plan, en el chequeo. */
export const LINEA_DESCARGA = "Semana de descarga: la mitad de las series, con el mismo peso.";

type Vista =
  | { t: "cargando" }
  | { t: "sinPlan" }
  | { t: "error" }
  | {
      t: "previa";
      entorno: EntornoLeido;
      nombre: string;
      items: PlanDeEjercicio[];
      indice: number;
      cerradaSola: boolean;
    }
  | { t: "dia"; entorno: EntornoLeido; opciones: { indice: number; nombre: string; items: PlanDeEjercicio[] }[] }
  // `directo`: se llegó con el toque del plan sin pasar por la previa (REQ-F5-26).
  | { t: "chequeo"; entorno: EntornoLeido; items: PlanDeEjercicio[]; indice: number; directo?: true }
  | {
      t: "sesion";
      sesion: Sesion;
      series: Serie[];
      fichas: FichaSesion[];
      bloques: BloqueSesion[];
      plan: PlanDeEjercicio[];
      ejercicios: readonly EjercicioBase[];
    };

/** Ejercicios de un día de la rutina tal como se hacen hoy: sin los bloqueados por dolor (REQ-F4-08). */
function itemsDelDia(e: EntornoLeido, perfil: Perfil, indice: number): PlanDeEjercicio[] {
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

/** Retoma una sesión en curso: una ficha por posición de la foto, con el ejercicio que se está haciendo en cada una. */
function fichasDeSesion(e: EntornoLeido, entorno: Entorno, sesion: Sesion, series: readonly Serie[], ahora: number) {
  const dia = e.vigente?.version.dias[sesion.diaDeRutina ?? -1]?.ejercicios ?? [];
  const items = sesion.fotoPlan.map((f, posicion) => {
    // El ejercicio de la posición es el último que tuvo series ahí (la alternativa por dolor lo reemplaza).
    const delPuesto = series
      .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === posicion)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
    const ultima = delPuesto[delPuesto.length - 1];
    const id = ultima?.ejercicioId ?? f.ejercicioId;
    const descansoSeg = dia.find((d) => d.ejercicioId === f.ejercicioId)?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG;
    return { posicion, ejercicioId: id, series: f.series, repsMin: f.repsMin, repsMax: f.repsMax, descansoSeg };
  });
  return { items, fichas: armarFichas(e, entorno, items, ahora, sesion.id) };
}

/**
 * La sesión que se retoma, ya armada: volver a la pantalla sin haber escrito nada no vuelve a leer el historial (REQ-F5-15).
 * Vale mientras no cambie ningún dato (`versionDeDatos`, también por escrituras de otras pestañas), no cambie el día lógico y
 * no pasen 5 minutos: las cargas sugeridas y el cierre de una sesión abandonada dependen de la hora. `[SUPUESTO]` 5 minutos.
 */
const VIGENCIA_RETOMAR_MS = 5 * 60_000;
type Retomada = { version: number; dia: string; hasta: number; vista: Extract<Vista, { t: "sesion" }> };
const retomadas = new WeakMap<ArgFitDb, Retomada>();
const retomadaVigente = (db: ArgFitDb, ahora: number): Retomada | null => {
  const r = retomadas.get(db);
  return r !== undefined && r.version === versionDeDatos() && r.dia === diaLogico(ahora) && ahora < r.hasta ? r : null;
};

/**
 * REQ-F5-26: cuánto vale el permiso de empezar desde el toque del plan (10 s). La pantalla de la sesión se carga aparte y
 * detrás de la compuerta de inicio: hasta que monta, la entrada del historial conserva el permiso. Con vencimiento, una
 * recarga, un atrás y adelante o una segunda entrada (doble toque) que la alcance más tarde ya no abre una sesión sin un
 * toque nuevo; 10 s alcanzan de sobra para la carga normal.
 */
const VIGENCIA_PERMISO_DE_EMPEZAR_MS = 10_000;

/**
 * REQ-F5-26: el permiso de un solo uso que deja "Empezar sesión" del plan en el estado del historial (DES-F5-07): la hora
 * del toque. Solo vale `{ empezar: <número> }` con esa hora entre ahora y hace `VIGENCIA_PERMISO_DE_EMPEZAR_MS`; cualquier
 * otra cosa (otro tipo, una hora vieja o del futuro) se ignora. Si la entrada trae la clave, se la quita en el acto (la
 * misma dirección, sin esa clave): recargar o volver con atrás ya no la encuentran. Devuelve si el permiso valía.
 */
function consumirPermisoDeEmpezar(): boolean {
  const actual: unknown = window.history.state;
  if (typeof actual !== "object" || actual === null || !("empezar" in actual)) return false;
  const { empezar, ...resto } = actual as { empezar: unknown } & Record<string, unknown>;
  window.history.replaceState(Object.keys(resto).length === 0 ? null : resto, "", window.location.href);
  if (typeof empezar !== "number" || !Number.isFinite(empezar)) return false;
  const edad = Date.now() - empezar;
  return edad >= 0 && edad <= VIGENCIA_PERMISO_DE_EMPEZAR_MS;
}

export function SesionRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const [vista, setVista] = useState<Vista>({ t: "cargando" });
  const [duena, setDuena] = useState(false);
  const empezando = useRef(false);
  // El ref frena el doble toque en el mismo instante; el estado anuncia el botón ocupado (REQ-F5-16).
  const [ocupado, setOcupado] = useState(false);
  // Cuenta las fallas al empezar: el aviso se vuelve a montar en cada una, así el lector de pantalla lo anuncia de nuevo.
  const [fallas, setFallas] = useState(0);
  const [falloAlEmpezar, setFalloAlEmpezar] = useState<{
    e: EntornoLeido;
    indice: number;
    chequeo: Readonly<Record<string, number>>;
    adaptados: PlanDeEjercicio[];
  } | null>(null);
  const idNueva = useRef(`ses-${crypto.randomUUID()}`);
  const historia = useRef<{ ids: string[]; lectura: Promise<EntornoLeido> } | null>(null);
  // Una sesión que esta pestaña cerró por abandono sin recargar: la próxima carga la avisa igual que al abrir (REQ-F5-04).
  const cerradaAntes = useRef<Sesion | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [falloDescanso, setFalloDescanso] = useState(false);
  // REQ-F6-17: la previa se volvió a armar porque cambió la semana de descarga al tocar "Empezar".
  const [rearmada, setRearmada] = useState(false);
  // REQ-F5-26: se llegó con el toque de "Empezar sesión" del plan. Se usa a lo sumo una vez: la primera vista que se arma
  // (la que sea) lo apaga, haya pasado directo al chequeo o no.
  const permisoDeEmpezar = useRef(false);
  const candado = candadoDeLaPestana();
  const perfil = estado.perfil;
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes);

  // Al montar, antes que la carga (los efectos corren en orden): se lee y se quita del historial. En el modo estricto el
  // efecto corre dos veces; la segunda ya no encuentra el permiso y no apaga el ref (la carga todavía no lo usó).
  useEffect(() => {
    if (consumirPermisoDeEmpezar()) permisoDeEmpezar.current = true;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `recarga` vuelve a armar la pantalla tras un cierre por abandono
  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    const baja = candado.alCambiar((c) => vivo && setDuena(c === "dueno"));
    (async () => {
      const ctx = contextoDe(base, candado);
      const rapida = retomadaVigente(base.db, Date.now());
      if (rapida !== null) {
        const mia = await candado.tomar();
        if (!vivo) return;
        permisoDeEmpezar.current = false;
        setDuena(mia);
        return setVista(rapida.vista);
      }
      const versionAlLeer = versionDeDatos();
      // Solo si hay una sesión en curso puede haber una abandonada que cerrar (REQ-F5-04): sin ella no se escribe nada.
      const hayEnCurso = (await base.db.sesiones.where("estado").equals("en curso").count()) > 0;
      const cerrada = (hayEnCurso ? await revisarAbandonada(ctx, Date.now()) : null) ?? cerradaAntes.current;
      // La hora, lo liviano y la sesión en curso no dependen entre sí: se leen a la vez.
      const hora = ahoraEfectiva(base.db);
      const [ahora, liviano, abierta] = await Promise.all([
        hora,
        hora.then((h) => leerEntorno(base.db, h)),
        leerSesionEnCurso(base.db),
      ]);
      if (!vivo) return;
      // Se olvida recién con lo leído: si la lectura falla, el reintento la vuelve a avisar.
      cerradaAntes.current = null;
      // REQ-F5-26: el permiso se apaga acá, con lo leído, pase lo que pase después (sesión en curso, sin plan, otro día).
      const directo = permisoDeEmpezar.current;
      permisoDeEmpezar.current = false;
      if (abierta !== null && abierta.sesion.tipo === "movilidad") return irA("/sesion/movilidad");
      if (abierta !== null) {
        const mia = await candado.tomar();
        const [e, refuerzo] = await Promise.all([
          conHistoria(base.db, liviano, [
            ...abierta.sesion.fotoPlan.map((f) => f.ejercicioId),
            ...abierta.series.map((x) => x.ejercicioId),
          ]),
          refuerzoDeLaSesion(base.db, abierta.sesion),
        ]);
        const { items, fichas } = fichasDeSesion(
          e,
          { perfil, aptitudes: estado.aptitudes },
          abierta.sesion,
          abierta.series,
          ahora,
        );
        if (!vivo) return;
        const vistaAbierta: Extract<Vista, { t: "sesion" }> = {
          t: "sesion",
          sesion: abierta.sesion,
          series: abierta.series,
          fichas,
          bloques: bloquesDe(e, perfil, abierta.sesion, refuerzo),
          plan: items,
          ejercicios: e.fichas,
        };
        // Si algo se escribió mientras se leía, lo leído puede estar viejo: no se guarda para la próxima.
        if (versionDeDatos() === versionAlLeer && cerrada === null) {
          retomadas.set(base.db, {
            version: versionAlLeer,
            dia: diaLogico(Date.now()),
            hasta: Date.now() + VIGENCIA_RETOMAR_MS,
            vista: vistaAbierta,
          });
        }
        setDuena(mia);
        setVista(vistaAbierta);
        return;
      }
      const e = liviano;
      if (e.vigente === null) return setVista({ t: "sinPlan" });
      const hoy = sesionDeHoy(ahora, e.vigente.plan);
      if (hoy === null) {
        // Hoy no hay sesión en el plan: se puede entrenar igual con cualquier día de la rutina `[SUPUESTO]`.
        const opciones = e.vigente.version.dias.map((d, indice) => ({
          indice,
          nombre: d.nombre,
          items: itemsDelDia(e, perfil, indice),
        }));
        return setVista({ t: "dia", entorno: e, opciones });
      }
      const dia = e.vigente.version.dias[hoy.indice];
      const delDia = itemsDelDia(e, perfil, hoy.indice);
      // El historial se lee mientras la persona mira la sesión: al tocar "Empezar" ya está.
      historia.current = {
        ids: delDia.map((i) => i.ejercicioId),
        lectura: conHistoria(
          base.db,
          e,
          delDia.map((i) => i.ejercicioId),
        ),
      };
      historia.current.lectura.catch(() => undefined);
      // REQ-F5-26: desde el plan, sin nada que avisar y con algo que hacer, se pasa directo al chequeo (lo mismo que hace
      // "Empezar" en la previa). Con un aviso (sesión cerrada sola, descarga que cambió) o sin ejercicios, la previa.
      if (directo && delDia.length > 0 && cerrada === null && !rearmada) {
        return setVista({ t: "chequeo", entorno: e, items: delDia, indice: hoy.indice, directo: true });
      }
      setVista({
        t: "previa",
        entorno: e,
        nombre: dia?.nombre ?? "Sesión",
        items: delDia,
        indice: hoy.indice,
        cerradaSola: cerrada !== null,
      });
      // "Sin plan" es solo cuando no hay rutina vigente (arriba); una falla de lectura se avisa con reintento.
    })().catch(() => {
      if (!vivo) return;
      // Una falla de lectura tampoco deja el permiso para el reintento: "Reintentar" lleva a la previa.
      permisoDeEmpezar.current = false;
      setVista({ t: "error" });
    });
    return () => {
      vivo = false;
      baja();
    };
  }, [base, candado, perfil, puede, estado.aptitudes, irA, recarga]);

  const alAbandonada = useCallback(
    (cerrada: Sesion) => {
      cerradaAntes.current = cerrada;
      // La próxima sesión es otra: con el mismo id, "Empezar" devolvería la que se acaba de cerrar.
      idNueva.current = `ses-${crypto.randomUUID()}`;
      retomadas.delete(base.db);
      candado.soltar();
      setVista({ t: "cargando" });
      setRecarga((n) => n + 1);
    },
    [base, candado],
  );

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  const entorno = { perfil, aptitudes: estado.aptitudes };

  async function empezar(
    e: EntornoLeido,
    indice: number,
    chequeo: Readonly<Record<string, number>>,
    adaptados: PlanDeEjercicio[],
  ) {
    if (empezando.current) return; // un doble toque no abre dos sesiones
    empezando.current = true;
    setOcupado(true);
    try {
      const ahora = Date.now();
      const efectiva = await ahoraEfectiva(base.db);
      const mia = await candado.tomar();
      const fotoPlan: EjercicioPlanificado[] = adaptados.map((a) => ({
        ejercicioId: a.ejercicioId,
        series: a.series,
        repsMin: a.repsMin,
        repsMax: a.repsMax,
      }));
      const r = await empezarSesion(contextoDe(base, candado), {
        id: idNueva.current,
        tipo: "fuerza",
        ahora,
        versionRutinaId: e.vigente?.version.id ?? null,
        diaDeRutina: indice,
        fotoPlan,
        chequeoZonas: chequeoComoTexto(chequeo),
        // REQ-F6-17: con qué semana se armó la foto. Si al empezar ya no coincide, no se empieza (abajo se rearma).
        descarga: e.enDescarga,
      });
      // Un reintento 13 h después cierra por abandono la sesión que el primer intento creó: no se abre una sesión cerrada.
      if (r.sesion.estado !== "en curso") {
        setFalloAlEmpezar(null);
        alAbandonada(r.sesion);
        return;
      }
      // El historial leído al abrir sigue valiendo: la sesión recién creada todavía no tiene series. Si el plan adaptado
      // trae un ejercicio de otro patrón que los del día, se vuelve a leer con ese también.
      const ids = adaptados.map((a) => a.ejercicioId);
      const previa = historia.current;
      const leido =
        previa !== null && ids.every((id) => previa.ids.includes(id))
          ? await previa.lectura
          : await conHistoria(base.db, e, [...(previa?.ids ?? []), ...ids]);
      const nuevo = { ...leido, sesiones: [...leido.sesiones, r.sesion] };
      // La versión que quedó en la sesión (la vigente al empezar): de ahí sale su refuerzo de postura (REQ-F4-36).
      const refuerzo = await refuerzoDeLaSesion(base.db, r.sesion);
      const { items: plan, fichas } = fichasDeSesion(nuevo, entorno, r.sesion, [], efectiva);
      setDuena(mia);
      // El aviso de falla se quita recién al abrir la sesión: mientras se reintenta, "Reintentar" queda a la vista y ocupado.
      setFalloAlEmpezar(null);
      setRearmada(false);
      setVista({
        t: "sesion",
        sesion: r.sesion,
        series: [],
        fichas,
        bloques: bloquesDe(nuevo, perfil as Perfil, r.sesion, refuerzo),
        plan,
        ejercicios: e.fichas,
      });
    } catch (error) {
      if (error instanceof ErrorSesion && error.codigo === "ARGFIT-D2-SESION-DESCARGA") {
        // La semana de descarga empezó, terminó o se canceló desde que se armó la previa: no se creó nada. Se vuelve a
        // armar con las series que tocan ahora (como con la semana vista de las pausas).
        setFalloAlEmpezar(null);
        setRearmada(true);
        setVista({ t: "cargando" });
        setRecarga((n) => n + 1);
        return;
      }
      // Sin detalle: ni la zona ni el dolor del chequeo van a un mensaje de error.
      setFalloAlEmpezar({ e, indice, chequeo, adaptados });
      setFallas((n) => n + 1);
    } finally {
      empezando.current = false;
      setOcupado(false);
    }
  }

  if (vista.t === "cargando") return null;
  if (vista.t === "error") {
    return (
      <ErrorAlAbrir
        alReintentar={() => {
          setVista({ t: "cargando" });
          setRecarga((n) => n + 1);
        }}
      />
    );
  }
  if (vista.t === "sinPlan") {
    return (
      <main style={pantalla}>
        <p>Para entrenar, primero elegí tu plan.</p>
      </main>
    );
  }
  if (vista.t === "dia") {
    return (
      <main style={pantalla}>
        <h1>Hoy no tenés sesión en tu plan</h1>
        <p>Si querés entrenar igual, elegí una sesión de tu rutina.</p>
        <ul style={lista}>
          {vista.opciones.map((o) => (
            <li key={o.indice}>
              <button
                type="button"
                style={{ ...boton, width: "100%" }}
                onClick={() => setVista({ t: "chequeo", entorno: vista.entorno, items: o.items, indice: o.indice })}
              >
                {o.nombre}
              </button>
            </li>
          ))}
        </ul>
      </main>
    );
  }
  if (vista.t === "previa") {
    const v = vista;
    return (
      <main style={pantalla}>
        <h1>Sesión de hoy: {v.nombre}</h1>
        {v.cerradaSola && <p role="status">{AVISO_CERRADA_SOLA}</p>}
        {rearmada && <p role="status">{AVISO_DESCARGA_CAMBIO}</p>}
        {v.entorno.enDescarga && <p>{LINEA_DESCARGA}</p>}
        <ul style={lista}>
          {v.items.map((i) => (
            <li key={i.ejercicioId}>
              {nombreCorto(v.entorno, i.ejercicioId)} · {i.series} × {i.repsMin} a {i.repsMax}
            </li>
          ))}
        </ul>
        {v.items.length === 0 ? (
          <p>
            Hoy no hay ejercicios de esta sesión para vos. Podés hacer{" "}
            <Link href="/sesion/movilidad" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
              movilidad suave
            </Link>{" "}
            o descansar.
          </p>
        ) : (
          <p>
            <button
              className="primario"
              type="button"
              style={{ ...boton, width: "100%" }}
              onClick={() => setVista({ t: "chequeo", entorno: v.entorno, items: v.items, indice: v.indice })}
            >
              Empezar
            </button>
          </p>
        )}
      </main>
    );
  }
  if (vista.t === "chequeo") {
    const v = vista;
    const zonas = zonasDeclaradas(perfil.zonasSensibles);
    if (falloAlEmpezar !== null) {
      const f = falloAlEmpezar;
      return (
        <main style={pantalla}>
          <p key={fallas} role="alert">
            No se pudo empezar la sesión. {MENSAJE_ERROR_GUARDAR}
          </p>
          <button
            type="button"
            style={{ ...boton, width: "100%" }}
            aria-disabled={ocupado ? "true" : undefined}
            aria-busy={ocupado ? "true" : undefined}
            onClick={() => void empezar(f.e, f.indice, f.chequeo, f.adaptados)}
          >
            Reintentar
          </button>
        </main>
      );
    }
    const adaptar = (chequeo: ChequeoDeZonas) =>
      adaptarDia(chequeo, v.items, {
        perfil,
        tests: v.entorno.tests,
        bloqueados: v.entorno.bloqueados,
        biblioteca: v.entorno.fichas,
        zonasDolor: zonasDolorDe(v.entorno, zonas),
        ahora: v.entorno.ahora,
      });
    // REQ-F5-26: entrando directo no se vio la previa, así que la línea de la descarga va acá, pero solo si el chequeo se
    // dibuja: con zonas declaradas o, sin zonas, si hay algo que explicar (el mismo criterio con el que `ChequeoZonas`
    // empieza sin preguntar). Si no, la sesión se abre sola y la línea no se ve suelta mientras tanto.
    const sinZonas = zonas.length === 0 ? adaptar({}) : null;
    const chequeoVisible =
      sinZonas === null ||
      sinZonas.zonasAEvitar.length > 0 ||
      sinZonas.proponerDescanso ||
      sinZonas.ejercicios.length === 0;
    return (
      <>
        {falloDescanso && (
          <p key={fallas} role="alert">
            {MENSAJE_ERROR_GUARDAR}
          </p>
        )}
        {v.directo && v.entorno.enDescarga && chequeoVisible && <p>{LINEA_DESCARGA}</p>}
        <ChequeoZonas
          zonas={zonas}
          ocupado={ocupado}
          nombres={(id) => nombreCorto(v.entorno, id)}
          adaptar={adaptar}
          alEmpezar={(chequeo, adaptada) => void empezar(v.entorno, v.indice, chequeo, adaptada.ejercicios)}
          alDescansar={(chequeo) => {
            // El chequeo queda guardado sin crear una sesión: las misiones del día lo leen (D41). Si no se pudo guardar, no se
            // sale: se avisa y se puede volver a tocar.
            setFalloDescanso(false);
            void guardarChequeoDescanso(base.db, base.generacion, chequeo, Date.now()).then(
              () => irA("/"),
              () => {
                setFalloDescanso(true);
                setFallas((n) => n + 1);
              },
            );
          }}
          alMovilidad={() => irA("/sesion/movilidad")}
        />
      </>
    );
  }
  return (
    <SesionEnCurso
      key={vista.sesion.id}
      base={base}
      entorno={entorno}
      vista={vista}
      duena={duena}
      candado={candado}
      alAbandonada={alAbandonada}
      alDeclarar={(zona) =>
        responderPerfil(base.db, base.generacion, {
          campo: "zonas",
          valor: [...zonasDeclaradas(perfil.zonasSensibles), zona],
        })
      }
    />
  );
}

/**
 * Lo de antes de terminar (DES-F8-03): los hechos leídos una sola vez, la XP total con la misma `xpTotal` y la hora. Lo de
 * después sale de estos mismos hechos (`hechosTrasTerminar`, TASK-F5-22). Si no se puede leer, el resumen va sin XP.
 */
type Antes = { hechos: Hechos; resultado: ResultadoXp; ahora: number };
async function leerAntes(db: ArgFitDb): Promise<Antes | null> {
  try {
    const ahora = Date.now();
    const hechos = await leerHechos(db);
    return { hechos, resultado: xpTotal(hechos, ahora), ahora };
  } catch {
    return null;
  }
}

/** Los hechos de después de terminar, derivados de los de antes sin releer el historial; `null` si algo falla. */
async function hechosDespues(db: ArgFitDb, antes: Antes | null, terminada: Sesion): Promise<Hechos | null> {
  if (antes === null) return null;
  try {
    return await hechosTrasTerminar(db, antes.hechos, terminada);
  } catch {
    return null;
  }
}

/** XP que sumó terminar (después − antes), el nivel y el motivo de un recorte (REQ-F7-16); `{}` si algo falla. */
function xpDespues(antes: Antes | null, despues: Hechos | null): { xp?: XpDeCierre } {
  if (antes === null || despues === null) return {};
  try {
    // La misma hora que antes: la diferencia es solo lo que sumó la sesión (la misión semanal no cambia en el medio).
    return { xp: xpDeCierre(antes.resultado, xpTotal(despues, antes.ahora)) };
  } catch {
    return {};
  }
}

/**
 * DES-D4-21: la semana en curso (su lunes) con las sesiones de fuerza hechas y planificadas, con la misma regla que la barra
 * del Plan (`contarSemana`; en la semana en que se eligió el plan, los días del plan vigente). `null` si algo falla. Los
 * hechos y la rutina vigente vienen ya leídos: terminar no cambia la rutina (TASK-F5-22).
 */
async function semanaDeLaBarra(
  db: ArgFitDb,
  hechos: Hechos | null,
  vigente: Awaited<ReturnType<typeof leerRutinaVigente>>,
): Promise<{ semana: string; hechas: number; planificadas: number } | null> {
  try {
    if (hechos === null || vigente === null) return null;
    const c = contarSemana(semanaDe(await ahoraEfectiva(db)), hechos);
    const planificadas = c.planificadas > 0 ? c.planificadas : new Set(vigente.plan.diasSemana).size;
    return { semana: c.semana, hechas: c.hechas, planificadas };
  } catch {
    return null;
  }
}

/** La semana del resumen solo si esta sesión cargó un disco: hechas subió al terminarla (`{}` si no o si algo falla). */
function discoDeLaSesion(
  antes: Awaited<ReturnType<typeof semanaDeLaBarra>>,
  despues: Awaited<ReturnType<typeof semanaDeLaBarra>>,
): { semana?: { semana: string; hechas: number; planificadas: number } } {
  if (antes === null || despues === null || despues.semana !== antes.semana) return {};
  return despues.hechas > antes.hechas ? { semana: despues } : {};
}

/** Los servicios de la pantalla de la sesión con la base real: guardar, zona, alternativa, marcas y terminar. */
export function crearServiciosSesion(a: {
  base: Base;
  candado: Candado;
  entorno: Entorno;
  sesion: Sesion;
  plan: readonly PlanDeEjercicio[];
  ejercicios: readonly EjercicioBase[];
  /** Bloques de calentamiento y cierre: sus claves dicen cuándo se cumplen M02 y M03 (DES-F8-01). */
  bloques?: readonly BloqueSesion[];
  alDeclarar: (zona: string) => Promise<void>;
  /** La sesión pasó 12 h sin series nuevas y se cerró al ir a guardar o terminar (REQ-F5-04). */
  alAbandonada?: (cerrada: Sesion) => void;
}): ServiciosSesion {
  const { base, candado, entorno, sesion, plan, alDeclarar } = a;
  /** Antes de escribir, la misma revisión de abandono que al abrir: `true` si la sesión quedó cerrada. */
  const seCerroSola = async (): Promise<boolean> => {
    const cerrada = await abandonoDe(base, candado, sesion.id);
    if (cerrada === null) return false;
    a.alAbandonada?.(cerrada);
    return true;
  };
  const clavesDe = (titulo: string) =>
    (a.bloques ?? []).filter((b) => b.titulo === titulo).flatMap((b) => b.pasos.map((p) => p.clave));
  // Las claves de cada bloque dicen cuándo está completo (M02, M03 y los bloques de PAR-80, DES-F8-03).
  const claves = {
    cal: clavesDe("Calentamiento"),
    cierre: clavesDe("Refuerzo de postura"),
    calma: clavesDe("Estiramientos"),
  };
  const { perfil } = entorno;
  const ctx = contextoDe(base, candado);
  return {
    guardar: async (serie, sobreTope) => {
      // Las fichas se leyeron al abrir: guardar una serie no vuelve a leer todo el historial (REQ-F5-03).
      const ficha = a.ejercicios.find((x) => x.id === serie.ejercicioId);
      const modo = ficha === undefined || typeof ficha.paso === "number" ? "kg" : ficha.paso;
      try {
        return await guardarSerie(ctx, { serie, modo, ejercicios: a.ejercicios, ahora: Date.now(), sobreTope });
      } catch (e) {
        // La transacción ya rechaza una serie en una sesión de más de 12 h (REQ-F5-04): recién entonces se la cierra y se
        // avisa, sin leer la sesión antes de cada serie (TASK-F5-22). El error sigue: la pantalla no la marca guardada.
        if (e instanceof ErrorSerie && e.codigo === "ARGFIT-D2-SESION-CERRADA") await seCerroSola().catch(() => false);
        throw e;
      }
    },
    asignarZona: async (serie, zona) => {
      await asignarZonaDolor(ctx, serie.id, zona);
      return {
        alternativa: await alternativaDe(base.db, perfil, serie, zona),
        zonaNoDeclarada: zona !== ZONA_OTRA && !zonasDeclaradas(perfil.zonasSensibles).includes(zona),
      };
    },
    alternativa: (serie) => alternativaDe(base.db, perfil, serie, serie.zonaDolor),
    // El aviso de consultar a un profesional sale de lo guardado: el bloqueo de la serie se escribe con ella (DES-D3-04).
    sugerirProfesional: async (serie) => (await base.db.bloqueos.get(serie.id)) !== undefined,
    fichaDe: async (posicion, ejercicio) => {
      const original = plan[posicion];
      const ahora = await ahoraEfectiva(base.db);
      const e = await conHistoria(base.db, await leerEntorno(base.db, ahora), [ejercicio.id]);
      const [ficha] = armarFichas(
        e,
        entorno,
        [
          {
            ejercicioId: ejercicio.id,
            posicion,
            series: original?.series ?? 3,
            repsMin: original?.repsMin ?? 8,
            repsMax: original?.repsMax ?? 12,
            descansoSeg: original?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG,
          },
        ],
        ahora,
        sesion.id,
      );
      if (ficha === undefined) throw new Error("ARGFIT-F5-FICHA");
      return ficha;
    },
    declararZona: alDeclarar,
    marcar: async (marcas) => {
      // Un tilde de calentamiento o de cierre 13 h después tampoco cae en la sesión de ayer (REQ-F5-04).
      if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
      await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
    },
    terminar: async () => {
      if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
      const series = await base.db.series.where("sesionId").equals(sesion.id).toArray();
      const r = resumirSesion(sesion.fotoPlan, series);
      // El historial se lee entero una sola vez (TASK-F5-22): lo de después sale de esto mismo.
      const antes = await leerAntes(base.db);
      const vigente = await leerRutinaVigente(base.db).catch(() => null);
      const semanaAntes = await semanaDeLaBarra(base.db, antes?.hechos ?? null, vigente);
      const terminada = await terminarSesion(
        ctx,
        sesion.id,
        Date.now(),
        r.completa ? "completa" : "incompleta",
        claves,
      );
      // El candado se suelta recién con el resumen listo (en el `finally`, también si las próximas cargas fallan): soltarlo
      // antes mostraba un instante el aviso de "otra pestaña" con "Terminar" desactivado.
      window.dispatchEvent(new Event(EVENTO_SESION_TERMINADA));
      // La sesión ya está cerrada: si lo que sigue falla, el resumen se muestra igual, sin las próximas cargas (o sin la XP).
      const despues = await hechosDespues(base.db, antes, terminada);
      const xp = xpDespues(antes, despues);
      const disco = discoDeLaSesion(semanaAntes, await semanaDeLaBarra(base.db, despues, vigente));
      const ids = [...new Set(series.filter((s) => !s.calentamiento).map((s) => s.ejercicioId))];
      const sinProximas = {
        ...r,
        cuenta: "series",
        nombres: Object.fromEntries([...ids, ...r.cortados].map((id) => [id, nombreDe(id) ?? "un ejercicio tuyo"])),
        proximas: [],
        ...xp,
        ...disco,
      } satisfies DatosResumen;
      try {
        // Próxima carga de cada ejercicio hecho, con el historial que ya incluye esta sesión.
        const ahora = await ahoraEfectiva(base.db);
        const e = await conHistoria(base.db, await leerEntorno(base.db, ahora), ids);
        const items = ids.map((id, posicion) => {
          const foto = sesion.fotoPlan.find((f) => f.ejercicioId === id);
          return {
            posicion,
            ejercicioId: id,
            series: foto?.series ?? 3,
            repsMin: foto?.repsMin ?? 8,
            repsMax: foto?.repsMax ?? 12,
            descansoSeg: DESCANSO_POR_DEFECTO_SEG,
          };
        });
        const fichas = armarFichas(e, entorno, items, ahora);
        // Marcas nuevas de hoy (DES-D4-21): el historial leído ya incluye esta sesión, que se compara con las anteriores.
        const marcas = ejerciciosConMarca(e.series, sesion.id);
        return {
          ...r,
          cuenta: "series",
          nombres: Object.fromEntries([...ids, ...r.cortados].map((id) => [id, nombreCorto(e, id)])),
          proximas: fichas.map((f) => ({
            ejercicioId: f.ejercicio.id,
            nombre: f.ejercicio.nombre,
            carga:
              f.sugerencia.carga === null
                ? "sin carga en kg"
                : `${cargaComoTexto(f.sugerencia.carga, perfil.unidades)} ${perfil.unidades}`,
            explicacion: f.sugerencia.explicacion,
          })),
          ...(marcas.length > 0 ? { marcas } : {}),
          ...xp,
          ...disco,
        } satisfies DatosResumen;
      } catch {
        return sinProximas;
      } finally {
        candado.soltar();
      }
    },
    seguirAqui: () => candado.seguirAqui(),
  };
}

function SesionEnCurso({
  base,
  entorno,
  vista,
  duena,
  candado,
  alAbandonada,
  alDeclarar,
}: {
  base: Base;
  entorno: Entorno;
  vista: Extract<Vista, { t: "sesion" }>;
  duena: boolean;
  candado: Candado;
  alAbandonada: (cerrada: Sesion) => void;
  alDeclarar: (zona: string) => Promise<void>;
}) {
  const { sesion, plan } = vista;
  const { perfil } = entorno;
  // Al volver a la pestaña, la misma revisión de abandono que al abrir (REQ-F5-04): pudo pasar la noche con la app abierta.
  useEffect(() => {
    let vivo = true;
    const alVolver = () => {
      if (document.visibilityState === "hidden") return;
      abandonoDe(base, candado, sesion.id).then(
        (cerrada) => vivo && cerrada !== null && alAbandonada(cerrada),
        () => undefined,
      );
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [base, candado, sesion.id, alAbandonada]);
  // Cuando la dueña es otra pestaña, lo que se ve es lo que ella va guardando.
  const vivas = useLiveQuery(() => base.db.series.where("sesionId").equals(sesion.id).toArray(), [base.db, sesion.id]);
  const datos: DatosSesion = useMemo(
    () => ({
      sesion,
      series: vivas ?? vista.series,
      fichas: vista.fichas,
      unidad: perfil.unidades,
      duena,
      bloques: vista.bloques,
      modoPrudente: modoPrudenteActivo(entorno.aptitudes),
      experiencia: perfil.experiencia,
      seriesAproximacion: perfil.seriesAproximacion === true,
      barraDiscos: barraYDiscos({ unidades: perfil.unidades, barraDiscos: perfil.barraDiscos }),
    }),
    [
      sesion,
      vivas,
      vista.series,
      vista.fichas,
      vista.bloques,
      perfil.unidades,
      perfil.experiencia,
      perfil.seriesAproximacion,
      perfil.barraDiscos,
      duena,
      entorno.aptitudes,
    ],
  );
  const servicios: ServiciosSesion = useMemo(
    () =>
      crearServiciosSesion({
        base,
        candado,
        entorno,
        sesion,
        plan,
        ejercicios: vista.ejercicios,
        bloques: vista.bloques,
        alDeclarar,
        alAbandonada,
      }),
    [base, candado, entorno, sesion, plan, alDeclarar, alAbandonada, vista.ejercicios, vista.bloques],
  );
  return <PantallaSesion datos={datos} servicios={servicios} />;
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión de movilidad y postura
// ---------------------------------------------------------------------------------------------------------------

export function MovilidadRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const variante = new URLSearchParams(useSearch()).get("v") === "1" ? 1 : 0;
  const candado = candadoDeLaPestana();
  const idNueva = useRef(`mov-${crypto.randomUUID()}`);
  const [listo, setListo] = useState<{
    sesion: Sesion;
    duena: boolean;
    nombres: Record<string, string>;
    cerradaSola: boolean;
  } | null>(null);
  // Si falla la revisión o el alta, se avisa con reintento en vez de dejar la pantalla en blanco.
  const [fallo, setFallo] = useState(false);
  const [intento, setIntento] = useState(0);
  // La movilidad que esta pestaña cerró por abandono sin recargar: se avisa como al abrir (REQ-F5-04).
  const cerradaAntes = useRef<Sesion | null>(null);
  // Tras un cierre por abandono con la pantalla abierta, la movilidad nueva se crea recién cuando la persona la pide.
  const crearAlAbrir = useRef(true);
  const [esperando, setEsperando] = useState(false);
  const perfil = estado.perfil;
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `intento` vuelve a abrir la sesión tras una falla
  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    (async () => {
      const ctx = contextoDe(base, candado);
      const recien = await revisarAbandonada(ctx, Date.now());
      const cerrada = recien ?? cerradaAntes.current;
      const abierta = await leerSesionEnCurso(base.db);
      if (abierta !== null && abierta.sesion.tipo === "fuerza") return irA("/sesion");
      // Abrir (o recargar) la pantalla con una movilidad vieja que se cierra por abandono no crea otra sola: se pide.
      if (recien !== null && recien.tipo === "movilidad" && abierta === null) {
        cerradaAntes.current = recien;
        crearAlAbrir.current = false;
      }
      const mia = await candado.tomar();
      let sesion = abierta?.sesion;
      if (sesion === undefined && !crearAlAbrir.current) {
        candado.soltar();
        if (vivo) setEsperando(true);
        return;
      }
      if (sesion === undefined) {
        const [tests, bloqueados] = [await leerTests(base.db), await leerBloqueados(base.db)];
        const pasos = armarSesionMovilidad(variante, perfil, tests, bloqueados).ejercicios;
        // [SUPUESTO] En la foto del plan, una sesión de movilidad guarda el tiempo de cada ejercicio en `repsMin` y `repsMax`.
        const fotoPlan = pasos.map((p) => ({
          ejercicioId: p.ejercicioId,
          series: 1,
          repsMin: p.segundos,
          repsMax: p.segundos,
        }));
        sesion = (
          await empezarSesion(ctx, {
            id: idNueva.current,
            tipo: "movilidad",
            ahora: Date.now(),
            versionRutinaId: null,
            diaDeRutina: null,
            fotoPlan,
            chequeoZonas: [],
          })
        ).sesion;
      }
      if (!vivo) return;
      cerradaAntes.current = null;
      setListo({ sesion, duena: mia, nombres: {}, cerradaSola: cerrada !== null });
    })().catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, [base, candado, perfil, puede, variante, irA, intento]);

  /** La movilidad pasó 12 h sin actividad y se cerró sola: se vuelve a abrir la pantalla, con el aviso. */
  const alAbandonada = useCallback(
    (cerrada: Sesion) => {
      cerradaAntes.current = cerrada;
      idNueva.current = `mov-${crypto.randomUUID()}`;
      crearAlAbrir.current = false;
      candado.soltar();
      setListo(null);
      setIntento((n) => n + 1);
    },
    [candado],
  );
  const abiertaId = listo?.sesion.id;
  // Al volver a la pestaña, la misma revisión de abandono que al abrir (REQ-F5-04), como en la de fuerza.
  useEffect(() => {
    if (abiertaId === undefined) return;
    let vivo = true;
    const alVolver = () => {
      if (document.visibilityState === "hidden") return;
      abandonoDe(base, candado, abiertaId).then(
        (cerrada) => vivo && cerrada !== null && alAbandonada(cerrada),
        () => undefined,
      );
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [base, candado, abiertaId, alAbandonada]);

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  if (fallo) {
    return (
      <ErrorAlAbrir
        alReintentar={() => {
          setFallo(false);
          setIntento((n) => n + 1);
        }}
      />
    );
  }
  if (esperando) {
    return (
      <main style={pantalla}>
        <h1>Movilidad y postura</h1>
        <p role="status">{AVISO_CERRADA_SOLA}</p>
        <button
          className="primario"
          type="button"
          style={{ ...boton, width: "100%" }}
          onClick={() => {
            if (crearAlAbrir.current) return; // un doble toque no abre dos sesiones
            crearAlAbrir.current = true;
            setEsperando(false);
            setIntento((n) => n + 1);
          }}
        >
          Empezar movilidad
        </button>
      </main>
    );
  }
  if (listo === null) return null;
  const { sesion } = listo;
  const pasos = sesion.fotoPlan.map((f, i) => ({
    clave: `${i}:${f.ejercicioId}`,
    ejercicioId: f.ejercicioId,
    nombre: nombreDe(f.ejercicioId) ?? "Ejercicio",
    segundos: f.repsMin,
  }));
  const ctx = contextoDe(base, candado);
  /** Antes de escribir, la misma revisión de abandono que al abrir: `true` si la sesión quedó cerrada. */
  const seCerroSola = async (): Promise<boolean> => {
    const cerrada = await abandonoDe(base, candado, sesion.id);
    if (cerrada === null) return false;
    alAbandonada(cerrada);
    return true;
  };
  return (
    <>
      {listo.cerradaSola && <p role="status">{AVISO_CERRADA_SOLA}</p>}
      {/* REQ-F1-18: arriba de la sesión, la nota de movilidad de las condiciones declaradas; informativa, no alerta. */}
      {notasDeCondiciones(perfil.condiciones, "movilidad").map((nota) => (
        <p key={nota} className="nota-condiciones" style={{ padding: "0 16px" }}>
          {nota}
        </p>
      ))}
      <Movilidad
        key={sesion.id}
        sesion={sesion}
        titulo="Movilidad y postura"
        pasos={pasos}
        duena={listo.duena}
        alSeguirAqui={async () => {
          const ok = await candado.seguirAqui();
          if (ok) setListo((l) => (l === null ? l : { ...l, duena: true }));
          return ok;
        }}
        servicios={{
          marcar: async (marcas) => {
            if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
            await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
          },
          terminar: async () => {
            if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
            const actual = (await base.db.sesiones.get(sesion.id)) ?? sesion;
            const r = resumirMarcas(pasos, actual.marcasHecho);
            const antes = await leerAntes(base.db);
            const terminada = await terminarSesion(ctx, sesion.id, Date.now(), r.completa ? "completa" : "incompleta");
            window.dispatchEvent(new Event(EVENTO_SESION_TERMINADA));
            try {
              const xp = xpDespues(antes, await hechosDespues(base.db, antes, terminada));
              return { ...r, cortados: [], cuenta: "ejercicios", nombres: {}, proximas: [], ...xp };
            } finally {
              candado.soltar();
            }
          },
        }}
      />
    </>
  );
}
