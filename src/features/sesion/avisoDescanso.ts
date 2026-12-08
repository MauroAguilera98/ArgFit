// REQ-F5-12 · TST-F5-025 · TST-F5-065 · TASK-F5-14 · TASK-F5-16
// Aviso del fin del descanso (DES-F5-02): vibración donde el navegador la tiene (pedido de Mauro: que vibre, no que suene).
// Safari en iPhone no tiene vibración web, así que ahí, y solo ahí, avisa con dos pitidos cortos. La preferencia vive en `localStorage`, como el tema: no es un dato
// personal, no viaja en la exportación y "Borrar todo" la limpia.

const CLAVE = "argfit-aviso-descanso";

/** `localStorage` puede no existir o tirar error (modo privado, permisos): en ese caso no se recuerda. */
function almacen(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function leerAvisoDescanso(): boolean {
  try {
    return almacen()?.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

export function guardarAvisoDescanso(si: boolean): void {
  try {
    if (si) almacen()?.setItem(CLAVE, "1");
    else almacen()?.removeItem(CLAVE);
  } catch {
    // Sin almacén vale solo para esta pantalla.
  }
}

export const puedeVibrar = (): boolean => typeof navigator !== "undefined" && typeof navigator.vibrate === "function";

/** Pitidos del aviso cuando no hay vibración (pedido de Mauro, 2026-12-08). */
export const PITIDOS = 2;

type ConstructorAudio = new () => AudioContext;
let contexto: AudioContext | null = null;

function constructorAudio(): ConstructorAudio | null {
  const g = globalThis as { AudioContext?: ConstructorAudio; webkitAudioContext?: ConstructorAudio };
  return g.AudioContext ?? g.webkitAudioContext ?? null;
}

/**
 * Deja el sonido listo. Hay que llamarla dentro de un toque (activar el aviso, "Hecha"): Safari solo deja sonar el audio
 * de una página que la persona habilitó con un gesto.
 */
export function prepararSonido(): void {
  try {
    const C = constructorAudio();
    if (C === null) return;
    contexto ??= new C();
    if (contexto.state !== "running") void contexto.resume().catch(() => undefined);
  } catch {
    contexto = null;
  }
}

/** Dos pitidos cortos. Respeta el volumen y el modo silencio del teléfono. */
function sonar(): void {
  try {
    // Si el sistema suspendió el audio (pantalla bloqueada, otra app), se intenta reanudar antes de sonar.
    prepararSonido();
    const c = contexto as AudioContext | null;
    if (c === null) return;
    const t0 = c.currentTime;
    for (let i = 0; i < PITIDOS; i++) {
      const osc = c.createOscillator();
      const vol = c.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      const t = t0 + i * 0.3;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(vol).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  } catch {
    // Sin audio no hay sonido; el aviso en pantalla sigue.
  }
}

/** El aviso por defecto al terminar el descanso: vibración donde la hay; si no hay, o si falla, dos pitidos. */
export function avisarFinDescanso(): void {
  try {
    if (puedeVibrar() && navigator.vibrate([200, 100, 200])) return;
  } catch {
    // Si la vibración falla, suena.
  }
  sonar();
}
