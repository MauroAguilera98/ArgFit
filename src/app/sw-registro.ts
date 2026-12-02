// REQ-F5-06 · TST-F5-012 · TASK-D1-02
import { registerSW } from "virtual:pwa-register";

/**
 * Registra el service worker en modo prompt (DES-D1-04).
 * `alHaberVersionNueva` avisa que hay una versión esperando; devuelve `aplicar`, que la activa y recarga.
 * La decisión de cuándo ofrecerla (no con una sesión en curso) es de `ActualizacionDisponible`.
 */
export function registrarServiceWorker(alHaberVersionNueva: () => void): () => Promise<void> {
  const actualizar = registerSW({ onNeedRefresh: alHaberVersionNueva });
  return () => actualizar(true);
}
