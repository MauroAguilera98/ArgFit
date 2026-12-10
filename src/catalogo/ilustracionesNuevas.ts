// REQ-F2-18 · TST-F2-055 · TST-F2-057 · TASK-D4-59 · DES-D4-42
// Ilustraciones nuevas incluidas en la app (D136): las de los 14 ejercicios que no tenían ninguna otra ilustración. Cada
// `EJ-NNN.webp` de `./nuevas/` entra en el empaquetado como archivo aparte (nunca dentro del JavaScript, `?no-inline`) y el service
// worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08). Cuentan para PAR-72. Este módulo solo se carga con la
// ficha (su propio chunk), así que las direcciones no pesan en el JavaScript inicial (PAR-62).

const ARCHIVOS = import.meta.glob<string>("./nuevas/*.webp", { query: "?no-inline", import: "default", eager: true });

/** Dirección empaquetada de la ilustración nueva de cada ejercicio incluido. */
export const NUEVAS_INCLUIDAS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ARCHIVOS).flatMap(([ruta, url]) => {
    const id = ruta.match(/(EJ-\d{3})\.webp$/)?.[1];
    return id === undefined ? [] : [[id, url]];
  }),
);

export const ilustracionNuevaIncluida = (id: string): string | undefined => NUEVAS_INCLUIDAS[id];
