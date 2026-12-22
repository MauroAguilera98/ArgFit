// REQ-F9-14 · TST-F9-055 · TST-F9-057 · TASK-D2-08
// REQ-F9-15 · TST-F9-069 · TASK-D2-10
// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F7-12 · REQ-F11-01 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-018 · TST-F5-017 · TST-F7-030 · TST-F7-031 · TST-F11-002 · TASK-F8-01 · TASK-F7-01 · TASK-F11-01 · REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13 · REQ-F8-11 · TST-F8-033 · TST-F8-034 · TST-F8-035 · TASK-F8-04 · TASK-D1-07
// REQ-F5-09 · TST-F5-104 · TASK-F5-22
// Escrituras y lecturas del progreso (D2): lista de misiones de cada día, misiones cumplidas, y las marcas del festejo y de
// los logros avisados. Todo pasa por `escribir()`; XP, nivel, logros y racha no se guardan, se calculan (DES-D1-03).

import { descargasDe, esSemanaDeDescarga, hayFuerzaEnSemana } from "../domain/descarga";
import {
  bloquesCumplidos,
  type ClavesBloques,
  cumplidasSolas,
  type EntradaMisiones,
  esIdBloque,
  type HechosDelDia,
  MISIONES_DE_DESCANSO,
  MISIONES_VISIBLES,
  maxChequeo,
  misionesDelDia,
  reemplazarPorDescanso,
  zonaDeMision,
} from "../domain/misiones";
import type { Marca } from "../domain/personaje";
import { hayCorteDolor } from "../domain/progresion/bajadas";
import { ZONA_OTRA, zonasDolorNoDeclaradas, zonasDolorVigentes } from "../domain/progresion/zonas";
import { sugerirRetest } from "../domain/retest";
import { esMotivoPausa, terminarPausaAntes, validarPausa } from "../domain/semana";
import { diaLogico, diasEntre, horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import type { DiaLogico, Instante, MisionesDia, Pausa, Sesion } from "../domain/tipos";
import type { MisionCumplida } from "../domain/xp";
import type { ArgFitDb } from "./db";
import { leerMaxAhora } from "./db";
import { escribir } from "./escribir";
import { leerRetestDescartado, leerRutinaVigente } from "./lecturas";

/** Tablas que leen o escriben las misiones del día (todo en una transacción). */
const tablasMisiones = (db: ArgFitDb) => [
  db.misionesDia,
  db.misiones,
  db.perfil,
  db.plan,
  db.versionesRutina,
  db.rutinas,
  db.pausas,
  db.tests,
  db.sesiones,
  db.series,
];

/** `zona:valor` de cada zona del chequeo (D2) → zona → dolor; si una zona repite, el mayor. */
export function chequeoDeSesiones(sesiones: readonly { chequeoZonas: string[] }[]): Record<string, number> {
  const salida: Record<string, number> = {};
  for (const s of sesiones) {
    for (const texto of s.chequeoZonas) {
      const [zona, valor] = texto.split(":");
      const n = Number(valor);
      if (zona === undefined || zona === "" || !Number.isFinite(n)) continue;
      salida[zona] = Math.max(salida[zona] ?? 0, n);
    }
  }
  return salida;
}

/**
 * Guarda el chequeo de zonas de un día en que se eligió "Descansar hoy" o la movilidad suave: no crea una sesión de fuerza
 * (REQ-F6-10, D41). Lo leen las misiones del día y la movilidad (`leerChequeoDeHoy`).
 */
export function guardarChequeoDescanso(
  db: ArgFitDb,
  generacion: number,
  chequeo: Readonly<Record<string, number>>,
  ahora: Instante,
): Promise<void> {
  return diaDe(db, ahora).then((dia) =>
    escribir(db, [db.meta], { generacion }, async () => {
      const previo = (await db.meta.get("chequeoDescanso"))?.valor as
        | { diaLogico?: string; chequeo?: Record<string, number> }
        | undefined;
      const mismoDia = previo?.diaLogico === dia ? (previo.chequeo ?? {}) : {};
      const unido: Record<string, number> = { ...mismoDia };
      for (const [z, v] of Object.entries(chequeo)) unido[z] = Math.max(unido[z] ?? 0, v);
      await db.meta.put({ clave: "chequeoDescanso", valor: { diaLogico: dia, chequeo: unido } });
    }),
  );
}

/** El chequeo de hoy: el de las sesiones del día más el de "Descansar hoy"; por zona, el dolor mayor. */
async function chequeoDelDia(db: ArgFitDb, dia: DiaLogico, sesiones: readonly { chequeoZonas: string[] }[]) {
  const salida = chequeoDeSesiones(sesiones);
  const guardado = (await db.meta.get("chequeoDescanso"))?.valor as
    | { diaLogico?: string; chequeo?: Record<string, number> }
    | undefined;
  if (guardado?.diaLogico === dia) {
    for (const [z, v] of Object.entries(guardado.chequeo ?? {})) {
      if (Number.isFinite(v)) salida[z] = Math.max(salida[z] ?? 0, v);
    }
  }
  return salida;
}

/** El chequeo de zonas ya hecho hoy (sesiones del día, "Descansar hoy" y movilidad suave): zona → dolor mayor. */
export async function leerChequeoDeHoy(db: ArgFitDb, ahora: Instante): Promise<Record<string, number>> {
  const dia = await diaDe(db, ahora);
  return chequeoDelDia(db, dia, await db.sesiones.where("diaLogico").equals(dia).toArray());
}

export const idDeMision = (dia: DiaLogico, misionId: string): string => `${dia}:${misionId}`;

/** El día lógico efectivo de `ahora` (el reloj atrasado no baja el día, DES-D3-01). */
async function diaDe(db: ArgFitDb, ahora: Instante): Promise<DiaLogico> {
  return diaLogico(horaEfectiva(ahora, await leerMaxAhora(db)));
}

/** Lo que hace falta para elegir las 3 misiones del día; null si todavía no hay perfil o plan. */
export async function leerEntradaMisiones(
  db: ArgFitDb,
  dia: DiaLogico,
  ahora: Instante,
): Promise<EntradaMisiones | null> {
  const [perfil, vigente, tests, pausas, delDia, descartado] = await Promise.all([
    db.perfil.get("yo"),
    leerRutinaVigente(db),
    db.tests.toArray(),
    db.pausas.toArray(),
    db.sesiones.where("diaLogico").equals(dia).toArray(),
    leerRetestDescartado(db),
  ]);
  if (perfil === undefined || vigente === null) return null;
  const ahoraEf = horaEfectiva(ahora, await leerMaxAhora(db));
  return {
    diaLogico: dia,
    plan: vigente.plan,
    perfil,
    tests,
    pausas,
    chequeo: await chequeoDelDia(db, dia, delDia),
    retest: sugerirRetest(tests, descartado, ahoraEf),
  };
}

/**
 * Las zonas con dolor reciente fuera de las declaradas (D38) y si hubo un dolor reciente sin zona ("otra" o sin dato), que
 * por prudencia veta todas las zonas de M02 y M14. Con la hora efectiva: el día 14 todavía cuenta, el 15 no.
 */
async function zonasConDolor(
  db: ArgFitDb,
  dia: DiaLogico,
  declaradas: readonly string[],
  ahoraEf: Instante,
): Promise<{ zonas: string[]; sinZona: boolean }> {
  // Por el índice de las sesiones recientes y el de las series de cada una: no se recorren todas las series (DES-D1-06).
  const recientes = await db.sesiones.where("diaLogico").aboveOrEqual(sumarDias(dia, -14)).toArray();
  const series = (await Promise.all(recientes.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  const hoy = diaLogico(ahoraEf);
  const vigente = (s: { confirmadaEn: Instante }) => diasEntre(diaLogico(s.confirmadaEn), hoy) <= 14;
  const sinZona = series.some(
    (s) => hayCorteDolor(s) && vigente(s) && (s.zonaDolor === null || s.zonaDolor === ZONA_OTRA),
  );
  return { zonas: zonasDolorVigentes(zonasDolorNoDeclaradas(series, declaradas), ahoraEf), sinZona };
}

export type MisionDelDia = { id: string; cumplida: boolean };
export type VistaMisiones = { dia: DiaLogico; misiones: MisionDelDia[]; zona: string | null };

/**
 * La lista del día: se guarda la primera vez que se abre la app ese día y no se recalcula (REQ-F8-01, TST-F8-003). Con un
 * chequeo de zonas de 7 o más reemplaza las que todavía no se cumplieron (DES-F8-02, paso 5). Sin plan no hay misiones.
 */
export async function asegurarMisionesDelDia(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
): Promise<VistaMisiones | null> {
  const dia = await diaDe(db, ahora);
  return escribir(db, tablasMisiones(db), { generacion }, async () => {
    const entrada = await leerEntradaMisiones(db, dia, ahora);
    if (entrada === null) return null;
    const hechas = await db.misiones.where("id").startsWith(`${dia}:`).toArray();
    const fila = await db.misionesDia.get(dia);
    // Las claves (del día y de cada sesión) que ya se guardaron con la fila del día se conservan al escribir la lista.
    const claves = clavesDeFila(fila);
    let guardada = fila?.misiones;
    // Una fila sin lista es la que dejaron los bloques con las misiones escondidas (DES-F8-03): la lista se elige igual.
    if (guardada === undefined || guardada.length === 0) {
      guardada = misionesDelDia(entrada);
      await db.misionesDia.put({ diaLogico: dia, misiones: guardada, guardadaEn: ahora, ...claves });
    } else if (maxChequeo(entrada.chequeo) >= 7) {
      const cumplidas = hechas.map((m) => m.misionId);
      const nueva = reemplazarPorDescanso(guardada, cumplidas);
      if (nueva.join() !== guardada.join()) {
        guardada = nueva;
        await db.misionesDia.put({ diaLogico: dia, misiones: nueva, guardadaEn: ahora, ...claves });
      }
    }
    const hechasIds = new Set(hechas.map((m) => m.misionId));
    const dolor = await zonasConDolor(
      db,
      dia,
      entrada.perfil.zonasSensibles,
      horaEfectiva(ahora, await leerMaxAhora(db)),
    );
    const zona = zonaDeMision(
      entrada.tests,
      entrada.perfil.zonasSensibles,
      entrada.chequeo,
      dolor.zonas,
      dolor.sinZona,
    );
    return { dia, misiones: guardada.map((id) => ({ id, cumplida: hechasIds.has(id) })), zona };
  });
}

/** Escribe una misión cumplida una sola vez (id `día:misión`): repetir no cambia nada ni suma XP otra vez (REQ-F8-02). */
async function cumplir(db: ArgFitDb, dia: DiaLogico, misionId: string, ahora: Instante): Promise<void> {
  const id = idDeMision(dia, misionId);
  if ((await db.misiones.get(id)) === undefined) {
    // Con la hora efectiva: atrasar el reloj no baja el instante del registro (DES-D3-01).
    await db.misiones.put({ id, diaLogico: dia, misionId, hechaEn: horaEfectiva(ahora, await leerMaxAhora(db)) });
  }
}

/**
 * Misión de 1 toque (caminar, respirar, postura): solo si está en la lista de hoy y es de 1 toque. Con las misiones
 * escondidas (D124) no se acepta ninguna (REQ-F8-11).
 */
export function marcarMision(db: ArgFitDb, generacion: number, misionId: string, ahora: Instante): Promise<boolean> {
  if (!MISIONES_VISIBLES) return Promise.resolve(false);
  return diaDe(db, ahora).then((dia) =>
    escribir(db, tablasMisiones(db), { generacion, hechoEn: ahora }, async () => {
      const lista = (await db.misionesDia.get(dia))?.misiones ?? [];
      if (!lista.includes(misionId) || !SOLO_TOQUE.has(misionId)) return false;
      // Con un chequeo de 7 o más solo valen las misiones de descanso: una de las otras (caminar) se rechaza (D41).
      const entrada = await leerEntradaMisiones(db, dia, ahora);
      if (
        entrada !== null &&
        maxChequeo(entrada.chequeo) >= 7 &&
        !(MISIONES_DE_DESCANSO as readonly string[]).includes(misionId)
      )
        return false;
      await cumplir(db, dia, misionId, ahora);
      return true;
    }),
  );
}
const SOLO_TOQUE = new Set(["M10", "M12", "M13", "M14", "M15", "M16"]);

/**
 * Marca las misiones "solas" del día que ya cumple lo registrado y, con las misiones escondidas, los bloques completos
 * (PAR-80, DES-F8-03). Se llama dentro de la transacción del hecho que la cumple. Con las misiones escondidas la fila del
 * día se crea aunque no haya lista, para guardar las claves de los bloques y poder reevaluarlos al editar o borrar (D32);
 * y no se cumple ninguna misión de una lista guardada antes del cambio: solo bloques (REQ-F8-11).
 */
export async function cumplirSolasEn(
  db: ArgFitDb,
  dia: DiaLogico,
  ahora: Instante,
  claves?: ClavesBloques,
  /** La sesión que se termina: sus claves se guardan aparte, para que cada bloque se mida con las de su sesión. */
  sesionId?: string,
): Promise<string[]> {
  let fila = await db.misionesDia.get(dia);
  if (fila === undefined && (MISIONES_VISIBLES || claves === undefined)) return [];
  // Las claves se guardan con la fila del día: sin ellas no se puede reevaluar M02, M03 ni los bloques al editar o borrar.
  if (claves !== undefined) {
    const delDia = {
      cal: [...claves.cal],
      cierre: [...claves.cierre],
      ...(claves.calma === undefined ? {} : { calma: [...claves.calma] }),
    };
    const previa = fila ?? { diaLogico: dia, misiones: [], guardadaEn: ahora };
    const porSesion =
      sesionId === undefined
        ? {}
        : {
            clavesPorSesion: {
              ...previa.clavesPorSesion,
              [sesionId]: { cal: [...claves.cal], cierre: [...claves.cierre], calma: [...(claves.calma ?? [])] },
            },
          };
    fila = { ...previa, claves: delDia, ...porSesion };
    await db.misionesDia.put(fila);
  }
  const lista = MISIONES_VISIBLES ? (fila?.misiones ?? []) : [];
  const sesiones = await db.sesiones.where("diaLogico").equals(dia).toArray();
  const series = (await Promise.all(sesiones.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  const tests = await db.tests.toArray();
  const hechos: HechosDelDia = { sesiones, series, tests, ...clavesDeFila(fila) };
  const nuevas = [...cumplidasSolas(lista, dia, hechos), ...(MISIONES_VISIBLES ? [] : bloquesCumplidos(dia, hechos))];
  for (const m of nuevas) await cumplir(db, dia, m, ahora);
  return nuevas;
}

/** Las claves guardadas en la fila del día, como entran en `HechosDelDia` (las del día para M02 y M03, y las de cada sesión). */
function clavesDeFila(fila: MisionesDia | undefined): Pick<MisionesDia, "claves" | "clavesPorSesion"> {
  return {
    ...(fila?.claves === undefined ? {} : { claves: fila.claves }),
    ...(fila?.clavesPorSesion === undefined ? {} : { clavesPorSesion: fila.clavesPorSesion }),
  };
}

/** Igual que `cumplirSolasEn`, con su propia transacción (al abrir la pantalla: cubre el re-test y lo que quedó pendiente). */
export function cumplirSolas(db: ArgFitDb, generacion: number, ahora: Instante): Promise<string[]> {
  return diaDe(db, ahora).then((dia) =>
    escribir(db, tablasMisiones(db), { generacion, hechoEn: ahora }, () => cumplirSolasEn(db, dia, ahora)),
  );
}

/**
 * Reevalúa las misiones que dan las sesiones (M01 a M04 y M11) y los bloques completos (DES-F8-03) de un día contra las
 * sesiones que quedan, con sus marcas, claves y RIR: la que ninguna sostiene se resta (D32, TST-F5-017). Se llama dentro
 * de la transacción de borrar o editar. Las misiones de 1 toque no dependen de una sesión y no se tocan.
 */
export async function reevaluarMisionesDelDia(db: ArgFitDb, dia: DiaLogico): Promise<void> {
  let fila = await db.misionesDia.get(dia);
  const bloques = (await db.misiones.where("id").startsWith(`${dia}:`).toArray())
    .map((m) => m.misionId)
    .filter(esIdBloque);
  if (fila === undefined && bloques.length === 0) return;
  const delaSesion = ["M01", "M02", "M03", "M04", "M11"].filter((m) => fila?.misiones.includes(m) === true);
  const sesiones = await db.sesiones.where("diaLogico").equals(dia).toArray();
  // Las claves de una sesión borrada salen de la fila: ya no sostienen ningún bloque.
  if (fila?.clavesPorSesion !== undefined) {
    const quedan = new Set(sesiones.map((s) => s.id));
    const entradas = Object.entries(fila.clavesPorSesion);
    if (entradas.some(([id]) => !quedan.has(id))) {
      fila = { ...fila, clavesPorSesion: Object.fromEntries(entradas.filter(([id]) => quedan.has(id))) };
      await db.misionesDia.put(fila);
    }
  }
  const series = (await Promise.all(sesiones.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  const hechos: HechosDelDia = { sesiones, series, tests: [], ...clavesDeFila(fila) };
  const siguen: string[] = [...cumplidasSolas(delaSesion, dia, hechos), ...bloquesCumplidos(dia, hechos)];
  for (const m of [...delaSesion, ...bloques]) if (!siguen.includes(m)) await db.misiones.delete(idDeMision(dia, m));
}

// ---------------------------------------------------------------------------------------------------------------
// Hechos para calcular XP, personaje, logros y evolución
// ---------------------------------------------------------------------------------------------------------------

export async function leerHechos(db: ArgFitDb) {
  const [sesiones, series, misiones, planes, pausas, puntajes, tests, maxAhora, descargas] = await Promise.all([
    db.sesiones.toArray(),
    db.series.toArray(),
    db.misiones.toArray(),
    db.plan.toArray(),
    db.pausas.toArray(),
    db.puntajesMedidos.toArray(),
    db.tests.toArray(),
    leerMaxAhora(db),
    leerDescargas(db),
  ]);
  return {
    sesiones,
    series,
    misiones: misiones.map((m): MisionCumplida => ({ id: m.id, diaLogico: m.diaLogico, instante: m.hechaEn })),
    planes,
    pausas,
    puntajes,
    tests,
    maxAhora,
    descargas,
  };
}
export type Hechos = Awaited<ReturnType<typeof leerHechos>>;

const porId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Los hechos de después de terminar una sesión, sin volver a leer todo (TASK-F5-22): parten de los leídos antes y cambian
 * solo lo que escribe `terminarSesion` (la sesión, las misiones de su día, los puntajes medidos y `meta.maxAhora`). Las
 * series, el plan, las pausas, los tests y las descargas no cambian al terminar. Quedan en el mismo orden que una lectura
 * nueva (por clave), así que `xpTotal` da exactamente lo mismo (TST-F5-104).
 */
export async function hechosTrasTerminar(db: ArgFitDb, antes: Hechos, terminada: Sesion): Promise<Hechos> {
  const prefijo = `${terminada.diaLogico}:`;
  const [delDia, puntajes, maxAhora] = await Promise.all([
    db.misiones.where("id").startsWith(prefijo).toArray(),
    db.puntajesMedidos.toArray(),
    leerMaxAhora(db),
  ]);
  const sesiones = antes.sesiones.some((s) => s.id === terminada.id)
    ? antes.sesiones.map((s) => (s.id === terminada.id ? terminada : s))
    : [...antes.sesiones, terminada].sort(porId);
  const misiones = [
    ...antes.misiones.filter((m) => !m.id.startsWith(prefijo)),
    ...delDia.map((m): MisionCumplida => ({ id: m.id, diaLogico: m.diaLogico, instante: m.hechaEn })),
  ].sort(porId);
  return { ...antes, sesiones, misiones, puntajes, maxAhora };
}

// ---------------------------------------------------------------------------------------------------------------
// Festejo y logros avisados (meta.ultimoFestejado y meta.logrosAvisados)
// ---------------------------------------------------------------------------------------------------------------

/**
 * La marca guardada en `meta.ultimoFestejado`, lista para comparar: un nivel numérico y sus rangos. La app siempre la escribe
 * con rangos y la importación descarta una sin rangos; `[SUPUESTO]` si igual hay una guardada sin rangos o con rangos que no
 * son un objeto (un dato dañado), se lee sin rangos festejados, sin romper (TASK-D2-08).
 */
function marcaGuardada(u: unknown): Marca | null {
  if (typeof u !== "object" || u === null || typeof (u as Marca).nivel !== "number") return null;
  const { nivel, rangos } = u as { nivel: number; rangos?: unknown };
  const sonRangos = typeof rangos === "object" && rangos !== null && !Array.isArray(rangos);
  return { nivel, rangos: sonRangos ? (rangos as Marca["rangos"]) : {} };
}

export async function leerAvisos(db: ArgFitDb): Promise<{ ultimo: Marca | null; avisados: string[] }> {
  const u = (await db.meta.get("ultimoFestejado"))?.valor;
  const a = (await db.meta.get("logrosAvisados"))?.valor;
  const ultimo = marcaGuardada(u);
  return { ultimo, avisados: Array.isArray(a) ? a.filter((x): x is string => typeof x === "string") : [] };
}

/** Cierra el aviso con 1 toque: la marca nueva nunca baja y los logros avisados se suman (no se sacan al borrar). */
export function cerrarAvisos(db: ArgFitDb, generacion: number, marca: Marca, logros: readonly string[]): Promise<void> {
  return escribir(db, [db.meta], { generacion }, async () => {
    const { avisados } = await leerAvisos(db);
    await db.meta.put({ clave: "ultimoFestejado", valor: marca });
    await db.meta.put({ clave: "logrosAvisados", valor: [...new Set([...avisados, ...logros])].sort() });
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Pausas (REQ-F8-06)
// ---------------------------------------------------------------------------------------------------------------

export class ErrorPausa extends Error {
  constructor(readonly motivo: string) {
    super("ARGFIT-F8-PAUSA");
    this.name = "ErrorPausa";
  }
}

export const MOTIVO_CAMBIO_DE_SEMANA = "Cambió la semana desde que abriste esta pantalla.";

/** Declara una pausa: la valida con la regla de dominio y la guarda (el mismo id escribe la misma fila). */
export function guardarPausa(
  db: ArgFitDb,
  generacion: number,
  p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta" | "motivo">,
  ahora: Instante,
): Promise<void> {
  // D146: el motivo es uno de los códigos (o "" sin motivo), nunca texto libre.
  if (!esMotivoPausa(p.motivo)) return Promise.reject(new RangeError("ARGFIT-F8-MOTIVO"));
  return escribir(db, [db.pausas], { generacion }, async () => {
    const r = validarPausa(p, await db.pausas.toArray(), ahora);
    if (!r.ok) throw new ErrorPausa(r.motivo);
    await db.pausas.put({ ...p, terminoAntes: false });
  });
}

/** Terminar una pausa la termina ya (D97, `terminarPausaAntes`): la semana actual deja de estar en pausa. */
export function terminarPausa(
  db: ArgFitDb,
  generacion: number,
  id: string,
  ahora: Instante,
  /** La semana que mostraba la pantalla cuando ofreció terminar o cancelar. */
  semanaVista?: DiaLogico,
): Promise<void> {
  return escribir(db, [db.pausas], { generacion }, async () => {
    // Si la semana cambió con la pantalla abierta, lo que se ofreció ya no vale (un "Cancelar" sin aviso podría sacar
    // de la pausa una semana que ya corre): no se toca nada y la pantalla se vuelve a dibujar.
    if (semanaVista !== undefined && semanaDe(ahora) !== semanaVista) throw new ErrorPausa(MOTIVO_CAMBIO_DE_SEMANA);
    const p = await db.pausas.get(id);
    if (p === undefined) return;
    const nueva = terminarPausaAntes(p, ahora);
    if (nueva === null) await db.pausas.delete(id);
    else await db.pausas.put(nueva);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Semana de descarga (REQ-F6-17, DES-D3-09): `meta.descargas`, lista de lunes. Solo la semana actual.
// ---------------------------------------------------------------------------------------------------------------

export class ErrorDescarga extends Error {
  constructor(readonly motivo: string) {
    super("ARGFIT-F6-DESCARGA");
    this.name = "ErrorDescarga";
  }
}

export const MOTIVO_DESCARGA_CON_SESION =
  "Ya entrenaste en esta semana de descarga: termina sola al cerrar la semana y después vuelven las series de tu rutina.";

/** Las semanas de descarga guardadas (lunes, sin repetir). Un dato roto se lee como ninguna. */
export async function leerDescargas(db: ArgFitDb): Promise<string[]> {
  return descargasDe((await db.meta.get("descargas"))?.valor);
}

/** Empieza la descarga en la semana actual (la de `ahora`, la hora efectiva). Empezarla dos veces no cambia nada. */
export function empezarDescarga(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
  /** La semana que mostraba la pantalla cuando la ofreció. */
  semanaVista?: DiaLogico,
): Promise<void> {
  return escribir(db, [db.meta], { generacion }, async () => {
    const semana = semanaDe(ahora);
    if (semanaVista !== undefined && semana !== semanaVista) throw new ErrorDescarga(MOTIVO_CAMBIO_DE_SEMANA);
    const actuales = descargasDe((await db.meta.get("descargas"))?.valor);
    if (esSemanaDeDescarga(semana, actuales)) return;
    await db.meta.put({ clave: "descargas", valor: [...actuales, semana].sort() });
  });
}

/** Las sesiones de fuerza de la semana `semana`, leídas por el índice del día lógico. */
async function hayFuerzaEnSemanaDe(db: ArgFitDb, semana: DiaLogico): Promise<boolean> {
  const sesiones = await db.sesiones.where("diaLogico").between(semana, sumarDias(semana, 6), true, true).toArray();
  return hayFuerzaEnSemana(sesiones, semana);
}

/** Cancela la descarga de la semana actual: la sesión vuelve a las series de la rutina. Una pasada no se toca. */
export function cancelarDescarga(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
  semanaVista?: DiaLogico,
): Promise<void> {
  return escribir(db, [db.meta, db.sesiones], { generacion }, async () => {
    const semana = semanaDe(ahora);
    if (semanaVista !== undefined && semana !== semanaVista) throw new ErrorDescarga(MOTIVO_CAMBIO_DE_SEMANA);
    const actuales = descargasDe((await db.meta.get("descargas"))?.valor);
    if (!esSemanaDeDescarga(semana, actuales)) return;
    if (await hayFuerzaEnSemanaDe(db, semana)) throw new ErrorDescarga(MOTIVO_DESCARGA_CON_SESION);
    await db.meta.put({ clave: "descargas", valor: actuales.filter((d) => d !== semana) });
  });
}
