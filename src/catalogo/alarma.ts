// REQ-F6-18 · TST-F6-175 · TASK-F5-28
// Señales de alarma: qué hacer con un dolor en el pecho, falta de aire o un desmayo. Los usan la sesión, Evolución y la
// guía. [SUPUESTO D154] textos borrador: los revisa un profesional antes del lanzamiento (PAR-45). Van los dos
// números: argentina.gob.ar da el 107 para CABA y casi todas las provincias, y el 911 para la provincia de Buenos Aires.

/** En la sesión, al marcar el pecho como lugar del dolor. */
export const TEXTO_ALARMA_PECHO =
  "Pará de entrenar ahora y quedate en reposo. Si el dolor no se va enseguida, te falta el aire, sudás frío, te mareás o el dolor se corre al brazo, la espalda, el cuello o la mandíbula, llamá a emergencias (107 o 911 en Argentina).";

/** Lo que sigue cuando ya pasó: en la sesión, debajo de lo urgente, y en Evolución, para un día que ya terminó. */
export const TEXTO_PECHO_DESPUES = "Aunque se te pase, consultá a un médico antes de volver a entrenar.";

/** En la guía "Dolor y cuándo parar". */
export const TEXTO_SENALES_ALARMA =
  "Pará y no sigas ese día si sentís dolor u opresión en el pecho, falta de aire que no se va al descansar, palpitaciones, mareo fuerte, o si te desmayás. Si no se va enseguida con el reposo, llamá a emergencias (107 o 911 en Argentina).";

/** Al empezar, con "Hoy me siento mal" (REQ-F5-28): para postergar la sesión, no para adaptarla. */
export const TEXTO_MALESTAR =
  "Con fiebre, vómitos o dolor de cuerpo, descansá hoy y volvé a entrenar cuando te sientas bien. Si no mejora en unos días, consultá a un médico.";
/** Lo único que no espera: va aparte, a la vista. */
export const TEXTO_MALESTAR_URGENTE =
  "Si te falta el aire en reposo o te duele el pecho, llamá a emergencias (107 o 911 en Argentina).";

/** Con un dolor de 7 o más, antes de entrenar y en plena sesión (REQ-F6-10, REQ-F6-04). */
export const TEXTO_DESCANSO_POR_DOLOR =
  "Marcaste un dolor de 7 o más. Te sugerimos descansar y consultar a un profesional de la salud antes de volver a entrenar.";
export const TEXTO_DESCANSO_CORTO = "Con un dolor de 7 o más conviene descansar hoy.";
