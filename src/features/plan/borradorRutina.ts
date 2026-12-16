// REQ-F4-37 · TST-F4-149 · TST-F4-150 · DES-F4-07 · TASK-D4-78
// Borrador de la rutina a medio armar (REQ-F4-37, DES-F4-07): lo que la persona armó en el creador sin guardar, para que
// no se pierda si sale de la pantalla o la app se vuelve a cargar. Va en `sessionStorage`, como el descanso en curso
// (DES-F5-02): no es parte de la base, no viaja en la exportación, "Borrar todo" lo limpia y se pierde al cerrar la
// pestaña. Hay un solo borrador; `clave` dice de qué rutina es (`nueva` o `editar:<rutinaId>:<versionId>`).
import type { DiaRutina } from "../../domain/rutinaPropia";

export const CLAVE_BORRADOR = "argfit-borrador-rutina";
/** Versión del formato guardado: uno de otra versión no se usa. */
const VERSION = 1;
/** Tope de días de un borrador: el creador no arma más de 6 (PAR-58). */
const MAX_DIAS = 6;
/** Tope de ejercicios por día, el mismo de `agregarEjercicio`. */
const MAX_EJERCICIOS = 30;

export type BorradorRutina = {
  clave: string;
  nombre: string;
  lugar: "gimnasio" | "casa";
  equipo: string[];
  refuerzo: boolean;
  divisionId: string | null;
  dias: DiaRutina[];
};

/** La clave de la rutina que se arma: la nueva, o la versión de la rutina que se edita (otra versión no la usa). */
export const claveBorrador = (editando?: { rutinaId: string; versionId: string }): string =>
  editando === undefined ? "nueva" : `editar:${editando.rutinaId}:${editando.versionId}`;

const esTexto = (x: unknown): x is string => typeof x === "string";
const esNumero = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

function ejercicioValido(x: unknown): boolean {
  if (typeof x !== "object" || x === null) return false;
  const e = x as Record<string, unknown>;
  return (
    esTexto(e.ejercicioId) &&
    esNumero(e.series) &&
    esNumero(e.repsMin) &&
    esNumero(e.repsMax) &&
    esNumero(e.descansoSeg)
  );
}

function diaValido(x: unknown): boolean {
  if (typeof x !== "object" || x === null) return false;
  const d = x as Record<string, unknown>;
  return (
    esTexto(d.nombre) &&
    Array.isArray(d.ejercicios) &&
    d.ejercicios.length <= MAX_EJERCICIOS &&
    d.ejercicios.every(ejercicioValido)
  );
}

function borradorValido(x: unknown): x is BorradorRutina & { v: number } {
  if (typeof x !== "object" || x === null) return false;
  const b = x as Record<string, unknown>;
  return (
    b.v === VERSION &&
    esTexto(b.clave) &&
    esTexto(b.nombre) &&
    (b.lugar === "gimnasio" || b.lugar === "casa") &&
    Array.isArray(b.equipo) &&
    b.equipo.every(esTexto) &&
    typeof b.refuerzo === "boolean" &&
    (b.divisionId === null || esTexto(b.divisionId)) &&
    Array.isArray(b.dias) &&
    b.dias.length <= MAX_DIAS &&
    b.dias.every(diaValido)
  );
}

// Sin almacenamiento (modo privado estricto, cuota llena) el creador anda igual: solo no conserva el borrador.
export function guardarBorrador(b: BorradorRutina): void {
  try {
    sessionStorage.setItem(CLAVE_BORRADOR, JSON.stringify({ v: VERSION, ...b }));
  } catch {
    // Nada que avisar: es una comodidad.
  }
}

/** Borra el borrador; con `clave`, solo si es el de esa rutina (así no se pierde el de otra). */
export function borrarBorrador(clave?: string): void {
  try {
    if (clave !== undefined && leerBorrador(clave) === null) return;
    sessionStorage.removeItem(CLAVE_BORRADOR);
  } catch {
    // Nada que avisar.
  }
}

/** El borrador de esa rutina, si lo hay y se puede leer; si no, `null` (uno ilegible o de otra rutina se ignora). */
export function leerBorrador(clave: string): BorradorRutina | null {
  let crudo: string | null = null;
  try {
    crudo = sessionStorage.getItem(CLAVE_BORRADOR);
  } catch {
    return null;
  }
  if (crudo === null) return null;
  let b: unknown;
  try {
    b = JSON.parse(crudo);
  } catch {
    return null;
  }
  if (!borradorValido(b) || b.clave !== clave) return null;
  return {
    clave: b.clave,
    nombre: b.nombre,
    lugar: b.lugar,
    equipo: [...b.equipo],
    refuerzo: b.refuerzo,
    divisionId: b.divisionId,
    dias: b.dias.map((d) => ({
      nombre: d.nombre,
      ejercicios: d.ejercicios.map((e) => ({
        ejercicioId: e.ejercicioId,
        series: e.series,
        repsMin: e.repsMin,
        repsMax: e.repsMax,
        descansoSeg: e.descansoSeg,
      })),
    })),
  };
}
