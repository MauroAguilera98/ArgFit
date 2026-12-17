// REQ-F1-23 · TST-F1-109 · TST-F1-122 · TASK-F1-19 · DES-F1-11
// Si el recorrido de bienvenida está abierto. Vive fuera de las pantallas para que siga abierto al pasar de Tu plan a Mis
// rutinas o a la Biblioteca (TASK-F1-19). Es un archivo aparte y chico: lo lee la app entera y no suma los textos de los pasos
// al JavaScript inicial (ADR 0006).

let abierto = false;
const oyentes = new Set<() => void>();

/** Abre el recorrido en toda la app: sigue abierto aunque cambie la pantalla (TASK-F1-19). Abrirlo dos veces no hace nada. */
export function abrirRecorrido(): void {
  if (abierto) return;
  abierto = true;
  for (const oyente of oyentes) oyente();
}

export function cerrarRecorrido(): void {
  if (!abierto) return;
  abierto = false;
  for (const oyente of oyentes) oyente();
}

export function recorridoAbierto(): boolean {
  return abierto;
}

/** Para `useSyncExternalStore`: avisa cada vez que el recorrido se abre o se cierra. */
export function suscribirRecorrido(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}
