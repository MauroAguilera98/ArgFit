// REQ-F4-17 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// Cuántos discos de la barra de la semana ya vio la persona, para que al abrir el Plan entre deslizándose solo el disco nuevo
// (ideas originales, 2026-12-11). Solo una marca de pantalla, sin datos de salud: la semana (su lunes) y un número. Si el
// almacenamiento no está disponible, todos los discos entran como antes.
const CLAVE = "argfit.barraVista";

/** Discos ya vistos de la semana `semana` (su lunes); 0 si la marca es de otra semana o no se puede leer. */
export function barraVista(semana: string): number {
  try {
    const crudo = globalThis.localStorage?.getItem(CLAVE);
    if (crudo == null) return 0;
    const [guardada, vistos] = crudo.split("|");
    const n = Number(vistos);
    return guardada === semana && Number.isInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

/** Anota que la persona ya vio `cargados` discos en la semana `semana`. */
export function marcarBarraVista(semana: string, cargados: number): void {
  if (!Number.isInteger(cargados) || cargados < 0) return;
  try {
    globalThis.localStorage?.setItem(CLAVE, `${semana}|${cargados}`);
  } catch {
    // Sin almacenamiento: no pasa nada, la próxima vez entran todos.
  }
}
