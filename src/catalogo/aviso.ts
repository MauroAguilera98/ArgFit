// REQ-F1-25 · TST-F1-125 · TST-F1-126 · TST-F1-128 · TASK-F1-20
// REQ-F1-01 · REQ-F1-03 · REQ-F1-12 · TST-F1-001 · TST-F1-003 · TST-F1-007 · TST-F1-031 · TST-F1-032 · TASK-F1-01 · TST-F1-102 · TASK-F1-15
// Textos aprobados por Mauro (D42, 2026-12-02), literales, con su número de versión (DES-F1-01). Cambiar cualquiera de
// estos textos sube `AVISO_VERSION` y vuelve a pedir la aceptación. Antes del lanzamiento público los revisan un
// profesional de la salud y un abogado (PAR-45).

/** Una sola versión para el aviso de salud y los términos: aceptar guarda las dos juntas. */
export const AVISO_VERSION = "2";

export const AVISO = {
  titulo: "Antes de empezar",
  intro: "ArgFit te ayuda a ordenar tu entrenamiento de fuerza, movilidad y postura. No es un servicio médico.",
  puntos: [
    "No diagnostica ni trata lesiones o enfermedades, y no reemplaza a un médico, un kinesiólogo ni un profesor de educación física.",
    "Las sugerencias de carga son reglas generales y conservadoras. No conocen tu cuerpo como un profesional que te ve en persona.",
    "Si algo te duele, pará. Con un dolor de 4 o más sobre 10, o con un dolor punzante, la app corta ese ejercicio. Si el dolor sigue o vuelve, consultá a un profesional.",
    "Si tenés una lesión, una enfermedad o estás embarazada, consultá a un médico antes de empezar.",
    "Tus datos quedan solo en este dispositivo. Nada se manda a internet.",
  ],
  cierre: "Entrenás bajo tu responsabilidad.",
  boton: "Acepto",
} as const;

export const APTITUD = {
  intro:
    'Antes de tu primer entrenamiento, respondé estas 7 preguntas. Si alguna es "sí", te vamos a recomendar que consultes a un médico y vamos a ir más despacio con las cargas hasta que te dé el visto bueno. Con dolor en el pecho, mareos fuertes o desmayos, la fuerza queda en pausa hasta entonces.',
  preguntas: [
    "¿Algún médico te dijo que tenés un problema del corazón, o que solo deberías hacer actividad física con control médico?",
    "¿Sentís dolor en el pecho cuando hacés actividad física, o lo sentiste en el último mes estando en reposo?",
    "¿Te mareaste hasta perder el equilibrio o te desmayaste alguna vez en el último año?",
    "¿Tenés algún problema en huesos, articulaciones o columna que empeore cuando hacés ejercicio?",
    "¿Tomás medicación para la presión o para el corazón?",
    "¿Estás embarazada o tuviste un parto en los últimos 6 meses?",
    "¿Hay alguna otra razón médica por la que no deberías hacer actividad física?",
  ],
  conSi:
    "Te recomendamos consultar a un médico antes de empezar. Mientras tanto, la app va a ir con cuidado: sube las cargas a la mitad de lo normal en todos los ejercicios. Cuando tengas el visto bueno, avisá desde tu perfil.",
  /** Con un "sí" en alguna de `APTITUD_BLOQUEAN`, en lugar de `conSi` (D155). */
  conSintomas:
    "El dolor en el pecho, los mareos fuertes y los desmayos los tiene que ver un médico antes de que entrenes. Hasta que te dé el visto bueno, las sesiones de fuerza y la prueba de resistencia quedan en pausa; la movilidad sigue.",
  /** Lo que no espera al turno. */
  urgente: "Si ahora te duele el pecho o te falta el aire, llamá a emergencias (107 o 911 en Argentina).",
} as const;

/** La pregunta de embarazo dentro de `APTITUD.preguntas`: el único lugar que la nombra por posición (TASK-F1-15). */
export const APTITUD_EMBARAZO = 5;

/** Dolor en el pecho, y mareos o desmayos: con un "sí" no se entrena fuerza hasta tener el visto bueno (D155). */
export const APTITUD_BLOQUEAN: readonly number[] = [1, 2];

/**
 * El intro del cuestionario con la cantidad de preguntas a la vista. Con las 7 es `APTITUD.intro` tal cual; solo cambia
 * el número, el resto del texto aprobado queda igual (no sube `AVISO_VERSION`).
 */
export function introAptitud(cantidad: number): string {
  return APTITUD.intro.replace(`estas ${APTITUD.preguntas.length} preguntas`, `estas ${cantidad} preguntas`);
}

export const TERMINOS = {
  titulo: "Términos y privacidad",
  borrador:
    "Borrador, no es asesoramiento legal. Antes del lanzamiento público tiene que revisarlo un abogado, igual que un profesional de la salud revisa las reglas (PAR-45). En Argentina, por ejemplo, la Ley 24.240 de Defensa del Consumidor no permite renunciar a toda responsabilidad, y la Ley 25.326 regula los datos personales, sobre todo los de salud. Para el grupo de prueba de hasta 20 personas alcanza como aviso claro.",
  puntos: [
    {
      titulo: "1. Qué es ArgFit.",
      texto:
        "Una herramienta para registrar y ordenar tu entrenamiento. Es información general, no un servicio médico, de kinesiología ni de entrenamiento personal.",
    },
    {
      titulo: "2. Uso bajo tu responsabilidad.",
      texto:
        "Vos decidís qué ejercicios hacés, con qué carga y cómo. ArgFit no supervisa tu técnica ni tu estado de salud, y no se hace responsable por lesiones, daños o perjuicios que resulten de cómo uses la app o de seguir sus sugerencias, en la medida en que la ley lo permita. Si tenés dudas sobre tu salud, consultá a un profesional antes de entrenar.",
    },
    { titulo: "3. Mayores de 18.", texto: "La app es solo para personas mayores de edad." },
    {
      titulo: "4. Tus datos.",
      texto:
        'Todo lo que cargás (perfil, respuestas de salud, entrenamientos) se guarda solo en este dispositivo. ArgFit no tiene servidores, no manda tus datos a internet ni los comparte con nadie. Podés exportarlos o borrarlos cuando quieras desde "Mis datos". Si borrás los datos del navegador o cambiás de celular sin exportar, se pierden: no hay copia en otro lado.',
    },
    {
      titulo: "5. Sin garantías.",
      texto:
        'La app se ofrece "tal como está". Puede tener errores, y las reglas de carga son generales y pueden cambiar en versiones nuevas.',
    },
    {
      titulo: "6. Derechos reservados.",
      texto:
        "© 2026 Mauro Aguilera. Todos los derechos reservados. El nombre ArgFit, el diseño, el código, los textos de los ejercicios y las imágenes son propiedad de su autor. No se pueden copiar, distribuir ni usar con fines comerciales sin permiso.",
    },
    {
      titulo: "7. Cambios.",
      texto:
        "Si estos términos o el aviso de salud cambian, la app te los muestra de nuevo para que los aceptes. Mientras tanto, podés exportar o borrar tus datos igual (D39).",
    },
    {
      titulo: "8. Contacto.",
      texto:
        "[NECESITA ACLARACIÓN: contacto; Mauro no pone ninguno por ahora, se completa antes del lanzamiento público]",
    },
  ],
} as const;
