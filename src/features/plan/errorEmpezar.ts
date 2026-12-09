// REQ-F4-19 · TST-F4-054 · TST-F4-055 · TASK-F4-10 · TASK-D1-05
// Lo que el arranque necesita de Mis rutinas sin bajar la pantalla (PAR-62).

/** Lo que hay que decirle a la persona cuando "Empezar" no se puede (en sus palabras, sin el código del error). */
export class ErrorEmpezar extends Error {
  readonly texto: string;
  constructor(texto: string) {
    super("ARGFIT-F4-EMPEZAR");
    this.name = "ErrorEmpezar";
    this.texto = texto;
  }
}

export const TEXTO_SESION_HOY = "Podés empezarla mañana: hoy ya entrenaste con tu plan actual.";
