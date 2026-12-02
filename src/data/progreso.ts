// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F7-12 · REQ-F11-01 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-018 · TST-F5-017 · TST-F7-030 · TST-F7-031 · TST-F11-002 · TASK-F8-01 · TASK-F7-01 · TASK-F11-01
// Escrituras y lecturas del progreso (D2): lista de misiones de cada día, misiones cumplidas, y las marcas del festejo y de
// los logros avisados. Todo pasa por `escribir()`; XP, nivel, logros y racha no se guardan, se calculan (DES-D1-03).

import {
  cumplidasSolas,
  type EntradaMisiones,
  type HechosDelDia,
  maxChequeo,
  misionesDelDia,
  misionesDeSesion,
  reemplazarPorDescanso,
  zonaDeMision,
} from "../domain/misiones";
import type { Marca } from "../domain/personaje";
import { zonasDolorNoDeclaradas, zonasDolorVigentes } from "../domain/progresion/zonas";
import { sugerirRetest } from "../domain/retest";
import { terminarPausaAntes, validarPausa } from "../domain/semana";
import { diaLogico, horaEfectiva, sumarDias } from "../domain/tiempo";
import type { DiaLogico, Instante, Pausa } from "../domain/tipos";
import type { MisionCumplida } from "../domain/xp";
import type { ArgFitDb } from "./db";
import { leerMaxAhora } from "./db";
import { escribir } from "./escribir";
import { leerRutinaVigente } from "./rutinas";
import { leerRetestDescartado } from "./tests";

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
    chequeo: chequeoDeSesiones(delDia),
    retest: sugerirRetest(tests, descartado, ahoraEf),
  };
}

/** Las zonas con dolor reciente fuera de las declaradas (D38), para que M02 y M14 no las nombren. */
async function zonasConDolor(
  db: ArgFitDb,
  dia: DiaLogico,
  declaradas: readonly string[],
  ahora: Instante,
): Promise<string[]> {
  // Por el índice de las sesiones recientes y el de las series de cada una: no se recorren todas las series (DES-D1-06).
  const recientes = await db.sesiones.where("diaLogico").aboveOrEqual(sumarDias(dia, -14)).toArray();
  const series = (await Promise.all(recientes.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  return zonasDolorVigentes(zonasDolorNoDeclaradas(series, declaradas), ahora);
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
    let guardada = (await db.misionesDia.get(dia))?.misiones;
    if (guardada === undefined) {
      guardada = misionesDelDia(entrada);
      await db.misionesDia.put({ diaLogico: dia, misiones: guardada, guardadaEn: ahora });
    } else if (maxChequeo(entrada.chequeo) >= 7) {
      const cumplidas = hechas.map((m) => m.misionId);
      const nueva = reemplazarPorDescanso(guardada, cumplidas);
      if (nueva.join() !== guardada.join()) {
        guardada = nueva;
        await db.misionesDia.put({ diaLogico: dia, misiones: nueva, guardadaEn: ahora });
      }
    }
    const hechasIds = new Set(hechas.map((m) => m.misionId));
    const zona = zonaDeMision(
      entrada.tests,
      entrada.perfil.zonasSensibles,
      entrada.chequeo,
      await zonasConDolor(db, dia, entrada.perfil.zonasSensibles, ahora),
    );
    return { dia, misiones: guardada.map((id) => ({ id, cumplida: hechasIds.has(id) })), zona };
  });
}

/** Escribe una misión cumplida una sola vez (id `día:misión`): repetir no cambia nada ni suma XP otra vez (REQ-F8-02). */
async function cumplir(db: ArgFitDb, dia: DiaLogico, misionId: string, ahora: Instante): Promise<void> {
  const id = idDeMision(dia, misionId);
  if ((await db.misiones.get(id)) === undefined) {
    await db.misiones.put({ id, diaLogico: dia, misionId, hechaEn: ahora });
  }
}

/** Misión de 1 toque (caminar, respirar, postura): solo si está en la lista de hoy y es de 1 toque. */
export function marcarMision(db: ArgFitDb, generacion: number, misionId: string, ahora: Instante): Promise<boolean> {
  return diaDe(db, ahora).then((dia) =>
    escribir(db, tablasMisiones(db), { generacion, hechoEn: ahora }, async () => {
      const lista = (await db.misionesDia.get(dia))?.misiones ?? [];
      if (!lista.includes(misionId) || !SOLO_TOQUE.has(misionId)) return false;
      await cumplir(db, dia, misionId, ahora);
      return true;
    }),
  );
}
const SOLO_TOQUE = new Set(["M10", "M12", "M13", "M14", "M15", "M16"]);

/** Marca las misiones "solas" del día que ya cumple lo registrado. Se llama dentro de la transacción del hecho que la cumple. */
export async function cumplirSolasEn(
  db: ArgFitDb,
  dia: DiaLogico,
  ahora: Instante,
  claves?: HechosDelDia["claves"],
): Promise<string[]> {
  const lista = (await db.misionesDia.get(dia))?.misiones;
  if (lista === undefined) return [];
  const sesiones = await db.sesiones.where("diaLogico").equals(dia).toArray();
  const series = (await Promise.all(sesiones.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  const tests = await db.tests.toArray();
  const hechos: HechosDelDia = { sesiones, series, tests, ...(claves === undefined ? {} : { claves }) };
  const nuevas = cumplidasSolas(lista, dia, hechos);
  for (const m of nuevas) await cumplir(db, dia, m, ahora);
  return nuevas;
}

/** Igual que `cumplirSolasEn`, con su propia transacción (al abrir la pantalla: cubre el re-test y lo que quedó pendiente). */
export function cumplirSolas(db: ArgFitDb, generacion: number, ahora: Instante): Promise<string[]> {
  return diaDe(db, ahora).then((dia) =>
    escribir(db, tablasMisiones(db), { generacion, hechoEn: ahora }, () => cumplirSolasEn(db, dia, ahora)),
  );
}

/**
 * Borrar una sesión resta también las misiones que dependían de ella, salvo que otra sesión del mismo día todavía las
 * sostenga (D32, TST-F5-017). Se llama dentro de la transacción del borrado, con la sesión ya borrada.
 */
export async function quitarMisionesDeSesion(
  db: ArgFitDb,
  dia: DiaLogico,
  tipo: "fuerza" | "movilidad" | "postura",
): Promise<void> {
  const lista = (await db.misionesDia.get(dia))?.misiones ?? [];
  const candidatas = misionesDeSesion(tipo).filter((m) => lista.includes(m));
  if (candidatas.length === 0) return;
  const sesiones = await db.sesiones.where("diaLogico").equals(dia).toArray();
  const series = (await Promise.all(sesiones.map((s) => db.series.where("sesionId").equals(s.id).toArray()))).flat();
  // Si otra sesión del mismo día todavía las sostiene, se quedan; si no, se restan con la sesión.
  const sostiene = cumplidasSolas([tipo === "fuerza" ? "M01" : "M11"], dia, { sesiones, series, tests: [] });
  if (sostiene.length > 0) return;
  for (const m of candidatas) await db.misiones.delete(idDeMision(dia, m));
}

// ---------------------------------------------------------------------------------------------------------------
// Hechos para calcular XP, personaje, logros y evolución
// ---------------------------------------------------------------------------------------------------------------

export async function leerHechos(db: ArgFitDb) {
  const [sesiones, series, misiones, planes, pausas, puntajes, tests, maxAhora] = await Promise.all([
    db.sesiones.toArray(),
    db.series.toArray(),
    db.misiones.toArray(),
    db.plan.toArray(),
    db.pausas.toArray(),
    db.puntajesMedidos.toArray(),
    db.tests.toArray(),
    leerMaxAhora(db),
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
  };
}
export type Hechos = Awaited<ReturnType<typeof leerHechos>>;

// ---------------------------------------------------------------------------------------------------------------
// Festejo y logros avisados (meta.ultimoFestejado y meta.logrosAvisados)
// ---------------------------------------------------------------------------------------------------------------

export async function leerAvisos(db: ArgFitDb): Promise<{ ultimo: Marca | null; avisados: string[] }> {
  const u = (await db.meta.get("ultimoFestejado"))?.valor;
  const a = (await db.meta.get("logrosAvisados"))?.valor;
  const ultimo = typeof u === "object" && u !== null && typeof (u as Marca).nivel === "number" ? (u as Marca) : null;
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

/** Declara una pausa: la valida con la regla de dominio y la guarda (el mismo id escribe la misma fila). */
export function guardarPausa(
  db: ArgFitDb,
  generacion: number,
  p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta" | "motivo">,
  ahora: Instante,
): Promise<void> {
  return escribir(db, [db.pausas], { generacion }, async () => {
    const r = validarPausa(p, await db.pausas.toArray(), ahora);
    if (!r.ok) throw new ErrorPausa(r.motivo);
    await db.pausas.put({ ...p, terminoAntes: false });
  });
}

/** Terminar antes cierra la pausa al final de la semana actual; una que no empezó se cancela entera. */
export function terminarPausa(db: ArgFitDb, generacion: number, id: string, ahora: Instante): Promise<void> {
  return escribir(db, [db.pausas], { generacion }, async () => {
    const p = await db.pausas.get(id);
    if (p === undefined) return;
    const nueva = terminarPausaAntes(p, ahora);
    if (nueva === null) await db.pausas.delete(id);
    else await db.pausas.put(nueva);
  });
}
