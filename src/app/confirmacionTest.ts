// REQ-F3-09 · TST-F3-036 · TST-F3-042 · TST-F3-043 · TST-F3-044 · TASK-F3-09 · DES-F3-03
// La confirmación de lo que se guardó al terminar un test, para mostrarla una vez arriba del resultado. Vive en memoria, fuera
// de las pantallas (como la búsqueda de la Biblioteca): el test la deja antes de irse y el resultado la lee al abrirse y la
// consume. No toca localStorage, sessionStorage ni IndexedDB: al recargar la app no queda ninguna.

let pendiente: string | null = null;

/** Deja la confirmación para la próxima vez que se abra el resultado (pisa la que hubiera). */
export function dejarConfirmacion(texto: string): void {
  pendiente = texto;
}

/** La confirmación pendiente, sin consumirla (lectura estable aunque el componente se renderice dos veces). */
export function verConfirmacion(): string | null {
  return pendiente;
}

/** Consume la confirmación: la devuelve y la borra, así no se vuelve a mostrar al remontar el resultado. */
export function tomarConfirmacion(): string | null {
  const texto = pendiente;
  pendiente = null;
  return texto;
}

/** Texto de la confirmación de movilidad o postura: cuántas mediciones de cuántas. */
export function confirmacionRecorrido(tipo: "movilidad" | "postura", hechas: number, total: number): string {
  if (hechas === 0)
    return tipo === "movilidad"
      ? "Test de movilidad sin mediciones: no se guardó ninguna."
      : "Chequeo de postura sin mediciones: no se guardó ninguna.";
  return tipo === "movilidad"
    ? `Test de movilidad guardado: ${hechas} de ${total} mediciones.`
    : `Chequeo de postura guardado: ${hechas} de ${total} mediciones.`;
}

export const CONFIRMACION_RESISTENCIA = "Prueba de resistencia guardada.";
export const CONFIRMACION_MARCAS = "Marcas guardadas.";
