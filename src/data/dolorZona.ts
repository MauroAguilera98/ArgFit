// REQ-F6-05 · TST-F6-152 · TST-F6-155 · TASK-D3-22
// REQ-F6-05 · TST-F6-145 · TST-F6-146 · TST-F6-147 · TST-F6-148 · TST-F6-149 · TST-F6-150 · TASK-D3-21
// REQ-F6-05 · TST-F6-138 · TST-F6-140 · TST-F6-141 · TST-F6-142 · TASK-D3-20 · TASK-D3-21
// Dolor repetido por zona (D145, DES-D3-04): lo que se lee de la base para saber qué zonas evita la sesión del día (hasta
// desbloquear lo que bloqueó la seguidilla) y su recordatorio cada 7 días ("Pero que cada 7 dias avise"), que se marca
// visto con una fila de `confirmaciones` (sin esquema nuevo). Las reglas son funciones puras de `domain/progresion/dolor`.
import { zonasSinMovilidad } from "../domain/adaptarDia";
import { movilidadAEvitar } from "../domain/calentamiento";
import {
  CONFIRMACION_RECORDATORIO_DOLOR_ZONA,
  desbloqueosDe,
  marcaRecordatorio,
  type RecordatorioDolorZona,
  recordatoriosDolorZona,
  type SeguidillaZona,
  seguidillasPorZona,
  zonasDolorSinDesbloquear,
} from "../domain/progresion/dolor";
import { DIAS_ESTRICTOS_DOLOR_ZONA, zonaConocida } from "../domain/progresion/zonas";
import { diaLogico, sumarDias } from "../domain/tiempo";
import {
  type Bloqueo,
  type Confirmacion,
  type Desbloqueo,
  type DiaLogico,
  type Instante,
  ordenarSesiones,
  type Serie,
  type Sesion,
} from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { leerChequeoDeHoy } from "./progreso";
import { ahoraEfectiva } from "./tests";

const terminada = (x: Sesion) => x.estado === "completa" || x.estado === "incompleta";

/**
 * Las series de los últimos días con una zona de dolor anotada (D38), leídas por el índice de las sesiones recientes: de
 * ahí sale, sin guardar nada más, en qué zonas no declaradas dolió hace poco. Quedan unos días de más; el corte de 14 días
 * lo hace `zonasDolorVigentes`. D145: también las zonas del dolor repetido que la sesión del día evita (`repetidas`), que
 * rigen hasta desbloquear lo que bloqueó la seguidilla ("Hasta desbloquear", `zonasDolorSinDesbloquear`).
 */
export async function leerSeriesConZonaReciente(
  db: ArgFitDb,
  ahora: number,
  leyendo: Promise<readonly [readonly Bloqueo[], readonly Confirmacion[]]>,
): Promise<{
  conZona: Serie[];
  repetidas: string[];
  repetidasEnCurso: string[];
  /** Las `repetidas` que regían en ese instante: un desbloqueo posterior no cuenta (los bloques de una sesión no cambian). */
  repetidasEn: (instante: Instante) => string[];
}> {
  const { conZona, seguidillas, seguidillasEnCurso, bloqueos, desbloqueos } = await leerDolorPorZona(
    db,
    ahora,
    leyendo,
  );
  return {
    conZona,
    repetidas: zonasDolorSinDesbloquear(seguidillas, bloqueos, desbloqueos, ahora),
    repetidasEnCurso: zonasDolorSinDesbloquear(seguidillasEnCurso, bloqueos, desbloqueos, ahora),
    repetidasEn: (instante) =>
      zonasDolorSinDesbloquear(
        seguidillas,
        bloqueos,
        desbloqueos.filter((d) => d.fecha <= instante),
        ahora,
      ),
  };
}

/** Los ejercicios de movilidad y postura que hoy no se proponen porque mueven una zona que duele (REQ-F6-10, DES-D3-10). */
export async function leerMovilidadExcluida(db: ArgFitDb, ahora: Instante): Promise<string[]> {
  return movilidadAEvitar(await leerZonasConDolor(db, ahora));
}

/** Las zonas que duelen hoy: el chequeo del día, el dolor repetido sin desbloquear y el de los últimos 14 días. */
export async function leerZonasConDolor(db: ArgFitDb, ahora: Instante): Promise<string[]> {
  const [chequeo, { conZona, repetidas }] = await Promise.all([
    leerChequeoDeHoy(db, ahora),
    leerSeriesConZonaReciente(db, ahora, Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()] as const)),
  ]);
  return zonasSinMovilidad(conZona, repetidas, chequeo, ahora);
}

/**
 * D145, decisión de Mauro (2026-12-16: "También hoy"): la sesión en curso cuenta como terminada para armar las
 * seguidillas, así la zona que empieza a regir con una serie de hoy (la seguidilla se completa en esta sesión) también se
 * evita en lo que falta de hoy. Solo para eso: las demás reglas siguen mirando las sesiones terminadas.
 */
const enCursoComoTerminada = (x: Sesion): Sesion => (x.estado === "en curso" ? { ...x, estado: "incompleta" } : x);

/**
 * Lo que leen las dos (`leerSeriesConZonaReciente` y `leerRecordatoriosDolorZona`): las series con zona de estos días y
 * las seguidillas por zona que pueden seguir rigiendo, con los bloqueos y desbloqueos leídos.
 */
async function leerDolorPorZona(
  db: ArgFitDb,
  ahora: number,
  leyendo: Promise<readonly [readonly Bloqueo[], readonly Confirmacion[]]>,
): Promise<{
  conZona: Serie[];
  seguidillas: SeguidillaZona[];
  /** Las mismas con la sesión en curso como terminada (D145, "También hoy"). */
  seguidillasEnCurso: SeguidillaZona[];
  bloqueos: readonly Bloqueo[];
  desbloqueos: Desbloqueo[];
  confirmaciones: readonly Confirmacion[];
}> {
  const desde = sumarDias(diaLogico(ahora), -(DIAS_ESTRICTOS_DOLOR_ZONA + 2));
  const recientes = await db.sesiones.where("diaLogico").aboveOrEqual(desde).toArray();
  const series =
    recientes.length === 0
      ? []
      : await db.series
          .where("sesionId")
          .anyOf(recientes.map((x) => x.id))
          .toArray();
  // D145, "También hoy": la sesión en curso, como terminada, solo para las seguidillas de lo que falta de hoy.
  const conEnCurso = recientes.some((x) => x.estado === "en curso") ? recientes.map(enCursoComoTerminada) : recientes;
  // D145: la sesión terminada con series anterior a las de estos días, por si su par cae dentro de los 16 días. Solo hace
  // falta si la primera sesión terminada con series de estos días (contando la en curso) tuvo dolor de 4 o más con una
  // zona anotada.
  const primera = ordenarSesiones(conEnCurso).find((x) => terminada(x) && series.some((t) => t.sesionId === x.id));
  const conZonaAlta = (t: Serie) => t.sesionId === primera?.id && t.zonaDolor !== null && t.dolor >= 4;
  const anterior = series.some(conZonaAlta) ? await sesionAnteriorConSeries(db, desde) : null;
  const conAnterior = (lista: Sesion[]) => (anterior === null ? lista : [anterior.sesion, ...lista]);
  const todasLasSeries = anterior === null ? series : [...anterior.series, ...series];
  const seguidillas = seguidillasPorZona(conAnterior(recientes), todasLasSeries);
  const seguidillasEnCurso =
    conEnCurso === recientes ? [...seguidillas] : seguidillasPorZona(conAnterior(conEnCurso), todasLasSeries);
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
  const deBloqueos = await seguidillasDeBloqueos(db, pendientes);
  seguidillas.push(...deBloqueos);
  seguidillasEnCurso.push(...deBloqueos);
  return {
    conZona: series.filter((x) => x.zonaDolor !== null),
    seguidillas,
    seguidillasEnCurso,
    bloqueos,
    desbloqueos,
    confirmaciones,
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
    (t): t is Serie => t !== undefined && zonaConocida(t.zonaDolor) && t.dolor >= 4,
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

/**
 * D145, "Pero que cada 7 dias avise": los recordatorios de las zonas que la sesión del día evita por dolor repetido y que
 * tocan hoy (día 7, 14, 21… desde que se evitan, contados en días lógicos con la hora efectiva), sin los ya marcados
 * vistos para su marca.
 */
export async function leerRecordatoriosDolorZona(
  db: ArgFitDb,
  ahora: Instante = Date.now(),
): Promise<RecordatorioDolorZona[]> {
  const efectiva = await ahoraEfectiva(db, ahora);
  const leyendo = Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()] as const);
  const { seguidillas, bloqueos, desbloqueos, confirmaciones } = await leerDolorPorZona(db, efectiva, leyendo);
  const vistos = confirmaciones.filter((c) => c.tipo === CONFIRMACION_RECORDATORIO_DOLOR_ZONA);
  return recordatoriosDolorZona(seguidillas, bloqueos, desbloqueos, vistos, efectiva);
}

/**
 * "Entendido" en el recordatorio: su fila de `confirmaciones` (id determinista por zona y desde cuándo se evita) guarda la
 * hora efectiva de ahora, y nunca una más vieja que la ya guardada: con el reloj atrasado, lo visto no vuelve a aparecer.
 */
export async function marcarRecordatorioDolorZonaVisto(
  db: ArgFitDb,
  generacion: number,
  r: Pick<RecordatorioDolorZona, "id" | "zona" | "desde">,
  ahora: Instante,
): Promise<void> {
  if (!Number.isFinite(ahora) || r.id.trim() === "") throw new RangeError("ARGFIT-F6-RECORDATORIO");
  await escribir(db, [db.confirmaciones], { generacion, hechoEn: ahora }, async () => {
    const previa = await db.confirmaciones.get(r.id);
    const fecha = previa === undefined ? ahora : Math.max(previa.fecha, ahora);
    // Con la marca de ahora ya vista no se escribe nada.
    if (previa !== undefined && marcaRecordatorio(r.desde, previa.fecha) >= marcaRecordatorio(r.desde, ahora)) return;
    await db.confirmaciones.put({
      id: r.id,
      tipo: CONFIRMACION_RECORDATORIO_DOLOR_ZONA,
      ejercicioId: "",
      zona: r.zona,
      fecha,
    });
  });
}
