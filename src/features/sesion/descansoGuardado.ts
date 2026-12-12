// REQ-F5-12 · REQ-F5-19 · TST-F5-098 · TST-F5-099 · DES-F5-02 · TASK-F5-21
// El descanso en curso guardado en la pestaña (DES-F5-02): si el sistema vuelve a cargar la página (iOS cierra la pestaña
// en segundo plano) o la pantalla de la sesión se vuelve a montar, la cuenta se retoma con lo que falte desde el fin
// original. Va en `sessionStorage`: no es un dato personal, no viaja en la exportación y se pierde al cerrar la pestaña.

export const CLAVE_DESCANSO = "argfit-descanso";

/**
 * Un descanso en curso: corriendo (`fin` en ms desde 1970 y `pausa` en `null`) o en pausa (`fin` en `null` y `pausa` con
 * los segundos que quedaban). `total` es el descanso del ejercicio en segundos, la vara del aro.
 */
export type DescansoGuardado = { sesionId: string; total: number; fin: number | null; pausa: number | null };

const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x > 0;

function valido(x: unknown): x is DescansoGuardado {
  if (typeof x !== "object" || x === null) return false;
  const d = x as Record<string, unknown>;
  if (typeof d.sesionId !== "string" || !entero(d.total)) return false;
  const corriendo = typeof d.fin === "number" && Number.isFinite(d.fin) && d.pausa === null;
  const enPausa = d.fin === null && entero(d.pausa);
  return corriendo || enPausa;
}

// Sin almacenamiento (modo privado estricto, cuota llena) la cuenta sigue igual: solo no sobrevive a una recarga.
export function guardarDescanso(d: DescansoGuardado): void {
  try {
    sessionStorage.setItem(CLAVE_DESCANSO, JSON.stringify(d));
  } catch {
    // Nada que avisar: es una comodidad.
  }
}

export function borrarDescanso(): void {
  try {
    sessionStorage.removeItem(CLAVE_DESCANSO);
  } catch {
    // Nada que avisar.
  }
}

/**
 * El descanso guardado de esa sesión, si sigue en curso a la hora `ahora`; si no, `null`. Uno cuyo fin ya pasó se borra
 * (TST-F5-099): no se muestra una cuenta vencida.
 */
export function retomarDescanso(sesionId: string, ahora: number): DescansoGuardado | null {
  let crudo: string | null = null;
  try {
    crudo = sessionStorage.getItem(CLAVE_DESCANSO);
  } catch {
    return null;
  }
  if (crudo === null) return null;
  let d: unknown;
  try {
    d = JSON.parse(crudo);
  } catch {
    return null;
  }
  if (!valido(d) || d.sesionId !== sesionId) return null;
  if (d.fin !== null && d.fin <= ahora) {
    borrarDescanso();
    return null;
  }
  return { sesionId: d.sesionId, total: d.total, fin: d.fin, pausa: d.pausa };
}
