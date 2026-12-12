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
      "Barra en la espalda alta, pies al ancho de hombros",
      "Abdomen firme, rodillas hacia los pies",
      "Bajá con espalda neutra y talones apoyados",
    ],
    errores: ["Dejar que las rodillas se vayan hacia adentro", "Redondear la espalda al bajar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-002": {
    pasos: [
      "Barra sobre los hombros, codos altos",
      "Torso erguido, rodillas en línea con los pies",
      "Subí sin bajar los codos, talones apoyados",
    ],
    errores: ["Bajar los codos y perder la barra", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-003": {
    pasos: [
      "Mancuerna pegada al pecho, con las dos manos",
      "Torso erguido, bajá entre las rodillas",
      "Recorrido completo, empujá con todo el pie",
    ],
    errores: ["Inclinar el torso hacia adelante", "Cortar el recorrido a la mitad"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-004": {
    pasos: [
      "De espaldas al cajón, pies al ancho de hombros",
      "Cadera atrás, rodillas alineadas con los pies",
      "Rozá el asiento y subí sin tomar impulso",
    ],
    errores: ["Dejarse caer sobre el asiento", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-005": {
    pasos: [
      "Pisá la banda, manos a la altura de hombros",
      "Cadera atrás, rodillas alineadas con los pies",
      "Talones apoyados y banda siempre tensa",
    ],
    errores: ["Soltar tensión de la banda arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-006": {
    pasos: [
      "Espalda y cadera pegadas al respaldo",
      "Bajá controlando hasta rodilla a unos 90°",
      "Rodillas alineadas, sin trabarlas arriba",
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
      "Empeine de atrás en el banco, paso largo",
      "Peso en la pierna de adelante",
      "Bajá recto hasta rodilla cerca de 90°",
    ],
    errores: ["Apoyar el peso en la pierna de atrás", "Dar un paso demasiado corto"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-008": {
    pasos: [
      "Pies al ancho de la cadera, torso erguido",
      "Paso largo atrás, rodilla de atrás al piso",
      "Rodilla de adelante alineada con el pie",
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
      "Mancuernas a los costados, torso erguido",
      "Pasos largos, rodilla de atrás hacia el piso",
      "Torso estable, sin balancearte",
    ],
    errores: ["Pasos muy cortos", "Balancear el torso de un lado al otro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-010": {
    pasos: [
      "Todo el pie apoyado sobre el cajón",
      "Subí empujando solo con la pierna de arriba",
      "Bajá controlando con la misma pierna",
    ],
    errores: ["Impulsarse con la pierna de abajo", "Subir con el pie a medias sobre el cajón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-011": {
    pasos: [
      "Espalda apoyada, rodillo sobre los tobillos",
      "Estirá sin impulso y sin trabar las rodillas",
      "Bajá lento, cadera pegada al asiento",
    ],
    errores: ["Usar impulso para subir", "Despegar la cadera del asiento"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-012": {
    pasos: [
      "Hombros bajo almohadillas, puntas al borde",
      "Subí lo más alto que puedas",
      "Bajá lento hasta estirar, sin rebotar",
    ],
    errores: ["Rebotar sin control", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-013": {
    pasos: [
      "Puntas al borde, almohadilla sobre rodillas",
      "Subí los talones lo más alto posible",
      "Bajá lento hasta estirar, sin rebotar",
    ],
    errores: ["Rebotar en la parte baja", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-014": {
    pasos: [
      "Espalda apoyada, almohadillas por fuera",
      "Abrí las piernas controlado, sin impulso",
      "Volvé lento sin despegar la espalda",
    ],
    errores: ["Usar impulso", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-015": {
    pasos: [
      "Barra sobre mitad del pie, pegada a canillas",
      "Tensá la espalda antes de tirar",
      "Barra pegada a las piernas, espalda neutra",
    ],
    errores: ["Redondear la espalda", "Alejar la barra de las piernas al subir o al bajar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-016": {
    pasos: [
      "Barra en la espalda alta",
      "Rodillas apenas flexionadas, espalda neutra",
      "Cadera atrás hasta sentir tensión en los isquios",
      "Volvé empujando la cadera adelante",
    ],
    errores: ["Doblar demasiado las rodillas", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-017": {
    pasos: [
      "Mancuernas adelante, rodillas semiflexionadas",
      "Cadera atrás, mancuernas pegadas al cuerpo",
      "Espalda neutra, bajá apenas pasando rodillas",
    ],
    errores: ["Redondear la espalda", "Separar las mancuernas del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-018": {
    pasos: [
      "Espalda alta en el banco, barra en la cadera",
      "Empujá con los talones, mentón adentro",
      "Subí hasta alinear hombros, cadera y rodillas",
    ],
    errores: ["Arquear la zona lumbar arriba", "Subir con los pies muy lejos o muy cerca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-019": {
    pasos: [
      "Espalda alta en el banco, mancuerna en cadera",
      "Talones apoyados, empujá con todo el pie",
      "Subí hasta alinear el torso, sin arquear",
    ],
    errores: ["Arquear la zona lumbar arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-020": {
    pasos: [
      "Boca arriba, rodillas dobladas, pies al piso",
      "Empujá con los talones y apretá los glúteos",
      "Subí sin arquear, bajá lento sin apoyar",
    ],
    errores: ["Arquear la zona lumbar arriba", "Empujar con la punta de los pies"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-021": {
    pasos: [
      "Un pie apoyado, la otra pierna en el aire",
      "Cadera nivelada, sin caer hacia un lado",
      "Apretá el glúteo, sin arquear la zona lumbar",
    ],
    errores: ["Dejar caer la cadera hacia un costado", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-022": {
    pasos: [
      "Eje de la máquina a la altura de la rodilla",
      "Cadera pegada al asiento, sin impulso",
      "Volvé lento sin soltar la carga de golpe",
    ],
    errores: ["Levantar la cadera del asiento", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-023": {
    pasos: [
      "Tobillera en polea baja, manos apoyadas",
      "Pierna atrás con la rodilla casi estirada",
      "Abdomen firme, sin arquear la zona lumbar",
    ],
    errores: ["Arquear la zona lumbar para subir más", "Balancear el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-024": {
    pasos: [
      "Una pierna apoyada, rodilla apenas flexionada",
      "Pierna de atrás en línea con el torso",
      "Cadera nivelada y espalda neutra",
    ],
    errores: ["Rotar la cadera hacia un costado", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-025": {
    pasos: [
      "Ojos bajo la barra, omóplatos juntos y abajo",
      "Bajá controlado a la parte baja del pecho",
      "Codos a unos 45°, sin rebotar la barra",
      "Topes del rack puestos o alguien que asista",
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
      "Palmas enfrentadas, omóplatos apoyados",
      "Codos cerca del cuerpo, bajá hasta unos 90°",
      "Bajá controlado, subí sin chocar mancuernas",
    ],
    errores: ["Abrir mucho los codos", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-027": {
    pasos: [
      "Banco poco inclinado, mancuernas al pecho",
      "Espalda apoyada, sin arquear",
      "Bajá lento y empujá hasta estirar los brazos",
    ],
    errores: ["Inclinar demasiado el banco", "Arquear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-028": {
    pasos: [
      "Manijas a la altura del pecho",
      "Espalda apoyada, hombros lejos de las orejas",
      "Estirá sin trabar los codos, volvé lento",
    ],
    errores: ["Levantar los hombros hacia las orejas", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-029": {
    pasos: [
      "Manos algo más anchas que los hombros",
      "Abdomen y glúteos firmes, cuerpo recto",
      "Codos a unos 45°, pecho cerca del piso",
    ],
    errores: ["Dejar caer la cadera", "Abrir mucho los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-030": {
    pasos: [
      "Palmas enfrentadas en las agarraderas",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Hombros lejos de las orejas al bajar",
    ],
    errores: ["Dejar caer la cadera", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-031": {
    pasos: [
      "Banda por la espalda, manos al pecho",
      "Hombros abajo, empujá hasta estirar",
      "Volvé lento sin perder la tensión",
    ],
    errores: ["Soltar la banda de golpe", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-032": {
    pasos: [
      "Brazos estirados, torso apenas inclinado",
      "Bajá controlado hasta codos cerca de 90°",
      "Piernas quietas, hombros lejos de las orejas",
    ],
    errores: ["Bajar demasiado", "Balancear las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-033": {
    pasos: [
      "Paso adelante, codos apenas flexionados",
      "Cerrá en arco con los codos fijos",
      "Torso quieto, abrí lento hasta estirar",
    ],
    errores: ["Flexionar y estirar los codos en cada repetición", "Usar impulso del torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-034": {
    pasos: [
      "Barra a la altura de los hombros",
      "Glúteos y abdomen apretados, sin arquear",
      "Empujá en línea recta, piernas quietas",
    ],
    errores: ["Arquear la zona lumbar", "Empujar con las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-035": {
    pasos: [
      "Espalda apoyada, mancuernas a los hombros",
      "Abdomen firme, sin arquear la espalda",
      "Empujá arriba y bajá lento a los hombros",
    ],
    errores: ["Arquear la espalda", "Bajar las mancuernas sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-036": {
    pasos: [
      "Manijas a la altura de los hombros",
      "Espalda pegada al respaldo, hombros abajo",
      "Estirá sin trabar los codos, volvé lento",
    ],
    errores: ["Despegar la espalda del respaldo", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-037": {
    pasos: [
      "Mancuernas al costado, codos semiflexionados",
      "Subí hasta la altura de los hombros",
      "Torso quieto, hombros lejos de las orejas",
      "Bajá lento",
    ],
    errores: ["Usar impulso del torso", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-038": {
    pasos: [
      "Manos en un apoyo firme que no se mueva",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Pecho al borde, empujá hasta estirar",
    ],
    errores: ["Dejar caer la cadera", "Apoyarse en una superficie que se mueva"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-039": {
    pasos: [
      "Rodillas flexionadas, torso a unos 45°",
      "Espalda firme y neutra todo el tiempo",
      "Barra al abdomen sin levantar el torso",
    ],
    errores: ["Redondear la espalda", "Subirse con el torso para ayudar al tirón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-040": {
    pasos: [
      "Pecho apoyado en el banco inclinado",
      "Codos atrás, juntá los omóplatos",
      "Hombros abajo, bajá lento hasta estirar",
    ],
    errores: ["Encoger los hombros", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-041": {
    pasos: [
      "Mano y rodilla en el banco, espalda firme",
      "Mancuerna a la cadera con el codo pegado",
      "Torso quieto, sin rotar para subir",
    ],
    errores: ["Rotar el torso para subir la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-042": {
    pasos: [
      "Pies apoyados, pecho erguido",
      "Manija al abdomen juntando los omóplatos",
      "Torso quieto, hombros lejos de las orejas",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-043": {
    pasos: [
      "Piernas estiradas, banda en los pies",
      "Espalda erguida, juntá los omóplatos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Redondear la espalda", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-044": {
    pasos: [
      "Agarre algo más ancho que los hombros",
      "Hombros abajo, lejos de las orejas",
      "Codos a las costillas, piernas quietas",
      "Bajá controlado hasta estirar los brazos",
    ],
    errores: ["Usar impulso de las piernas", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-045": {
    pasos: [
      "Lastre bien sujeto, agarre firme",
      "Codos a las costillas, cuerpo sin balanceo",
      "Bajá controlado hasta estirar los brazos",
    ],
    errores: ["Balancearse con el peso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-046": {
    pasos: [
      "Banda en la barra, rodilla o pies apoyados",
      "Hombros abajo, codos hacia las costillas",
      "Subí sin impulso y bajá controlado",
    ],
    errores: ["Usar impulso", "Dejar los hombros muy cerca de las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-047": {
    pasos: [
      "Muslos fijos, agarre algo más ancho",
      "Bajá los hombros antes de tirar",
      "Barra al pecho alto, nunca detrás de la nuca",
      "Torso casi quieto, volvé lento",
    ],
    errores: ["Inclinarse demasiado hacia atrás", "Llevar la barra detrás de la nuca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-048": {
    pasos: [
      "Muslos fijos, palmas enfrentadas",
      "Hombros abajo, codos hacia abajo",
      "Torso quieto, volvé lento hasta estirar",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-049": {
    pasos: [
      "Cuerda a la altura de la cara, carga liviana",
      "Codos altos, manos al lado de las orejas",
      "Hombros abajo, volvé lento",
    ],
    errores: ["Usar demasiada carga", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-050": {
    pasos: [
      "Banda a la altura de la cara",
      "Codos altos, manos al lado de las orejas",
      "Hombros abajo, volvé lento con tensión",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-051": {
    pasos: ["Barra al frente, brazos estirados", "Subí los hombros recto, sin rotarlos", "Carga manejable, bajá lento"],
    errores: ["Usar demasiada carga", "Rotar los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-052": {
    pasos: [
      "Palmas arriba, codos pegados al cuerpo",
      "Subí sin balancear el torso",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Despegar los codos del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-053": {
    pasos: [
      "Palmas al frente, codos pegados y quietos",
      "Subí sin balancear el torso",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-054": {
    pasos: ["Palmas enfrentadas, codos pegados", "Muñeca firme, sin girarla", "Subí sin balanceo y bajá lento"],
    errores: ["Balancear el torso", "Girar la muñeca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-055": {
    pasos: [
      "Barra sobre el pecho, brazos estirados",
      "Codos fijos y cerrados, mové el antebrazo",
      "Bajá controlado hacia la frente",
    ],
    errores: ["Abrir los codos hacia los costados", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-056": {
    pasos: [
      "Codos pegados al cuerpo y quietos",
      "Estirá abajo abriendo la cuerda",
      "Torso quieto, volvé lento hasta 90° de codo",
    ],
    errores: ["Mover los codos", "Inclinar el torso para empujar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-057": {
    pasos: [
      "Banda fija arriba, codos pegados",
      "Estirá hacia abajo sin mover los codos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Mover los codos", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-058": {
    pasos: [
      "Codos bajo los hombros, antebrazos apoyados",
      "Abdomen y glúteos apretados",
      "Cuerpo recto de cabeza a talones",
      "Respirá con calma mientras sostenés",
    ],
    errores: ["Dejar caer la cadera", "Levantar la cadera hacia el techo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-059": {
    pasos: [
      "Antebrazo apoyado bajo el hombro",
      "Cadera arriba, cuerpo en línea recta",
      "Torso de costado, sin rotar",
      "Respirá con calma",
    ],
    errores: ["Dejar caer la cadera", "Rotar el torso hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-060": {
    pasos: [
      "Brazos al techo, rodillas a 90°",
      "Espalda baja pegada al piso",
      "Estirá brazo y pierna contraria respirando",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-061": {
    pasos: [
      "Cuatro apoyos, espalda neutra",
      "Abdomen firme, cadera nivelada",
      "Brazo y pierna contraria en línea con torso",
    ],
    errores: ["Rotar la cadera", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-062": {
    pasos: [
      "De costado a la banda, manos al pecho",
      "Abdomen firme, torso sin rotar",
      "Estirá al frente y volvé lento",
    ],
    errores: ["Dejar que la banda te gire", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-063": {
    pasos: [
      "Ajustá el asiento: abajo, rodilla apenas doblada",
      "Espalda estirada, sin colgarte del manubrio",
      "Ritmo en el que puedas hablar",
    ],
    errores: ["Pedalear con el asiento muy bajo", "Apoyarse en el manubrio"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-064": {
    pasos: [
      "Dentro de la barra, pies al ancho de cadera",
      "Tensá la espalda antes de subir",
      "Empujá el piso con brazos estirados",
      "Espalda neutra, bajá controlando",
    ],
    errores: ["Redondear la espalda", "Tirar con los brazos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-065": {
    pasos: [
      "Agarre algo más ancho que los hombros",
      "Cuerpo recto, glúteos y abdomen firmes",
      "Llevá el pecho a la barra y bajá controlando",
    ],
    errores: ["Dejar caer la cadera", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-066": {
    pasos: [
      "Torso inclinado, codos apenas flexionados",
      "Abrí los brazos sin impulso, hombros bajos",
      "Bajá lento con la espalda neutra",
    ],
    errores: ["Usar impulso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-067": {
    pasos: [
      "Banda anclada arriba, brazos estirados",
      "Hombros bajos, llevá los codos hacia abajo",
      "Volvé lento, sin soltar la banda",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-068": {
    pasos: ["Codos pegados al cuerpo y quietos", "Subí sin balancear el torso", "Bajá lento hasta estirar el brazo"],
    errores: ["Balancear el torso", "Despegar los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-069": {
    pasos: [
      "Polea alta, brazos casi estirados",
      "Abdomen firme y espalda neutra",
      "Barra a los muslos sin doblar los codos",
      "Volvé lento hasta arriba",
    ],
    errores: ["Flexionar los codos", "Encorvar la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-070": {
    pasos: [
      "De costado a la polea baja, torso quieto",
      "Subí hasta la altura del hombro",
      "Hombro lejos de la oreja, bajá lento",
    ],
    errores: ["Usar impulso del torso", "Subir el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-071": {
    pasos: [
      "Espalda y pies apoyados, mancuerna al pecho",
      "Abdomen firme, sin girar el torso",
      "Empujá hasta estirar y bajá lento",
    ],
    errores: ["Girar el torso hacia el costado", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-072": {
    pasos: [
      "Pies bien abiertos, puntas hacia afuera",
      "Rodillas hacia la punta de los pies",
      "Bajá con el torso erguido y talones apoyados",
    ],
    errores: ["Cerrar las rodillas hacia adentro", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-073": {
    pasos: [
      "Pies juntos, mancuerna al pecho",
      "Paso largo al costado, cadera hacia atrás",
      "Rodilla alineada con el pie, talón apoyado",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Despegar el talón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-074": {
    pasos: [
      "Banda en rodillas o tobillos, torso quieto",
      "Abrí la pierna desde la cadera",
      "Volvé lento, con la banda siempre tensa",
    ],
    errores: ["Inclinar el torso", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-075": {
    pasos: [
      "Boca abajo, banda anclada en los tobillos",
      "Cadera pegada al piso, abdomen firme",
      "Talón al glúteo sin impulso, volvé lento",
    ],
    errores: ["Levantar la cadera", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-076": {
    pasos: [
      "Colgado con los brazos estirados",
      "Subí las rodillas al pecho sin balancearte",
      "Bajá las piernas controlando",
    ],
    errores: ["Balancearse", "Soltar las piernas de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-077": {
    pasos: [
      "Banda arriba, agarrada con las dos manos",
      "Girá desde el torso, brazos casi estirados",
      "Diagonal a la cadera contraria, sin impulso",
      "Volvé lento resistiendo la banda",
    ],
    errores: ["Mover solo los brazos", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-078": {
    pasos: [
      "Una mancuerna en cada mano, cuerpo derecho",
      "Hombros bajos y abdomen firme",
      "Pasos cortos sin inclinarte al costado",
    ],
    errores: ["Inclinar el torso hacia un costado", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-079": {
    pasos: [
      "Agarre bien ancho, brazos estirados",
      "Pasá por arriba de la cabeza sin forzar",
      "Abdomen firme, sin arquear la zona lumbar",
    ],
    errores: ["Agarrar muy cerca y forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-080": {
    pasos: [
      "Espalda, cabeza y brazos contra la pared",
      "Codos a 90°, hombros lejos de las orejas",
      "Subí sin despegar espalda baja ni muñecas",
      "Bajá con calma",
    ],
    errores: ["Despegar la espalda baja de la pared", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-081": {
    pasos: [
      "Codo a la altura del hombro, en el marco",
      "Paso adelante con el hombro hacia atrás",
      "Abdomen firme, zona lumbar neutra",
      "Estirá hasta una tensión suave en el pecho",
    ],
    errores: ["Dejar que el hombro se vaya hacia adelante", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-082": {
    pasos: [
      "Codos pegados a las costillas, a 90°",
      "Abrí los antebrazos sin girar el torso",
      "Volvé lento, codos siempre pegados",
    ],
    errores: ["Despegar los codos del cuerpo", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-083": {
    pasos: [
      "De costado, rodillas a la altura de la cadera",
      "Rodillas juntas y apoyadas",
      "Abrí el brazo siguiéndolo con la mirada",
      "Girá hasta una tensión suave, sin forzar",
    ],
    errores: ["Despegar las rodillas entre sí", "Forzar el brazo hacia el piso"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-084": {
    pasos: [
      "Sentado, manos detrás de la cabeza",
      "Extendé la espalda alta sobre el respaldo",
      "Abdomen firme, sin tirar del cuello",
    ],
    errores: ["Arquear la zona lumbar", "Tirar del cuello con las manos"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-085": {
    pasos: [
      "Manos bajo hombros, rodillas bajo la cadera",
      "Redondeá exhalando y empujando el piso",
      "Pecho adelante y arriba, sin apurarte",
      "Cuello acompañando a la columna",
    ],
    errores: ["Mover muy rápido", "Dejar caer el cuello"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-086": {
    pasos: [
      "Cuatro puntos, cadera sobre las rodillas",
      "Pasá el brazo por debajo girando el torso",
      "Cuello relajado, girá hasta tensión suave",
    ],
    errores: ["Forzar el giro del cuello", "Perder el apoyo de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-087": {
    pasos: [
      "Una rodilla apoyada, el otro pie al frente",
      "Meté la cola y apretá el glúteo de atrás",
      "Recién ahí llevá la cadera apenas adelante",
      "Torso erguido, zona lumbar neutra",
    ],
    errores: ["Arquear la zona lumbar", "Adelantar demasiado la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-088": {
    pasos: [
      "Ambas piernas a 90°, torso erguido",
      "Espalda estirada, sin encorvarte",
      "Inclinate desde la cadera sobre la espinilla",
      "Estirá hasta una tensión suave, sin dolor",
    ],
    errores: ["Forzar la postura hasta sentir dolor", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-089": {
    pasos: [
      "Boca arriba, tobillo sobre la rodilla opuesta",
      "Cabeza apoyada y hombros relajados",
      "Acercá el muslo al pecho sin tirar fuerte",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Tirar con fuerza de la pierna", "Levantar la cabeza"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-090": {
    pasos: [
      "Cuatro puntos, rodillas abiertas a gusto",
      "Cadera hacia atrás con la espalda neutra",
      "Abdomen firme, sin forzar la apertura",
    ],
    errores: ["Forzar la apertura", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-091": {
    pasos: [
      "Boca arriba, banda en el pie, pierna arriba",
      "Rodilla casi estirada, cadera apoyada",
      "Tirá de la banda hasta una tensión suave",
      "Sin dolor, respirando con calma",
    ],
    errores: ["Doblar la rodilla de más", "Forzar hasta sentir dolor"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-092": {
    pasos: [
      "Boca arriba, una pierna doblada y otra recta",
      "Cadera apoyada y abdomen firme",
      "Subí sin doblar la rodilla y bajá lento",
    ],
    errores: ["Levantar la cadera", "Doblar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-093": {
    pasos: [
      "Frente a la pared con un pie adelante",
      "Rodilla hacia la pared, alineada con el pie",
      "Talón siempre apoyado en el piso",
      "Si la tocás fácil, alejá un poco el pie",
    ],
    errores: ["Levantar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-094": {
    pasos: [
      "Manos en la pared, una pierna atrás",
      "Pie de atrás recto y talón apoyado",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Despegar el talón", "Rotar el pie hacia afuera"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-095": {
    pasos: [
      "Parado, brazos relajados a los costados",
      "Círculos suaves de hombros hacia atrás",
      "Ritmo lento, cuello relajado",
      "Cambiá de sentido con el mismo control",
    ],
    errores: ["Hacer círculos muy rápidos", "Encoger demasiado"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-096": {
    pasos: [
      "Boca arriba, rodillas flexionadas",
      "Zona lumbar y codos apoyados en el piso",
      "Deslizá los brazos arriba y volvé lento",
    ],
    errores: ["Arquear la zona lumbar", "Despegar los codos del piso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-097": {
    pasos: [
      "Manos en el banco, brazos estirados",
      "Cabeza entre los brazos, pecho hacia el piso",
      "Abdomen firme, sin arquear de más la lumbar",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Arquear demasiado la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-098": {
    pasos: [
      "Brazos estirados, pies cerca del piso",
      "Hombros y cuerpo relajados",
      "Solo el tiempo que te resulte cómodo",
    ],
    errores: ["Colgarse hasta el cansancio total", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-099": {
    pasos: [
      "Brazo arriba con el codo flexionado",
      "Empujá el codo atrás con la otra mano, suave",
      "Abdomen firme, zona lumbar neutra",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Tirar con fuerza", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-100": {
    pasos: [
      "Sentado derecho, palo detrás de los hombros",
      "Rodillas juntas y cadera quieta",
      "Girá desde el torso, no solo los brazos",
      "Espalda erguida en todo el giro",
    ],
    errores: ["Girar solo los brazos", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-101": {
    pasos: [
      "Una rodilla apoyada, manos tras la cabeza",
      "Cadera quieta y mirando al frente",
      "Girá hacia la pierna de adelante, sin forzar",
    ],
    errores: ["Perder la posición de la cadera", "Forzar el giro"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-102": {
    pasos: [
      "Cuatro puntos, una mano en la nuca",
      "Cadera quieta sobre las rodillas",
      "Abrí el codo al techo girando el torso",
      "Sin tirar del cuello, volvé lento",
    ],
    errores: ["Mover la cadera", "Tirar del cuello"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-103": {
    pasos: [
      "Cola sobre los talones, brazos adelante",
      "Caminá las manos hacia un costado",
      "Cadera pegada a los talones",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Forzar el estiramiento", "Despegar la cadera de los talones"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-104": {
    pasos: [
      "Cuatro puntos, una rodilla levantada",
      "Espalda quieta y abdomen firme",
      "Círculos amplios y lentos con la cadera",
    ],
    errores: ["Mover la espalda", "Hacer círculos muy rápidos"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-105": {
    pasos: [
      "Agarrado de un soporte firme",
      "Bajá en cuclillas hasta donde estés cómodo",
      "Talones apoyados, rodillas hacia los pies",
      "Pecho arriba, sin forzar la profundidad",
    ],
    errores: ["Despegar los talones", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-106": {
    pasos: [
      "Estocada larga, mano por dentro del pie",
      "Rodilla de adelante firme sobre el pie",
      "Abrí el brazo al techo girando el pecho",
      "Girá hasta una tensión suave",
    ],
    errores: ["Forzar la rotación", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-107": {
    pasos: [
      "Plantas juntas, rodillas abiertas",
      "Espalda estirada, sin encorvarte",
      "Bajá las rodillas suave, sin rebotar",
    ],
    errores: ["Redondear la espalda", "Rebotar las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-108": {
    pasos: [
      "Una mano en la pared, cuerpo erguido",
      "Balanceo controlado desde la cadera",
      "Abdomen firme, espalda sin arquear",
    ],
    errores: ["Balancear con fuerza", "Arquear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-109": {
    pasos: [
      "Dos manos en la pared, torso quieto",
      "Balanceá de lado a lado con control",
      "Amplitud cómoda, sin girar el torso",
    ],
    errores: ["Balancear con fuerza", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-110": {
    pasos: [
      "Sentado, tobillo sobre la rodilla opuesta",
      "Espalda estirada, sin encorvarte",
      "Inclinate desde la cadera, tensión suave",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-111": {
    pasos: [
      "Palo pegado a la espalda, rodillas flojas",
      "Palo en contacto con cabeza, espalda y cola",
      "Llevá la cadera atrás sin despegar el palo",
      "Bajá solo con la espalda neutra",
    ],
    errores: ["Despegar el palo de la espalda", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-112": {
    pasos: [
      "Boca arriba, toalla bajo un pie",
      "Cadera apoyada y abdomen firme",
      "Deslizá el talón hasta estirar, sin forzar",
      "Volvé lento",
    ],
    errores: ["Levantar la cadera", "Forzar la pierna"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-113": {
    pasos: [
      "En el borde de la silla, una pierna estirada",
      "Rodilla estirada sin trabarla de golpe",
      "Espalda recta, inclinate desde la cadera",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Redondear la espalda", "Bloquear la rodilla de forma brusca"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-114": {
    pasos: [
      "Talón en un escalón bajo, rodilla casi recta",
      "Espalda estirada, sin encorvarte",
      "Inclinate desde la cadera hasta tensión suave",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-115": {
    pasos: [
      "Sentado o parado, con un pie suelto",
      "Rodilla quieta, mové solo el tobillo",
      "Círculos amplios y lentos, cambiá de sentido",
    ],
    errores: ["Hacer círculos muy rápidos", "Mover la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-116": {
    pasos: [
      "Frente a la pared, rodilla de atrás doblada",
      "Pie de atrás recto y talón apoyado",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Despegar el talón", "Rotar el pie"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-117": {
    pasos: [
      "Banda anclada atrás, bien abajo en el tobillo",
      "Rodilla adelante, alineada con el pie",
      "Talón apoyado, volvé lento",
    ],
    errores: ["Despegar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-118": {
    pasos: [
      "Espalda en la pared, pies un paso adelante",
      "Subí las puntas hacia las canillas",
      "Rodillas quietas, subí y bajá lento",
    ],
    errores: ["Mover las rodillas", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-119": {
    pasos: [
      "Sentado, rodillas flexionadas, pies apoyados",
      "Torso erguido mientras girás las rodillas",
      "Pasá de lado sin manos si podés, sin forzar",
    ],
    errores: ["Forzar el giro", "Apoyarte en las manos de más"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-120": {
    pasos: [
      "Sentado en 90/90, torso erguido",
      "Subí la rodilla y la espinilla de adelante",
      "Girá desde la cadera, sin inclinar el torso",
      "Volvé lento, sin forzar la rotación",
    ],
    errores: ["Forzar la rotación", "Perder la posición del torso"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-121": {
    pasos: [
      "Sentado en 90/90, manos apoyadas",
      "Espalda estirada y torso erguido",
      "Rodillas al otro lado girando la cadera",
      "Volvé lento, sin forzar la rotación",
    ],
    errores: ["Forzar la rotación", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-122": {
    pasos: [
      "Desde cuatro puntos, rodilla hacia la mano",
      "Pierna de atrás estirada, cadera al frente",
      "Torso largo, inclinate suave sin forzar",
    ],
    errores: ["Forzar el descenso", "Perder la posición de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-123": {
    pasos: [
      "Parado en una pierna, abdomen firme",
      "Rodilla al pecho con la espalda derecha",
      "Abrazala unos segundos y alterná",
    ],
    errores: ["Perder el equilibrio", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-124": {
    pasos: [
      "En una pierna, agarrá tobillo y rodilla",
      "Torso erguido, llevá la tibia al pecho",
      "Tirá suave, sin forzar la rodilla",
    ],
    errores: ["Inclinar el torso hacia adelante", "Forzar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-125": {
    pasos: [
      "Estocada larga, brazos arriba",
      "Apretá el glúteo de atrás, abdomen firme",
      "Cadera adelante sin arquear la lumbar",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-126": {
    pasos: [
      "Espinilla contra la pared, rodilla apoyada",
      "Apretá el glúteo y meté la cola",
      "Subí el torso hasta tensión suave en el muslo",
      "Zona lumbar neutra, rodilla sin forzar",
    ],
    errores: ["Forzar la rodilla", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-127": {
    pasos: [
      "Piernas abiertas, rodillas apenas flexionadas",
      "Bajá la cadera a un lado, torso erguido",
      "Rodilla sobre el pie, profundidad cómoda",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-128": {
    pasos: [
      "Cuatro puntos, rodillas abiertas",
      "Cadera atrás con la espalda neutra",
      "Rotá una pierna hacia afuera con control",
      "Apertura cómoda, sin forzar",
    ],
    errores: ["Forzar la apertura", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-129": {
    pasos: [
      "Sentado, piernas abiertas en V",
      "Espalda estirada, inclinate desde la cadera",
      "Estirá hasta una tensión suave y volvé",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-130": {
    pasos: [
      "De pie, piernas abiertas en V",
      "Inclinate desde la cadera, espalda estirada",
      "Rodillas apenas flojas, sin trabarlas",
    ],
    errores: ["Redondear la espalda", "Doblar las rodillas de más"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-131": {
    pasos: [
      "En cuatro puntos, una pierna al costado",
      "Llevá la cadera atrás con control",
      "Torso quieto, tensión suave en el aductor",
    ],
    errores: ["Forzar el estiramiento", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-132": {
    pasos: [
      "En cuatro puntos, una pierna estirada al lado",
      "Rodilla de apoyo firme en el piso",
      "Girá con control, sin forzar el giro",
    ],
    errores: ["Forzar el giro", "Perder el apoyo de la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-133": {
    pasos: [
      "Piernas bien abiertas, agarrado de algo firme",
      "Talón de la pierna que baja apoyado",
      "Bajá hasta donde llegues cómodo y volvé",
    ],
    errores: ["Despegar el talón de la pierna que baja", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-134": {
    pasos: [
      "Parado derecho, abdomen firme",
      "Subí la pierna estirada sin perder equilibrio",
      "Tensión suave atrás del muslo, sin forzar",
    ],
    errores: ["Doblar la rodilla de más", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-135": {
    pasos: [
      "Manos en la pared a la altura de la cadera",
      "Cadera atrás con la espalda estirada",
      "Rodillas apenas flojas, sin agacharte",
    ],
    errores: ["Redondear la espalda", "Doblar demasiado las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-136": {
    pasos: [
      "De rodillas, brazos estirados en el piso",
      "Llevá la cadera hacia los talones",
      "Pecho hacia el piso, sin arquear la lumbar",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-137": {
    pasos: [
      "De rodillas, codos en el cajón, manos juntas",
      "Bajá el pecho con el abdomen firme",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-138": {
    pasos: [
      "Manos en la pared, caminá hacia atrás",
      "Brazos estirados, pecho hacia el piso",
      "Abdomen firme, estirá hasta tensión suave",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-139": {
    pasos: [
      "Mano en la pared, brazo estirado",
      "Girá el torso de a poco, hombro bajo",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-140": {
    pasos: [
      "Boca abajo, manos bajo los hombros",
      "Subí el pecho suave, hombros lejos de orejas",
      "Bajá con control, sin cargar la lumbar",
    ],
    errores: ["Forzar la zona lumbar", "Levantar los hombros hacia las orejas"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-141": {
    pasos: [
      "Sentado, piernas abiertas, espalda erguida",
      "Arco amplio con el brazo, mirando la mano",
      "Ritmo lento, cadera apoyada",
    ],
    errores: ["Forzar la zona lumbar", "Mover muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-142": {
    pasos: [
      "Boca arriba, rodillas dobladas, cadera arriba",
      "Glúteos apretados, cadera firme al girar",
      "Alcanzá lento, sin arquear la lumbar",
    ],
    errores: ["Forzar la zona lumbar", "Perder el apoyo de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-143": {
    pasos: ["Manos en la pared, pies un paso atrás", "Talón que baja bien apoyado", "Alterná lento y con control"],
    errores: ["Hacerlo muy rápido", "Despegar los talones del piso"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-144": {
    pasos: [
      "Puntas en el escalón, mano en la pared",
      "Bajá el talón lento, sin rebotar",
      "Cuerpo derecho, alterná con control",
    ],
    errores: ["Perder el equilibrio", "Rebotar"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-145": {
    pasos: [
      "En cuatro puntos, palmas enteras apoyadas",
      "Llevá el peso de a poco, palmas pegadas",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Forzar la muñeca", "Apoyar solo la punta de los dedos"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-146": {
    pasos: ["Sentado derecho, hombros bajos", "Movimientos lentos, sin ayudarte con manos", "Rango cómodo, sin dolor"],
    errores: ["Hacer giros rápidos", "Forzar con las manos"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-147": {
    pasos: [
      "Sentado derecho, espalda estirada",
      "Oreja al hombro, hombro contrario bajo",
      "Tensión suave, sin tirar con la mano",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-148": {
    pasos: [
      "Sentado derecho, cabeza girada al piso",
      "Nariz hacia la axila, hombro bajo",
      "Tensión suave, sin tirar con la mano",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-149": {
    pasos: [
      "En cuatro puntos, manos bajo los hombros",
      "Círculos lentos y amplios",
      "Carga cómoda en las muñecas, sin dolor",
    ],
    errores: ["Forzar el apoyo", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-150": {
    pasos: [
      "Brazo al frente con el codo estirado",
      "Llevá los dedos suave con la otra mano",
      "Estirá hasta una tensión suave",
    ],
    errores: ["Tirar con fuerza", "Doblar el codo"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-151": {
    pasos: [
      "Sentado o parado, mirada al frente",
      "Cabeza atrás en línea recta, sin bajarla",
      "Sostené unos 5 segundos, cuello relajado",
    ],
    errores: ["Inclinar la cabeza hacia abajo", "Tirar con el cuello"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-152": {
    pasos: [
      "Pies un paso adelante, rodillas flojas",
      "Espalda baja y brazos pegados a la pared",
      "Subí lento, hombros lejos de las orejas",
    ],
    errores: ["Despegar la espalda baja", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-153": {
    pasos: [
      "Boca abajo, frente apoyada",
      "Subí apenas brazo y pierna contraria",
      "Lento, torso apoyado y abdomen firme",
    ],
    errores: ["Levantar mucho el torso", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-154": {
    pasos: [
      "Boca abajo, brazos adelante, frente apoyada",
      "Omóplatos atrás y abajo en cada letra",
      "Subí poco, pecho apoyado, bajá lento",
    ],
    errores: ["Levantar mucho el torso", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-155": {
    pasos: [
      "Banda al frente, brazos a la altura del pecho",
      "Juntá los omóplatos, hombros bajos",
      "Costillas abajo y volvé lento",
    ],
    errores: ["Encoger los hombros", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-156": {
    pasos: [
      "Boca arriba, rodillas dobladas, pies apoyados",
      "Espalda baja al piso, glúteos apoyados",
      "Movimiento chico y respirando",
    ],
    errores: ["Levantar los glúteos", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-157": {
    pasos: [
      "Boca arriba, piernas en la silla a 90°",
      "Inhalá por la nariz, hombros quietos",
      "Exhalá largo hasta bajar las costillas",
    ],
    errores: ["Elevar los hombros al inhalar", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-158": {
    pasos: [
      "Banda al frente, brazos estirados",
      "Abrí juntando omóplatos, hombros bajos",
      "Volvé lento controlando la banda",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-159": {
    pasos: ["Antebrazos en la pared", "Empujá la pared y subí, hombros bajos", "Costillas abajo, bajá lento"],
    errores: ["Arquear la zona lumbar", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-160": {
    pasos: ["En cuatro puntos, brazos estirados", "Empujá el piso y separá los omóplatos", "Codos firmes, volvé lento"],
    errores: ["Doblar los codos", "Hundir el pecho"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-161": {
    pasos: [
      "Boca abajo, piernas estiradas",
      "Apretá el glúteo y subí unos centímetros",
      "Pelvis apoyada, sin arquear la lumbar",
    ],
    errores: ["Levantar mucho la pierna", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-162": {
    pasos: [
      "Espalda en la pared, pies un paso adelante",
      "Espalda baja apoyada, costillas abajo",
      "Respirá lento por la nariz",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-163": {
    pasos: [
      "Punta en el borde, mano solo para equilibrio",
      "Rodilla casi estirada todo el tiempo",
      "Bajá lento sin rebotar, pausa arriba",
    ],
    errores: ["Rebotar abajo", "Doblar la rodilla para empujar", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-164": {
    pasos: [
      "Banda bajo los pies, manos a los hombros",
      "Abdomen y glúteos firmes, costillas abajo",
      "Subí sin encoger hombros, bajá lento",
    ],
    errores: ["Arquear la zona lumbar", "Encoger los hombros hacia las orejas", "Soltar la bajada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-165": {
    pasos: ["Cadera arriba en V invertida", "Codos a unos 45° del cuerpo", "Cabeza delante de las manos, sin apoyarla"],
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
      "Arriba con apoyo, mentón sobre la barra",
      "Bajá en 3 a 5 segundos, sin balancearte",
      "Hombros activos hasta estirar los brazos",
    ],
    errores: ["Soltarse de golpe abajo", "Bajar en menos de 3 segundos", "Balancearse"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-167": {
    pasos: [
      "Mancuerna en una mano, pegada al cuerpo",
      "Torso derecho y abdomen firme",
      "Pasos cortos, hombro del peso bajo",
    ],
    errores: ["Inclinarse hacia el peso", "Encoger el hombro", "Alejar la mancuerna del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-168": {
    pasos: [
      "Sentado, piernas estiradas, banda al empeine",
      "Rodilla estirada y quieta",
      "Punta hacia la canilla y volvé lento",
    ],
    errores: ["Doblar la rodilla para ayudarte", "Soltar el pie de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-169": {
    pasos: [
      "Apoyado solo en los talones, puntas arriba",
      "Torso derecho, sin echarte atrás",
      "Pasos cortos, puntas siempre arriba",
    ],
    errores: ["Bajar las puntas en cada paso", "Inclinarse hacia atrás", "Dar pasos largos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-170": {
    pasos: [
      "Sentado alto, mancuerna liviana en los pies",
      "Piernas quietas, mové solo los tobillos",
      "Subí las puntas y bajá lento",
    ],
    errores: ["Usar una mancuerna tan pesada que se resbale", "Mover las piernas para ayudarte"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-171": {
    pasos: [
      "Talones en el borde, mano en la pared",
      "Rodillas estiradas, talones quietos",
      "Bajá lento sin rebotar, subí a tope",
    ],
    errores: ["Doblar las rodillas", "Rebotar abajo", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-172": {
    pasos: [
      "Mancuernas a los costados, pies a la cadera",
      "Cuerpo derecho, subí bien alto con pausa",
      "Bajá lento hasta apoyar los talones",
    ],
    errores: ["Rebotar sin control", "Inclinar el cuerpo hacia adelante", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-173": {
    pasos: [
      "Sentado, espalda derecha, pies apoyados",
      "Codos apuntando arriba y cerrados",
      "Abdomen firme, bajá lento detrás",
    ],
    errores: ["Abrir los codos hacia los costados", "Arquear la espalda baja", "Bajar la mancuerna de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-174": {
    pasos: [
      "Mancuernas a los costados, brazos estirados",
      "Hombros derecho a las orejas, sin rotar",
      "Cabeza neutra, pausa arriba y bajá lento",
    ],
    errores: ["Doblar los codos para ayudarte", "Rotar los hombros en círculos", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-175": {
    pasos: [
      "Frente a la polea baja, brazos estirados",
      "Hombros arriba sin doblar los codos",
      "Torso derecho, pausa y bajá lento",
    ],
    errores: ["Doblar los codos para ayudarte", "Inclinarte hacia la polea", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-176": {
    pasos: [
      "Banda bajo los pies, brazos a los costados",
      "Hombros a las orejas, codos estirados",
      "Cabeza neutra, pausa y bajá lento",
    ],
    errores: ["Doblar los codos para ayudarte", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-177": {
    pasos: [
      "Entre poleas altas, cables cruzados",
      "Codos apenas doblados y fijos",
      "Abrí juntando omóplatos, hombros bajos",
    ],
    errores: ["Arquear la espalda baja", "Encoger los hombros hacia las orejas", "Doblar más los codos al abrir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-178": {
    pasos: [
      "Pecho apoyado en el banco inclinado",
      "Codos afuera, a unos 45 a 90°",
      "Juntá omóplatos, sin impulso, bajá lento",
    ],
    errores: ["Despegar el pecho del banco", "Encoger los hombros hacia las orejas", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-179": {
    pasos: [
      "Pecho apoyado, manijas a la altura de hombros",
      "Codos apenas doblados, hombros bajos",
      "Abrí juntando omóplatos, volvé lento",
    ],
    errores: ["Despegar el pecho del respaldo", "Encoger los hombros hacia las orejas", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-180": {
    pasos: [
      "Pies apoyados, agarre más abierto que hombros",
      "Torso quieto, codos altos y abiertos",
      "Juntá omóplatos, hombros bajos, volvé lento",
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
      "Manos algo más abiertas que los hombros",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Arriba, empujá el piso y separá omóplatos",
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
      "Boca arriba, brazo estirado sobre el hombro",
      "Codo estirado, empujá con el omóplato",
      "Cuerpo quieto, bajá lento",
    ],
    errores: ["Doblar el codo para empujar", "Girar el cuerpo para subir más", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-183": {
    pasos: [
      "De espaldas a la polea, un pie adelante",
      "Codo estirado, empujá con el omóplato",
      "Tronco quieto, hombro bajo, volvé lento",
    ],
    errores: ["Doblar el codo para empujar", "Girar el tronco hacia adelante", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-184": {
    pasos: [
      "Banda por la espalda, brazos al frente",
      "Codos estirados, empujá con los omóplatos",
      "Tronco quieto, hombros bajos, volvé lento",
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
      "Apoyo bajo la cadera, talones trabados",
      "Bajá desde la cadera con la espalda neutra",
      "Subí con glúteos hasta la línea, sin pasarte",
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
      "Espalda en el rodillo, cadera bien fija",
      "Extendé lento, sin pasarte al final",
      "Carga moderada y volvé con control",
    ],
    errores: ["Empujar con impulso", "Arquear de más al final", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-187": {
    pasos: [
      "Cadera en el borde, bien agarrado al banco",
      "Subí con glúteos hasta la línea del cuerpo",
      "Pecho apoyado, sin patear, bajá lento",
    ],
    errores: ["Subir las piernas más allá de la línea del cuerpo", "Patear con impulso", "Despegar el pecho del banco"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-188": {
    pasos: [
      "Panza y cadera en la pelota, pies abiertos",
      "Subí con glúteos hasta la línea del cuerpo",
      "Sin tirar del cuello ni arquear de más",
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
      "Antebrazos en los muslos, palmas arriba",
      "Antebrazos pegados, mové solo la muñeca",
      "Carga liviana y ritmo controlado",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-190": {
    pasos: [
      "Antebrazos en los muslos, palmas abajo",
      "Antebrazos pegados, mové solo la muñeca",
      "Carga liviana, bajá lento",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-191": {
    pasos: [
      "Agarre con palmas abajo, al ancho de hombros",
      "Codos pegados, muñecas firmes y rectas",
      "Subí sin balancearte y bajá lento",
    ],
    errores: ["Balancear el cuerpo para subir", "Despegar los codos del cuerpo", "Doblar las muñecas hacia abajo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-192": {
    pasos: [
      "De rodillas, talones trabados en algo firme",
      "Cuerpo recto de rodillas a cabeza",
      "Frená la bajada, apoyá manos al final",
    ],
    errores: ["Doblarte en la cadera", "Dejarte caer sin frenar", "Trabar los talones en algo que se mueve"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-193": {
    pasos: [
      "Talones sobre la pelota, brazos al costado",
      "Cadera arriba, cuerpo recto hasta los talones",
      "Traé la pelota sin bajar la cadera, lento",
    ],
    errores: ["Dejar caer la cadera al doblar las rodillas", "Arquear la espalda baja", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-194": {
    pasos: [
      "Espalda apoyada, almohadillas en las rodillas",
      "Cerrá apretando los muslos, sin tirones",
      "Abrí lento, solo hasta donde estés cómodo",
    ],
    errores: ["Abrir más de lo cómodo al volver", "Despegar la espalda del respaldo", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-195": {
    pasos: [
      "Antebrazo bajo el hombro, rodilla en el banco",
      "Cadera arriba, cuerpo en línea",
      "Apretá el muslo contra el banco y respirá",
    ],
    errores: ["Dejar caer la cadera", "Adelantar el hombro", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-196": {
    pasos: [
      "Rodillas dobladas, manos junto a la cabeza",
      "Girá el tronco hacia la rodilla opuesta",
      "Sin tirar del cuello, espalda baja apoyada",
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
      "De pie, mancuerna al costado del cuerpo",
      "Inclinate de costado, sin girar el tronco",
      "Subí apretando el costado contrario, lento",
    ],
    errores: ["Girar o adelantar el tronco", "Inclinarte demasiado", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-198": {
    pasos: [
      "Barra en la espalda alta, pies algo adelante",
      "Rodillas hacia la punta de los pies",
      "Bajá con la espalda neutra y talones apoyados",
      "Trabá la barra en los ganchos al terminar",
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
      "Espalda apoyada, pies al ancho de la cadera",
      "Bajá lento con la espalda pegada al respaldo",
      "Talones apoyados, sin trabar las rodillas",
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
      "Pecho o antebrazos apoyados, espalda neutra",
      "Llevá la pierna atrás apretando el glúteo",
      "Sin arquear la espalda ni girar la cadera",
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
      "Pecho apoyado, manijas a la altura del pecho",
      "Codos atrás, juntando los omóplatos",
      "Hombros lejos de las orejas, volvé lento",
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
      "Rodillas en la plataforma, ayuda suficiente",
      "Codos hacia abajo, hombros lejos de orejas",
      "Bajá lento hasta estirar los brazos",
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
      "Arrancá lento y subí la inclinación de a poco",
      "Erguido, mirando al frente, sin las barandas",
      "Ritmo en el que puedas hablar",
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
      "Todo el pie apoyado en los pedales",
      "Tronco erguido, brazos acompañando",
      "Ritmo en el que puedas hablar",
    ],
    errores: ["Despegar los talones de los pedales", "Apoyar el peso en las manijas", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-205": {
    pasos: [
      "Pies atados, manija con los brazos estirados",
      "Primero piernas, después tronco y brazos",
      "Espalda firme, sin redondearla al volver",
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
      "Todo el pie en el escalón, arrancá lento",
      "Tronco erguido, mirando al frente",
      "Barandas solo para el equilibrio",
    ],
    errores: ["Cargar el peso en las barandas", "Pisar solo con la punta del pie", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-207": {
    pasos: [
      "Pecho apoyado en el banco inclinado",
      "Codos apenas doblados, abrí hasta los hombros",
      "Sin encoger los hombros, bajá lento",
    ],
    errores: ["Despegar el pecho del banco", "Doblar los codos y convertirlo en un remo", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-208": {
    pasos: [
      "Codo a 90°, toalla entre codo y cuerpo",
      "Girá el brazo hacia afuera, codo pegado",
      "Tronco quieto, volvé lento",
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
      "Codo a la altura del hombro, doblado a 90°",
      "Girá el brazo sin mover el codo",
      "Hombro bajo y espalda baja sin arquear",
    ],
    errores: ["Bajar el codo durante el movimiento", "Arquear la espalda baja", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-210": {
    pasos: [
      "Codos a la altura de los hombros, a 90°",
      "Girá los brazos sin mover los codos",
      "Mancuernas livianas, espalda sin arquear",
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
      "Sentado, codo apoyado en el muslo",
      "Girá la mano hacia arriba, codo fijo",
      "Tronco quieto, carga liviana, volvé lento",
    ],
    errores: ["Despegar el codo del muslo", "Usar impulso del tronco", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-212": {
    pasos: [
      "De costado a la polea, manos al pecho",
      "Abdomen firme, que el cable no te gire",
      "Estirá los brazos con torso y cadera quietos",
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
      "De costado, pies más abiertos que los hombros",
      "Rotá el torso en diagonal, no solo los brazos",
      "Espalda recta, sin impulso, volvé lento",
    ],
    errores: ["Mover solo los brazos", "Usar impulso", "Doblar la espalda hacia adelante en vez de rotar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-214": {
    pasos: [
      "Pisá la banda, una punta en cada mano",
      "Codos apenas doblados, subí hasta los hombros",
      "Hombros bajos, bajá lento sin soltar tensión",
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
    pasos: ["De costado, mancuerna liviana arriba", "Codo apenas doblado y fijo", "Tronco quieto, subí y bajá lento"],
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
      "Sentado, pies apoyados y pecho alto",
      "Juntá los omóplatos sin doblar los codos",
      "Tronco quieto, hombros lejos de las orejas",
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
      "Pecho apoyado, brazos estirados",
      "Juntá los omóplatos sin doblar los codos",
      "Hombros bajos, pausa y volvé lento",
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
      "Colgado de la barra, brazos estirados",
      "Cuerpo en línea, cadera firme",
      "Juntá los omóplatos sin doblar los codos",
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
      "Pecho apoyado, palmas mirándose",
      "Juntá los omóplatos con los codos estirados",
      "Hombros lejos de las orejas, bajá lento",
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
      "De espaldas al anclaje, banda en el tobillo",
      "Tronco derecho, abdomen firme",
      "Subí la rodilla y bajá lento, sin tirones",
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
      "De espaldas a la polea, tobillera puesta",
      "Tronco derecho, abdomen firme",
      "Subí la rodilla sin balancear el cuerpo",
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
    pasos: ["Rodillas a 90°, banda en los pies", "Espalda baja apoyada en el piso", "Bajá un pie lento, respirando"],
    errores: ["Despegar la espalda baja del piso", "Aguantar la respiración", "Mover las piernas rápido, sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-223": {
    pasos: ["Sentado al borde, espalda derecha", "Subí la rodilla sin echarte atrás", "Sin impulso, bajá lento"],
    errores: ["Inclinar el tronco hacia atrás", "Subir la rodilla con impulso", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-224": {
    pasos: [
      "Barra Z en la parte angulada, de pie",
      "Codos pegados al cuerpo y quietos",
      "Subí sin balancearte, bajá lento",
    ],
    errores: ["Balancear el tronco para subir la barra", "Despegar los codos del cuerpo", "Bajar la barra sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-225": {
    pasos: [
      "Acostado, barra Z sobre el pecho",
      "Brazos quietos, codos cerrados",
      "Bajá lento hacia la frente, sin rebotar",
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
      "Espalda apoyada, manijas a altura del pecho",
      "Codos apenas doblados y fijos",
      "Abrí lento hasta un estiramiento suave",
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
      "Barra sobre la mitad del pecho",
      "Codos un poco cerrados, cadera apoyada",
      "Bajá controlado y trabá la barra al terminar",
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
      "Espalda alta en el banco, barra en la cadera",
      "Empujá con los talones apretando los glúteos",
      "Arriba tronco y muslos en línea, sin arquear",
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
      "Espalda apoyada, un pie en el centro",
      "Rodilla alineada con el pie, a unos 90°",
      "Cadera apoyada, sin trabar la rodilla arriba",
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
      "Puntas firmes en el borde de la plataforma",
      "Rodillas casi estiradas y quietas",
      "Recorrido completo, lento y sin rebotar",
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
      "Antebrazos apoyados, espalda al respaldo",
      "Hombros lejos de las orejas",
      "Subí las rodillas sin balancearte",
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
      "Ayuda suficiente, brazos estirados",
      "Codos atrás, no abiertos",
      "Bajá hasta donde los hombros estén cómodos",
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
    pasos: ["Manijas a la altura del pecho alto", "Espalda pegada al respaldo", "Sin trabar los codos, volvé lento"],
    errores: ["Despegar la espalda del respaldo", "Trabar los codos del todo", "Dejar que el peso golpee al volver"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-234": {
    pasos: [
      "Dentro de la barra, tronco derecho",
      "Subí los hombros recto, codos estirados",
      "Cabeza neutra, bajá lento",
    ],
    errores: ["Girar los hombros en círculos", "Doblar los codos para ayudarte", "Adelantar la cabeza al subir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-235": {
    pasos: [
      "Banco a 30° o 45°, ojos bajo la barra",
      "Cadera apoyada, manos algo más que hombros",
      "Bajá al pecho alto controlado, sin rebotar",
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
      "Palmas enfrentadas, codos apenas doblados",
      "Codos fijos todo el recorrido",
      "Bajá lento solo hasta la línea del pecho",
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
      "Piernas bien trabadas en los rodillos",
      "Bajá controlado a la parte baja del pecho",
      "Con alguien que te ayude con la barra",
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
      "Mancuerna con las dos manos sobre el pecho",
      "Codos apenas doblados, espalda sin arquear",
      "Bajá en arco hasta donde estés cómodo",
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
    pasos: ["Bisagra de cadera, espalda derecha", "Codos atrás, tronco quieto", "Bajá lento sin perder la postura"],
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
      "Palmas hacia vos, al ancho de hombros",
      "Abdomen firme, sin balancearte",
      "Recorrido completo, bajá lento",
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
      "Barra en los muslos, rodillas apenas dobladas",
      "Cadera atrás, barra pegada a las piernas",
      "Bajá con la espalda derecha, sin redondear",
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
      "Pies anchos, puntas afuera, barra al medio",
      "Rodillas hacia afuera, espalda derecha",
      "Subí cadera y tronco juntos",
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
      "De pie, mancuernas delante de los muslos",
      "Tronco quieto, hombros bajos",
      "Subí hasta los hombros, bajá lento",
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
      "Espalda apoyada, palmas hacia vos",
      "Girá las palmas mientras empujás",
      "Sin trabar los codos ni arquear la espalda",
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
    pasos: ["Brazos apoyados en el almohadón", "Subí doblando solo los codos", "Bajá lento sin trabar los codos abajo"],
    errores: [
      "Despegar los brazos del almohadón",
      "Dejar caer la barra en la bajada",
      "Estirar los codos de golpe abajo",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-246": {
    pasos: ["Brazo apoyado contra el muslo", "Hombro y tronco quietos", "Subí con el codo y bajá lento"],
    errores: [
      "Mover el hombro o el tronco para subir",
      "Despegar el brazo del muslo",
      "Bajar la mancuerna sin control",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-247": {
    pasos: ["Banco inclinado, espalda apoyada", "Codos quietos, sin adelantarlos", "Subí sin balancearte, bajá lento"],
    errores: ["Adelantar los codos al subir", "Despegar la espalda del respaldo", "Usar un peso que te haga balancear"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-248": {
    pasos: [
      "Palmas hacia abajo, codos pegados al cuerpo",
      "Estirá los codos con el tronco quieto",
      "Volvé lento hasta antebrazos paralelos",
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
      "Manos al ancho de hombros, muñecas rectas",
      "Codos cerca del cuerpo",
      "Bajá al pecho bajo controlado, sin rebotar",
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
      "Rodilla y mano en el banco, espalda derecha",
      "Brazo pegado al costado y fijo",
      "Estirá el codo atrás sin balancear",
    ],
    errores: ["Dejar caer el brazo de arriba en cada repetición", "Balancear la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-251": {
    pasos: [
      "Manos junto a la cadera, dedos adelante",
      "Espalda cerca del banco, codos atrás",
      "Bajá hasta donde los hombros estén cómodos",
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
      "Rodillas dobladas, pies apoyados",
      "Despegá los omóplatos sin tirar del cuello",
      "Espalda baja apoyada, bajá lento",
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
      "De rodillas, cuerda al costado de la cabeza",
      "Curvá la espalda con la cadera quieta",
      "Usá el abdomen, no los brazos",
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
      "De rodillas, rueda debajo de los hombros",
      "Abdomen y glúteos apretados",
      "Avanzá hasta donde la espalda no se hunda",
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
      "Boca arriba, brazos al costado",
      "Abdomen firme, espalda baja apoyada",
      "Bajá lento solo hasta donde siga apoyada",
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
