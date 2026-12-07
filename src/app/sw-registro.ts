// REQ-F5-06 · REQ-F5-20 · TST-F5-012 · TST-F5-051 · TST-F5-052 · TASK-D1-02 · TASK-D1-04
import { registerSW } from "virtual:pwa-register";

const UN_MINUTO_MS = 60_000;
const MEDIA_HORA_MS = 30 * 60_000;

type Registro = { update: () => Promise<unknown> };

/**
 * Pide al navegador revisar si hay un service worker nuevo (D87): al volver a estar visible, al recuperar la conexión y cada
 * 30 minutos. Sin conexión no busca, y como mucho una vez por minuto. Devuelve la función que dispara la búsqueda.
 */
export function buscarVersionNueva(registro: Registro, ahora: () => number = Date.now): () => void {
  let ultima = Number.NEGATIVE_INFINITY;
  const buscar = () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const t = ahora();
    if (t - ultima < UN_MINUTO_MS) return;
    ultima = t;
    registro.update().catch(() => undefined);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") buscar();
  });
  window.addEventListener("online", buscar);
  setInterval(buscar, MEDIA_HORA_MS);
  return buscar;
}

/**
 * Registra el service worker en modo prompt (DES-D1-04).
 * `alHaberVersionNueva` avisa que hay una versión esperando; devuelve `aplicar`, que la activa y recarga.
 * La decisión de cuándo ofrecerla (no con una sesión en curso) es de `ActualizacionDisponible`.
 */
export function registrarServiceWorker(alHaberVersionNueva: () => void): () => Promise<void> {
  const actualizar = registerSW({
    onNeedRefresh: alHaberVersionNueva,
    onRegisteredSW: (_url, registro) => {
      if (registro !== undefined) buscarVersionNueva(registro);
    },
  });
  return () => actualizar(true);
}
