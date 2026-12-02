// REQ-F9-08 · REQ-F9-09 · TST-F9-018 · TST-F9-020 · TASK-F9-01 · TASK-F9-02
/// <reference types="vite/client" />

/** Versión del build (`ARGFIT_VERSION` en la publicación; si no, `<version>-dev`). La define `vite.config.ts`. */
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** Link del formulario de reportes del grupo de prueba (D49). Sin él, la app no muestra "Reportar un problema". */
  readonly VITE_URL_REPORTE?: string;
}
