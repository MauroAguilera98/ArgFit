// REQ-F2-20 · REQ-F6-02 · TST-F2-074 · TST-F2-075 · TST-F6-127 · TST-F6-129 · TASK-D3-19
// D143 (decisión de Mauro, 2026-12-16): los isométricos de sostén de la biblioteca pasan a medirse por segundos de acá en
// adelante, sin migrar lo guardado. Lo guardado antes de este cambio trae sus rangos en repeticiones: una rutina o una
// sesión se marca con las unidades del catálogo con que se guardó (`unidadesCatalogo`), y sin la marca es de antes.
import { CLASES } from "../catalogo/plantillas";
import type { Serie, Sesion, VersionRutina } from "./tipos";

/** Unidades del catálogo vigentes. 1 (o sin marca): las planchas por repeticiones. 2: por segundos (D143). */
export const UNIDADES_CATALOGO = 2;

/** Los ejercicios de la biblioteca que pasaron de repeticiones a segundos en las unidades 2 (D143, REQ-F2-20). */
export const PASARON_A_SEGUNDOS: ReadonlySet<string> = new Set(["EJ-058", "EJ-059", "EJ-195"]);

/**
 * El rango por defecto de un ejercicio por segundos: el de la clase C del plan (REQ-F4-01, 20 a 45 s,
 * `[SUPUESTO, lo decide Mauro]`). Lo toma una rutina guardada antes de D143 con una plancha en repeticiones.
 */
export const RANGO_SEGUNDOS_POR_DEFECTO: { readonly repsMin: number; readonly repsMax: number } = {
  repsMin: CLASES.C.repsMin,
  repsMax: CLASES.C.repsMax,
};

/** Unidades con que se guardó una fila: sin marca, o con una marca que no es un entero de 1 en adelante, las de antes (1). */
export const unidadesDe = (fila: { unidadesCatalogo?: number }): number =>
  typeof fila.unidadesCatalogo === "number" && Number.isInteger(fila.unidadesCatalogo) && fila.unidadesCatalogo >= 1
    ? fila.unidadesCatalogo
    : 1;

/**
 * Una versión de rutina en las unidades vigentes (D143): si se guardó antes (sin marca), cada ejercicio que pasó a segundos
 * toma el rango por defecto en segundos, con sus mismas series y su mismo descanso; el resto queda igual. La rutina
 * guardada no se toca: el cambio se ve al leerla (al próximo uso). Ya en las unidades vigentes, la misma versión.
 */
export function versionEnUnidadesVigentes(v: VersionRutina): VersionRutina {
  if (unidadesDe(v) >= UNIDADES_CATALOGO) return v;
  // Sin planchas no hay nada que poner al día: la misma versión, tal como se guardó.
  if (!v.dias.some((d) => d.ejercicios.some((e) => PASARON_A_SEGUNDOS.has(e.ejercicioId)))) return v;
  return {
    ...v,
    unidadesCatalogo: UNIDADES_CATALOGO,
    dias: v.dias.map((d) => ({
      ...d,
      ejercicios: d.ejercicios.map((e) =>
        PASARON_A_SEGUNDOS.has(e.ejercicioId) ? { ...e, ...RANGO_SEGUNDOS_POR_DEFECTO } : e,
      ),
    })),
  };
}

/**
 * Lo que una sesión dice de un ejercicio está en segundos (D143, REQ-F6-02): siempre, salvo un ejercicio que pasó a
 * segundos en una sesión guardada antes (sin marca), donde sus series son de repeticiones. `[SUPUESTO D143]` la opción que
 * sube menos: una sesión sin marca con alguna serie del ejercicio en segundos (la sesión en curso al actualizar la app) sí
 * cuenta en segundos, pero con el rango por defecto como objetivo (`fotoEnSegundos`), nunca con su foto en reps.
 */
export function sesionEnSegundosPara(
  sesion: Pick<Sesion, "unidadesCatalogo">,
  ejercicioId: string,
  seriesDelEjercicio: readonly Pick<Serie, "segundos">[],
): boolean {
  if (!PASARON_A_SEGUNDOS.has(ejercicioId) || unidadesDe(sesion) >= UNIDADES_CATALOGO) return true;
  return seriesDelEjercicio.some((s) => s.segundos !== null);
}

/**
 * D143 `[SUPUESTO D143]` (REQ-F6-02): la sesión es de transición para el ejercicio: se guardó antes del cambio (sin marca)
 * con un ejercicio que pasó a segundos. Su foto de ese ejercicio está en repeticiones y nunca es un objetivo en segundos;
 * tampoco deja subir el tope (la opción que sube menos: nunca deja una cota arriba del rango por defecto).
 */
export const deTransicion = (sesion: Pick<Sesion, "unidadesCatalogo">, ejercicioId: string): boolean =>
  PASARON_A_SEGUNDOS.has(ejercicioId) && unidadesDe(sesion) < UNIDADES_CATALOGO;

type ConFoto = Pick<Sesion, "fotoPlan" | "unidadesCatalogo"> & Partial<Pick<Sesion, "objetivosAlternativa">>;

/**
 * D143 `[SUPUESTO D143]` (REQ-F6-02): la sesión con los objetivos en segundos que valen. En una sesión de transición
 * (`deTransicion`), cada ejercicio que pasó a segundos toma en la foto el rango por defecto (20 a 45 s) con sus mismas
 * series, nunca las reps de la foto (50 a 90 no es "llegar a 90 s"), y su objetivo guardado como alternativa no pasa de ese
 * tope. La fila guardada no se toca. En cualquier otra sesión, la misma.
 */
export function fotoEnSegundos<S extends ConFoto>(sesion: S): S {
  if (unidadesDe(sesion) >= UNIDADES_CATALOGO) return sesion;
  const tocadas =
    sesion.fotoPlan.some((f) => PASARON_A_SEGUNDOS.has(f.ejercicioId)) ||
    (sesion.objetivosAlternativa ?? []).some((o) => PASARON_A_SEGUNDOS.has(o.ejercicioId));
  if (!tocadas) return sesion;
  const tope = RANGO_SEGUNDOS_POR_DEFECTO.repsMax;
  return {
    ...sesion,
    fotoPlan: sesion.fotoPlan.map((f) =>
      PASARON_A_SEGUNDOS.has(f.ejercicioId) ? { ...f, ...RANGO_SEGUNDOS_POR_DEFECTO } : f,
    ),
    ...(sesion.objetivosAlternativa === undefined
      ? {}
      : {
          objetivosAlternativa: sesion.objetivosAlternativa.map((o) => {
            if (!PASARON_A_SEGUNDOS.has(o.ejercicioId)) return o;
            const repsMax = Math.min(o.repsMax, tope);
            return { ...o, repsMin: Math.min(o.repsMin, repsMax), repsMax };
          }),
        }),
  };
}
