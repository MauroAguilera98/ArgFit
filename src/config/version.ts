// REQ-F9-08 · REQ-F9-09 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TASK-F9-01 · TASK-F9-02
// Qué versión ve la persona y a qué formulario la manda "Reportar un problema". Funciones puras: los valores
// los fija el build (`vite.config.ts` y la variable `VITE_URL_REPORTE`), nunca algo que la persona cargó.

const VERSION_DESARROLLO = "desarrollo";

/** La versión del build; un valor vacío muestra "desarrollo" en vez de un texto en blanco (TST-F9-019). */
export function versionMostrada(valor: string | undefined): string {
  const limpia = valor?.trim() ?? "";
  return limpia === "" ? VERSION_DESARROLLO : limpia;
}

/** El link del formulario tal cual, solo si es `https://` válido; si no, `null` y la opción no aparece (TST-F9-021). */
export function urlReporteValida(valor: string | undefined): string | null {
  const limpia = valor?.trim() ?? "";
  if (limpia === "") return null;
  try {
    return new URL(limpia).protocol === "https:" ? limpia : null;
  } catch {
    return null;
  }
}

export const VERSION_APP = versionMostrada(__APP_VERSION__);
export const URL_REPORTE = urlReporteValida(import.meta.env.VITE_URL_REPORTE);
