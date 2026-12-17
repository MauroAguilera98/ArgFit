// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TST-F10-048 · TST-F10-049 · TASK-D2-07
// REQ-F7-09 · TST-F7-057 · TASK-F7-07
// Una sola capa de proyecciones (DES-D1-07): cada una dice si se calcula de los hechos en memoria o vive materializada en
// una tabla, de qué tablas depende y cómo se calcula. Las calculadas se guardan en memoria por lectura de hechos y por día
// de la hora efectiva: una lectura nueva sale con cada escritura que la toca y con cada generación (borrar todo, importar,
// `lecturaHechos.ts`), y `ahora` solo cuenta por el día lógico de `máx(ahora, maxAhora)` (semana en curso de la XP y los
// logros, revalidación de los rangos). Así XP, personaje y logros se calculan una vez por cambio y no por pantalla ni por
// dibujo. A una materializada la reescribe la misma transacción que cambia sus hechos.
import { type FilaLogro, filasDeLogros, type LogroGanado, logros } from "../domain/logros";
import { type Personaje, personajeDe } from "../domain/personaje";
import { diaLogico, horaEfectiva } from "../domain/tiempo";
import type { DiaLogico, Instante, NombreTabla, PuntajeMedido } from "../domain/tipos";
import { type ResultadoXp, xpTotal } from "../domain/xp";
import type { Hechos } from "./progreso";

export type Proyeccion<T> = {
  readonly nombre: string;
  /**
   * `calculada`: no se guarda; se recalcula de los hechos leídos, y la caché de lectura la invalida al escribir en una de
   * sus tablas. `materializada`: es una foto de un momento (P4) guardada en una tabla; la reescribe, del día tocado en
   * adelante, la transacción que cambia sus hechos, y `calcular` solo la toma de lo leído.
   */
  readonly modo: "calculada" | "materializada";
  /** Tablas de las que sale. Tienen que estar entre las que vigila la caché (lo controla un test). */
  readonly depende: readonly NombreTabla[];
  /** Quién la invalida, en palabras (para la política de DES-D1-03). */
  readonly invalida: string;
  calcular(hechos: Hechos, ahora: Instante): T;
};

const POR_LECTURA =
  "Una lectura nueva de hechos (DES-D1-07: al escribir en una de sus tablas o cambiar la generación) o un día lógico nuevo de la hora efectiva.";

/** El día que cuenta de `ahora` para lo calculado: el día lógico de la hora efectiva (DES-D2-07). */
export const diaDeCalculo = (h: Pick<Hechos, "maxAhora">, ahora: Instante): DiaLogico =>
  diaLogico(horaEfectiva(ahora, h.maxAhora));

/**
 * Envuelve un cálculo puro para que, con los mismos hechos (el mismo objeto leído) y el mismo día de cálculo, devuelva lo
 * ya calculado. Los hechos leídos no se modifican nunca: un cambio trae otro objeto.
 */
function enMemoria<T>(calcular: (h: Hechos, ahora: Instante) => T): (h: Hechos, ahora: Instante) => T {
  const guardado = new WeakMap<Hechos, { dia: DiaLogico; valor: T }>();
  return (h, ahora) => {
    const dia = diaDeCalculo(h, ahora);
    const previo = guardado.get(h);
    if (previo !== undefined && previo.dia === dia) return previo.valor;
    const valor = calcular(h, ahora);
    guardado.set(h, { dia, valor });
    return valor;
  };
}

/** XP y su explicación (DES-D3-01): depende de `ahora` por la semana en curso de la misión semanal, así que no se guarda. */
export const XP: Proyeccion<ResultadoXp> = {
  nombre: "xp",
  modo: "calculada",
  depende: ["sesiones", "series", "misiones", "plan", "pausas", "meta"],
  invalida: POR_LECTURA,
  calcular: enMemoria((h, ahora) => xpTotal(h, ahora)),
};

/** Nivel, XP del nivel y atributos con su rango mostrado (que sale de los puntajes medidos). Usa la XP ya calculada. */
export const PERSONAJE: Proyeccion<Personaje> = {
  nombre: "personaje",
  modo: "calculada",
  depende: [...XP.depende, "puntajesMedidos", "tests"],
  invalida: POR_LECTURA,
  calcular: enMemoria((h, ahora) => personajeDe(h, ahora, XP.calcular(h, ahora))),
};

/** Logros ganados (F11). Usa la XP ya calculada. */
export const LOGROS: Proyeccion<LogroGanado[]> = {
  nombre: "logros",
  modo: "calculada",
  depende: [...XP.depende, "tests", "puntajesMedidos"],
  invalida: POR_LECTURA,
  calcular: enMemoria((h, ahora) => logros(h, ahora, XP.calcular(h, ahora))),
};

/** Las filas de la pantalla de logros (REQ-F11-04), con la XP y los logros ya calculados. */
export const FILAS_LOGROS: Proyeccion<FilaLogro[]> = {
  nombre: "filasLogros",
  modo: "calculada",
  depende: LOGROS.depende,
  invalida: POR_LECTURA,
  calcular: enMemoria((h, ahora) =>
    filasDeLogros(h, ahora, { xp: XP.calcular(h, ahora), ganados: LOGROS.calcular(h, ahora) }),
  ),
};

/**
 * Puntajes medidos de cada día (DES-D3-02): materializados porque medirlos de nuevo con datos posteriores cambiaría el
 * pasado (P4). Los reescribe `reescribirPuntajes`, del día tocado en adelante, dentro de la transacción de la serie o la
 * sesión; la caché de lectura los trae de nuevo porque vigila `puntajesMedidos`.
 */
export const PUNTAJES_MEDIDOS: Proyeccion<readonly PuntajeMedido[]> = {
  nombre: "puntajesMedidos",
  modo: "materializada",
  depende: ["puntajesMedidos"],
  invalida: "La transacción que cambia sus hechos (serie o sesión), del día tocado en adelante (DES-D3-02).",
  calcular: (h) => h.puntajes,
};

export const PROYECCIONES: readonly Proyeccion<unknown>[] = [XP, PERSONAJE, LOGROS, FILAS_LOGROS, PUNTAJES_MEDIDOS];
