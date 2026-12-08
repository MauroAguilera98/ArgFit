// REQ-F9-13 · TST-F9-034 · TST-F9-035 · TST-F9-036 · TASK-F9-08 · DES-D2-09
// Planilla de series (DES-D2-09): un CSV para planillas en castellano (UTF-8 con BOM, `;`, coma decimal, `\r\n`), con una
// fila por serie de fuerza en el rango pedido. `armarPlanilla` es pura; `exportarPlanilla` lee en una transacción de solo
// lectura y entrega por el mismo camino que el respaldo. No escribe nada y no sale del dispositivo (REQ-F9-07).
import { nombreDe } from "../catalogo/biblioteca";
import { unoRmEstimado } from "../domain/evolucion";
import { kgTexto } from "../domain/progresion/topes";
import { diaLogico } from "../domain/tiempo";
import type {
  DiaLogico,
  EjercicioPropio,
  Instante,
  Rutina,
  Serie,
  Sesion,
  Unidad,
  VersionRutina,
} from "../domain/tipos";
import { etiquetaUnidad, mostrarCarga } from "../domain/unidades";
import type { ArgFitDb } from "./db";
import type { Entrega } from "./exportar";

export type DatosPlanilla = {
  sesiones: readonly Sesion[];
  series: readonly Serie[];
  versiones: readonly VersionRutina[];
  rutinas: readonly Rutina[];
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
};

/** `desde` y `hasta`: días lógicos incluidos; `null` = sin límite (vacío = todo). */
export type OpcionesPlanilla = { desde: DiaLogico | null; hasta: DiaLogico | null; conDolor: boolean };

export const TIPO_PLANILLA = "text/csv;charset=utf-8";

/** `argfit-planilla-AAAA-MM-DD.csv`, con el día lógico de hoy, como el respaldo. */
export const nombrePlanilla = (ahora: Instante): string => `argfit-planilla-${diaLogico(ahora)}.csv`;

/**
 * Una celda: si empieza con `=`, `+`, `-`, `@`, tabulación o retorno de carro lleva un apóstrofo adelante, para que la planilla no la tome como
 * fórmula; si tiene `;`, comillas o un salto de línea va entre comillas dobles, con las comillas duplicadas.
 */
export function celdaPlanilla(valor: string): string {
  const texto = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return /[;"\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

/** Número de serie y posición del ejercicio, sacados del id determinista `sesionId:posición:ejercicioId:número`. */
function partesDelId(id: string): { posicion: number; numero: number } {
  const partes = id.split(":");
  const numero = Number(partes[partes.length - 1]);
  const posicion = Number(partes[partes.length - 3]);
  return { posicion: Number.isFinite(posicion) ? posicion : 0, numero: Number.isFinite(numero) ? numero : 0 };
}

const numero = (n: number | null): string => (n === null ? "" : String(n));

/**
 * Arma la planilla: null si no hay series de fuerza en el rango (REQ-F9-13: no se entrega ningún archivo). Solo series
 * de trabajo de sesiones de fuerza `[SUPUESTO del REQ]`; las de calentamiento no entran, como en Evolución.
 */
export function armarPlanilla(
  datos: DatosPlanilla,
  { desde, hasta, conDolor, unidades }: OpcionesPlanilla & { unidades: Unidad },
): { texto: string; filas: number } | null {
  const sesiones = new Map(datos.sesiones.filter((s) => s.tipo === "fuerza").map((s) => [s.id, s]));
  const versiones = new Map(datos.versiones.map((v) => [v.id, v]));
  const rutinas = new Map(datos.rutinas.map((r) => [r.id, r]));
  const elegidas = datos.series
    .filter((s) => !s.calentamiento && sesiones.has(s.sesionId))
    .filter((s) => (desde === null || s.diaLogico >= desde) && (hasta === null || s.diaLogico <= hasta))
    .map((s) => ({ s, sesion: sesiones.get(s.sesionId) as Sesion, ...partesDelId(s.id) }));
  if (elegidas.length === 0) return null;
  // De la más vieja a la más nueva: día, inicio de la sesión, posición del ejercicio y número de serie.
  elegidas.sort(
    (a, b) =>
      (a.s.diaLogico < b.s.diaLogico ? -1 : a.s.diaLogico > b.s.diaLogico ? 1 : 0) ||
      a.sesion.inicio - b.sesion.inicio ||
      (a.sesion.id < b.sesion.id ? -1 : a.sesion.id > b.sesion.id ? 1 : 0) ||
      a.posicion - b.posicion ||
      a.numero - b.numero,
  );
  const encabezados = [
    "Fecha",
    "Rutina",
    "Día",
    "Ejercicio",
    "Serie",
    `Carga (${etiquetaUnidad(unidades)})`,
    "Reps",
    "Segundos",
    "RIR",
    "Descarga",
    "1RM estimado",
    ...(conDolor ? ["Dolor", "Zona"] : []),
  ];
  const filas = elegidas.map(({ s, sesion, numero: n }) => {
    const version = sesion.versionRutinaId === null ? undefined : versiones.get(sesion.versionRutinaId);
    const rutina = version === undefined ? undefined : rutinas.get(version.rutinaId);
    const dia = sesion.diaDeRutina === null ? undefined : version?.dias[sesion.diaDeRutina];
    const unoRm = unoRmEstimado(s, unidades);
    return [
      s.diaLogico,
      rutina?.nombre ?? "",
      dia?.nombre ?? "",
      nombreDe(s.ejercicioId, datos.propios) ?? s.ejercicioId,
      String(n),
      mostrarCarga(s, unidades),
      numero(s.reps),
      numero(s.segundos),
      numero(s.rir),
      sesion.descarga === true ? "sí" : "no",
      unoRm === null ? "" : kgTexto(unoRm),
      ...(conDolor ? [String(s.dolor), s.zonaDolor ?? ""] : []),
    ];
  });
  const lineas = [encabezados, ...filas].map((f) => `${f.map(celdaPlanilla).join(";")}\r\n`);
  return { texto: `﻿${lineas.join("")}`, filas: filas.length };
}

/** Lo que la planilla necesita de la base, en una sola transacción de solo lectura (foto consistente). */
export async function leerDatosPlanilla(db: ArgFitDb): Promise<DatosPlanilla & { unidades: Unidad }> {
  return db.transaction(
    "r",
    [db.sesiones, db.series, db.versionesRutina, db.rutinas, db.ejerciciosPropios, db.perfil],
    async () => {
      const [sesiones, series, versiones, rutinas, propios, perfil] = await Promise.all([
        db.sesiones.toArray(),
        db.series.toArray(),
        db.versionesRutina.toArray(),
        db.rutinas.toArray(),
        db.ejerciciosPropios.toArray(),
        db.perfil.get("yo"),
      ]);
      return { sesiones, series, versiones, rutinas, propios, unidades: perfil?.unidades ?? "kg" };
    },
  );
}

export type ResultadoPlanilla =
  | { estado: "hecha" | "cancelada"; nombre: string; filas: number }
  | { estado: "vacia"; nombre: null; filas: 0 };

/** Lee, arma y entrega. Sin series en el rango no llama a `entregar` (no se genera ningún archivo). */
export async function exportarPlanilla(
  db: ArgFitDb,
  opciones: OpcionesPlanilla,
  ahora: Instante,
  entregar: Entrega,
): Promise<ResultadoPlanilla> {
  const { unidades, ...datos } = await leerDatosPlanilla(db);
  const planilla = armarPlanilla(datos, { ...opciones, unidades });
  if (planilla === null) return { estado: "vacia", nombre: null, filas: 0 };
  const nombre = nombrePlanilla(ahora);
  const estado = await entregar({ nombre, texto: planilla.texto, tipo: TIPO_PLANILLA });
  return { estado, nombre, filas: planilla.filas };
}
