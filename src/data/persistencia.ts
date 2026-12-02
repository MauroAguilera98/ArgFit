// REQ-F9-04 · REQ-F9-05 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-05
// Que el navegador no borre los datos y recordatorio de exportar (DES-D2-06).
import type { Instante } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";

const DIA_MS = 86_400_000;
/** Recordatorio si pasaron 30 días o más desde la última exportación (o la primera sesión) `[SUPUESTO: 30 y 7 días]`. */
export const DIAS_PARA_RECORDAR = 30;
/** Un recordatorio descartado no vuelve por 7 días. */
export const DIAS_SIN_VOLVER = 7;

/**
 * `meta.persistencia`. `[SUPUESTO]` Forma `{ concedida, avisoVisto }`: DES-D2-06 dice "concedida o no"; el aviso "una vez"
 * (REQ-F9-04) necesita recordar que ya se mostró. Es del dispositivo: no se exporta ni se importa.
 */
export type EstadoPersistencia = { concedida: boolean; avisoVisto: boolean };

export async function leerPersistencia(db: ArgFitDb): Promise<EstadoPersistencia | null> {
  const v = (await db.meta.get("persistencia"))?.valor;
  if (typeof v !== "object" || v === null) return null;
  const { concedida, avisoVisto } = v as { concedida?: unknown; avisoVisto?: unknown };
  return typeof concedida === "boolean" ? { concedida, avisoVisto: avisoVisto === true } : null;
}

/**
 * Al terminar el inicio: pide `navigator.storage.persist()` una sola vez y guarda el resultado. Sin la API, o si falla,
 * queda como no concedida (algunos Safari no la tienen).
 */
export async function pedirPersistencia(
  db: ArgFitDb,
  generacion: number,
  almacenamiento: { persist: () => Promise<boolean> } | undefined,
): Promise<EstadoPersistencia> {
  const previo = await leerPersistencia(db);
  if (previo !== null) return previo;
  let concedida = false;
  try {
    concedida = almacenamiento === undefined ? false : (await almacenamiento.persist()) === true;
  } catch {
    concedida = false;
  }
  const estado: EstadoPersistencia = { concedida, avisoVisto: false };
  await escribir(db, [], { generacion }, async () => {
    await db.meta.put({ clave: "persistencia", valor: estado });
  });
  return estado;
}

/** El aviso del inicio se muestra una vez, y solo si el navegador no lo garantiza. "Mis datos" lo muestra siempre. */
export const debeAvisarPersistencia = (p: EstadoPersistencia | null): boolean =>
  p !== null && !p.concedida && !p.avisoVisto;

export async function marcarAvisoPersistenciaVisto(db: ArgFitDb, generacion: number): Promise<void> {
  await escribir(db, [], { generacion }, async () => {
    const actual = await leerPersistencia(db);
    await db.meta.put({ clave: "persistencia", valor: { concedida: actual?.concedida ?? false, avisoVisto: true } });
  });
}

export type DatosRecordatorio = {
  ultimaExportacion: Instante | null;
  primeraSesion: Instante | null;
  /** `meta.recordatorioExportarHasta`: hasta cuándo no se vuelve a mostrar. */
  recordatorioHasta: Instante | null;
};

/** ¿Mostrar el recordatorio al abrir la app? Sin exportación ni sesiones no hay nada que recordar. */
export function debeRecordarExportar(d: DatosRecordatorio, ahora: Instante): boolean {
  if (d.recordatorioHasta !== null && ahora < d.recordatorioHasta) return false;
  const desde = d.ultimaExportacion ?? d.primeraSesion;
  return desde !== null && ahora - desde >= DIAS_PARA_RECORDAR * DIA_MS;
}

const numeroOnulo = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function leerRecordatorio(db: ArgFitDb, ahora: Instante): Promise<boolean> {
  const [ultima, hasta, sesiones] = await Promise.all([
    db.meta.get("ultimaExportacion"),
    db.meta.get("recordatorioExportarHasta"),
    db.sesiones.toArray(),
  ]);
  const primera = sesiones.reduce<number | null>((m, s) => (m === null || s.inicio < m ? s.inicio : m), null);
  return debeRecordarExportar(
    {
      ultimaExportacion: numeroOnulo(ultima?.valor),
      primeraSesion: primera,
      recordatorioHasta: numeroOnulo(hasta?.valor),
    },
    ahora,
  );
}

/** Descartar con 1 toque: no vuelve por 7 días. */
export async function descartarRecordatorio(db: ArgFitDb, generacion: number, ahora: Instante): Promise<void> {
  await escribir(db, [], { generacion }, async () => {
    await db.meta.put({ clave: "recordatorioExportarHasta", valor: ahora + DIAS_SIN_VOLVER * DIA_MS });
  });
}
