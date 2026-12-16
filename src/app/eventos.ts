// REQ-F11-01 · TST-F11-007 · TASK-F11-01 · TASK-D1-01 · REQ-F1-23 · TST-F1-112 · TASK-F1-17
// Eventos de la ventana que comparten pantallas de chunks distintos (PAR-62: sin arrastrar código al chunk principal).

/** Lo emite la pantalla de la sesión al terminarla: despierta el cálculo del festejo. */
export const EVENTO_SESION_TERMINADA = "argfit:sesion-terminada";

/**
 * Lo emite la pantalla de la sesión cuando no deja empezar una sesión de fuerza porque venció la aptitud (TASK-F1-17): las
 * rutas vuelven a mirar el vencimiento y el inicio toma la pantalla con el cuestionario.
 */
export const EVENTO_REVISAR_APTITUD = "argfit:revisar-aptitud";
