// REQ-F9-04 · REQ-F9-05 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-05
// REQ-F9-04 · TST-F9-064 · TST-F9-065 · TST-F9-066 · TASK-D2-09 · DES-D2-06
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
 * `meta.persistencia`. `[SUPUESTO]` Forma `{ concedida, avisoVisto, pedidoEn }`: DES-D2-06 dice "concedida o no"; el aviso
 * "una vez" (REQ-F9-04) necesita recordar que ya se mostró, y volver a pedirlo cada 24 h, cuándo se pidió por última vez
 * (`pedidoEn`, ausente en lo guardado antes de TASK-D2-09). Es del dispositivo: no se exporta ni se importa.
 */
export type EstadoPersistencia = { concedida: boolean; avisoVisto: boolean; pedidoEn?: Instante };

/** Lo que la app usa de `navigator.storage`: `persisted()` no existe en todos los navegadores. */
export type AlmacenamientoNavegador = { persist: () => Promise<boolean>; persisted?: () => Promise<boolean> };

/** Al abrir la app, un pedido no concedido se repite a lo sumo una vez cada 24 h `[SUPUESTO]` (REQ-F9-04). */
export const HORAS_ENTRE_PEDIDOS = 24;
const HORA_MS = 3_600_000;

/** `"abrir"`: al abrir la app con el inicio completo. `"sesion"`: al terminar una sesión de fuerza o de movilidad. */
export type MomentoPedido = "abrir" | "sesion";

export async function leerPersistencia(db: ArgFitDb): Promise<EstadoPersistencia | null> {
  const v = (await db.meta.get("persistencia"))?.valor;
  if (typeof v !== "object" || v === null) return null;
  const { concedida, avisoVisto, pedidoEn } = v as { concedida?: unknown; avisoVisto?: unknown; pedidoEn?: unknown };
  if (typeof concedida !== "boolean") return null;
  const estado: EstadoPersistencia = { concedida, avisoVisto: avisoVisto === true };
  return typeof pedidoEn === "number" && Number.isFinite(pedidoEn) ? { ...estado, pedidoEn } : estado;
}

/** `navigator.storage` si existe (algunos Safari y los contextos no seguros no lo tienen). */
export const almacenamientoDelNavegador = (): AlmacenamientoNavegador | undefined =>
  typeof navigator === "undefined" || navigator.storage === undefined ? undefined : navigator.storage;

const pedir = async (almacenamiento: AlmacenamientoNavegador | undefined): Promise<boolean> => {
  try {
    return almacenamiento === undefined ? false : (await almacenamiento.persist()) === true;
  } catch {
    return false;
  }
};

/** `true` o `false` si el navegador lo dice; `null` si no hay forma de saberlo (sin `persisted()`, o si falla). */
const sigueConcedida = async (almacenamiento: AlmacenamientoNavegador | undefined): Promise<boolean | null> => {
  if (typeof almacenamiento?.persisted !== "function") return null;
  try {
    return (await almacenamiento.persisted()) === true;
  } catch {
    return null;
  }
};

/**
 * Pide `navigator.storage.persist()` y guarda el resultado (REQ-F9-04, DES-D2-06). La primera vez, al terminar el inicio.
 * Después lo vuelve a pedir si no se concedió: al abrir la app, si pasaron 24 h o más desde el último pedido (o el reloj
 * quedó antes), y al terminar una sesión, siempre. Si se concedió y `persisted()` dice que ya no, lo pide en el momento.
 * Un pedido nuevo conserva `avisoVisto` (el aviso del inicio no se repite) y guarda su hora en `pedidoEn`. Sin la API, o si falla, queda como no concedida
 * (algunos Safari no la tienen); sin la API no se vuelve a escribir nada.
 */
export async function pedirPersistencia(
  db: ArgFitDb,
  generacion: number,
  almacenamiento: AlmacenamientoNavegador | undefined,
  ahora: Instante = Date.now(),
  momento: MomentoPedido = "abrir",
): Promise<EstadoPersistencia> {
  const previo = await leerPersistencia(db);
  if (previo !== null) {
    if (previo.concedida) {
      // Concedida: solo se vuelve a pedir si el navegador dice que se perdió.
      if ((await sigueConcedida(almacenamiento)) !== false) return previo;
    } else {
      if (almacenamiento === undefined) return previo;
      const desde = previo.pedidoEn;
      const reciente = desde !== undefined && ahora >= desde && ahora - desde < HORAS_ENTRE_PEDIDOS * HORA_MS;
      if (momento === "abrir" && reciente) return previo;
    }
  }
  // El primer pedido (al terminar el inicio) no guarda la hora, como lo guardado antes de TASK-D2-09: si se negó, la
  // próxima apertura lo repite una vez y desde ahí cuentan las 24 h.
  const concedida = await pedir(almacenamiento);
  const estado: EstadoPersistencia =
    previo === null ? { concedida, avisoVisto: false } : { concedida, avisoVisto: previo.avisoVisto, pedidoEn: ahora };
  await escribir(db, [], { generacion }, async () => {
    await db.meta.put({ clave: "persistencia", valor: estado });
  });
  return estado;
}

/**
 * Al terminar una sesión de fuerza o de movilidad (REQ-F9-04): vuelve a pedirlo sin esperar el resultado. Nunca falla: el
 * cierre de la sesión no depende de esto.
 */
export function pedirPersistenciaAlTerminar(db: ArgFitDb, generacion: number): void {
  void pedirPersistencia(db, generacion, almacenamientoDelNavegador(), Date.now(), "sesion").catch(() => undefined);
}

/** El aviso del inicio se muestra una vez, y solo si el navegador no lo garantiza. "Mis datos" lo muestra siempre. */
export const debeAvisarPersistencia = (p: EstadoPersistencia | null): boolean =>
  p !== null && !p.concedida && !p.avisoVisto;

export async function marcarAvisoPersistenciaVisto(db: ArgFitDb, generacion: number): Promise<void> {
  await escribir(db, [], { generacion }, async () => {
    const actual = await leerPersistencia(db);
    const pedidoEn = actual?.pedidoEn;
    await db.meta.put({
      clave: "persistencia",
      valor: {
        concedida: actual?.concedida ?? false,
        avisoVisto: true,
        ...(pedidoEn === undefined ? {} : { pedidoEn }),
      },
    });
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
