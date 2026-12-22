// REQ-F5-30 · TST-F5-156 · TST-F5-157 · TASK-F5-32
// Lo que había en pantalla si la app se vuelve a cargar en medio de una sesión (DES-F5-12): el ejercicio a la vista y la
// serie a medio cargar, con su dolor. Va en `sessionStorage`, como el descanso en curso: no viaja en la exportación, "Borrar
// todo" lo limpia y se pierde al cerrar la pestaña. Las series confirmadas están en la base, nunca acá.
import type { ValoresSerie } from "./Serie";

export const CLAVE_A_MEDIAS = "argfit-serie-a-medias";

export type EnPantalla = { valores: ValoresSerie; dolor: number; punzante: boolean };
type Guardado = {
  sesionId: string;
  /** La posición del ejercicio a la vista. */
  posicion: number;
  /** La serie a medio cargar y de cuál es (`claveDeSerie`). */
  serie?: EnPantalla & { clave: string };
};

export const claveDeSerie = (posicion: number, ejercicioId: string, numero: number): string =>
  `${posicion}:${ejercicioId}:${numero}`;

/** Lo más largo que se escribe en un campo; más que eso no salió de esta pantalla. */
const MAX_TEXTO = 12;
const texto = (x: unknown): x is string => typeof x === "string" && x.length <= MAX_TEXTO;
const textoONada = (x: unknown): boolean => x === undefined || texto(x);

function serieValida(x: unknown): boolean {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  const v = s.valores as Record<string, unknown> | null | undefined;
  return (
    typeof s.clave === "string" &&
    typeof s.punzante === "boolean" &&
    Number.isInteger(s.dolor) &&
    (s.dolor as number) >= 0 &&
    (s.dolor as number) <= 10 &&
    typeof v === "object" &&
    v !== null &&
    texto(v.carga) &&
    texto(v.reps) &&
    texto(v.rir) &&
    textoONada(v.izq) &&
    textoONada(v.der)
  );
}

export function leerAMedias(sesionId: string): Guardado | null {
  try {
    const x: unknown = JSON.parse(sessionStorage.getItem(CLAVE_A_MEDIAS) ?? "null");
    if (typeof x !== "object" || x === null) return null;
    const g = x as Record<string, unknown>;
    if (g.sesionId !== sesionId || !Number.isInteger(g.posicion)) return null;
    const base = { sesionId, posicion: g.posicion as number };
    return serieValida(g.serie) ? { ...base, serie: g.serie as NonNullable<Guardado["serie"]> } : base;
  } catch {
    return null; // sin almacén o con otra cosa escrita: se empieza como siempre
  }
}

export function guardarAMedias(g: Guardado): void {
  try {
    sessionStorage.setItem(CLAVE_A_MEDIAS, JSON.stringify(g));
  } catch {
    // Nada que avisar: es una comodidad.
  }
}

export function borrarAMedias(): void {
  try {
    sessionStorage.removeItem(CLAVE_A_MEDIAS);
  } catch {
    // Nada que avisar.
  }
}
