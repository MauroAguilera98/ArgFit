// REQ-F4-15 · TST-F4-086 · TST-F4-087 · TASK-F4-14
// Marca local de que la persona ya vio su personaje, para que "Seguir" no se lo ofrezca de nuevo (D85). Solo una marca de
// pantalla: sin datos de salud. Si el almacenamiento no está disponible, "Seguir" lo sigue ofreciendo.
const CLAVE = "argfit.personajeVisto";

export function personajeVisto(): boolean {
  try {
    return globalThis.localStorage?.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

export function marcarPersonajeVisto(): void {
  try {
    globalThis.localStorage?.setItem(CLAVE, "1");
  } catch {
    // Sin almacenamiento: no pasa nada, la marca no se guarda.
  }
}
