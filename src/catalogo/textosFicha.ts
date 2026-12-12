// REQ-F2-01 · REQ-F5-21 · TST-F2-001 · TST-F2-002 · TST-F5-055 · TASK-D1-06
// [SUPUESTO] textos borrador: revisión profesional antes del lanzamiento (PAR-45)
// Textos de la ficha de cada ejercicio de la biblioteca: cómo se hace, errores comunes y cuándo parar (DES-D1-06). Van
// aparte de `biblioteca.ts` para que no viajen en el JavaScript inicial: este módulo lo importan, de forma estática, solo
// la ficha (`features/biblioteca/Ficha.tsx`) y la referencia de la sesión (`features/sesion/Referencia.tsx`), que ya
// llegan en chunks diferidos; así el texto baja junto con la pantalla que lo muestra, sin estado de carga propio.
// No lo importes desde código del arranque (Plan, dominio, datos). Textos propios, generales y prudentes: no son
// indicación médica. Se generaron con un script desde la biblioteca de antes de TASK-D1-06, sin cambiar una letra.
import type { Ejercicio, EjercicioBase, TextosFicha } from "../domain/tipos";

export const TEXTOS_FICHA: Readonly<Record<string, TextosFicha>> = {
  "EJ-001": {
    pasos: [
      "Apoyá la barra sobre la espalda alta y sacala del soporte con los pies al ancho de los hombros",
      "Tomá aire, apretá el abdomen y bajá llevando la cadera atrás y las rodillas hacia los pies, hasta donde mantengas la espalda neutra y los talones apoyados (como referencia, la cadera a la altura de las rodillas)",
      "Subí empujando el piso con todo el pie",
    ],
    errores: ["Dejar que las rodillas se vayan hacia adentro", "Redondear la espalda al bajar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-002": {
    pasos: [
      "Apoyá la barra sobre los hombros por delante, con los codos altos",
      "Bajá con el torso erguido y las rodillas siguiendo la línea de los pies",
      "Subí sin perder la altura de los codos",
    ],
    errores: ["Bajar los codos y perder la barra", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-003": {
    pasos: [
      "Sostené la mancuerna contra el pecho con las dos manos",
      "Bajá entre las rodillas con el torso erguido",
      "Subí empujando el piso con todo el pie",
    ],
    errores: ["Inclinar el torso hacia adelante", "Cortar el recorrido a la mitad"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-004": {
    pasos: [
      "Parate de espaldas a un cajón o silla firme, con los pies al ancho de los hombros",
      "Bajá hasta rozar el asiento con la cadera atrás",
      "Subí empujando el piso sin tomar impulso",
    ],
    errores: ["Dejarse caer sobre el asiento", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-005": {
    pasos: [
      "Pisá la banda y sostenela a la altura de los hombros",
      "Bajá con la cadera atrás y las rodillas alineadas con los pies",
      "Subí manteniendo la banda tensa",
    ],
    errores: ["Soltar tensión de la banda arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-006": {
    pasos: [
      "Apoyá la espalda y la cadera en el respaldo, con los pies al ancho de los hombros",
      "Bajá controlando hasta que la rodilla llegue a unos 90°",
      "Empujá la plataforma sin trabar las rodillas arriba",
    ],
    errores: [
      "Despegar la cadera del asiento al bajar",
      "Bajar más de 90° con la espalda baja despegada",
      "Dejar que las rodillas se vayan hacia adentro",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-007": {
    pasos: [
      "Apoyá el empeine de la pierna de atrás en un banco y sostené las mancuernas a los costados",
      "Bajá en vertical hasta que la rodilla de adelante quede cerca de 90°",
      "Subí empujando con el pie de adelante",
    ],
    errores: ["Apoyar el peso en la pierna de atrás", "Dar un paso demasiado corto"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-008": {
    pasos: [
      "Parate derecho con los pies al ancho de la cadera",
      "Da un paso largo hacia atrás y bajá la rodilla de atrás hacia el piso",
      "Volvé a la posición inicial empujando con la pierna de adelante",
    ],
    errores: [
      "Dejar que la rodilla de adelante se vaya hacia adentro",
      "Perder el equilibrio por un paso muy estrecho",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-009": {
    pasos: [
      "Sostené una mancuerna en cada mano a los costados",
      "Da un paso largo y bajá la rodilla de atrás hacia el piso",
      "Empujá con la pierna de adelante y avanzá con la otra",
    ],
    errores: ["Pasos muy cortos", "Balancear el torso de un lado al otro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-010": {
    pasos: [
      "Parate frente a un cajón firme con una mancuerna en cada mano",
      "Apoyá todo el pie de una pierna y subí empujando con ella",
      "Bajá controlando con la misma pierna",
    ],
    errores: ["Impulsarse con la pierna de abajo", "Subir con el pie a medias sobre el cajón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-011": {
    pasos: [
      "Sentate con la espalda apoyada y el almohadón del rodillo sobre los tobillos",
      "Estirá las rodillas sin trabarlas con un movimiento fluido",
      "Bajá lentamente hasta la posición inicial",
    ],
    errores: ["Usar impulso para subir", "Despegar la cadera del asiento"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-012": {
    pasos: [
      "Apoyá los hombros bajo las almohadillas y la punta de los pies en el borde",
      "Subí sobre las puntas lo más alto que puedas",
      "Bajá lento hasta sentir el estiramiento",
    ],
    errores: ["Rebotar sin control", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-013": {
    pasos: [
      "Sentate con las puntas de los pies en el borde y la almohadilla sobre las rodillas",
      "Subí los talones lo más alto que puedas",
      "Bajá lento hasta estirar",
    ],
    errores: ["Rebotar en la parte baja", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-014": {
    pasos: [
      "Sentate con la espalda apoyada y las almohadillas por fuera de las rodillas",
      "Abrí las piernas con un movimiento controlado",
      "Volvé lento a la posición inicial",
    ],
    errores: ["Usar impulso", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-015": {
    pasos: [
      "Parate con la barra sobre la mitad del pie, cerca de las canillas, y los pies al ancho de la cadera",
      "Agarrá la barra, bajá la cadera hasta que las canillas toquen la barra y tensá la espalda antes de tirar",
      "Subí empujando el piso hasta quedar parado y bajá controlando",
    ],
    errores: ["Redondear la espalda", "Alejar la barra de las piernas al subir o al bajar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-016": {
    pasos: [
      "Apoyá la barra sobre la espalda alta con las rodillas apenas flexionadas",
      "Llevá la cadera atrás hasta sentir estirar atrás de los muslos, sin perder la espalda neutra",
      "Volvé a la posición inicial empujando la cadera hacia adelante",
    ],
    errores: ["Doblar demasiado las rodillas", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-017": {
    pasos: [
      "Sostené las mancuernas por delante de los muslos con las rodillas apenas flexionadas",
      "Llevá la cadera atrás con las mancuernas pegadas a las piernas hasta pasar apenas las rodillas",
      "Volvé a la posición inicial apretando los glúteos",
    ],
    errores: ["Redondear la espalda", "Separar las mancuernas del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-018": {
    pasos: [
      "Apoyá la espalda alta en un banco con la barra sobre la cadera",
      "Empujá con los talones y subí hasta alinear hombros, cadera y rodillas, con el mentón adentro",
      "Bajá controlando",
    ],
    errores: ["Arquear la zona lumbar arriba", "Subir con los pies muy lejos o muy cerca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-019": {
    pasos: [
      "Apoyá la espalda alta en un banco con la mancuerna sobre la cadera",
      "Empujá con los pies y subí la cadera hasta alinear el torso",
      "Bajá controlando",
    ],
    errores: ["Arquear la zona lumbar arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-020": {
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas y los pies apoyados",
      "Subí la cadera apretando los glúteos",
      "Bajá lento sin apoyar del todo",
    ],
    errores: ["Arquear la zona lumbar arriba", "Empujar con la punta de los pies"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-021": {
    pasos: [
      "Acostate boca arriba con una rodilla flexionada y la otra pierna estirada en el aire",
      "Subí la cadera empujando con el pie apoyado",
      "Bajá lento y repetí antes de cambiar de lado",
    ],
    errores: ["Dejar caer la cadera hacia un costado", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-022": {
    pasos: [
      "Ajustá la máquina para que el eje quede a la altura de la rodilla",
      "Llevá los talones hacia los glúteos de forma controlada",
      "Volvé lento sin soltar la carga de golpe",
    ],
    errores: ["Levantar la cadera del asiento", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-023": {
    pasos: [
      "Enganchá la tobillera a la polea baja y apoyate con las manos",
      "Llevá la pierna atrás con la rodilla casi estirada",
      "Volvé lento sin arquear la espalda",
    ],
    errores: ["Arquear la zona lumbar para subir más", "Balancear el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-024": {
    pasos: [
      "Sostené una mancuerna y apoyate en una pierna con la rodilla apenas flexionada",
      "Inclinate llevando la otra pierna atrás en línea con el torso",
      "Volvé a la posición inicial apretando el glúteo",
    ],
    errores: ["Rotar la cadera hacia un costado", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-025": {
    pasos: [
      "Acostate con los ojos bajo la barra, juntá y bajá los omóplatos y agarrá algo más ancho que los hombros",
      "Bajá la barra controlando hasta la parte baja del pecho, con los codos a unos 45° del torso",
      "Empujá hasta estirar los brazos",
    ],
    errores: [
      "Rebotar la barra en el pecho",
      "Despegar la cadera del banco",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-026": {
    pasos: [
      "Acostate en un banco plano con una mancuerna en cada mano y las palmas enfrentadas",
      "Bajá las mancuernas hasta que los codos queden cerca de 90°",
      "Empujá hasta estirar los brazos sin chocar las mancuernas",
    ],
    errores: ["Abrir mucho los codos", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-027": {
    pasos: [
      "Sentate en un banco inclinado con las mancuernas a la altura del pecho",
      "Empujá hacia arriba hasta estirar los brazos",
      "Bajá lento hasta sentir el pecho trabajar",
    ],
    errores: ["Inclinar demasiado el banco", "Arquear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-028": {
    pasos: [
      "Ajustá el asiento para que las manijas queden a la altura del pecho",
      "Empujá hasta estirar los brazos sin trabar los codos",
      "Volvé lento",
    ],
    errores: ["Levantar los hombros hacia las orejas", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-029": {
    pasos: [
      "Apoyá las manos algo más anchas que los hombros con el cuerpo en línea recta",
      "Bajá el pecho hacia el piso con los codos a unos 45°",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Abrir mucho los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-030": {
    pasos: [
      "Apoyá las manos en las agarraderas con las palmas enfrentadas",
      "Bajá el pecho entre las manos con el cuerpo en línea",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-031": {
    pasos: [
      "Pasá la banda por la espalda y agarrá los extremos a la altura del pecho",
      "Empujá hacia adelante hasta estirar los brazos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Soltar la banda de golpe", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-032": {
    pasos: [
      "Sostenete en las paralelas con los brazos estirados y el torso apenas inclinado",
      "Bajá hasta que los codos queden cerca de 90°",
      "Empujá hasta volver arriba",
    ],
    errores: ["Bajar demasiado", "Balancear las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-033": {
    pasos: [
      "Parate entre las poleas con un paso adelante y los codos apenas flexionados",
      "Cerrá los brazos al frente en un arco",
      "Volvé abriendo despacio hasta sentir el pecho estirar",
    ],
    errores: ["Flexionar y estirar los codos en cada repetición", "Usar impulso del torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-034": {
    pasos: [
      "Agarrá la barra a la altura de los hombros con los glúteos y el abdomen firmes",
      "Corré la cara hacia atrás, empujá en línea recta y terminá con la barra sobre la cabeza",
      "Bajá controlando hasta los hombros",
    ],
    errores: ["Arquear la zona lumbar", "Empujar con las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-035": {
    pasos: [
      "Sentate con la espalda apoyada y las mancuernas a la altura de los hombros",
      "Empujá hacia arriba hasta estirar los brazos",
      "Bajá lento hasta los hombros",
    ],
    errores: ["Arquear la espalda", "Bajar las mancuernas sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-036": {
    pasos: [
      "Ajustá el asiento para que las manijas queden a la altura de los hombros",
      "Empujá hasta estirar los brazos sin trabar los codos",
      "Volvé lento",
    ],
    errores: ["Despegar la espalda del respaldo", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-037": {
    pasos: [
      "Parate con una mancuerna en cada mano a los costados y los codos apenas flexionados",
      "Subí los brazos hacia los costados hasta la altura de los hombros",
      "Bajá lento",
    ],
    errores: ["Usar impulso del torso", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-038": {
    pasos: [
      "Apoyá las manos en un banco o mesa firme, algo más anchas que los hombros",
      "Bajá el pecho hacia el borde con el cuerpo en línea",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Apoyarse en una superficie que se mueva"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-039": {
    pasos: [
      "Con las rodillas algo flexionadas, inclinate desde la cadera hasta unos 45° con la espalda firme",
      "Llevá la barra hacia el abdomen llevando los codos atrás",
      "Bajá controlando",
    ],
    errores: ["Redondear la espalda", "Subirse con el torso para ayudar al tirón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-040": {
    pasos: [
      "Apoyá el pecho en un banco inclinado con una mancuerna en cada mano",
      "Llevá los codos atrás y juntá los omóplatos",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Encoger los hombros", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-041": {
    pasos: [
      "Apoyá una mano y una rodilla en el banco con la espalda firme",
      "Llevá la mancuerna hacia la cadera con el codo pegado",
      "Bajá controlando",
    ],
    errores: ["Rotar el torso para subir la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-042": {
    pasos: [
      "Sentate con los pies apoyados y el pecho erguido",
      "Llevá la manija hacia el abdomen juntando los omóplatos",
      "Volvé lento estirando los brazos",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-043": {
    pasos: [
      "Sentate con las piernas estiradas y la banda en los pies",
      "Llevá los codos atrás juntando los omóplatos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Redondear la espalda", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-044": {
    pasos: [
      "Colgate con las palmas hacia adelante, algo más ancho que los hombros, y bajá los hombros lejos de las orejas",
      "Tirá del cuerpo hacia arriba llevando los codos a las costillas",
      "Bajá controlando hasta estirar los brazos",
    ],
    errores: ["Usar impulso de las piernas", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-045": {
    pasos: [
      "Colocá el lastre de forma segura y agarrate de la barra",
      "Tirá hacia arriba llevando los codos a las costillas",
      "Bajá controlando hasta estirar los brazos",
    ],
    errores: ["Balancearse con el peso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-046": {
    pasos: [
      "Pasá la banda por la barra y apoyá una rodilla o los pies en ella",
      "Tirá hacia arriba llevando los codos a las costillas",
      "Bajá controlando",
    ],
    errores: ["Usar impulso", "Dejar los hombros muy cerca de las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-047": {
    pasos: [
      "Sentate con los muslos fijos y agarrá la barra algo más ancho que los hombros",
      "Bajá los hombros y tirá la barra hacia la parte alta del pecho llevando los codos abajo",
      "Volvé lento hasta estirar los brazos",
    ],
    errores: ["Inclinarse demasiado hacia atrás", "Llevar la barra detrás de la nuca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-048": {
    pasos: [
      "Sentate con los muslos fijos y agarrá el agarre neutro",
      "Tirá hacia el pecho llevando los codos abajo",
      "Volvé lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-049": {
    pasos: [
      "Enganchá la cuerda en la polea a la altura de la cara",
      "Tirá hacia la frente con los codos altos y terminá con las manos al lado de las orejas",
      "Volvé lento",
    ],
    errores: ["Usar demasiada carga", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-050": {
    pasos: [
      "Enganchá la banda a la altura de la cara y agarrá los extremos",
      "Tirá hacia la frente con los codos altos y terminá con las manos al lado de las orejas",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-051": {
    pasos: [
      "Sostené la barra por delante de los muslos con los brazos estirados",
      "Subí los hombros hacia las orejas sin rotarlos",
      "Bajá lento",
    ],
    errores: ["Usar demasiada carga", "Rotar los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-052": {
    pasos: [
      "Agarrá la barra con las palmas hacia arriba y los codos pegados al cuerpo",
      "Subí la barra flexionando los codos",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Despegar los codos del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-053": {
    pasos: [
      "Sostené una mancuerna en cada mano con las palmas hacia adelante",
      "Subí flexionando los codos sin moverlos",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-054": {
    pasos: [
      "Sostené una mancuerna en cada mano con las palmas enfrentadas",
      "Subí flexionando los codos sin moverlos",
      "Bajá lento",
    ],
    errores: ["Balancear el torso", "Girar la muñeca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-055": {
    pasos: [
      "Acostate en un banco con la barra sobre el pecho y los brazos estirados",
      "Bajá la barra hacia la frente flexionando solo los codos",
      "Volvé a estirar los brazos",
    ],
    errores: ["Abrir los codos hacia los costados", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-056": {
    pasos: [
      "Parate frente a la polea alta con la cuerda y los codos pegados al cuerpo",
      "Estirá los brazos hacia abajo abriendo la cuerda",
      "Volvé lento hasta 90° de codo",
    ],
    errores: ["Mover los codos", "Inclinar el torso para empujar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-057": {
    pasos: [
      "Sujetá la banda arriba y agarrá el otro extremo con los codos pegados",
      "Estirá los brazos hacia abajo",
      "Volvé lento",
    ],
    errores: ["Mover los codos", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-058": {
    pasos: [
      "Apoyá los antebrazos y la punta de los pies en el piso",
      "Mantené el cuerpo en una línea recta, con abdomen y glúteos firmes",
      "Respirá con calma mientras sostenés",
    ],
    errores: ["Dejar caer la cadera", "Levantar la cadera hacia el techo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-059": {
    pasos: [
      "Acostate de costado con el antebrazo apoyado bajo el hombro",
      "Subí la cadera hasta alinear el cuerpo",
      "Sostené respirando con calma",
    ],
    errores: ["Dejar caer la cadera", "Rotar el torso hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-060": {
    pasos: [
      "Acostate boca arriba con los brazos al techo y las rodillas a 90°",
      "Estirá un brazo y la pierna contraria sin despegar la espalda baja del piso",
      "Volvé y cambiá de lado",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-061": {
    pasos: [
      "Apoyate en cuatro puntos con la espalda neutra",
      "Estirá un brazo y la pierna contraria en línea con el torso",
      "Volvé y cambiá de lado",
    ],
    errores: ["Rotar la cadera", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-062": {
    pasos: [
      "Parate de costado a la banda con las manos al pecho",
      "Estirá los brazos al frente sin que el torso rote",
      "Volvé lento al pecho",
    ],
    errores: ["Dejar que la banda te gire", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-063": {
    pasos: [
      "Ajustá el asiento para que la rodilla quede apenas flexionada abajo",
      "Pedaleá a un ritmo en el que puedas hablar",
      "Mantené la espalda estirada, sin encorvarte",
    ],
    errores: ["Pedalear con el asiento muy bajo", "Apoyarse en el manubrio"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-064": {
    pasos: [
      "Parate dentro de la barra hexagonal con los pies al ancho de la cadera",
      "Bajá la cadera, agarrá el centro de las manijas y tensá la espalda antes de subir",
      "Subí empujando el piso y bajá controlando",
    ],
    errores: ["Redondear la espalda", "Tirar con los brazos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-065": {
    pasos: [
      "Colocate bajo una barra baja y agarrala algo más ancho que los hombros",
      "Llevá el pecho a la barra con el cuerpo en línea",
      "Bajá controlando",
    ],
    errores: ["Dejar caer la cadera", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-066": {
    pasos: [
      "Inclinate con una mancuerna en cada mano y los codos apenas flexionados",
      "Abrí los brazos hacia los costados",
      "Bajá lento",
    ],
    errores: ["Usar impulso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-067": {
    pasos: [
      "Sujetá la banda arriba y agarrá los extremos con los brazos estirados",
      "Tirá hacia el pecho llevando los codos abajo",
      "Volvé lento",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-068": {
    pasos: [
      "Parate frente a la polea baja con los codos pegados al cuerpo",
      "Subí flexionando los codos",
      "Bajá lento",
    ],
    errores: ["Balancear el torso", "Despegar los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-069": {
    pasos: [
      "Parate frente a la polea alta con los brazos casi estirados",
      "Llevá la barra hacia los muslos con los brazos rectos",
      "Volvé lento",
    ],
    errores: ["Flexionar los codos", "Encorvar la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-070": {
    pasos: [
      "Enganchá la manija a la polea baja y parate de costado",
      "Subí el brazo hacia el costado hasta la altura del hombro",
      "Bajá lento",
    ],
    errores: ["Usar impulso del torso", "Subir el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-071": {
    pasos: [
      "Acostate en un banco con una mancuerna en una mano",
      "Empujá hacia arriba hasta estirar el brazo",
      "Bajá lento y repetí antes de cambiar",
    ],
    errores: ["Girar el torso hacia el costado", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-072": {
    pasos: [
      "Parate con los pies bien abiertos y las puntas hacia afuera, con una mancuerna entre las piernas",
      "Bajá con el torso erguido",
      "Subí empujando el piso",
    ],
    errores: ["Cerrar las rodillas hacia adentro", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-073": {
    pasos: [
      "Parate con los pies juntos y una mancuerna al pecho",
      "Da un paso largo hacia un costado y bajá sobre esa pierna",
      "Volvé empujando el piso",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Despegar el talón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-074": {
    pasos: [
      "Colocá la banda sobre las rodillas o los tobillos",
      "Abrí una pierna hacia el costado manteniendo el torso quieto",
      "Volvé lento",
    ],
    errores: ["Inclinar el torso", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-075": {
    pasos: [
      "Acostate boca abajo con la banda en los tobillos y anclada",
      "Llevá el talón hacia el glúteo",
      "Volvé lento",
    ],
    errores: ["Levantar la cadera", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-076": {
    pasos: [
      "Colgate de la barra con los brazos estirados",
      "Subí las rodillas hacia el pecho sin balancearte",
      "Bajá controlando",
    ],
    errores: ["Balancearse", "Soltar las piernas de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-077": {
    pasos: [
      "Enganchá la banda arriba y agarrá el extremo con las dos manos",
      "Llevá la banda en diagonal hacia la cadera contraria rotando el torso",
      "Volvé lento",
    ],
    errores: ["Mover solo los brazos", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-078": {
    pasos: [
      "Agarrá una mancuerna en cada mano y parate derecho",
      "Caminá con pasos cortos manteniendo el torso erguido",
      "Dejá los hombros bajos y el abdomen firme",
    ],
    errores: ["Inclinar el torso hacia un costado", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-079": {
    pasos: [
      "Sostené la banda o el palo con las manos bien separadas",
      "Llevá los brazos estirados por encima de la cabeza y hacia atrás sin forzar",
      "Volvé al frente con el mismo recorrido",
    ],
    errores: ["Agarrar muy cerca y forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-080": {
    pasos: [
      "Apoyá espalda, cabeza y brazos en la pared con los codos a 90°",
      "Subí solo hasta donde no se despeguen la espalda baja ni las muñecas",
      "Bajá con calma",
    ],
    errores: ["Despegar la espalda baja de la pared", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-081": {
    pasos: [
      "Apoyá el antebrazo en el marco con el codo a la altura del hombro",
      "Da un paso adelante hasta sentir un estiramiento suave en el pecho",
      "Respirá hondo y soltá",
    ],
    errores: ["Dejar que el hombro se vaya hacia adelante", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-082": {
    pasos: [
      "Sostené la banda con los codos pegados a las costillas y doblados a 90°",
      "Abrí los antebrazos hacia afuera",
      "Volvé lento",
    ],
    errores: ["Despegar los codos del cuerpo", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-083": {
    pasos: [
      "Acostate de costado con las rodillas a la altura de la cadera y los brazos al frente",
      "Abrí el brazo de arriba hacia atrás siguiéndolo con la mirada",
      "Volvé y repetí",
    ],
    errores: ["Despegar las rodillas entre sí", "Forzar el brazo hacia el piso"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-084": {
    pasos: [
      "Sentate en una silla con respaldo y las manos detrás de la cabeza",
      "Dejá que la espalda alta se apoye y se extienda sobre el respaldo",
      "Volvé a la posición inicial",
    ],
    errores: ["Arquear la zona lumbar", "Tirar del cuello con las manos"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-085": {
    pasos: [
      "Apoyate en cuatro puntos con las manos bajo los hombros",
      "Exhalá y redondeá la espalda empujando el piso, desde la pelvis hasta la cabeza",
      "Llevá el pecho hacia adelante y arriba",
    ],
    errores: ["Mover muy rápido", "Dejar caer el cuello"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-086": {
    pasos: [
      "Apoyate en cuatro puntos y pasá un brazo por debajo del otro",
      "Bajá el hombro y la cabeza hacia el piso girando el torso",
      "Volvé y repetí del otro lado",
    ],
    errores: ["Forzar el giro del cuello", "Perder el apoyo de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-087": {
    pasos: [
      "Arrodillate en una rodilla con el otro pie al frente",
      "Meté la cola, apretá el glúteo de atrás y recién ahí llevá la cadera apenas adelante",
      "Mantené respirando con calma",
    ],
    errores: ["Arquear la zona lumbar", "Adelantar demasiado la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-088": {
    pasos: [
      "Sentate con una pierna adelante y otra al costado, ambas a 90°",
      "Mantené el torso erguido",
      "Con la espalda estirada, sin encorvarte, inclinate desde la cadera sobre la espinilla de adelante",
    ],
    errores: ["Forzar la postura hasta sentir dolor", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-089": {
    pasos: [
      "Acostate boca arriba y apoyá un tobillo sobre la rodilla contraria",
      "Llevá el muslo de abajo hacia el pecho",
      "Mantené respirando",
    ],
    errores: ["Tirar con fuerza de la pierna", "Levantar la cabeza"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-090": {
    pasos: [
      "Apoyate en cuatro puntos y abrí las rodillas lo que te resulte cómodo",
      "Llevá la cadera hacia atrás con la espalda neutra",
      "Volvé al centro",
    ],
    errores: ["Forzar la apertura", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-091": {
    pasos: [
      "Acostate boca arriba con la banda en el pie y la pierna estirada hacia el techo",
      "Tirá suavemente de la banda hasta sentir un estiramiento",
      "Mantené respirando",
    ],
    errores: ["Doblar la rodilla de más", "Forzar hasta sentir dolor"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-092": {
    pasos: [
      "Acostate boca arriba con una pierna doblada y la otra estirada",
      "Subí la pierna estirada hasta donde puedas sin doblar la rodilla",
      "Bajá lento",
    ],
    errores: ["Levantar la cadera", "Doblar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-093": {
    pasos: [
      "Parate frente a una pared con un pie adelante",
      "Llevá la rodilla hacia la pared sin levantar el talón",
      "Volvé y, si la tocás fácil, alejá un poco el pie",
    ],
    errores: ["Levantar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-094": {
    pasos: [
      "Apoyá las manos en la pared y estirá una pierna hacia atrás",
      "Empujá el talón de atrás hacia el piso",
      "Mantené respirando",
    ],
    errores: ["Despegar el talón", "Rotar el pie hacia afuera"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-095": {
    pasos: [
      "Parate con los brazos relajados a los costados",
      "Dibujá círculos suaves con los hombros hacia atrás",
      "Cambiá de sentido",
    ],
    errores: ["Hacer círculos muy rápidos", "Encoger demasiado"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-096": {
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas y los brazos al costado",
      "Deslizá los brazos por el piso por encima de la cabeza",
      "Volvé lento",
    ],
    errores: ["Arquear la zona lumbar", "Despegar los codos del piso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-097": {
    pasos: [
      "Apoyá las manos en un banco y llevá el pecho hacia el piso",
      "Dejá la cabeza entre los brazos y bajá el torso",
      "Mantené respirando",
    ],
    errores: ["Arquear demasiado la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-098": {
    pasos: [
      "Agarrate de la barra con los brazos estirados y los pies cerca del piso",
      "Relajá los hombros y dejá colgar el cuerpo",
      "Mantené el tiempo que te resulte cómodo",
    ],
    errores: ["Colgarse hasta el cansancio total", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-099": {
    pasos: [
      "Llevá un brazo por encima de la cabeza y flexioná el codo",
      "Con la otra mano, empujá suavemente el codo hacia atrás",
      "Mantené respirando",
    ],
    errores: ["Tirar con fuerza", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-100": {
    pasos: [
      "Sentate derecho con las rodillas juntas y el palo detrás de los hombros",
      "Girá el torso hacia un lado sin mover la cadera",
      "Volvé al centro y cambiá de lado",
    ],
    errores: ["Girar solo los brazos", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-101": {
    pasos: [
      "Arrodillate en una rodilla con las manos detrás de la cabeza",
      "Girá el torso hacia la pierna de adelante",
      "Volvé al centro",
    ],
    errores: ["Perder la posición de la cadera", "Forzar el giro"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-102": {
    pasos: [
      "Apoyate en cuatro puntos y poné una mano detrás de la cabeza",
      "Abrí el codo hacia el techo girando el torso",
      "Volvé lento",
    ],
    errores: ["Mover la cadera", "Tirar del cuello"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-103": {
    pasos: [
      "Arrodillate y estirá los brazos adelante en el piso",
      "Caminá con las manos hacia un costado hasta sentir el estiramiento",
      "Mantené y volvé al centro",
    ],
    errores: ["Forzar el estiramiento", "Despegar la cadera de los talones"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-104": {
    pasos: [
      "Apoyate en cuatro puntos y levantá una rodilla",
      "Dibujá círculos amplios con la cadera",
      "Cambiá de pierna",
    ],
    errores: ["Mover la espalda", "Hacer círculos muy rápidos"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-105": {
    pasos: [
      "Sostenete de una columna o un soporte firme",
      "Bajá en cuclillas hasta donde te resulte cómodo",
      "Mantené respirando",
    ],
    errores: ["Despegar los talones", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-106": {
    pasos: [
      "Da una estocada larga y apoyá la mano contraria en el piso, por dentro del pie de adelante",
      "Abrí el otro brazo hacia el techo girando el pecho hacia la pierna de adelante",
      "Volvé y cambiá de lado",
    ],
    errores: ["Forzar la rotación", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-107": {
    pasos: [
      "Sentate con las plantas de los pies juntas y las rodillas abiertas",
      "Mantené la espalda estirada, sin encorvarte",
      "Empujá suavemente las rodillas hacia el piso",
    ],
    errores: ["Redondear la espalda", "Rebotar las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-108": {
    pasos: ["Apoyate en una pared con una mano", "Balanceá la pierna adelante y atrás con control", "Cambiá de pierna"],
    errores: ["Balancear con fuerza", "Arquear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-109": {
    pasos: [
      "Apoyate en una pared con las dos manos",
      "Balanceá una pierna de un lado al otro con control",
      "Cambiá de pierna",
    ],
    errores: ["Balancear con fuerza", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-110": {
    pasos: [
      "Sentate en una silla y cruzá un tobillo sobre la rodilla contraria",
      "Inclinate hacia adelante con la espalda estirada, sin encorvarte",
      "Mantené respirando",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-111": {
    pasos: [
      "Parate con un palo pegado a la espalda y las rodillas apenas flexionadas",
      "Llevá la cadera atrás con el palo apoyado",
      "Volvé a la posición inicial",
    ],
    errores: ["Despegar el palo de la espalda", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-112": {
    pasos: [
      "Acostate boca arriba con una toalla bajo un pie",
      "Deslizá el talón hacia adelante hasta estirar la pierna",
      "Volvé lento",
    ],
    errores: ["Levantar la cadera", "Forzar la pierna"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-113": {
    pasos: [
      "Sentate en el borde de una silla con una pierna estirada",
      "Inclinate hacia adelante con la espalda estirada, sin encorvarte",
      "Mantené respirando",
    ],
    errores: ["Redondear la espalda", "Bloquear la rodilla de forma brusca"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-114": {
    pasos: [
      "Apoyá el talón en un escalón bajo con la rodilla casi estirada",
      "Inclinate hacia adelante con la espalda estirada, sin encorvarte",
      "Mantené respirando",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-115": {
    pasos: [
      "Sentate o parate con un pie suelto",
      "Dibujá círculos amplios con el tobillo",
      "Cambiá de sentido y de pie",
    ],
    errores: ["Hacer círculos muy rápidos", "Mover la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-116": {
    pasos: [
      "Parate frente a una pared y flexioná la rodilla de la pierna de atrás",
      "Empujá el talón de atrás hacia el piso",
      "Mantené respirando",
    ],
    errores: ["Despegar el talón", "Rotar el pie"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-117": {
    pasos: [
      "Enganchá la banda detrás tuyo y pasala por el frente del tobillo, bien abajo",
      "Llevá la rodilla hacia adelante sin despegar el talón",
      "Volvé lento",
    ],
    errores: ["Despegar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-118": {
    pasos: [
      "Apoyá la espalda en la pared con los pies un paso adelante",
      "Subí las puntas de los pies hacia las canillas",
      "Bajá lento",
    ],
    errores: ["Mover las rodillas", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-119": {
    pasos: [
      "Sentate en el piso con las rodillas flexionadas y los pies apoyados",
      "Dejá caer las dos rodillas hacia un lado",
      "Pasá al otro lado sin usar las manos si podés",
    ],
    errores: ["Forzar el giro", "Apoyarte en las manos de más"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-120": {
    pasos: [
      "Sentate en 90/90 con el pie de adelante flexionado",
      "Rotá la cadera levantando la espinilla de atrás",
      "Volvé lento",
    ],
    errores: ["Forzar la rotación", "Perder la posición del torso"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-121": {
    pasos: [
      "Sentate en 90/90 con las manos apoyadas",
      "Llevá las rodillas hacia el costado contrario rotando la cadera",
      "Volvé al centro",
    ],
    errores: ["Forzar la rotación", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-122": {
    pasos: [
      "Apoyate en cuatro puntos y llevá una rodilla hacia la mano del mismo lado",
      "Estirá la otra pierna hacia atrás",
      "Inclinate suavemente hacia adelante",
    ],
    errores: ["Forzar el descenso", "Perder la posición de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-123": {
    pasos: ["Parate sobre una pierna y subí la rodilla hacia el pecho", "Abrazala unos segundos", "Bajá y alterná"],
    errores: ["Perder el equilibrio", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-124": {
    pasos: [
      "Parate sobre una pierna y agarrá la otra por el tobillo y la rodilla",
      "Llevala hacia el pecho sin inclinar el torso",
      "Bajá y alterná",
    ],
    errores: ["Inclinar el torso hacia adelante", "Forzar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-125": {
    pasos: [
      "Da una estocada larga y subí los brazos por encima de la cabeza",
      "Llevá la cadera adelante",
      "Volvé y cambiá de pierna",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-126": {
    pasos: [
      "Arrodillate de espaldas a una pared con la espinilla apoyada contra ella",
      "Apretá el glúteo, meté la cola y subí el torso hasta sentirlo adelante del muslo",
      "Mantené respirando",
    ],
    errores: ["Forzar la rodilla", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-127": {
    pasos: [
      "Parate con las piernas abiertas y las rodillas apenas flexionadas",
      "Bajá la cadera hacia un lado con el torso erguido",
      "Volvé al centro y alterná",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-128": {
    pasos: [
      "Apoyate en cuatro puntos con las rodillas abiertas",
      "Llevá la cadera hacia atrás y rotá una pierna hacia afuera",
      "Volvé y alterná",
    ],
    errores: ["Forzar la apertura", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-129": {
    pasos: [
      "Sentate con las piernas abiertas en V y la espalda estirada, sin encorvarte",
      "Inclinate hacia adelante con las manos al frente",
      "Volvé al centro",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-130": {
    pasos: [
      "Parate con las piernas abiertas en V",
      "Inclinate hacia adelante con la espalda estirada, sin encorvarte",
      "Volvé al centro",
    ],
    errores: ["Redondear la espalda", "Doblar las rodillas de más"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-131": {
    pasos: [
      "Apoyate en cuatro puntos y estirá una pierna hacia el costado",
      "Llevá la cadera hacia atrás con control",
      "Volvé y alterná",
    ],
    errores: ["Forzar el estiramiento", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-132": {
    pasos: [
      "Apoyate en cuatro puntos con una pierna estirada al costado",
      "Pasá un brazo por debajo del torso",
      "Volvé y alterná",
    ],
    errores: ["Forzar el giro", "Perder el apoyo de la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-133": {
    pasos: [
      "Parate con las piernas bien abiertas y sostenete de algo firme",
      "Bajá hacia un lado flexionando una rodilla",
      "Volvé al centro y alterná",
    ],
    errores: ["Despegar el talón de la pierna que baja", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-134": {
    pasos: [
      "Parate derecho y subí una pierna estirada al frente",
      "Tocá la punta del pie con la mano contraria si podés",
      "Bajá y alterná",
    ],
    errores: ["Doblar la rodilla de más", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-135": {
    pasos: [
      "Apoyá las manos en la pared a la altura de la cadera",
      "Llevá la cadera hacia atrás con la espalda estirada, sin encorvarte",
      "Volvé a la posición inicial",
    ],
    errores: ["Redondear la espalda", "Doblar demasiado las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-136": {
    pasos: [
      "Arrodillate frente a un banco con las manos juntas y los codos apoyados",
      "Llevá el pecho hacia el piso",
      "Mantené respirando",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-137": {
    pasos: [
      "Arrodillate frente a un cajón con los codos apoyados y las manos juntas",
      "Bajá el pecho hacia el piso, con los codos doblados y las manos hacia la nuca",
      "Mantené respirando",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-138": {
    pasos: [
      "Apoyá las manos en la pared y caminá hacia atrás",
      "Llevá el pecho hacia el piso con los brazos estirados",
      "Mantené respirando",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-139": {
    pasos: [
      "Apoyá una mano en la pared con el brazo estirado",
      "Girá el torso hacia el lado contrario",
      "Mantené respirando",
    ],
    errores: ["Forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-140": {
    pasos: [
      "Acostate boca abajo con las manos bajo los hombros",
      "Subí el pecho con suavidad sin forzar",
      "Bajá con control",
    ],
    errores: ["Forzar la zona lumbar", "Levantar los hombros hacia las orejas"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-141": {
    pasos: [
      "Sentate con las piernas abiertas y un brazo al costado",
      "Dibujá un arco con el brazo por encima de la cabeza",
      "Volvé y alterná",
    ],
    errores: ["Forzar la zona lumbar", "Mover muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-142": {
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas y subí la cadera",
      "Llevá un brazo hacia el costado contrario",
      "Volvé y alterná",
    ],
    errores: ["Forzar la zona lumbar", "Perder el apoyo de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-143": {
    pasos: [
      "Apoyate en la pared con las manos y los pies un paso atrás",
      "Subí un talón mientras el otro baja",
      "Alterná con control",
    ],
    errores: ["Hacerlo muy rápido", "Despegar los talones del piso"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-144": {
    pasos: [
      "Parate en el borde de un escalón con los talones en el aire",
      "Bajá un talón lento mientras el otro sube",
      "Alterná con control",
    ],
    errores: ["Perder el equilibrio", "Rebotar"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-145": {
    pasos: [
      "Apoyate en cuatro puntos con los dedos hacia adelante",
      "Llevá el peso hacia atrás sin despegar las palmas",
      "Volvé lento",
    ],
    errores: ["Forzar la muñeca", "Apoyar solo la punta de los dedos"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-146": {
    pasos: [
      "Sentate con la espalda estirada, sin encorvarte, y los hombros bajos",
      "Inclinate despacio hacia un lado y rotá suave",
      "Volvé al centro y alterná",
    ],
    errores: ["Hacer giros rápidos", "Forzar con las manos"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-147": {
    pasos: [
      "Sentate con la espalda estirada, sin encorvarte",
      "Llevá despacio la oreja hacia el hombro y bajá el hombro contrario",
      "Mantené respirando",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-148": {
    pasos: [
      "Sentate derecho y girá la cabeza hacia un lado mirando al piso",
      "Llevá la nariz hacia la axila suavemente",
      "Mantené respirando",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-149": {
    pasos: [
      "Apoyate en cuatro puntos con las manos bajo los hombros",
      "Girá las muñecas y movelas en círculos",
      "Cambiá de sentido",
    ],
    errores: ["Forzar el apoyo", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-150": {
    pasos: [
      "Estirá un brazo al frente con la palma hacia arriba",
      "Con la otra mano, llevá los dedos suavemente hacia abajo",
      "Repetí con la palma hacia abajo",
    ],
    errores: ["Tirar con fuerza", "Doblar el codo"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-151": {
    pasos: [
      "Sentate o parate con la mirada al frente",
      "Deslizá la cabeza hacia atrás en línea recta, sin bajar la mirada",
      "Sostené unos 5 segundos sin apretar y volvé",
    ],
    errores: ["Inclinar la cabeza hacia abajo", "Tirar con el cuello"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-152": {
    pasos: [
      "Con los pies un paso adelante y las rodillas flojas, apoyá espalda, cabeza y brazos en la pared con los codos a 90°",
      "Subí y bajá los brazos por la pared",
      "Mantené el contacto",
    ],
    errores: ["Despegar la espalda baja", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-153": {
    pasos: [
      "Acostate boca abajo con los brazos a los costados",
      "Subí un brazo y la pierna contraria unos centímetros",
      "Bajá y alterná",
    ],
    errores: ["Levantar mucho el torso", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-154": {
    pasos: [
      "Acostate boca abajo con los brazos adelante",
      "Levantá los brazos en forma de Y, luego T, luego W",
      "Bajá con control",
    ],
    errores: ["Levantar mucho el torso", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-155": {
    pasos: ["Sostené la banda con los brazos al frente", "Abrí los brazos juntando los omóplatos", "Volvé lento"],
    errores: ["Encoger los hombros", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-156": {
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas",
      "Aplastá la espalda baja contra el piso inclinando la pelvis",
      "Volvé a la posición inicial",
    ],
    errores: ["Levantar los glúteos", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-157": {
    pasos: [
      "Acostate boca arriba con las piernas apoyadas sobre una silla a 90°",
      "Inhalá por la nariz inflando las costillas",
      "Exhalá largo por la boca hasta sentir que las costillas bajan",
    ],
    errores: ["Elevar los hombros al inhalar", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-158": {
    pasos: [
      "Sostené una banda con los brazos estirados al frente",
      "Separá los brazos hacia los costados",
      "Volvé lento",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-159": {
    pasos: ["Apoyá los antebrazos en la pared", "Deslizá los brazos hacia arriba empujando la pared", "Bajá lento"],
    errores: ["Arquear la zona lumbar", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-160": {
    pasos: [
      "Apoyate en cuatro puntos con los brazos estirados",
      "Separá los omóplatos empujando el piso",
      "Volvé lento",
    ],
    errores: ["Doblar los codos", "Hundir el pecho"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-161": {
    pasos: ["Acostate boca abajo con las piernas estiradas", "Subí una pierna unos centímetros", "Bajá y alterná"],
    errores: ["Levantar mucho la pierna", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-162": {
    pasos: [
      "Apoyá la espalda en la pared con los pies un paso adelante",
      "Apoyá la espalda baja, bajá las costillas y respirá lento por la nariz",
      "Soltá y repetí",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-163": {
    pasos: [
      "Apoyá la punta de un pie en el borde del escalón y una mano en la pared para el equilibrio",
      "Dejá la rodilla casi estirada y la otra pierna en el aire",
      "Bajá el talón despacio por debajo del escalón",
      "Subí lo más alto que puedas y hacé una pausa arriba",
    ],
    errores: ["Rebotar abajo", "Doblar la rodilla para empujar", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-164": {
    pasos: [
      "Pisá la banda con los dos pies, separados al ancho de la cadera",
      "Llevá las manos a la altura de los hombros",
      "Con el abdomen y los glúteos firmes, empujá hacia arriba hasta estirar los brazos",
      "Bajá lento hasta los hombros",
    ],
    errores: ["Arquear la zona lumbar", "Encoger los hombros hacia las orejas", "Soltar la bajada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-165": {
    pasos: [
      "Desde la posición de flexión, caminá con los pies hacia las manos",
      "Subí la cadera hasta formar una V invertida",
      "Doblá los codos, a unos 45° del cuerpo",
      "Bajá la cabeza hacia un punto delante de las manos, sin apoyarla",
      "Empujá hasta estirar los brazos",
    ],
    errores: [
      "Abrir los codos hacia los costados",
      "Bajar la cadera y convertirlo en una flexión común",
      "Apoyar la cabeza en el piso o cargar peso en ella",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-166": {
    pasos: [
      "Subí a la posición de arriba con un banco o un escalón firme, con el mentón sobre la barra",
      "Bajá en 3 a 5 segundos hasta estirar los brazos",
      "Mantené los hombros activos durante toda la bajada",
      "Apoyá los pies y volvé a subir sin tirar",
    ],
    errores: ["Soltarse de golpe abajo", "Bajar en menos de 3 segundos", "Balancearse"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-167": {
    pasos: [
      "Agarrá una mancuerna con una sola mano, al costado del cuerpo",
      "Caminá con pasos cortos y el torso derecho",
      "No te inclines hacia el lado del peso ni hacia el otro",
      "A la vuelta, cambiá de mano",
    ],
    errores: ["Inclinarse hacia el peso", "Encoger el hombro", "Alejar la mancuerna del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-168": {
    pasos: [
      "Sentate en el piso con las piernas estiradas y atá la banda a algo firme frente a tus pies",
      "Pasá la banda por el empeine de un pie, con la punta estirada hacia adelante",
      "Tirá de la punta del pie hacia la canilla",
      "Volvé lento hasta estirar el pie y cambiá de lado al terminar",
    ],
    errores: ["Doblar la rodilla para ayudarte", "Soltar el pie de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-169": {
    pasos: [
      "Parate derecho y subí las puntas de los pies, apoyado solo en los talones",
      "Caminá con pasos cortos sin bajar las puntas",
      "Mantené el torso derecho y los brazos sueltos",
      "Al terminar, apoyá los pies enteros",
    ],
    errores: ["Bajar las puntas en cada paso", "Inclinarse hacia atrás", "Dar pasos largos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-170": {
    pasos: [
      "Sentate en el borde de un banco alto, con los pies colgando sin tocar el piso",
      "Poné una mancuerna liviana parada entre los pies, con el disco de arriba sobre los empeines",
      "Subí las puntas de los pies hacia las canillas",
      "Bajá lento hasta estirar los pies",
    ],
    errores: ["Usar una mancuerna tan pesada que se resbale", "Mover las piernas para ayudarte"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-171": {
    pasos: [
      "Parate con los talones en el borde de un escalón y la punta de los pies en el aire",
      "Apoyá una mano en la pared para el equilibrio",
      "Bajá las puntas despacio por debajo del escalón",
      "Subí las puntas lo más alto que puedas, sin mover los talones",
    ],
    errores: ["Doblar las rodillas", "Rebotar abajo", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-172": {
    pasos: [
      "Parate derecho con una mancuerna en cada mano, a los costados del cuerpo",
      "Separá los pies al ancho de la cadera",
      "Subí sobre las puntas lo más alto que puedas y hacé una pausa arriba",
      "Bajá lento hasta apoyar los talones",
    ],
    errores: ["Rebotar sin control", "Inclinar el cuerpo hacia adelante", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-173": {
    pasos: [
      "Sentate en un banco con la espalda derecha y los pies apoyados",
      "Sostené una mancuerna con las dos manos y los brazos estirados por encima de la cabeza",
      "Bajá la mancuerna por detrás de la cabeza doblando los codos, que siguen apuntando hacia arriba",
      "Estirá los brazos para volver arriba",
    ],
    errores: ["Abrir los codos hacia los costados", "Arquear la espalda baja", "Bajar la mancuerna de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-174": {
    pasos: [
      "Parate derecho con una mancuerna en cada mano, a los costados del cuerpo",
      "Con los brazos estirados, subí los hombros hacia las orejas",
      "Hacé una pausa arriba sin rotar los hombros",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Rotar los hombros en círculos", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-175": {
    pasos: [
      "Parate frente a la polea baja con una barra o dos agarres en las manos",
      "Con los brazos estirados delante de los muslos, subí los hombros hacia las orejas",
      "Hacé una pausa arriba",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Inclinarte hacia la polea", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-176": {
    pasos: [
      "Pisá la banda con los dos pies, separados al ancho de la cadera",
      "Agarrá un extremo con cada mano, con los brazos estirados a los costados",
      "Subí los hombros hacia las orejas y hacé una pausa arriba",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-177": {
    pasos: [
      "Parate entre dos poleas altas y cruzá los cables: la mano derecha agarra el de la izquierda y al revés",
      "Empezá con los brazos cruzados delante del cuerpo y los codos apenas doblados",
      "Abrí los brazos hacia los costados hasta que queden en línea con los hombros, juntando los omóplatos",
      "Volvé lento al cruce",
    ],
    errores: ["Arquear la espalda baja", "Encoger los hombros hacia las orejas", "Doblar más los codos al abrir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-178": {
    pasos: [
      "Acostate boca abajo en un banco inclinado, con una mancuerna en cada mano y los brazos colgando",
      "Llevá los codos hacia arriba y hacia afuera, abiertos a unos 45 a 90 grados del cuerpo",
      "Juntá los omóplatos arriba y hacé una pausa",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Despegar el pecho del banco", "Encoger los hombros hacia las orejas", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-179": {
    pasos: [
      "Sentate en la máquina mirando al respaldo, con el pecho apoyado",
      "Agarrá las manijas con los brazos estirados hacia adelante, a la altura de los hombros",
      "Abrí los brazos hacia atrás, con los codos apenas doblados, juntando los omóplatos",
      "Volvé lento hasta adelante",
    ],
    errores: ["Despegar el pecho del respaldo", "Encoger los hombros hacia las orejas", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-180": {
    pasos: [
      "Sentate frente a la polea con los pies apoyados y las rodillas apenas dobladas",
      "Agarrá la barra con las manos más abiertas que los hombros y los brazos estirados",
      "Tirá la barra hacia el pecho con los codos abiertos, a la altura de los hombros, juntando los omóplatos",
      "Volvé lento hasta estirar los brazos",
    ],
    errores: [
      "Inclinarte hacia atrás para tirar",
      "Bajar los codos pegados al cuerpo",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-181": {
    pasos: [
      "Apoyá las manos en el piso, un poco más abiertas que los hombros, con el cuerpo en línea",
      "Bajá el pecho hacia el piso doblando los codos",
      "Empujá hasta estirar los brazos",
      "Ya arriba, empujá un poco más el piso para separar los omóplatos y redondear apenas la espalda alta",
      "Aflojá esa última parte y repetí",
    ],
    errores: [
      "Dejar caer la cadera",
      "Encoger los hombros hacia las orejas",
      "Hundir el pecho entre los omóplatos al final",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-182": {
    pasos: [
      "Acostate boca arriba en un banco o en el piso, con una mancuerna en una mano",
      "Estirá el brazo hacia el techo, por encima del hombro",
      "Sin doblar el codo, empujá la mancuerna hacia arriba despegando el omóplato",
      "Bajá lento hasta que el omóplato vuelva a apoyarse",
      "Terminá las repeticiones y cambiá de brazo",
    ],
    errores: ["Doblar el codo para empujar", "Girar el cuerpo para subir más", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-183": {
    pasos: [
      "Parate de espaldas a la polea, a la altura del pecho, con el agarre en una mano",
      "Adelantá un pie y llevá el brazo estirado hacia adelante, a la altura del hombro",
      "Sin doblar el codo, empujá la mano hacia adelante separando el omóplato",
      "Volvé lento hasta que el omóplato regrese a su lugar",
      "Terminá las repeticiones y cambiá de brazo",
    ],
    errores: ["Doblar el codo para empujar", "Girar el tronco hacia adelante", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-184": {
    pasos: [
      "Pasá la banda por detrás de la espalda, a la altura de los omóplatos, y agarrá un extremo con cada mano",
      "Estirá los brazos hacia adelante, a la altura de los hombros",
      "Sin doblar los codos, empujá las manos hacia adelante separando los omóplatos",
      "Volvé lento hasta que los omóplatos regresen a su lugar",
    ],
    errores: [
      "Doblar los codos para empujar",
      "Encoger los hombros hacia las orejas",
      "Inclinar el tronco hacia adelante",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-185": {
    pasos: [
      "Ajustá el banco para que el borde del apoyo quede justo debajo de la cadera, con los talones trabados",
      "Cruzá los brazos sobre el pecho y empezá con el cuerpo en línea",
      "Bajá el tronco doblándote desde la cadera, con la espalda derecha",
      "Subí apretando los glúteos hasta volver a la línea del cuerpo, sin pasarte hacia atrás",
    ],
    errores: [
      "Arquear la espalda baja al subir más allá de la línea",
      "Bajar o subir con impulso",
      "Redondear la espalda al bajar",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-186": {
    pasos: [
      "Sentate en la máquina con la espalda apoyada en el rodillo y los pies firmes",
      "Ajustá el cinturón o el apoyo para que la cadera no se mueva",
      "Empujá el rodillo hacia atrás estirando la espalda, sin pasarte",
      "Volvé lento hasta adelante",
    ],
    errores: ["Empujar con impulso", "Arquear de más al final", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-187": {
    pasos: [
      "Acostate boca abajo en un banco con la cadera en el borde y las piernas colgando",
      "Agarrate del banco con las dos manos para no moverte",
      "Subí las piernas estiradas apretando los glúteos, hasta la línea del cuerpo",
      "Bajá lento hasta que los pies queden cerca del piso",
    ],
    errores: ["Subir las piernas más allá de la línea del cuerpo", "Patear con impulso", "Despegar el pecho del banco"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-188": {
    pasos: [
      "Apoyá la panza y la cadera sobre la pelota, con los pies abiertos y apoyados en el piso",
      "Poné las manos detrás de la cabeza o cruzadas sobre el pecho",
      "Dejá caer el tronco sobre la pelota, redondeando un poco la espalda",
      "Subí el tronco hasta que quede en línea con las piernas, apretando los glúteos",
      "Bajá lento y repetí",
    ],
    errores: [
      "Arquear de más al subir",
      "Tirar de la cabeza con las manos",
      "Juntar demasiado los pies y perder el equilibrio",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-189": {
    pasos: [
      "Sentate con una mancuerna en cada mano y apoyá los antebrazos en los muslos, con las palmas hacia arriba",
      "Dejá las muñecas fuera de las rodillas",
      "Bajá las mancuernas doblando las muñecas hacia abajo, sin abrir los dedos",
      "Subí las mancuernas doblando las muñecas hacia arriba, sin despegar los antebrazos",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-190": {
    pasos: [
      "Sentate con una mancuerna en cada mano y apoyá los antebrazos en los muslos, con las palmas hacia abajo",
      "Dejá las muñecas fuera de las rodillas",
      "Subí el dorso de las manos doblando las muñecas hacia arriba",
      "Bajá lento hasta que las muñecas queden un poco por debajo de la línea del antebrazo",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-191": {
    pasos: [
      "Parate derecho con la barra agarrada con las palmas hacia abajo, al ancho de los hombros",
      "Con los codos pegados al cuerpo, subí la barra doblando los codos",
      "Subí hasta la altura del pecho sin doblar las muñecas",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el cuerpo para subir", "Despegar los codos del cuerpo", "Doblar las muñecas hacia abajo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-192": {
    pasos: [
      "Arrodillate en una colchoneta con los talones trabados bajo un mueble firme o sostenidos por alguien",
      "Con el cuerpo en línea de las rodillas a la cabeza, inclinate hacia adelante lento",
      "Frená la bajada con los isquiotibiales tanto como puedas",
      "Cuando ya no puedas frenar, apoyá las manos y empujate para volver arriba",
    ],
    errores: ["Doblarte en la cadera", "Dejarte caer sin frenar", "Trabar los talones en algo que se mueve"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-193": {
    pasos: [
      "Acostate boca arriba con los talones sobre la pelota y los brazos a los costados",
      "Subí la cadera hasta que el cuerpo quede en línea de los hombros a los talones",
      "Sin bajar la cadera, traé la pelota hacia la cola doblando las rodillas",
      "Estirá las piernas lento y bajá la cadera al terminar la serie",
    ],
    errores: ["Dejar caer la cadera al doblar las rodillas", "Arquear la espalda baja", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-194": {
    pasos: [
      "Sentate en la máquina con la espalda apoyada y las almohadillas del lado de adentro de las rodillas",
      "Empezá con las piernas abiertas hasta donde estés cómodo",
      "Cerrá las piernas apretando los muslos hasta que las almohadillas se acerquen",
      "Abrí lento hasta volver al inicio",
    ],
    errores: ["Abrir más de lo cómodo al volver", "Despegar la espalda del respaldo", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-195": {
    pasos: [
      "Acostate de costado con el antebrazo de abajo apoyado debajo del hombro",
      "Apoyá la rodilla de arriba sobre un banco, con la pierna de abajo libre",
      "Subí la cadera hasta que el cuerpo quede en línea, apretando el muslo de arriba contra el banco",
      "Sostené la posición y bajá lento",
      "Terminá y cambiá de lado",
    ],
    errores: ["Dejar caer la cadera", "Adelantar el hombro", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-196": {
    pasos: [
      "Acostate boca arriba con las rodillas dobladas y los pies apoyados",
      "Poné las manos a los costados de la cabeza, sin entrelazar los dedos",
      "Subí los hombros del piso y llevá un hombro hacia la rodilla contraria",
      "Bajá lento y repetí hacia el otro lado",
    ],
    errores: [
      "Tirar de la cabeza con las manos",
      "Girar solo los codos y no el tronco",
      "Despegar la espalda baja del piso",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-197": {
    pasos: [
      "Parate derecho con una mancuerna en una mano, al costado del cuerpo",
      "Inclinate hacia el lado de la mancuerna, sin girar ni adelantar el tronco",
      "Volvé a quedar derecho apretando el costado contrario",
      "Terminá las repeticiones y cambiá de lado",
    ],
    errores: ["Girar o adelantar el tronco", "Inclinarte demasiado", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-198": {
    pasos: [
      "Poné la barra a la altura de los hombros, pasá debajo y apoyala sobre la espalda alta",
      "Llevá los pies un poco por delante de la barra, al ancho de los hombros, y destrabala girándola",
      "Bajá llevando la cadera atrás, con la espalda neutra y los talones apoyados, hasta donde puedas sin perder la postura",
      "Subí empujando el piso con todo el pie",
      "Al terminar, trabá la barra girándola en los ganchos antes de salir",
    ],
    errores: [
      "Dejar los pies justo debajo de la barra y cargar las rodillas",
      "Dejar que las rodillas se vayan hacia adentro",
      "Olvidarse de trabar la barra al final",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-199": {
    pasos: [
      "Apoyá la espalda y los hombros en las almohadillas y los pies en la plataforma, al ancho de la cadera",
      "Destrabá las manijas y estirá las piernas sin trabar las rodillas",
      "Bajá despacio, con la espalda pegada al respaldo, hasta donde mantengas los talones apoyados",
      "Subí empujando la plataforma con todo el pie",
      "Volvé a trabar las manijas antes de salir",
    ],
    errores: [
      "Despegar la cadera o la espalda del respaldo",
      "Levantar los talones al bajar",
      "Trabar las rodillas de golpe arriba",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-200": {
    pasos: [
      "Ajustá la máquina para que la almohadilla quede detrás de la rodilla o el tobillo, según el modelo",
      "Apoyá el pecho o los antebrazos y tomate de las manijas, con la espalda neutra",
      "Llevá la pierna hacia atrás y arriba apretando el glúteo, sin arquear la espalda",
      "Volvé despacio hasta que la cadera quede doblada",
      "Hacé todas las repeticiones de un lado y después cambiá de pierna",
    ],
    errores: [
      "Arquear la zona lumbar para subir más la pierna",
      "Usar el impulso en vez del glúteo",
      "Girar la cadera hacia afuera",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-201": {
    pasos: [
      "Ajustá el asiento para que las manijas queden a la altura del pecho o un poco más abajo",
      "Apoyá el pecho en la almohadilla y tomá las manijas con los brazos estirados",
      "Tirá llevando los codos hacia atrás y juntando los omóplatos",
      "Volvé despacio hasta estirar los brazos, sin despegar el pecho",
    ],
    errores: [
      "Despegar el pecho de la almohadilla para tirar con el cuerpo",
      "Subir los hombros hacia las orejas",
      "Soltar el peso de golpe al volver",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-202": {
    pasos: [
      "Elegí la ayuda en la pila de peso: más peso es más ayuda",
      "Subí al escalón, tomá la barra y apoyá las rodillas o los pies en la plataforma",
      "Tirá hasta que el mentón pase la barra, llevando los codos hacia abajo",
      "Bajá despacio hasta estirar los brazos",
      "Para bajarte, volvé a pisar el escalón antes de soltar la barra",
    ],
    errores: [
      "Elegir menos ayuda de la que necesitás y hacer medias repeticiones",
      "Subir los hombros hacia las orejas",
      "Bajarse de la plataforma soltando la barra",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-203": {
    pasos: [
      "Subí a la cinta parado sobre los costados y arrancá a una velocidad baja",
      "Pisá la cinta y caminá; después subí la inclinación de a poco",
      "Caminá erguido, mirando al frente, a un ritmo en el que puedas hablar",
      "Soltá las barandas: usalas solo para subir, bajar o si perdés el equilibrio",
      "Para terminar, bajá la inclinación y la velocidad antes de frenar",
    ],
    errores: [
      "Agarrarse de las barandas con la inclinación alta",
      "Inclinarse hacia adelante",
      "Bajarse con la cinta en movimiento",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-204": {
    pasos: [
      "Subí con las manos en las barras fijas y apoyá todo el pie en los pedales",
      "Empezá a pedalear despacio y después tomá las manijas que se mueven",
      "Mantené el tronco erguido y empujá y tirá con los brazos acompañando a las piernas",
      "Andá a un ritmo en el que puedas hablar",
    ],
    errores: ["Despegar los talones de los pedales", "Apoyar el peso en las manijas", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-205": {
    pasos: [
      "Sentate, ajustá los pies con las correas y tomá la manija con los brazos estirados",
      "Empujá primero con las piernas, con la espalda firme",
      "Cuando las piernas estén casi estiradas, inclinate un poco hacia atrás y llevá la manija al abdomen",
      "Volvé en el orden inverso: brazos, tronco y después rodillas",
      "Andá a un ritmo en el que puedas hablar",
    ],
    errores: [
      "Tirar con los brazos antes de empujar con las piernas",
      "Redondear la espalda al ir hacia adelante",
      "Inclinarse demasiado hacia atrás al final",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-206": {
    pasos: [
      "Subí con las manos en las barandas y apoyá todo el pie en el escalón",
      "Arrancá a una velocidad baja y subí un escalón por vez",
      "Mantené el tronco erguido, mirando al frente",
      "Usá las barandas solo para el equilibrio, sin cargar el peso en los brazos",
      "Para terminar, bajá la velocidad hasta frenar antes de bajarte",
    ],
    errores: ["Cargar el peso en las barandas", "Pisar solo con la punta del pie", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-207": {
    pasos: [
      "Acostate boca abajo en un banco inclinado, con una mancuerna liviana en cada mano y los brazos colgando",
      "Con los codos apenas doblados, abrí los brazos hacia los costados hasta la altura de los hombros",
      "Hacé una pausa arriba sin encoger los hombros",
      "Bajá lento hasta que los brazos vuelvan a colgar",
    ],
    errores: ["Despegar el pecho del banco", "Doblar los codos y convertirlo en un remo", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-208": {
    pasos: [
      "Parate de costado a la polea, con el agarre a la altura del codo y una toalla chica entre el codo y el cuerpo",
      "Agarrá con la mano de afuera, con el codo doblado en ángulo recto y el antebrazo cruzado frente a la panza",
      "Llevá la mano hacia afuera girando el brazo, sin despegar el codo del cuerpo",
      "Volvé lento hasta que el antebrazo cruce otra vez frente a la panza",
    ],
    errores: [
      "Despegar el codo del cuerpo",
      "Girar el tronco para ayudarte",
      "Usar tanto peso que el movimiento se acorte",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-209": {
    pasos: [
      "Parate de frente a la polea, con el agarre a la altura del hombro",
      "Agarrá con una mano y subí el codo a la altura del hombro, doblado en ángulo recto y con la mano hacia abajo",
      "Girá el brazo hasta que la mano quede hacia arriba, sin mover el codo",
      "Volvé lento hasta que la mano quede otra vez hacia abajo",
    ],
    errores: ["Bajar el codo durante el movimiento", "Arquear la espalda baja", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-210": {
    pasos: [
      "Parate con una mancuerna liviana en cada mano y subí los codos a los costados, a la altura de los hombros",
      "Con los codos doblados en ángulo recto, dejá las manos hacia abajo",
      "Girá los brazos hasta que las manos queden hacia arriba, sin mover los codos",
      "Volvé lento hasta que las manos queden otra vez hacia abajo",
    ],
    errores: [
      "Bajar los codos durante el movimiento",
      "Arquear la espalda baja para subir las manos",
      "Usar mancuernas pesadas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-211": {
    pasos: [
      "Sentate en un banco con una mancuerna liviana en una mano y el pie de ese lado apoyado un poco más adelante",
      "Inclinate hacia adelante y apoyá el codo sobre el muslo, con el antebrazo hacia adelante",
      "Girá el brazo hasta que la mano quede hacia arriba, sin despegar el codo del muslo",
      "Volvé lento hasta que el antebrazo quede otra vez hacia adelante",
    ],
    errores: ["Despegar el codo del muslo", "Usar impulso del tronco", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-212": {
    pasos: [
      "Poné la polea a la altura del pecho con un agarre simple",
      "Parate de costado a la polea, con los pies al ancho de los hombros y las manos al pecho",
      "Estirá los brazos al frente sin que el torso rote hacia la polea",
      "Sostené un segundo y volvé lento al pecho",
      "Hacé las mismas repeticiones del otro lado",
    ],
    errores: [
      "Dejar que el cable te gire",
      "Inclinar el torso o la cadera",
      "Usar tanto peso que no podés frenar la rotación",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-213": {
    pasos: [
      "Poné la polea arriba con un agarre simple y parate de costado, con los pies más abiertos que los hombros",
      "Agarrá el agarre con las dos manos y los brazos casi estirados",
      "Llevá el agarre en diagonal hacia la cadera contraria rotando el torso y girando el pie de atrás",
      "Volvé lento a la posición de arriba",
      "Hacé las mismas repeticiones del otro lado",
    ],
    errores: ["Mover solo los brazos", "Usar impulso", "Doblar la espalda hacia adelante en vez de rotar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-214": {
    pasos: [
      "Pisá el medio de la banda con los dos pies y agarrá una punta con cada mano, a los costados",
      "Con los codos apenas flexionados, subí los brazos hacia los costados hasta la altura de los hombros",
      "Hacé una pausa corta arriba",
      "Bajá lento sin soltar la tensión de la banda",
    ],
    errores: [
      "Usar impulso del torso",
      "Subir los hombros hacia las orejas",
      "Subir las manos más arriba que los hombros",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-215": {
    pasos: [
      "Acostate de costado en un banco o en el piso, con una mancuerna liviana en la mano de arriba",
      "Dejá el brazo de arriba frente al cuerpo, con el codo apenas flexionado",
      "Subí el brazo hacia el techo hasta que quede casi vertical",
      "Bajá lento hasta que la mancuerna quede otra vez frente al cuerpo",
    ],
    errores: [
      "Girar el tronco hacia atrás para ayudarte",
      "Doblar el codo para acortar el movimiento",
      "Usar una mancuerna pesada",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-216": {
    pasos: [
      "Sentate en la polea baja, con los pies apoyados y las rodillas apenas flexionadas",
      "Agarrá el agarre con los brazos estirados y el pecho alto",
      "Juntá los omóplatos hacia atrás sin doblar los codos y hacé una pausa",
      "Volvé lento hasta separar otra vez los omóplatos",
    ],
    errores: [
      "Doblar los codos y convertirlo en un remo",
      "Inclinar el tronco hacia atrás",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-217": {
    pasos: [
      "Sentate en la máquina de remo con el pecho apoyado en el respaldo",
      "Agarrá las manijas con los brazos estirados",
      "Juntá los omóplatos hacia atrás sin doblar los codos y hacé una pausa",
      "Volvé lento hasta separar otra vez los omóplatos",
    ],
    errores: [
      "Doblar los codos y convertirlo en un remo",
      "Despegar el pecho del respaldo",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-218": {
    pasos: [
      "Bajá la barra de la máquina Smith a la altura de la cintura y colgate con las manos algo más anchas que los hombros",
      "Dejá el cuerpo en línea y los brazos estirados",
      "Juntá los omóplatos para subir el pecho unos centímetros, sin doblar los codos, y hacé una pausa",
      "Bajá lento hasta separar otra vez los omóplatos",
    ],
    errores: [
      "Doblar los codos y convertirlo en un remo",
      "Dejar caer la cadera",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-219": {
    pasos: [
      "Acostate boca abajo en un banco inclinado, con una mancuerna liviana en cada mano y los brazos colgando",
      "Dejá los codos estirados y las palmas mirándose",
      "Juntá los omóplatos hacia atrás sin doblar los codos y hacé una pausa",
      "Bajá lento hasta separar otra vez los omóplatos",
    ],
    errores: [
      "Doblar los codos y convertirlo en un remo",
      "Despegar el pecho del banco",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-220": {
    pasos: [
      "Atá la banda a algo firme a la altura del tobillo y pasá la otra punta alrededor de un tobillo, de espaldas al anclaje",
      "Parate derecho, con una mano en una pared o un respaldo si te hace falta",
      "Subí la rodilla hacia adelante hasta que el muslo quede paralelo al piso",
      "Bajá lento sin soltar la tensión de la banda y repetí; después cambiá de pierna",
    ],
    errores: [
      "Echar el tronco hacia atrás para subir la rodilla",
      "Arquear la parte baja de la espalda",
      "Dejar que la banda baje la pierna de golpe",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-221": {
    pasos: [
      "Poné la tobillera en un tobillo y engancharla a la polea baja, de espaldas a la máquina",
      "Parate derecho, agarrado de la máquina o de un respaldo",
      "Subí la rodilla hacia adelante hasta que el muslo quede paralelo al piso",
      "Bajá lento hasta apoyar el pie y repetí; después cambiá de pierna",
    ],
    errores: [
      "Echar el tronco hacia atrás para subir la rodilla",
      "Arquear la parte baja de la espalda",
      "Usar un peso que te haga balancear el cuerpo",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-222": {
    pasos: [
      "Acostate boca arriba con una banda chica alrededor de los dos pies",
      "Subí las dos piernas con las rodillas dobladas en ángulo recto y la espalda baja apoyada en el piso",
      "Bajá un pie despacio hacia el piso mientras la otra rodilla se queda arriba, contra la banda",
      "Volvé a subirlo y repetí con la otra pierna, alternando",
    ],
    errores: ["Despegar la espalda baja del piso", "Aguantar la respiración", "Mover las piernas rápido, sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-223": {
    pasos: [
      "Sentate en el borde de un banco o una silla firme, con la espalda derecha y los pies apoyados",
      "Apoyá una mancuerna liviana sobre un muslo, cerca de la rodilla, y sostenela con la mano",
      "Subí esa rodilla hacia el pecho sin inclinar el tronco hacia atrás",
      "Bajá lento hasta apoyar el pie y repetí; después cambiá de pierna",
    ],
    errores: ["Inclinar el tronco hacia atrás", "Subir la rodilla con impulso", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-224": {
    pasos: [
      "Parate derecho con la barra Z tomada en la parte angulada, palmas hacia adelante y brazos estirados",
      "Pegá los codos a los costados del cuerpo",
      "Subí la barra doblando solo los codos hasta la altura del pecho",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el tronco para subir la barra", "Despegar los codos del cuerpo", "Bajar la barra sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-225": {
    pasos: [
      "Acostate boca arriba en un banco plano con la barra Z tomada en la parte angulada, brazos estirados sobre el pecho",
      "Dejá los brazos quietos y doblá solo los codos para bajar la barra hacia la frente",
      "Volvé a estirar los brazos empujando con los tríceps",
    ],
    errores: [
      "Abrir los codos hacia los costados",
      "Mover los hombros en lugar de solo los codos",
      "Bajar rápido y rebotar arriba",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-226": {
    pasos: [
      "Regulá el asiento para que las manijas queden a la altura del pecho",
      "Sentate con la espalda apoyada en el respaldo y tomá las manijas con los brazos abiertos y los codos apenas doblados",
      "Juntá las manijas adelante del pecho sin cambiar el ángulo de los codos",
      "Volvé lento a abrir hasta sentir el estiramiento en el pecho",
    ],
    errores: [
      "Despegar la espalda del respaldo",
      "Doblar y estirar los codos como en un press",
      "Dejar que el peso te lleve los brazos atrás de golpe",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-227": {
    pasos: [
      "Poné el banco plano dentro de la máquina Smith, con la barra sobre la parte media del pecho",
      "Acostate, tomá la barra un poco más abierta que los hombros y destrabala girando las muñecas",
      "Bajá la barra controlada hasta cerca del pecho, con los codos un poco cerrados",
      "Empujá hasta estirar los brazos y, al terminar, trabá la barra en los ganchos",
    ],
    errores: [
      "Ubicar el banco de modo que la barra baje al cuello o a la panza",
      "Abrir los codos en línea con los hombros",
      "Despegar la cadera del banco al empujar",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-228": {
    pasos: [
      "Sentate en el piso con la espalda alta apoyada en el borde de un banco, dentro de la máquina Smith",
      "Ubicá la barra sobre la cadera, con un almohadón, y apoyá los pies al ancho de la cadera",
      "Destrabá la barra y subí la cadera apretando los glúteos hasta que el tronco quede en línea con los muslos",
      "Bajá lento sin apoyar del todo y repetí; al terminar trabá la barra",
    ],
    errores: [
      "Arquear la parte baja de la espalda arriba",
      "Empujar con las puntas de los pies en lugar de con los talones",
      "Subir rápido y sin pausa arriba",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-229": {
    pasos: [
      "Sentate en la prensa con la espalda bien apoyada y un solo pie en el centro de la plataforma",
      "Dejá la otra pierna doblada y apoyada a un costado",
      "Destrabá y bajá la plataforma doblando la rodilla hasta unos 90°, sin que se despegue la cadera del asiento",
      "Empujá con todo el pie hasta casi estirar la pierna y, al terminar las repeticiones, cambiá de pierna",
    ],
    errores: [
      "Dejar que la rodilla se vaya hacia adentro",
      "Despegar la cadera del asiento al bajar",
      "Trabar la rodilla del todo arriba",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-230": {
    pasos: [
      "Sentate en la prensa con las piernas casi estiradas y la punta de los pies en el borde de abajo de la plataforma",
      "Dejá las trabas puestas o al alcance de la mano",
      "Empujá la plataforma estirando los tobillos, como si te pararas en puntas de pie",
      "Bajá lento dejando que los talones vayan hacia vos y repetí",
    ],
    errores: [
      "Doblar las rodillas para ayudarte",
      "Apoyar los pies tan al borde que se puedan resbalar",
      "Hacer rebotes cortos sin recorrido completo",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-231": {
    pasos: [
      "Subite a las paralelas con los antebrazos apoyados y la espalda contra el respaldo",
      "Dejá colgar las piernas, con los hombros lejos de las orejas",
      "Subí las rodillas hasta que los muslos queden paralelos al piso",
      "Bajá lento, sin balancearte, y repetí",
    ],
    errores: [
      "Balancear las piernas para subirlas",
      "Hundir los hombros hacia las orejas",
      "Despegar la espalda del respaldo",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-232": {
    pasos: [
      "Elegí el peso de ayuda: cuanto más peso, más te ayuda la máquina",
      "Apoyá las rodillas o los pies en la plataforma y tomá las manijas de fondos con los brazos estirados",
      "Bajá doblando los codos, con el pecho un poco hacia adelante, hasta donde los hombros estén cómodos",
      "Empujá hasta volver a estirar los brazos",
    ],
    errores: [
      "Bajar más de lo que los hombros toleran",
      "Abrir los codos hacia los costados",
      "Subir los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-233": {
    pasos: [
      "Regulá el asiento para que las manijas queden a la altura de la parte alta del pecho",
      "Sentate con la espalda apoyada en el respaldo inclinado y tomá las manijas",
      "Empujá hacia adelante y arriba hasta casi estirar los brazos",
      "Volvé lento hasta que las manos queden cerca del pecho",
    ],
    errores: ["Despegar la espalda del respaldo", "Trabar los codos del todo", "Dejar que el peso golpee al volver"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-234": {
    pasos: [
      "Parate dentro de la barra hexagonal y tomá las manijas de los costados",
      "Levantala parado, con los brazos estirados y el tronco derecho",
      "Subí los hombros hacia las orejas, sin doblar los codos",
      "Bajá lento los hombros y repetí",
    ],
    errores: ["Girar los hombros en círculos", "Doblar los codos para ayudarte", "Adelantar la cabeza al subir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-235": {
    pasos: [
      "Poné el banco inclinado entre 30° y 45° y acostate con los ojos debajo de la barra",
      "Sacá la barra del soporte con las manos un poco más abiertas que los hombros",
      "Bajá la barra controlada hasta la parte alta del pecho",
      "Empujá hasta estirar los brazos",
    ],
    errores: [
      "Usar un banco tan inclinado que trabaje sobre todo el hombro",
      "Despegar la cadera del banco",
      "Rebotar la barra en el pecho",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-236": {
    pasos: [
      "Acostate boca arriba en un banco plano con una mancuerna en cada mano, brazos sobre el pecho y palmas enfrentadas",
      "Doblá apenas los codos y dejalos así todo el ejercicio",
      "Abrí los brazos hacia los costados hasta la altura del pecho",
      "Volvé a juntar las mancuernas arriba, como si abrazaras un árbol",
    ],
    errores: [
      "Bajar los brazos más abajo de la línea del pecho",
      "Doblar y estirar los codos como en un press",
      "Usar mancuernas tan pesadas que no puedas controlar la bajada",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-237": {
    pasos: [
      "Acostate en el banco declinado con las piernas trabadas en los rodillos",
      "Sacá la barra del soporte con ayuda de alguien, con las manos un poco más abiertas que los hombros",
      "Bajá la barra controlada hasta la parte baja del pecho",
      "Empujá hasta estirar los brazos; al terminar, devolvé la barra con ayuda",
    ],
    errores: [
      "Hacerlo sin las piernas bien trabadas",
      "Bajar la barra hacia el cuello",
      "Hacerlo pesado sin alguien que te ayude",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-238": {
    pasos: [
      "Acostate boca arriba en un banco plano y sostené una mancuerna con las dos manos sobre el pecho",
      "Doblá apenas los codos y dejalos así",
      "Llevá la mancuerna en un arco hacia atrás de la cabeza hasta donde los hombros estén cómodos",
      "Volvé por el mismo arco hasta arriba del pecho",
    ],
    errores: [
      "Bajar más de lo que los hombros toleran",
      "Arquear la espalda baja al bajar la mancuerna",
      "Doblar los codos y convertirlo en un press",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-239": {
    pasos: [
      "Poné una punta de la barra en un rincón o en un soporte y cargá los discos en la otra",
      "Parate sobre la barra, inclinate desde la cadera con la espalda derecha y tomala cerca de los discos con las dos manos",
      "Subí la barra hacia el pecho llevando los codos hacia atrás",
      "Bajá lento hasta estirar los brazos, sin perder la postura",
    ],
    errores: [
      "Redondear la espalda",
      "Enderezar el tronco para subir la barra",
      "Usar un peso que te haga tirar con impulso",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-240": {
    pasos: [
      "Tomá la barra con las palmas mirando hacia vos, al ancho de los hombros",
      "Colgate con los brazos estirados y el abdomen firme",
      "Subí tirando con los brazos hasta que la barbilla pase la barra",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: [
      "Balancear el cuerpo o patear para subir",
      "Hacer medio recorrido sin estirar los brazos abajo",
      "Adelantar la cabeza para pasar la barbilla",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-241": {
    pasos: [
      "Parate con la barra tomada al ancho de los hombros, apoyada en los muslos",
      "Doblá apenas las rodillas y dejalas así",
      "Llevá la cadera hacia atrás y bajá la barra pegada a las piernas, con la espalda derecha, hasta sentir el estiramiento atrás de los muslos",
      "Volvé a pararte empujando la cadera hacia adelante",
    ],
    errores: [
      "Redondear la espalda al bajar",
      "Doblar las rodillas como en una sentadilla",
      "Alejar la barra de las piernas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-242": {
    pasos: [
      "Parate con los pies bien separados y las puntas hacia afuera, con la barra sobre el medio de los pies",
      "Bajá la cadera y tomá la barra con las manos adentro de las piernas, los brazos estirados",
      "Con la espalda derecha, empujá el piso y subí hasta quedar parado",
      "Bajá la barra controlada hasta el piso, llevando la cadera hacia atrás",
    ],
    errores: [
      "Dejar que las rodillas se vayan hacia adentro",
      "Redondear la espalda",
      "Subir primero la cadera y después el tronco",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-243": {
    pasos: [
      "Parate derecho con una mancuerna en cada mano, delante de los muslos",
      "Con los brazos estirados o apenas doblados, subilos hacia adelante hasta la altura de los hombros",
      "Bajá lento hasta la posición inicial",
    ],
    errores: [
      "Balancear el tronco para subir",
      "Subir las mancuernas por encima de los hombros",
      "Encoger los hombros hacia las orejas",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-244": {
    pasos: [
      "Sentate en un banco con respaldo y sostené las mancuernas frente a los hombros, palmas hacia vos y codos adelante",
      "Mientras empujás hacia arriba, girá las muñecas para que las palmas terminen mirando hacia adelante",
      "Estirá los brazos arriba de la cabeza sin trabar los codos",
      "Bajá haciendo el giro al revés hasta la posición inicial",
    ],
    errores: [
      "Arquear la espalda baja para empujar",
      "Bajar rápido sin controlar el giro",
      "Usar más peso del que permite un recorrido cómodo para los hombros",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-245": {
    pasos: [
      "Sentate en el banco Scott con la parte de atrás de los brazos apoyada en el almohadón",
      "Tomá la barra Z en la parte angulada con las palmas hacia arriba",
      "Subí la barra doblando solo los codos",
      "Bajá lento hasta casi estirar los brazos, sin trabarlos abajo",
    ],
    errores: [
      "Despegar los brazos del almohadón",
      "Dejar caer la barra en la bajada",
      "Estirar los codos de golpe abajo",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-246": {
    pasos: [
      "Sentate en un banco con las piernas abiertas y una mancuerna en una mano",
      "Inclinate hacia adelante y apoyá la parte de atrás de ese brazo contra el muslo",
      "Subí la mancuerna doblando solo el codo",
      "Bajá lento hasta estirar el brazo; después cambiá de lado",
    ],
    errores: [
      "Mover el hombro o el tronco para subir",
      "Despegar el brazo del muslo",
      "Bajar la mancuerna sin control",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-247": {
    pasos: [
      "Sentate en un banco inclinado a unos 45° con la espalda apoyada y una mancuerna en cada mano",
      "Dejá colgar los brazos estirados, con las palmas hacia adelante",
      "Subí las mancuernas doblando solo los codos, sin adelantarlos",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Adelantar los codos al subir", "Despegar la espalda del respaldo", "Usar un peso que te haga balancear"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-248": {
    pasos: [
      "Enganchá una barra corta a la polea alta y parate de frente, con los pies al ancho de la cadera",
      "Tomá la barra con las palmas hacia abajo y pegá los codos al cuerpo",
      "Bajá la barra estirando los codos hasta tener los brazos rectos",
      "Volvé lento hasta que los antebrazos queden paralelos al piso",
    ],
    errores: [
      "Despegar los codos del cuerpo",
      "Inclinarte sobre la barra para empujar con el peso del cuerpo",
      "Subir la barra más allá del pecho",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-249": {
    pasos: [
      "Acostate en el banco plano y tomá la barra con las manos al ancho de los hombros",
      "Sacá la barra del soporte y sostenela sobre el pecho",
      "Bajá la barra controlada hasta la parte baja del pecho, con los codos cerca del cuerpo",
      "Empujá hasta estirar los brazos",
    ],
    errores: [
      "Juntar tanto las manos que se doblen las muñecas",
      "Abrir los codos hacia los costados",
      "Rebotar la barra en el pecho",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-250": {
    pasos: [
      "Apoyá una rodilla y una mano en un banco, con la espalda derecha",
      "Con la otra mano tomá la mancuerna y llevá el brazo pegado al costado del cuerpo",
      "Estirá el codo hacia atrás hasta que el brazo quede recto",
      "Volvé lento hasta que el antebrazo cuelgue; después cambiá de lado",
    ],
    errores: ["Dejar caer el brazo de arriba en cada repetición", "Balancear la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-251": {
    pasos: [
      "Sentate en el borde de un banco y apoyá las manos al costado de la cadera, con los dedos hacia adelante",
      "Deslizá la cadera hacia adelante, fuera del banco, con las rodillas dobladas y los pies apoyados",
      "Bajá doblando los codos, con la espalda cerca del banco, hasta donde los hombros estén cómodos",
      "Empujá hasta estirar los brazos",
    ],
    errores: [
      "Bajar más de lo que los hombros toleran",
      "Abrir los codos hacia los costados",
      "Alejar la espalda del banco",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-252": {
    pasos: [
      "Acostate boca arriba con las rodillas dobladas y los pies apoyados",
      "Poné las manos cruzadas sobre el pecho o tocando los costados de la cabeza, sin entrelazar los dedos",
      "Subí la cabeza y la parte alta de la espalda despegando los omóplatos del piso",
      "Bajá lento y repetí",
    ],
    errores: [
      "Tirar de la cabeza con las manos",
      "Subir con impulso hasta sentarte",
      "Despegar la espalda baja del piso",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-253": {
    pasos: [
      "Enganchá una cuerda a la polea alta y arrodillate de frente a la máquina",
      "Tomá la cuerda con las dos manos y llevala a los costados de la cabeza",
      "Curvá la espalda llevando los codos hacia los muslos, sin mover la cadera",
      "Volvé lento hasta enderezar el tronco",
    ],
    errores: [
      "Bajar la cadera hacia los talones en lugar de curvar la espalda",
      "Tirar de la cuerda con los brazos",
      "Usar un peso que te despegue de la posición",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-254": {
    pasos: [
      "Arrodillate sobre una colchoneta y tomá la rueda con las dos manos, debajo de los hombros",
      "Apretá el abdomen y los glúteos",
      "Rodá la rueda hacia adelante estirando el cuerpo, solo hasta donde la espalda baja no se hunda",
      "Volvé tirando con el abdomen hasta la posición inicial",
    ],
    errores: [
      "Dejar que se hunda la parte baja de la espalda",
      "Ir más lejos de lo que podés controlar",
      "Volver levantando primero la cadera",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-255": {
    pasos: [
      "Acostate boca arriba con las piernas estiradas y los brazos al costado del cuerpo",
      "Apretá el abdomen para que la espalda baja quede apoyada",
      "Subí las piernas estiradas hasta que apunten al techo",
      "Bajalas lento, solo hasta donde la espalda baja siga apoyada",
    ],
    errores: [
      "Despegar la espalda baja del piso",
      "Bajar las piernas de golpe",
      "Empujar el piso con las manos para ayudarte",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
};

/**
 * El ejercicio completo, con sus textos (DES-D1-06). Si ya trae los tres (un ejercicio propio armado con
 * `propioComoFicha`, o uno completo de un test) se devuelve tal cual; si no, se le suman los del catálogo, al final y en
 * el orden `pasos`, `errores`, `cuandoParar` (el mismo del literal de antes). Sin textos para su id tira un error: nunca
 * se arma una ficha sin "Cuándo parar". Lo que impide llegar acá es el test de `textosFicha.test.ts`, que exige textos
 * para cada id de la biblioteca (corre en la CI); si igual pasara, el límite de error muestra "Algo falló" (DES-D4-39).
 */
export function conTextos(e: EjercicioBase | Ejercicio): Ejercicio {
  if ("pasos" in e && "errores" in e && "cuandoParar" in e) return e;
  const textos = TEXTOS_FICHA[e.id];
  if (textos === undefined) throw new Error(`ARGFIT-F2-TEXTOS: faltan los textos de la ficha de ${e.id}`);
  return { ...e, pasos: textos.pasos, errores: textos.errores, cuandoParar: textos.cuandoParar };
}
