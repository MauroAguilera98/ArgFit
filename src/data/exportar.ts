// REQ-F11-02 · REQ-F9-01 · REQ-F9-02 · TST-F11-003 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TASK-D2-04 · REQ-F9-11 · TST-F9-029 · TASK-F9-06 · REQ-F9-13 · TASK-F9-08
// Exportar todos los datos (DES-D2-04): una transacción de lectura sobre todas las tablas (foto consistente), un JSON
// documentado en `docs/formato-datos.md`, y `meta.ultimaExportacion` solo cuando la entrega salió bien.
import type Dexie from "dexie";
import { VERSION_APP } from "../config/version";
import { logros } from "../domain/logros";
import { diaLogico } from "../domain/tiempo";
import type {
  Atributo,
  Instante,
  MisionHecha,
  Pausa,
  Plan,
  PuntajeMedido,
  Serie,
  Sesion,
  TestFisico,
} from "../domain/tipos";
import { nivelDe, xpTotal } from "../domain/xp";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";
import { instantesDeHechos, prepararImportacion } from "./importar";
import { type ArchivoDatos, type DatosPorTabla, ESQUEMA_ACTUAL, leerTodoDinamico } from "./migraciones";

/**
 * `meta.persistencia` es del dispositivo, no de la persona: no viaja en el archivo (DES-D2-04). Tampoco
 * `posturaSinPelvis`: dice que las filas de puntajes de ESTE dispositivo ya se rehicieron sin la pelvis (D119); si
 * viajara, una versión anterior de la app la copiaría y el recálculo no correría nunca al actualizarse. Lo mismo
 * `puntajesAlDia` (D154).
 */
export const CLAVES_META_DEL_DISPOSITIVO: readonly string[] = ["persistencia", "posturaSinPelvis", "puntajesAlDia"];

/** Lo que `calculado` deja para leer el archivo a mano; al importar se ignora y se recalcula. */
export type Calculado = { xp: number; nivel: number; atributos: Partial<Record<Atributo, number>>; logros: string[] };
export type ArchivoExportado = ArchivoDatos & { calculado: Calculado };

/** `argfit-datos-e1-AAAA-MM-DD.json`: la versión del esquema y el día lógico en el nombre (REQ-F9-01). */
export const nombreDeArchivo = (ahora: Instante): string => `argfit-datos-e${ESQUEMA_ACTUAL}-${diaLogico(ahora)}.json`;

/** Lee todas las tablas en una sola transacción de solo lectura, sin `meta.persistencia`. Recorre `db.tables`. */
export async function leerDatosParaExportar(db: Dexie): Promise<DatosPorTabla> {
  const datos = await leerTodoDinamico(db);
  const meta = datos.meta;
  if (meta !== undefined) {
    datos.meta = meta.filter((f) => !CLAVES_META_DEL_DISPOSITIVO.includes((f as { clave?: string }).clave ?? ""));
  }
  return datos;
}

const lista = <T>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);

/** XP, nivel y puntajes actuales, calculados con las funciones de `domain/` desde los mismos datos que se exportan. */
export function calcularInformativo(datos: DatosPorTabla, ahora: Instante): Calculado {
  const maxAhora = lista<{ clave: string; valor: unknown }>(datos.meta).find((f) => f.clave === "maxAhora")?.valor;
  const hechos = {
    sesiones: lista<Sesion>(datos.sesiones),
    series: lista<Serie>(datos.series),
    misiones: lista<MisionHecha>(datos.misiones).map((m) => ({
      id: m.id,
      diaLogico: m.diaLogico,
      instante: m.hechaEn,
    })),
    planes: lista<Plan>(datos.plan),
    pausas: lista<Pausa>(datos.pausas),
    maxAhora: typeof maxAhora === "number" ? maxAhora : 0,
  };
  const xp = xpTotal(hechos, ahora).xp;
  const atributos: Partial<Record<Atributo, number>> = {};
  const puntajes = lista<PuntajeMedido>(datos.puntajesMedidos);
  const filas = [...puntajes].sort((a, b) => (a.diaLogico === b.diaLogico ? 0 : a.diaLogico < b.diaLogico ? -1 : 1));
  for (const f of filas) atributos[f.atributo] = f.puntaje;
  // Los logros se calculan con las mismas funciones de `domain/` (F11); al importar se ignoran y se recalculan.
  const ganados = logros({ ...hechos, tests: lista<TestFisico>(datos.tests), puntajes }, ahora).map((l) => l.id);
  return { xp, nivel: nivelDe(xp).nivel, atributos, logros: ganados };
}

/**
 * En el archivo, `meta.maxAhora` nunca queda por debajo del último hecho que trae (D93). Después de "Mi reloj estaba mal"
 * la app guarda una hora de referencia más baja que sus registros de fecha futura; si el archivo saliera así, importar lo
 * rechazaría por traer hechos futuros (D70). Si ningún hecho supera al `maxAhora` guardado, que es lo de siempre, devuelve
 * los mismos datos sin tocar. Filas con una forma vieja o rara no se miran: solo cuentan los instantes enteros.
 */
export function conMaxAhoraDeHechos(datos: DatosPorTabla): DatosPorTabla {
  const meta = lista<{ clave: string; valor: unknown }>(datos.meta);
  const guardado = meta.find((f) => f.clave === "maxAhora")?.valor;
  const actual = typeof guardado === "number" && Number.isFinite(guardado) ? guardado : 0;
  const tablas = { series: [], sesiones: [], tests: [], misiones: [], ...datos };
  let ultimo = actual;
  let hechos: { instante: number }[] = [];
  try {
    hechos = instantesDeHechos(tablas);
  } catch {
    // Una base a medio migrar puede traer filas que no son objetos: el respaldo sale igual, sin ajustar.
    return datos;
  }
  for (const h of hechos) {
    if (Number.isSafeInteger(h.instante) && h.instante > ultimo) ultimo = h.instante;
  }
  if (ultimo === actual) return datos;
  return {
    ...datos,
    meta: [...meta.filter((f) => f.clave !== "maxAhora"), { clave: "maxAhora", valor: ultimo }],
  };
}

/** Arma el archivo (función pura). `exportadoEn` va en ISO UTC. Lo informativo se calcula con la hora de referencia de la app. */
export function armarArchivo(datos: DatosPorTabla, ahora: Instante): ArchivoExportado {
  return {
    formato: "argfit",
    esquema: ESQUEMA_ACTUAL,
    exportadoEn: new Date(ahora).toISOString(),
    versionApp: VERSION_APP,
    datos: conMaxAhoraDeHechos(datos),
    calculado: calcularInformativo(datos, ahora),
  };
}

/** `tipo`: el tipo del archivo para entregarlo; sin él, JSON (el respaldo). La planilla usa CSV (REQ-F9-13). */
export type ArchivoListo = { nombre: string; texto: string; tipo?: string };

export async function construirArchivo(db: Dexie, ahora: Instante): Promise<ArchivoListo> {
  const datos = await leerDatosParaExportar(db);
  return { nombre: nombreDeArchivo(ahora), texto: JSON.stringify(armarArchivo(datos, ahora)) };
}

/** `hecha` solo cuando la descarga arrancó o el share se resolvió bien; `cancelada` si la persona canceló. */
export type Entrega = (archivo: ArchivoListo) => Promise<"hecha" | "cancelada">;

/** `restaurable`: la app puede importar ese mismo archivo hoy (REQ-F9-01, D154). */
export type ResultadoExportar = {
  estado: "hecha" | "cancelada";
  nombre: string;
  bytes: number;
  restaurable: boolean;
};

/** Pasa el archivo recién armado por la misma validación que al importar: mejor saberlo hoy que el día que haga falta. */
export function sePuedeRestaurar(texto: string, ahora: Instante): boolean {
  try {
    prepararImportacion(texto, { ahora });
    return true;
  } catch {
    return false;
  }
}

/**
 * Exporta: arma el archivo, lo entrega y, solo si la entrega salió bien, escribe `meta.ultimaExportacion`.
 * El aviso de datos de salud lo muestra la pantalla antes de llamar acá: cancelar el aviso no llega a esta función.
 */
export async function exportarDatos(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
  entregar: Entrega,
): Promise<ResultadoExportar> {
  const archivo = await construirArchivo(db, ahora);
  // Primero se entrega: compartir necesita el toque reciente, y revisar un archivo grande tarda.
  const estado = await entregar(archivo);
  const restaurable = estado === "cancelada" || sePuedeRestaurar(archivo.texto, ahora);
  // Un archivo que no se puede restaurar no cuenta como copia hecha: el recordatorio de exportar sigue.
  if (estado === "hecha" && restaurable) {
    try {
      await escribir(db, [], { generacion }, async () => {
        await db.meta.put({ clave: "ultimaExportacion", valor: ahora });
      });
    } catch {
      // El archivo ya salió: anotar la fecha es un detalle. Reportar un error acá le haría repetir una exportación buena.
    }
  }
  return { estado, nombre: archivo.nombre, bytes: new TextEncoder().encode(archivo.texto).length, restaurable };
}

/** Entrega en el navegador: `navigator.share` con el archivo si se puede; si no, una descarga. */
export const entregarArchivo: Entrega = async ({ nombre, texto, tipo }) => {
  const archivo = new File([texto], nombre, { type: tipo ?? "application/json" });
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [archivo] })
  ) {
    try {
      await navigator.share({ files: [archivo], title: nombre });
      return "hecha";
    } catch (e) {
      if ((e as { name?: string }).name === "AbortError") return "cancelada";
      // Falló por otra razón: se intenta la descarga.
    }
  }
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "hecha";
};

/**
 * Exportar la base tal como está cuando la migración falló (REQ-F9-06): se abre en modo dinámico (sin versiones) y se escribe
 * el archivo con el esquema que tenga en disco, sin `calculado` (las filas pueden tener la forma de una versión vieja).
 */
export async function exportarRespaldo(
  respaldo: Dexie,
  ahora: Instante,
  entregar: Entrega,
): Promise<"hecha" | "cancelada"> {
  const datos = await leerDatosParaExportar(respaldo);
  const esquema = lista<{ clave: string; valor: unknown }>(datos.meta).find((f) => f.clave === "esquema")?.valor;
  const archivo = {
    formato: "argfit",
    esquema: typeof esquema === "number" ? esquema : ESQUEMA_ACTUAL,
    exportadoEn: new Date(ahora).toISOString(),
    versionApp: VERSION_APP,
    // También acá: es el respaldo que más importa, y tiene que poder importarse después de "Mi reloj estaba mal" (D93).
    datos: conMaxAhoraDeHechos(datos),
  };
  return entregar({ nombre: nombreDeArchivo(ahora), texto: JSON.stringify(archivo) });
}
