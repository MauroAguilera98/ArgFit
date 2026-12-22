// REQ-F2-20 · REQ-F6-02 · TST-F2-074 · TST-F2-075 · TST-F6-127 · TST-F6-129 · TASK-D3-19
// D143 (decisión de Mauro, 2026-12-16): los isométricos de sostén de la biblioteca pasan a medirse por segundos de acá en
// adelante, sin migrar lo guardado. Lo guardado antes de este cambio trae sus rangos en repeticiones: una rutina o una
// sesión se marca con las unidades del catálogo con que se guardó (`unidadesCatalogo`), y sin la marca es de antes.
import { EN_MINUTOS, RANGO_SEGUNDOS, type Rango, rangoPropio, seriesPropias } from "../catalogo/medida";
import { CLASES } from "../catalogo/plantillas";
import type { Serie, Sesion, VersionRutina } from "./tipos";

/**
 * Unidades del catálogo vigentes. 1 (o sin marca): las planchas por repeticiones. 2: las planchas por segundos (D143).
 * 3: el acondicionamiento en máquina por tiempo, y los paseos con rango en pasos (D154, TASK-D3-28).
 */
export const UNIDADES_CATALOGO = 3;

/** Los ejercicios de la biblioteca que pasaron de repeticiones a segundos, y en qué unidades (D143, D154). */
const A_SEGUNDOS: ReadonlyMap<string, number> = new Map([
  ...["EJ-058", "EJ-059", "EJ-195"].map((id) => [id, 2] as const),
  ...[...EN_MINUTOS].map((id) => [id, 3] as const),
]);
export const PASARON_A_SEGUNDOS: ReadonlySet<string> = new Set(A_SEGUNDOS.keys());

/** El rango por defecto de un sostén por segundos (20 a 45 s, decisión de Mauro en D143). */
export const RANGO_SEGUNDOS_POR_DEFECTO = RANGO_SEGUNDOS;

/** El rango por defecto de un ejercicio que pasó a segundos: el de los sostenes o el de los minutos. */
export const rangoAlPasar = (id: string): Rango => rangoPropio(id, true) ?? RANGO_SEGUNDOS;

/** Unidades con que se guardó una fila: sin marca, o con una marca que no es un entero de 1 en adelante, las de antes (1). */
export const unidadesDe = (fila: { unidadesCatalogo?: number }): number =>
  typeof fila.unidadesCatalogo === "number" && Number.isInteger(fila.unidadesCatalogo) && fila.unidadesCatalogo >= 1
    ? fila.unidadesCatalogo
    : 1;

/** La fila se guardó antes de que ese ejercicio pasara a segundos: ahí está en repeticiones. */
const enRepsEn = (fila: { unidadesCatalogo?: number }, id: string): boolean =>
  unidadesDe(fila) < (A_SEGUNDOS.get(id) ?? 0);

const mismoRango = (e: Rango, r: Rango) => e.repsMin === r.repsMin && e.repsMax === r.repsMax;
/** Lo que ponía la app al sumar cualquier ejercicio a mano, contara lo que contara. */
const AGREGADO_A_MANO: Rango = { repsMin: 8, repsMax: 12 };

/**
 * El rango de una fila guardada con unidades anteriores (D154): un ejercicio que pasó a segundos toma el suyo, y uno que
 * quedó con el rango por defecto de otra unidad (una plancha de 8 a 12 s, un dead bug de 20 a 45 repeticiones, un paseo de 8
 * a 12 pasos) toma el que corresponde. Un rango que la persona eligió queda como está.
 */
function alDia<E extends Rango & { ejercicioId: string; series: number }>(v: { unidadesCatalogo?: number }, e: E): E {
  const id = e.ejercicioId;
  if (!id.startsWith("EJ-")) return e; // los propios los midió la persona
  if (enRepsEn(v, id)) return { ...e, series: seriesPropias(id, e.series), ...rangoAlPasar(id) };
  const propio = rangoPropio(id, PASARON_A_SEGUNDOS.has(id));
  if (propio !== null) return mismoRango(e, AGREGADO_A_MANO) ? { ...e, ...propio } : e;
  return mismoRango(e, CLASES.C) ? { ...e, repsMin: CLASES.A.repsMin, repsMax: CLASES.A.repsMax } : e;
}

/**
 * Una versión de rutina en las unidades vigentes (D143, D154): si se guardó antes, cada ejercicio toma el rango de su unidad
 * (`alDia`), con su mismo descanso. La rutina guardada no se toca: el cambio se ve al leerla (al próximo uso). Ya en las
 * unidades vigentes, la misma versión.
 */
export function versionEnUnidadesVigentes(v: VersionRutina): VersionRutina {
  if (unidadesDe(v) >= UNIDADES_CATALOGO) return v;
  let cambio = false;
  const dias = v.dias.map((d) => ({
    ...d,
    ejercicios: d.ejercicios.map((e) => {
      const nuevo = alDia(v, e);
      if (nuevo !== e) cambio = true;
      return nuevo;
    }),
  }));
  // Sin nada que poner al día: la misma versión, tal como se guardó.
  return cambio ? { ...v, unidadesCatalogo: UNIDADES_CATALOGO, dias } : v;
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
  if (!enRepsEn(sesion, ejercicioId)) return true;
  return seriesDelEjercicio.some((s) => s.segundos !== null);
}

/**
 * D143 `[SUPUESTO D143]` (REQ-F6-02): la sesión es de transición para el ejercicio: se guardó antes del cambio (sin marca)
 * con un ejercicio que pasó a segundos. Su foto de ese ejercicio está en repeticiones y nunca es un objetivo en segundos;
 * tampoco deja subir el tope (la opción que sube menos: nunca deja una cota arriba del rango por defecto).
 */
export const deTransicion = (sesion: Pick<Sesion, "unidadesCatalogo">, ejercicioId: string): boolean =>
  enRepsEn(sesion, ejercicioId);

type ConFoto = Pick<Sesion, "fotoPlan" | "unidadesCatalogo"> & Partial<Pick<Sesion, "objetivosAlternativa">>;

/**
 * D143 `[SUPUESTO D143]` (REQ-F6-02): la sesión con los objetivos en segundos que valen. En una sesión de transición
 * (`deTransicion`), cada ejercicio que pasó a segundos toma en la foto el rango por defecto (20 a 45 s) con sus mismas
 * series, nunca las reps de la foto (50 a 90 no es "llegar a 90 s"), y su objetivo guardado como alternativa no pasa de ese
 * tope. La fila guardada no se toca. En cualquier otra sesión, la misma.
 */
export function fotoEnSegundos<S extends ConFoto>(sesion: S): S {
  if (unidadesDe(sesion) >= UNIDADES_CATALOGO) return sesion;
  const enReps = (x: { ejercicioId: string }) => enRepsEn(sesion, x.ejercicioId);
  if (!sesion.fotoPlan.some(enReps) && !(sesion.objetivosAlternativa ?? []).some(enReps)) return sesion;
  return {
    ...sesion,
    fotoPlan: sesion.fotoPlan.map((f) => (enReps(f) ? { ...f, ...rangoAlPasar(f.ejercicioId) } : f)),
    ...(sesion.objetivosAlternativa === undefined
      ? {}
      : {
          objetivosAlternativa: sesion.objetivosAlternativa.map((o) => {
            if (!enReps(o)) return o;
            const repsMax = Math.min(o.repsMax, rangoAlPasar(o.ejercicioId).repsMax);
            return { ...o, repsMin: Math.min(o.repsMin, repsMax), repsMax };
          }),
        }),
  };
}
