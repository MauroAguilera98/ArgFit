// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TASK-D2-07
// Una sola forma de declarar lo derivado (DES-D1-03): cada proyección dice si se calcula de los hechos en memoria o vive
// materializada en una tabla, de qué tablas depende y cómo se calcula. Lo que invalida una calculada es la caché de
// lectura (`lecturaHechos.ts`, por tabla); a una materializada la reescribe la misma transacción que cambia sus hechos.
import { type LogroGanado, logros } from "../domain/logros";
import { type Personaje, personajeDe } from "../domain/personaje";
import type { Instante, NombreTabla, PuntajeMedido } from "../domain/tipos";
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

const POR_LECTURA = "La caché de lectura de hechos, al escribir en una de sus tablas (DES-D1-07).";

/** XP y su explicación (DES-D3-01): depende de `ahora` por la hora efectiva y el tope diario, así que no se guarda. */
export const XP: Proyeccion<ResultadoXp> = {
  nombre: "xp",
  modo: "calculada",
  depende: ["sesiones", "series", "misiones", "plan", "pausas", "meta"],
  invalida: POR_LECTURA,
  calcular: (h, ahora) => xpTotal(h, ahora),
};

/** Nivel, XP del nivel y atributos con su rango mostrado (que sale de los puntajes medidos). */
export const PERSONAJE: Proyeccion<Personaje> = {
  nombre: "personaje",
  modo: "calculada",
  depende: [...XP.depende, "puntajesMedidos"],
  invalida: POR_LECTURA,
  calcular: (h, ahora) => personajeDe(h, ahora),
};

/** Logros ganados (F11). */
export const LOGROS: Proyeccion<LogroGanado[]> = {
  nombre: "logros",
  modo: "calculada",
  depende: [...XP.depende, "tests", "puntajesMedidos"],
  invalida: POR_LECTURA,
  calcular: (h, ahora) => logros(h, ahora),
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

export const PROYECCIONES: readonly Proyeccion<unknown>[] = [XP, PERSONAJE, LOGROS, PUNTAJES_MEDIDOS];
