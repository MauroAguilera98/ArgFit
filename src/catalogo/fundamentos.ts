// REQ-F9-12 · TST-F9-031 · TST-F9-032 · TST-F9-033 · TASK-F9-07
// Fundamentos de la app (D111): fuentes consultadas, límites de la revisión y el porqué de cada decisión, pensados para
// el bienestar de quien entrena. Son datos: los muestra "Sobre la app" y con ellos se arma el archivo que se descarga.
// Textos borrador hasta la revisión profesional (PAR-45): explican criterios, no indican tratamientos.

import { TEXTO_SENALES_ALARMA } from "./alarma";
import { BIBLIOTECA } from "./biblioteca";

export type Fuente = { tema: string; cita: string; url: string; nota?: string };

/** Fuentes abiertas durante la revisión de contenido (2026-12-07). Las direcciones van como texto. */
export const FUENTES: readonly Fuente[] = [
  {
    tema: "Progresión y principiantes",
    cita: "ACSM 2009, Progression models in resistance training for healthy adults",
    url: "pubmed.ncbi.nlm.nih.gov/19204579",
  },
  { tema: "Subir carga o subir repeticiones", cita: "Plotkin y otros 2022", url: "peerj.com/articles/14142" },
  {
    tema: "Descanso entre series",
    cita: "Schoenfeld y otros 2016",
    url: "pubmed.ncbi.nlm.nih.gov/26605807",
  },
  {
    tema: "Descanso entre series",
    cita: "Grgic y otros 2017",
    url: "pubmed.gov/28933024",
    nota: "Se verificó solo la conclusión.",
  },
  {
    tema: "Descanso entre series",
    cita: "Singer y otros 2024",
    url: "frontiersin.org/articles/10.3389/fspor.2024.1429789/full",
  },
  {
    tema: "Volumen semanal",
    cita: "Schoenfeld y otros 2017",
    url: "pubmed.gov/27433992",
    nota: "Se vio solo el título.",
  },
  { tema: "Frecuencia semanal", cita: "Schoenfeld y otros 2016", url: "pubmed.ncbi.nlm.nih.gov/27102172" },
  { tema: "Series de aproximación", cita: "Ribeiro y otros 2020", url: "pmc.ncbi.nlm.nih.gov/articles/PMC7558980" },
  {
    tema: "Semanas de descarga",
    cita: "Bell y otros 2023",
    url: "pmc.ncbi.nlm.nih.gov/articles/PMC10511399",
    nota: "Consenso de expertos.",
  },
  {
    tema: "Técnica del peso muerto",
    cita: "NSCA, The deadlift and its application to overall performance",
    url: "nsca.com/education/articles/tsac-report/the-deadlift-and-its-application-to-overall-performance",
  },
  {
    tema: "Técnica del peso muerto rumano",
    cita: "NSCA, Romanian deadlift (RDL)",
    url: "nsca.com/education/articles/kinetic-select/romanian-deadlift-rdl",
  },
  {
    tema: "Técnica del press de banca",
    cita: "Human Kinetics, The right way to do the bench press",
    url: "us.humankinetics.com/blogs/excerpt/the-right-way-to-do-the-bench-press",
  },
  {
    tema: "Ancho de agarre en el press de banca",
    cita: "Green y Comfort 2007",
    url: "salford-repository.worktribe.com/output/1804489",
    nota: "No se leyó el texto completo.",
  },
  { tema: "Estiramiento y rendimiento", cita: "Behm y otros 2016", url: "pubmed.ncbi.nlm.nih.gov/26642915" },
  { tema: "Dosis de estiramiento", cita: "Thomas y otros 2018", url: "pubmed.ncbi.nlm.nih.gov/29506306" },
  { tema: "Dosis de estiramiento", cita: "Konrad y otros 2023", url: "pmc.ncbi.nlm.nih.gov/articles/PMC10980866" },
  { tema: "Dosis de estiramiento", cita: "Ingram y otros 2024", url: "pubmed.ncbi.nlm.nih.gov/39614059" },
  {
    tema: "Dosis de estiramiento",
    cita: "ACSM, Garber y otros 2011",
    url: "pubmed.ncbi.nlm.nih.gov/21694556",
    nota: "Las cifras se citaron de memoria.",
  },
  { tema: "Test de rotación torácica", cita: "Johnson y otros 2012", url: "pmc.ncbi.nlm.nih.gov/articles/PMC3418115" },
  {
    tema: "Test de tobillo (rodilla a la pared)",
    cita: "Calatayud y otros 2015",
    url: "pmc.ncbi.nlm.nih.gov/articles/PMC4387727",
  },
  { tema: "Postura y dolor lumbar", cita: "Laird y otros 2014", url: "pmc.ncbi.nlm.nih.gov/articles/PMC4096432" },
  { tema: "Postura y dolor", cita: "Swain y otros 2020", url: "pubmed.ncbi.nlm.nih.gov/31451200" },
  {
    tema: "Postura de la cabeza y dolor de cuello",
    cita: "Mahmoud y otros 2019",
    url: "pmc.ncbi.nlm.nih.gov/articles/PMC6942109",
  },
];

/** Hasta dónde llega lo que la app puede afirmar. */
export const LIMITES: readonly string[] = [
  "ArgFit no diagnostica ni trata. No reemplaza a un médico, a un kinesiólogo ni a un entrenador que te vea moverte.",
  "Los textos de los ejercicios y las reglas de la app todavía no tienen la revisión de un profesional humano: está prevista antes del lanzamiento público.",
  "La revisión de contenido la hicieron asistentes de IA contrastando con las fuentes de esta lista. Lo que no tiene cita es criterio habitual de entrenamiento y conviene que lo confirme un profesional.",
  `Se revisaron primero las fichas donde el texto podía llevar a una mala ejecución, no las ${BIBLIOTECA.length} una por una.`,
  "Los estudios hablan de promedios en grupos de personas sanas. Tu caso puede ser distinto: si algo duele o no te cierra, consultá.",
  "Los cortes del test de rotación de cadera no se pudieron contrastar con una fuente.",
];

export type Decision = { titulo: string; que: string; porQue: string; fuentes?: string };

/** El porqué de cada decisión de la app, con el bienestar de la persona como criterio. */
export const DECISIONES: readonly Decision[] = [
  {
    titulo: "Primero un cuestionario de aptitud",
    que: "Antes de la primera sesión la app hace 7 preguntas de salud. Si alguna respuesta es sí, entra en modo prudente hasta que confirmes el visto bueno de un médico.",
    porQue:
      "Hay situaciones en las que conviene que un médico te vea antes de entrenar con carga. La app no puede evaluarlas, así que baja la exigencia y te lo dice.",
  },
  {
    titulo: "El dolor manda sobre la progresión",
    que: "Con dolor de 4 sobre 10 o más, o dolor punzante, el ejercicio se corta y la app propone una alternativa. Con 7 o más, o si se repite, el ejercicio queda bloqueado y la app sugiere consultar.",
    porQue:
      "El cansancio del músculo es parte de entrenar; el dolor en una articulación o en la espalda no. Cortar a tiempo cuesta una serie; seguir puede costar semanas.",
  },
  {
    titulo: "La carga sube de a poco y con topes",
    que: "Primero sumás repeticiones dentro del rango y recién después sube la carga, como mucho 5 % por sesión y 10 % por semana. Si el menor salto de tu equipo es más grande, la app espera a que llegues a 15 repeticiones, o al tope del rango si es más alto, y permite hasta 10 %. Si terminás todas las series con 4 o más en reserva, el peso te quedó liviano y sube un paso igual. Si un ejercicio va dos días con repeticiones distintas, cada uno lleva su peso.",
    porQue:
      "Los tendones y las articulaciones se adaptan más lento que el músculo. Subir de a poco deja margen de técnica y baja el riesgo de un salto brusco.",
    fuentes: "ACSM 2009; Plotkin y otros 2022",
  },
  {
    titulo: "Repeticiones en reserva (RIR) en vez de ir al fallo",
    que: "La app te pide que termines cada serie con 2 repeticiones en reserva (3 en modo estricto) para subir.",
    porQue:
      "Entrenar cerca del fallo, pero sin llegar, da resultados parecidos con menos fatiga y con mejor técnica en las últimas repeticiones.",
  },
  {
    titulo: "Zonas sensibles y modo estricto",
    que: "Si declarás una zona sensible, la app evita los ejercicios que más la cargan y propone alternativas. Si igual elegís hacer uno de esos, sube la carga con topes a la mitad y te pide más repeticiones en reserva.",
    porQue: "Una zona que ya molestó necesita más margen. La app no sabe por qué te molesta: solo es más cuidadosa.",
  },
  {
    titulo: "Bajar la carga después de una pausa o de sesiones malas",
    que: "Después de dos semanas o más sin hacer un ejercicio (más cuanto más largo fue el parón), o de dos sesiones seguidas por debajo del rango, la app baja la carga y vuelve a subir.",
    porQue:
      "La fuerza se pierde más despacio que la tolerancia de los tejidos. Volver con la carga de antes es una de las formas más comunes de lastimarse.",
  },
  {
    titulo: "Calentamiento con movimientos, no con estiramientos largos",
    que: "El calentamiento usa ejercicios dinámicos de la zona. Los estiramientos sostenidos quedan para el cierre y para las sesiones de movilidad.",
    porQue:
      "Estirar 60 segundos o más un músculo justo antes de usarlo con carga baja un poco su rendimiento inmediato. Con menos de 60 segundos el efecto es mucho menor.",
    fuentes: "Behm y otros 2016",
  },
  {
    titulo: "Series de aproximación",
    que: "La app propone una o dos series livianas antes de la primera serie pesada con barra de cada movimiento. No se registran y se apagan en Preferencias.",
    porQue:
      "Practicar el gesto con menos peso prepara las articulaciones y mejora el rendimiento de la primera serie de trabajo. No se proponen después de un corte por dolor.",
    fuentes: "Ribeiro y otros 2020",
  },
  {
    titulo: "Más descanso en los ejercicios pesados con barra",
    que: "Sentadilla, peso muerto, press de banca, press militar y remo con barra descansan 150 segundos entre series (180 si tu objetivo es fuerza; 120 si es hipertrofia, perder grasa o entrenás menos de 45 minutos); el resto de los principales, 90, y los accesorios, 60.",
    porQue:
      "Con cargas altas, descansar más de 2 minutos ayuda a sostener la técnica y la fuerza en las series siguientes. Para ganar músculo con ejercicios más livianos, 60 a 90 segundos alcanzan.",
    fuentes: "Schoenfeld y otros 2016; Grgic y otros 2017; Singer y otros 2024",
  },
  {
    titulo: "Los minutos son una guía y la rutina no se recorta",
    que: "La app arma la sesión para el tiempo que dijiste, pero los ejercicios obligatorios van completos aunque pase algunos minutos.",
    porQue: "Una sesión a la que le falta un patrón de movimiento deja el cuerpo desbalanceado con el tiempo.",
  },
  {
    titulo: "Todos los patrones de movimiento en la semana",
    que: "Cada plan reparte empuje, tirón, piernas, bisagra de cadera y zona media, más movilidad y postura.",
    porQue:
      "Entrenar solo lo que se ve en el espejo carga siempre las mismas articulaciones. Repartir los patrones cuida hombros, espalda y rodillas.",
    fuentes: "ACSM 2009",
  },
  {
    titulo: "Tests de movilidad con control de compensaciones",
    que: "Cada test dice qué parte del cuerpo tiene que quedar quieta mientras medís.",
    porQue:
      "Sin ese control, el número mide cuánto arqueás la espalda o girás la pelvis, y el plan trabajaría la zona equivocada.",
    fuentes: "Johnson y otros 2012; Calatayud y otros 2015",
  },
  {
    titulo: "El chequeo de postura es una referencia, no un diagnóstico",
    que: "La app usa el chequeo para elegir ejercicios de control y lo dice con esas palabras.",
    porQue:
      "La relación entre la postura y el dolor es débil en los estudios: no hay una postura correcta única, y moverse seguido importa más que sostener una forma.",
    fuentes: "Laird y otros 2014; Swain y otros 2020; Mahmoud y otros 2019",
  },
  {
    titulo: "Faltar no castiga",
    que: "No perdés nivel, puntos ni rangos por faltar. La racha es semanal, se congela con una pausa declarada y el descanso planificado cuenta como cumplido.",
    porQue:
      "Entrenar con culpa o para no perder una racha lleva a entrenar enfermo, lastimado o sin dormir. El descanso es parte del plan.",
  },
  {
    titulo: "Tus datos quedan en tu dispositivo",
    que: "El perfil, las zonas sensibles y el historial se guardan solo en tu celular o computadora. Podés exportarlos o borrarlos cuando quieras.",
    porQue: "Son datos de salud. Cuanto menos viajan, menos pueden filtrarse.",
  },
];

/** Buenas prácticas y temas a tener en cuenta, válidos para cualquier rutina. */
export const BUENAS_PRACTICAS: readonly string[] = [
  "La técnica va antes que la carga: si la última repetición sale distinta a la primera, la serie terminó.",
  "Respirá: soltá el aire al hacer fuerza y no aguantes la respiración más de una repetición.",
  "Dormir y comer suficiente hacen tanto por tu progreso como la sesión.",
  "Con press de banca o sentadilla con barra, usá los topes del rack o pedí que alguien te asista.",
  "El dolor muscular de los días siguientes es normal al empezar o al cambiar de rutina, y baja con las semanas.",
  "Consultá a un profesional si un dolor dura más de unos días, te despierta de noche, baja por un brazo o una pierna, o viene con hormigueo.",
  TEXTO_SENALES_ALARMA,
  "Si estás embarazada, tomás medicación o tenés una condición de salud, mostrale el plan a tu médico antes de empezar.",
  "Los estiramientos no tienen que doler: llegá hasta una tensión cómoda. Dos o tres tandas de 20 a 30 segundos por lado alcanzan.",
];

/** Para qué está cada grupo de ejercicios en la app. La clave es el patrón de la ficha. */
export const POR_QUE_PATRON: Readonly<Record<string, string>> = {
  piernas:
    "Sentadillas, estocadas y prensa. Fortalecen cuádriceps y glúteos, que son los que te levantan de una silla y te suben una escalera, y cuidan las rodillas al repartir el esfuerzo.",
  "bisagra de cadera":
    "Pesos muertos, puentes y empujes de cadera. Enseñan a levantar algo del piso con la cadera y no con la espalda, y fortalecen glúteos e isquiotibiales.",
  empuje:
    "Flexiones y presses. Fortalecen pecho, hombros y tríceps. Se equilibran siempre con ejercicios de tirón para cuidar el hombro.",
  tirón:
    "Remos, dominadas y jalones. Fortalecen la espalda y la parte de atrás del hombro, que sostienen la postura y compensan las horas sentado.",
  core: "Planchas y variantes. Entrenan a la zona media para mantener el tronco quieto mientras brazos y piernas hacen fuerza, que es su trabajo en casi todos los demás ejercicios.",
  acondicionamiento:
    "Trabajo aeróbico suave. Sube la temperatura y la frecuencia cardíaca sin sumar carga a las articulaciones.",
  hombros:
    "Movilidad de hombro. Busca que el brazo llegue arriba de la cabeza sin que la espalda baja tenga que arquearse para compensar.",
  "columna torácica":
    "Movilidad de la parte media de la espalda. Si esa zona gira y se extiende, el cuello y la zona lumbar no tienen que hacerlo por ella.",
  cadera:
    "Movilidad de cadera. Una cadera que flexiona y rota bien le saca trabajo a la zona lumbar y a las rodillas en sentadillas y pesos muertos.",
  aductores:
    "Movilidad de la cara interna del muslo. Da lugar para abrir las rodillas en la sentadilla y en los desplazamientos laterales.",
  isquiotibiales:
    "Movilidad de la parte de atrás del muslo. Ayuda a inclinarte desde la cadera con la espalda estirada, sin encorvarte.",
  tobillos:
    "Movilidad de tobillo. Si la rodilla puede avanzar sobre el pie, la sentadilla baja sin que los talones se despeguen ni la espalda se incline de más.",
  muñecas: "Movilidad de muñeca. Prepara los apoyos de manos de flexiones y planchas.",
  cuello:
    "Movilidad suave de cuello. Alivia la tensión de las horas de pantalla; siempre sin forzar el final del recorrido.",
  postura:
    "Ejercicios de control. No buscan una postura perfecta: entrenan a los músculos que sostienen la escápula, el cuello y la pelvis para que puedas cambiar de posición con facilidad.",
};
