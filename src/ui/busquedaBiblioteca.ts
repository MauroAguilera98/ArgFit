// REQ-F2-17 · TST-F2-050 · TST-F2-051 · TASK-F2-16 · DES-F2-07
// La búsqueda de la Biblioteca (texto, filtros y "Más filtros") vive en memoria, fuera de la pantalla, para que se
// conserve al volver de una ficha y la barra de pestañas la pueda borrar sin bajar el chunk de la Biblioteca.
// No toca localStorage, sessionStorage ni IndexedDB: al recargar la app arranca limpia.
import { useSyncExternalStore } from "react";
import type { Filtros } from "../features/biblioteca/buscar";

export type BusquedaBiblioteca = {
  texto: string;
  filtros: Filtros;
  /** Si el panel "Más filtros" está abierto. */
  masFiltros: boolean;
};

/** La búsqueda vacía: una sola referencia, así `useSyncExternalStore` ve el mismo valor mientras nadie escribe. */
const VACIA: BusquedaBiblioteca = { texto: "", filtros: {}, masFiltros: false };

let actual: BusquedaBiblioteca = VACIA;
const oyentes = new Set<() => void>();

const avisar = () => {
  for (const oyente of oyentes) oyente();
};

/** Lo guardado. Es inmutable: cada cambio crea un objeto nuevo. */
export function leerBusqueda(): BusquedaBiblioteca {
  return actual;
}

/** Cambia solo los campos que se pasan. */
export function escribirBusqueda(cambios: Partial<BusquedaBiblioteca>): void {
  actual = { ...actual, ...cambios };
  avisar();
}

/** Deja la búsqueda sin texto ni filtros y con "Más filtros" cerrado; avisa a quien la esté mirando. */
export function borrarBusqueda(): void {
  if (actual === VACIA) return;
  actual = VACIA;
  avisar();
}

/** Avisa cada vez que cambia; devuelve la función para dejar de escuchar. */
export function suscribirBusqueda(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

/** La búsqueda guardada, que se vuelve a leer cuando cambia. */
export function useBusquedaBiblioteca(): BusquedaBiblioteca {
  return useSyncExternalStore(suscribirBusqueda, leerBusqueda, leerBusqueda);
}

/** Solo para tests: vuelve a la app recién abierta, sin búsqueda ni oyentes. */
export function reiniciarBusquedaBiblioteca(): void {
  actual = VACIA;
  oyentes.clear();
}
