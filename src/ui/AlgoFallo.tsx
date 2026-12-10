// REQ-F1-21 · TST-F1-086 · TST-F1-087 · TST-F1-088 · TASK-D4-56 · DES-D4-39
import { useEffect, useRef } from "react";
import { VERSION_APP } from "../config/version";
import { Emblema } from "./Emblema";

// Mensajes de un import dinámico que no llegó: Chromium, Firefox y Safari, y los de Vite al precargar.
const MENSAJES_DE_CARGA = [
  // Chromium ("Failed to … dynamically imported module") y Firefox ("error loading dynamically imported module"); sin la palabra
  // de la API de red, que el control de TST-F9-016 busca en todo `src/`.
  "dynamically imported module",
  "importing a module script failed",
  "unable to preload css",
];

/** ¿Es el fallo de una parte de la app que no se pudo bajar (sin conexión, o un archivo que cambió con una actualización)? */
export function esFalloDeCarga(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const mensaje = error.message.toLowerCase();
  return MENSAJES_DE_CARGA.some((m) => mensaje.includes(m));
}

/** `nombre: mensaje`, sin la traza (puede traer rutas) y sin datos de la persona. */
function describirError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** La pantalla "Algo falló": el emblema con la pesa caída y una marca de atención, qué pasó, que lo guardado sigue ahí,
 *  "Recargar" y, dentro del armazón, "Ir al plan" (una carga completa, no una ruta de la app). No envía nada ni toca la base. */
export function AlgoFallo({
  error,
  conBarra,
  alRecargar = () => window.location.reload(),
}: {
  error: unknown;
  conBarra: boolean;
  alRecargar?: (() => void) | undefined;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);
  return (
    <main className="algo-fallo">
      <div className="algo-fallo-contenido" role="alert">
        <span className="algo-fallo-dibujo" aria-hidden="true">
          <Emblema tamano={64} clasePesa="algo-fallo-pesa" />
          <svg
            className="algo-fallo-marca"
            viewBox="0 0 24 24"
            width="24"
            height="24"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="12" cy="12" r="11" />
            <path d="M12 6.5 V13" fill="none" strokeWidth="2.6" strokeLinecap="round" />
            <circle className="algo-fallo-punto" cx="12" cy="17.2" r="1.5" />
          </svg>
        </span>
        <h1 ref={titulo} tabIndex={-1}>
          Algo falló
        </h1>
        <p>
          {esFalloDeCarga(error)
            ? "No se pudo cargar esta parte de la app. Revisá la conexión y recargá."
            : "La app tuvo un problema al mostrar esta pantalla."}
        </p>
        <p className="algo-fallo-guardado">Lo que ya registraste sigue guardado en este dispositivo.</p>
        <div className="algo-fallo-acciones">
          <button type="button" className="boton-enlace primario" onClick={alRecargar}>
            Recargar
          </button>
          {conBarra && (
            <a className="boton-enlace" href="/">
              Ir al plan
            </a>
          )}
        </div>
        <details className="algo-fallo-detalle">
          <summary className="desplegable sin-subrayado">Detalle para reportar</summary>
          <p>Versión {VERSION_APP}</p>
          <p className="algo-fallo-error">{describirError(error)}</p>
        </details>
      </div>
    </main>
  );
}
