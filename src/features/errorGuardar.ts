// REQ-F5-13 · TST-F5-136 · TST-F5-137 · TST-F5-138 · TASK-D2-09 · DES-D2-02
// El aviso cuando una escritura no se pudo hacer: si el dispositivo se quedó sin espacio, en palabras y con qué hacer;
// si no, el aviso general. Nunca lleva datos de salud ni el detalle del error.
import { esSinEspacio } from "../data/escribir";
import { MENSAJE_ERROR_GUARDAR } from "../domain/puedeEntrenar";

/** Qué hacer sin espacio, después de cómo reintentar (REQ-F5-13). `[SUPUESTO: textos, los revisa Mauro]` */
const DESPUES_SIN_ESPACIO = "; después exportá un respaldo desde Mis datos.";
const LIBERAR = "Liberá espacio (fotos, videos o apps que no uses)";

/**
 * El aviso sin espacio: qué no se guardó, por qué y qué hacer. `queNo` empieza con mayúscula y no lleva punto ("Esta serie
 * no se guardó"); `reintentar` dice cómo volver a intentarlo ('tocá "Hecha" de nuevo').
 */
export const mensajeSinEspacio = (queNo: string, reintentar: string): string =>
  `${queNo}: este dispositivo se quedó sin espacio. ${LIBERAR} y ${reintentar}${DESPUES_SIN_ESPACIO}`;

/** El aviso de una serie que no se guardó por falta de espacio (REQ-F5-13). */
export const MENSAJE_SERIE_SIN_ESPACIO = mensajeSinEspacio("Esta serie no se guardó", 'tocá "Hecha" de nuevo');

/** El aviso de cualquier otra escritura de la sesión que no se pudo hacer por falta de espacio. */
export const MENSAJE_SIN_ESPACIO = mensajeSinEspacio("No se guardó", "probá de nuevo");

/** Sin espacio, `sinEspacio`; con cualquier otra falla, `general` (por defecto, el aviso de siempre). */
export const mensajeDeGuardar = (
  e: unknown,
  sinEspacio: string = MENSAJE_SIN_ESPACIO,
  general: string = MENSAJE_ERROR_GUARDAR,
): string => (esSinEspacio(e) ? sinEspacio : general);
