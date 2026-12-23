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
      "Topes del rack puestos; sacá la barra en la espalda alta",
      "Pies al ancho de hombros, tomá aire y apretá el abdomen",
      "Bajá con la cadera atrás, rodillas hacia los pies",
      "Bajá hasta donde la espalda siga neutra, talones apoyados",
      "Subí empujando el piso con todo el pie",
    ],
    errores: [
      "Dejar que las rodillas se vayan hacia adentro",
      "Redondear la espalda al bajar",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-002": {
    pasos: [
      "Topes del rack puestos; barra adelante, codos altos",
      "Bajá con el torso erguido y los talones apoyados",
      "Rodillas en línea con los pies al bajar",
      "Subí sin bajar los codos",
    ],
    errores: [
      "Bajar los codos y perder la barra",
      "Despegar los talones",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-003": {
    pasos: [
      "Mancuerna pegada al pecho, con las dos manos",
      "Bajá entre las rodillas con el torso erguido",
      "Hacé el recorrido completo, sin cortarlo a la mitad",
      "Subí empujando el piso con todo el pie",
    ],
    errores: ["Inclinar el torso hacia adelante", "Cortar el recorrido a la mitad"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-004": {
    pasos: [
      "Parate de espaldas a un cajón o silla firme",
      "Pies al ancho de hombros, rodillas alineadas con ellos",
      "Bajá con la cadera atrás hasta rozar el asiento",
      "Rozá el asiento sin dejarte caer",
      "Subí empujando el piso, sin tomar impulso",
    ],
    errores: ["Dejarse caer sobre el asiento", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-005": {
    pasos: [
      "Pisá la banda, manos a la altura de hombros",
      "Bajá con la cadera atrás y los talones apoyados",
      "Rodillas alineadas con los pies",
      "Subí manteniendo la banda tensa todo el recorrido",
    ],
    errores: ["Soltar tensión de la banda arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-006": {
    pasos: [
      "Espalda y cadera pegadas al respaldo",
      "Pies en la plataforma al ancho de hombros",
      "Bajá controlando hasta la rodilla a unos 90°",
      "Rodillas alineadas con los pies, sin ir hacia adentro",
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
      "Empeine de atrás en el banco, paso largo",
      "Mancuernas a los costados, peso en la pierna de adelante",
      "Bajá en vertical hasta la rodilla de adelante cerca de 90°",
      "Subí empujando con el pie de adelante",
    ],
    errores: ["Apoyar el peso en la pierna de atrás", "Dar un paso demasiado corto"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-008": {
    pasos: [
      "Parate derecho, pies al ancho de la cadera",
      "Da un paso largo hacia atrás con el torso erguido",
      "Bajá la rodilla de atrás hacia el piso",
      "Rodilla de adelante alineada con el pie",
      "Volvé empujando con la pierna de adelante",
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
      "Da un paso largo y bajá la rodilla de atrás al piso",
      "Torso estable, sin balancearte de lado a lado",
      "Empujá con la pierna de adelante y avanzá con la otra",
    ],
    errores: ["Pasos muy cortos", "Balancear el torso de un lado al otro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-010": {
    pasos: [
      "Parate frente a un cajón firme, mancuerna en cada mano",
      "Apoyá todo el pie de una pierna sobre el cajón",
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
      "Estirá las rodillas fluido, sin impulso",
      "Llegá arriba sin trabar las rodillas",
      "Bajá lento, cadera pegada al asiento",
    ],
    errores: ["Usar impulso para subir", "Despegar la cadera del asiento"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-012": {
    pasos: [
      "Hombros bajo las almohadillas, puntas al borde",
      "Subí sobre las puntas lo más alto que puedas",
      "Bajá lento hasta estirar, sin rebotar",
    ],
    errores: ["Rebotar sin control", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-013": {
    pasos: [
      "Sentate con las puntas de los pies al borde",
      "Almohadilla sobre las rodillas, sin cerrarlas",
      "Subí los talones lo más alto posible",
      "Bajá lento hasta estirar, sin rebotar",
    ],
    errores: ["Rebotar en la parte baja", "Mover las rodillas hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-014": {
    pasos: [
      "Sentate con la espalda apoyada",
      "Almohadillas por fuera de las rodillas",
      "Abrí las piernas controlado, sin impulso",
      "Volvé lento sin despegar la espalda",
    ],
    errores: ["Usar impulso", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-015": {
    pasos: [
      "Barra sobre la mitad del pie, sin tocar las canillas",
      "Pies al ancho de la cadera, agarrá la barra",
      "Bajá la cadera hasta que las canillas toquen la barra",
      "Tensá la espalda y subí empujando el piso hasta pararte",
      "Bajá controlando, barra pegada y espalda neutra",
    ],
    errores: ["Redondear la espalda", "Alejar la barra de las piernas al subir o al bajar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-016": {
    pasos: [
      "Topes del rack puestos; barra en la espalda alta",
      "Rodillas apenas flexionadas",
      "Llevá la cadera atrás con la espalda neutra",
      "Bajá hasta sentir tensión atrás de los muslos",
      "Volvé empujando la cadera hacia adelante",
    ],
    errores: [
      "Doblar demasiado las rodillas",
      "Redondear la espalda",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-017": {
    pasos: [
      "Mancuernas adelante de los muslos, rodillas semiflexionadas",
      "Llevá la cadera atrás, mancuernas pegadas a las piernas",
      "Bajá apenas pasando las rodillas, espalda neutra",
      "Volvé a la posición inicial apretando los glúteos",
    ],
    errores: ["Redondear la espalda", "Separar las mancuernas del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-018": {
    pasos: [
      "Espalda alta en el banco, barra sobre la cadera",
      "Empujá con los talones, mentón adentro",
      "Subí hasta alinear hombros, cadera y rodillas",
      "Arriba, sin arquear la zona lumbar",
      "Bajá controlando",
    ],
    errores: ["Arquear la zona lumbar arriba", "Subir con los pies muy lejos o muy cerca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-019": {
    pasos: [
      "Espalda alta en el banco, mancuerna sobre la cadera",
      "Talones apoyados, empujá con todo el pie",
      "Subí la cadera hasta alinear el torso, sin arquear",
      "Bajá controlando",
    ],
    errores: ["Arquear la zona lumbar arriba", "Despegar los talones"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-020": {
    pasos: [
      "Boca arriba, rodillas dobladas y pies en el piso",
      "Empujá con los talones y subí la cadera",
      "Apretá los glúteos arriba, sin arquear",
      "Bajá lento sin apoyar del todo",
    ],
    errores: ["Arquear la zona lumbar arriba", "Empujar con la punta de los pies"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-021": {
    pasos: [
      "Boca arriba, un pie apoyado y la otra pierna en el aire",
      "Subí la cadera empujando con el pie apoyado",
      "Apretá el glúteo, cadera nivelada y sin arquear",
      "Bajá lento y repetí antes de cambiar de lado",
    ],
    errores: ["Dejar caer la cadera hacia un costado", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-022": {
    pasos: [
      "Ajustá el eje de la máquina a la altura de la rodilla",
      "Cadera pegada al asiento todo el tiempo",
      "Llevá los talones hacia los glúteos, sin impulso",
      "Volvé lento sin soltar la carga de golpe",
    ],
    errores: ["Levantar la cadera del asiento", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-023": {
    pasos: [
      "Tobillera en la polea baja, manos apoyadas",
      "Abdomen firme, torso quieto",
      "Llevá la pierna atrás con la rodilla casi estirada",
      "Volvé lento sin arquear la zona lumbar",
    ],
    errores: ["Arquear la zona lumbar para subir más", "Balancear el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-024": {
    pasos: [
      "Mancuerna en mano, apoyate en una pierna",
      "Rodilla de apoyo apenas flexionada",
      "Inclinate con la otra pierna atrás en línea con el torso",
      "Cadera nivelada y espalda neutra",
      "Volvé a la posición inicial apretando el glúteo",
    ],
    errores: ["Rotar la cadera hacia un costado", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-025": {
    pasos: [
      "Topes del rack puestos o alguien que te asista",
      "Ojos bajo la barra, omóplatos juntos y abajo",
      "Agarrá la barra algo más ancho que los hombros",
      "Bajá controlado a la parte baja del pecho, codos a 45°",
      "Empujá hasta estirar los brazos, sin rebotar la barra",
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
      "Acostate en el banco plano, palmas enfrentadas",
      "Omóplatos apoyados, codos cerca del cuerpo",
      "Bajá controlado hasta los codos cerca de 90°",
      "Empujá hasta estirar sin chocar las mancuernas",
    ],
    errores: ["Abrir mucho los codos", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-027": {
    pasos: [
      "Banco poco inclinado, mancuernas a la altura del pecho",
      "Espalda apoyada, sin arquear",
      "Empujá hacia arriba hasta estirar los brazos",
      "Bajá lento hasta sentir el pecho trabajar",
    ],
    errores: ["Inclinar demasiado el banco", "Arquear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-028": {
    pasos: [
      "Ajustá el asiento: manijas a la altura del pecho",
      "Espalda apoyada, hombros lejos de las orejas",
      "Empujá hasta estirar sin trabar los codos",
      "Volvé lento sin despegar la espalda",
    ],
    errores: ["Levantar los hombros hacia las orejas", "Despegar la espalda del respaldo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-029": {
    pasos: [
      "Manos algo más anchas que los hombros",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Bajá el pecho hacia el piso, codos a unos 45°",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Abrir mucho los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-030": {
    pasos: [
      "Manos en las agarraderas, palmas enfrentadas",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Bajá el pecho entre las manos, hombros abajo",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-031": {
    pasos: [
      "Banda por la espalda, extremos a la altura del pecho",
      "Hombros abajo, sin encogerlos",
      "Empujá adelante hasta estirar los brazos",
      "Volvé lento sin perder la tensión",
    ],
    errores: ["Soltar la banda de golpe", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-032": {
    pasos: [
      "Sostenete en las paralelas con los brazos estirados",
      "Torso apenas inclinado, piernas quietas",
      "Bajá controlado hasta los codos cerca de 90°",
      "Hombros lejos de las orejas al bajar",
      "Empujá hasta volver arriba",
    ],
    errores: ["Bajar demasiado", "Balancear las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-033": {
    pasos: [
      "Parate entre las poleas con un paso adelante",
      "Codos apenas flexionados y fijos",
      "Cerrá los brazos al frente en arco, torso quieto",
      "Volvé abriendo lento hasta sentir el pecho estirar",
    ],
    errores: ["Flexionar y estirar los codos en cada repetición", "Usar impulso del torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-034": {
    pasos: [
      "Barra a la altura de los hombros",
      "Glúteos y abdomen apretados, sin arquear",
      "Corré la cara atrás y empujá en línea recta",
      "Terminá con la barra sobre la cabeza, piernas quietas",
      "Bajá controlando hasta los hombros",
    ],
    errores: ["Arquear la zona lumbar", "Empujar con las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-035": {
    pasos: [
      "Espalda apoyada, mancuernas a la altura de los hombros",
      "Abdomen firme, sin arquear la espalda",
      "Empujá arriba hasta estirar los brazos",
      "Bajá lento hasta los hombros",
    ],
    errores: ["Arquear la espalda", "Bajar las mancuernas sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-036": {
    pasos: [
      "Ajustá el asiento: manijas a la altura de los hombros",
      "Espalda pegada al respaldo, hombros abajo",
      "Empujá hasta estirar sin trabar los codos",
      "Volvé lento con control",
    ],
    errores: ["Despegar la espalda del respaldo", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-037": {
    pasos: [
      "Mancuerna en cada mano al costado, codos semiflexionados",
      "Subí los brazos a los costados hasta la altura de hombros",
      "Torso quieto, hombros lejos de las orejas",
      "Bajá lento con control",
    ],
    errores: ["Usar impulso del torso", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-038": {
    pasos: [
      "Manos en un banco o mesa firme que no se mueva",
      "Manos algo más anchas que los hombros",
      "Cuerpo recto, abdomen y glúteos firmes",
      "Bajá el pecho hacia el borde",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Apoyarse en una superficie que se mueva"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-039": {
    pasos: [
      "Rodillas algo flexionadas, inclinate a unos 45°",
      "Espalda firme y neutra todo el tiempo",
      "Llevá la barra al abdomen con los codos atrás",
      "Tirá sin levantar el torso",
      "Bajá controlando",
    ],
    errores: ["Redondear la espalda", "Subirse con el torso para ayudar al tirón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-040": {
    pasos: [
      "Pecho apoyado en el banco inclinado, mancuerna en cada mano",
      "Llevá los codos atrás y juntá los omóplatos, sin impulso",
      "Hombros abajo, sin encogerlos",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Encoger los hombros", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-041": {
    pasos: [
      "Mano y rodilla en el banco, espalda firme",
      "Llevá la mancuerna a la cadera con el codo pegado",
      "Torso quieto, sin rotar para subir",
      "Bajá controlando",
    ],
    errores: ["Rotar el torso para subir la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-042": {
    pasos: [
      "Sentate con los pies apoyados y el pecho erguido",
      "Llevá la manija al abdomen juntando los omóplatos",
      "Torso quieto, hombros lejos de las orejas",
      "Volvé lento estirando los brazos",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-043": {
    pasos: [
      "Sentate con las piernas estiradas, banda en los pies",
      "Espalda erguida, hombros abajo",
      "Llevá los codos atrás juntando los omóplatos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Redondear la espalda", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-044": {
    pasos: [
      "Colgate con palmas adelante, algo más ancho que hombros",
      "Bajá los hombros lejos de las orejas",
      "Tirá hacia arriba con los codos a las costillas",
      "Piernas quietas, sin impulso",
      "Bajá controlado hasta estirar los brazos",
    ],
    errores: ["Usar impulso de las piernas", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-045": {
    pasos: [
      "Colocá el lastre bien sujeto",
      "Agarrate de la barra con agarre firme",
      "Tirá hacia arriba con los codos a las costillas",
      "Cuerpo sin balanceo durante todo el recorrido",
      "Bajá controlado hasta estirar los brazos",
    ],
    errores: ["Balancearse con el peso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-046": {
    pasos: [
      "Pasá la banda por la barra",
      "Apoyá una rodilla o los pies en la banda",
      "Hombros abajo, tirá con los codos hacia las costillas",
      "Subí sin impulso",
      "Bajá controlado",
    ],
    errores: ["Usar impulso", "Dejar los hombros muy cerca de las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-047": {
    pasos: [
      "Sentate con los muslos fijos, agarre algo más ancho",
      "Bajá los hombros antes de tirar",
      "Tirá la barra al pecho alto con los codos abajo",
      "Nunca detrás de la nuca, torso casi quieto",
      "Volvé lento hasta estirar los brazos",
    ],
    errores: ["Inclinarse demasiado hacia atrás", "Llevar la barra detrás de la nuca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-048": {
    pasos: [
      "Sentate con los muslos fijos, palmas enfrentadas",
      "Bajá los hombros, sin encogerlos",
      "Tirá hacia el pecho llevando los codos abajo",
      "Torso quieto, volvé lento hasta estirar",
    ],
    errores: ["Balancear el torso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-049": {
    pasos: [
      "Cuerda a la altura de la cara, carga liviana",
      "Tirá hacia la frente con los codos altos",
      "Terminá con las manos al lado de las orejas",
      "Hombros abajo, volvé lento",
    ],
    errores: ["Usar demasiada carga", "Subir los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-050": {
    pasos: [
      "Banda a la altura de la cara, agarrá los extremos",
      "Tirá hacia la frente con los codos altos",
      "Terminá con las manos al lado de las orejas, hombros abajo",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-051": {
    pasos: [
      "Barra adelante de los muslos, brazos estirados",
      "Usá una carga manejable",
      "Subí los hombros hacia las orejas, sin rotarlos",
      "Bajá lento",
    ],
    errores: ["Usar demasiada carga", "Rotar los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-052": {
    pasos: [
      "Agarrá la barra con palmas arriba, codos pegados",
      "Subí la barra flexionando los codos",
      "Torso quieto, sin balancear",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Despegar los codos del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-053": {
    pasos: [
      "Mancuerna en cada mano, palmas al frente",
      "Codos pegados y quietos",
      "Subí flexionando los codos, sin balancear el torso",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el torso", "Bajar de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-054": {
    pasos: [
      "Mancuerna en cada mano, palmas enfrentadas",
      "Codos pegados y muñeca firme, sin girarla",
      "Subí flexionando los codos, sin balanceo",
      "Bajá lento con control",
    ],
    errores: ["Balancear el torso", "Girar la muñeca"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-055": {
    pasos: [
      "Acostate en el banco, barra sobre el pecho",
      "Brazos estirados, codos fijos y cerrados",
      "Bajá controlado hacia la frente moviendo el antebrazo",
      "Volvé a estirar los brazos",
    ],
    errores: ["Abrir los codos hacia los costados", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-056": {
    pasos: [
      "Frente a la polea alta, cuerda en las manos",
      "Codos pegados al cuerpo y quietos",
      "Estirá abajo abriendo la cuerda, torso quieto",
      "Volvé lento hasta 90° de codo",
    ],
    errores: ["Mover los codos", "Inclinar el torso para empujar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-057": {
    pasos: [
      "Fijá la banda arriba y agarrá el otro extremo",
      "Codos pegados al cuerpo",
      "Estirá hacia abajo sin mover los codos",
      "Volvé lento sin soltar la tensión",
    ],
    errores: ["Mover los codos", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-058": {
    pasos: [
      "Antebrazos en el piso, codos bajo los hombros",
      "Apoyá la punta de los pies, cuerpo recto de cabeza a talones",
      "Apretá abdomen y glúteos, sin dejar caer la cadera",
      "Sin subir la cadera hacia el techo",
      "Sostené respirando con calma",
    ],
    errores: ["Dejar caer la cadera", "Levantar la cadera hacia el techo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-059": {
    pasos: [
      "Acostate de costado, antebrazo bajo el hombro",
      "Subí la cadera hasta alinear el cuerpo",
      "Torso de costado, sin rotar ni dejar caer la cadera",
      "Sostené respirando con calma",
    ],
    errores: ["Dejar caer la cadera", "Rotar el torso hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-060": {
    pasos: [
      "Boca arriba, brazos al techo y rodillas a 90°",
      "Espalda baja pegada al piso",
      "Estirá un brazo y la pierna contraria, respirando",
      "Volvé y cambiá de lado, sin despegar la espalda baja",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-061": {
    pasos: [
      "Cuatro apoyos con la espalda neutra",
      "Abdomen firme, cadera nivelada",
      "Estirá un brazo y la pierna contraria en línea con el torso",
      "Volvé con control y cambiá de lado",
    ],
    errores: ["Rotar la cadera", "Arquear la zona lumbar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-062": {
    pasos: [
      "De costado a la banda, manos al pecho",
      "Abdomen firme, torso sin rotar ni inclinar",
      "Estirá los brazos al frente sin que la banda te gire",
      "Volvé lento al pecho",
    ],
    errores: ["Dejar que la banda te gire", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-063": {
    pasos: [
      "Ajustá el asiento: abajo, rodilla apenas flexionada",
      "Pedaleá a un ritmo en el que puedas hablar",
      "Mantené la espalda estirada, sin encorvarte",
      "No te cuelgues del manubrio",
    ],
    errores: ["Pedalear con el asiento muy bajo", "Apoyarse en el manubrio"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-064": {
    pasos: [
      "Parate dentro de la barra, pies al ancho de la cadera",
      "Bajá la cadera y agarrá el centro de las manijas",
      "Tensá la espalda antes de subir",
      "Subí empujando el piso con los brazos estirados",
      "Bajá controlando con la espalda neutra",
    ],
    errores: ["Redondear la espalda", "Tirar con los brazos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-065": {
    pasos: [
      "Bajo la barra baja, agarre algo más ancho que los hombros",
      "Cuerpo recto, glúteos y abdomen firmes",
      "Llevá el pecho a la barra sin dejar caer la cadera",
      "Bajá controlando hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Quedarse corto en el recorrido"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-066": {
    pasos: [
      "Inclinate con una mancuerna en cada mano, espalda neutra",
      "Codos apenas flexionados todo el movimiento",
      "Abrí los brazos al costado sin impulso, hombros bajos",
      "Bajá lento con la espalda neutra",
    ],
    errores: ["Usar impulso", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-067": {
    pasos: [
      "Banda arriba, agarrá los extremos con los brazos estirados",
      "Tirá hacia el pecho llevando los codos abajo, hombros bajos",
      "Volvé lento, sin soltar la banda",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-068": {
    pasos: [
      "Frente a la polea baja, codos pegados al cuerpo",
      "Subí flexionando los codos, sin balancear el torso",
      "Codos quietos, sin despegarlos del cuerpo",
      "Bajá lento hasta estirar el brazo",
    ],
    errores: ["Balancear el torso", "Despegar los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-069": {
    pasos: [
      "Frente a la polea alta, brazos casi estirados",
      "Abdomen firme y espalda neutra",
      "Llevá la barra a los muslos sin doblar los codos",
      "Volvé lento hasta arriba",
    ],
    errores: ["Flexionar los codos", "Encorvar la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-070": {
    pasos: [
      "Manija en la polea baja, de costado y con el torso quieto",
      "Subí el brazo al costado hasta la altura del hombro",
      "Hombro lejos de la oreja, sin impulso del torso",
      "Bajá lento hasta el costado del cuerpo",
    ],
    errores: ["Usar impulso del torso", "Subir el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-071": {
    pasos: [
      "Acostate en el banco, espalda y pies apoyados",
      "Mancuerna en una mano, a la altura del pecho",
      "Abdomen firme, empujá hasta estirar sin girar el torso",
      "Bajá lento y repetí antes de cambiar de brazo",
    ],
    errores: ["Girar el torso hacia el costado", "Bajar sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-072": {
    pasos: [
      "Pies bien abiertos, puntas hacia afuera",
      "Sostené una mancuerna colgando entre las piernas",
      "Bajá con el torso erguido y los talones apoyados",
      "Rodillas hacia la punta de los pies, sin cerrarlas",
      "Subí empujando el piso",
    ],
    errores: ["Cerrar las rodillas hacia adentro", "Inclinar el torso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-073": {
    pasos: [
      "Pies juntos, mancuerna al pecho",
      "Paso largo al costado, bajá con la cadera hacia atrás",
      "Rodilla alineada con el pie, talón apoyado",
      "Volvé al centro empujando el piso con esa pierna",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Despegar el talón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-074": {
    pasos: [
      "Banda sobre las rodillas o los tobillos",
      "Abrí una pierna desde la cadera, torso quieto",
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
      "Llevá el talón al glúteo sin impulso",
      "Volvé lento hasta estirar la pierna",
    ],
    errores: ["Levantar la cadera", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-076": {
    pasos: [
      "Colgate de la barra con los brazos estirados",
      "Subí las rodillas al pecho sin balancearte",
      "Bajá las piernas controlando, sin soltarlas",
    ],
    errores: ["Balancearse", "Soltar las piernas de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-077": {
    pasos: [
      "Banda enganchada arriba, agarrada con las dos manos",
      "Brazos casi estirados, girá desde el torso",
      "Llevala en diagonal a la cadera contraria, sin impulso",
      "Volvé lento resistiendo la banda",
    ],
    errores: ["Mover solo los brazos", "Usar impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-078": {
    pasos: [
      "Una mancuerna en cada mano, parate derecho",
      "Hombros bajos y abdomen firme",
      "Caminá con pasos cortos, sin inclinarte al costado",
      "Al terminar, apoyá las mancuernas con control",
    ],
    errores: ["Inclinar el torso hacia un costado", "Encoger los hombros"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-079": {
    pasos: [
      "Agarrá la banda o el palo bien ancho, brazos estirados",
      "Abdomen firme, sin arquear la zona lumbar",
      "Llevá los brazos por arriba y hacia atrás, sin forzar",
      "Volvé al frente por el mismo recorrido",
    ],
    errores: ["Agarrar muy cerca y forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-080": {
    pasos: [
      "Espalda, cabeza y brazos contra la pared",
      "Codos a 90°, hombros lejos de las orejas",
      "Subí sin despegar la espalda baja ni las muñecas",
      "Bajá con calma, sin despegarte de la pared",
    ],
    errores: ["Despegar la espalda baja de la pared", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-081": {
    pasos: [
      "Antebrazo en el marco, codo a la altura del hombro",
      "Paso adelante con el hombro hacia atrás",
      "Abdomen firme, zona lumbar neutra",
      "Estirá hasta una tensión suave en el pecho",
      "Respirá hondo y soltá despacio",
    ],
    errores: ["Dejar que el hombro se vaya hacia adelante", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-082": {
    pasos: [
      "Banda en las manos, codos pegados a las costillas a 90°",
      "Abrí los antebrazos hacia afuera sin girar el torso",
      "Volvé lento, codos siempre pegados",
    ],
    errores: ["Despegar los codos del cuerpo", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-083": {
    pasos: [
      "De costado, rodillas a la altura de la cadera",
      "Rodillas juntas y apoyadas, brazos al frente",
      "Abrí el brazo de arriba siguiéndolo con la mirada",
      "Girá hasta una tensión suave, sin forzar",
      "Volvé con control y repetí",
    ],
    errores: ["Despegar las rodillas entre sí", "Forzar el brazo hacia el piso"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-084": {
    pasos: [
      "Sentado en una silla con respaldo, manos tras la cabeza",
      "Extendé la espalda alta sobre el respaldo",
      "Abdomen firme, sin tirar del cuello ni arquear la lumbar",
      "Volvé a la posición inicial con control",
    ],
    errores: ["Arquear la zona lumbar", "Tirar del cuello con las manos"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-085": {
    pasos: [
      "Cuatro puntos, manos bajo hombros y rodillas bajo cadera",
      "Exhalá y redondeá la espalda empujando el piso",
      "Movete de la pelvis a la cabeza, cuello con la columna",
      "Llevá el pecho adelante y arriba, sin apurarte",
      "Alterná las dos posiciones con ritmo lento",
    ],
    errores: ["Mover muy rápido", "Dejar caer el cuello"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-086": {
    pasos: [
      "Cuatro puntos, cadera sobre las rodillas",
      "Pasá un brazo por debajo del otro girando el torso",
      "Bajá el hombro y la cabeza al piso, cuello relajado",
      "Girá hasta una tensión suave, sin perder la cadera",
      "Volvé y repetí del otro lado",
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
      "Mantené respirando con calma",
    ],
    errores: ["Arquear la zona lumbar", "Adelantar demasiado la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-088": {
    pasos: [
      "Una pierna adelante y otra al costado, ambas a 90°",
      "Torso erguido, espalda estirada sin encorvarte",
      "Inclinate desde la cadera sobre la espinilla de adelante",
      "Estirá hasta una tensión suave, sin dolor",
      "Volvé a erguirte con control",
    ],
    errores: ["Forzar la postura hasta sentir dolor", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-089": {
    pasos: [
      "Boca arriba, tobillo sobre la rodilla contraria",
      "Cabeza apoyada y hombros relajados",
      "Acercá el muslo de abajo al pecho, sin tirar fuerte",
      "Estirá hasta una tensión suave",
      "Mantené respirando con calma",
    ],
    errores: ["Tirar con fuerza de la pierna", "Levantar la cabeza"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-090": {
    pasos: [
      "Cuatro puntos, rodillas abiertas lo que te resulte cómodo",
      "Abdomen firme, sin forzar la apertura",
      "Llevá la cadera hacia atrás con la espalda neutra",
      "Volvé al centro con control",
    ],
    errores: ["Forzar la apertura", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-091": {
    pasos: [
      "Boca arriba, banda en el pie, pierna hacia el techo",
      "Rodilla casi estirada, cadera apoyada",
      "Tirá de la banda despacio hasta una tensión suave",
      "Mantené sin dolor, respirando con calma",
    ],
    errores: ["Doblar la rodilla de más", "Forzar hasta sentir dolor"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-092": {
    pasos: [
      "Boca arriba, una pierna doblada y la otra estirada",
      "Cadera apoyada y abdomen firme",
      "Subí la pierna estirada hasta donde puedas, rodilla recta",
      "Bajá lento sin levantar la cadera",
    ],
    errores: ["Levantar la cadera", "Doblar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-093": {
    pasos: [
      "Frente a la pared con un pie adelante",
      "Llevá la rodilla a la pared, alineada con el pie",
      "Talón siempre apoyado en el piso",
      "Volvé con control",
      "Si la tocás fácil, alejá un poco el pie",
    ],
    errores: ["Levantar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-094": {
    pasos: [
      "Manos en la pared, estirá una pierna hacia atrás",
      "Pie de atrás recto, empujá el talón hacia el piso",
      "Estirá hasta una tensión suave",
      "Mantené respirando con calma",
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
      "Boca arriba, rodillas flexionadas, brazos al costado",
      "Zona lumbar y codos apoyados en el piso",
      "Deslizá los brazos por el piso por encima de la cabeza",
      "Volvé lento sin despegar los codos",
    ],
    errores: ["Arquear la zona lumbar", "Despegar los codos del piso"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-097": {
    pasos: [
      "Manos en el banco, brazos estirados",
      "Llevá el pecho al piso, cabeza entre los brazos",
      "Abdomen firme, sin arquear de más la lumbar",
      "Estirá hasta una tensión suave, sin forzar el hombro",
      "Mantené respirando con calma",
    ],
    errores: ["Arquear demasiado la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-098": {
    pasos: [
      "Agarrate de la barra, brazos estirados y pies cerca del piso",
      "Relajá hombros y cuerpo, dejá colgar el peso",
      "Mantené solo el tiempo que te resulte cómodo",
      "Bajá apoyando los pies con control",
    ],
    errores: ["Colgarse hasta el cansancio total", "Encoger los hombros"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-099": {
    pasos: [
      "Brazo arriba con el codo flexionado",
      "Con la otra mano, empujá el codo atrás, suave",
      "Abdomen firme, zona lumbar neutra",
      "Estirá hasta una tensión suave, sin tirar fuerte",
      "Mantené respirando con calma",
    ],
    errores: ["Tirar con fuerza", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-100": {
    pasos: [
      "Sentado derecho, palo detrás de los hombros",
      "Rodillas juntas y cadera quieta",
      "Girá el torso hacia un lado, no solo los brazos",
      "Espalda erguida en todo el giro",
      "Volvé al centro y cambiá de lado",
    ],
    errores: ["Girar solo los brazos", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-101": {
    pasos: [
      "Una rodilla apoyada, manos detrás de la cabeza",
      "Cadera quieta y mirando al frente",
      "Girá el torso hacia la pierna de adelante, sin forzar",
      "Volvé al centro con control",
    ],
    errores: ["Perder la posición de la cadera", "Forzar el giro"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-102": {
    pasos: [
      "Cuatro puntos, una mano detrás de la cabeza",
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
      "Arrodillate, cola sobre los talones, brazos adelante",
      "Caminá las manos hacia un costado",
      "Cadera pegada a los talones, hasta una tensión suave",
      "Mantené y volvé al centro con control",
    ],
    errores: ["Forzar el estiramiento", "Despegar la cadera de los talones"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-104": {
    pasos: [
      "Cuatro puntos, levantá una rodilla",
      "Espalda quieta y abdomen firme",
      "Círculos amplios y lentos con la cadera",
      "Cambiá de pierna con el mismo control",
    ],
    errores: ["Mover la espalda", "Hacer círculos muy rápidos"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-105": {
    pasos: [
      "Sostenete de una columna o un soporte firme",
      "Bajá en cuclillas hasta donde estés cómodo",
      "Talones apoyados, rodillas hacia los pies",
      "Pecho arriba, sin forzar la profundidad",
      "Mantené respirando con calma",
    ],
    errores: ["Despegar los talones", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-106": {
    pasos: [
      "Estocada larga, mano contraria por dentro del pie",
      "Rodilla de adelante firme sobre el pie",
      "Abrí el otro brazo al techo girando el pecho",
      "Girá hasta una tensión suave, sin forzar",
      "Volvé y cambiá de lado",
    ],
    errores: ["Forzar la rotación", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-107": {
    pasos: [
      "Sentado, plantas de los pies juntas y rodillas abiertas",
      "Espalda estirada, sin encorvarte",
      "Empujá las rodillas hacia el piso suave, sin rebotar",
      "Soltá despacio y repetí",
    ],
    errores: ["Redondear la espalda", "Rebotar las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-108": {
    pasos: [
      "Una mano en la pared, cuerpo erguido",
      "Balanceá la pierna adelante y atrás desde la cadera",
      "Con control, abdomen firme y espalda sin arquear",
      "Cambiá de pierna",
    ],
    errores: ["Balancear con fuerza", "Arquear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-109": {
    pasos: [
      "Dos manos en la pared, torso quieto",
      "Balanceá una pierna de lado a lado con control",
      "Amplitud cómoda, sin girar el torso",
      "Cambiá de pierna con el mismo control",
    ],
    errores: ["Balancear con fuerza", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-110": {
    pasos: [
      "Sentado en una silla, tobillo sobre la rodilla contraria",
      "Espalda estirada, sin encorvarte",
      "Inclinate desde la cadera hasta una tensión suave",
      "Mantené respirando con calma",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-111": {
    pasos: [
      "Palo pegado a la espalda, rodillas apenas flexionadas",
      "Palo en contacto con cabeza, espalda y cola",
      "Llevá la cadera atrás sin despegar el palo",
      "Bajá solo mientras la espalda siga neutra",
      "Volvé a la posición inicial con el palo apoyado",
    ],
    errores: ["Despegar el palo de la espalda", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-112": {
    pasos: [
      "Boca arriba, toalla bajo un pie",
      "Cadera apoyada y abdomen firme",
      "Deslizá el talón adelante hasta estirar, sin forzar",
      "Volvé lento a la posición inicial",
    ],
    errores: ["Levantar la cadera", "Forzar la pierna"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-113": {
    pasos: [
      "En el borde de la silla, una pierna estirada",
      "Rodilla estirada, sin trabarla de golpe",
      "Espalda recta, inclinate desde la cadera",
      "Estirá hasta una tensión suave",
      "Mantené respirando con calma",
    ],
    errores: ["Redondear la espalda", "Bloquear la rodilla de forma brusca"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-114": {
    pasos: [
      "Talón en un escalón bajo, rodilla casi estirada",
      "Espalda estirada, sin encorvarte",
      "Inclinate desde la cadera hasta una tensión suave",
      "Mantené respirando con calma",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-115": {
    pasos: [
      "Sentado o parado, con un pie suelto",
      "Rodilla quieta, mové solo el tobillo",
      "Dibujá círculos amplios y lentos",
      "Cambiá de sentido y después de pie",
    ],
    errores: ["Hacer círculos muy rápidos", "Mover la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-116": {
    pasos: [
      "Frente a la pared, doblá la rodilla de la pierna de atrás",
      "Pie de atrás recto, empujá el talón hacia el piso",
      "Estirá hasta una tensión suave",
      "Mantené respirando con calma",
    ],
    errores: ["Despegar el talón", "Rotar el pie"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-117": {
    pasos: [
      "Banda anclada atrás, bien abajo en el frente del tobillo",
      "Llevá la rodilla adelante, alineada con el pie",
      "Talón apoyado todo el tiempo",
      "Volvé lento a la posición inicial",
    ],
    errores: ["Despegar el talón", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-118": {
    pasos: [
      "Espalda en la pared, pies un paso adelante",
      "Subí las puntas de los pies hacia las canillas",
      "Rodillas quietas, sin apurarte",
      "Bajá las puntas lento",
    ],
    errores: ["Mover las rodillas", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-119": {
    pasos: [
      "Sentado en el piso, rodillas flexionadas, pies apoyados",
      "Dejá caer las dos rodillas hacia un lado, torso erguido",
      "Pasá al otro lado sin manos si podés, sin forzar",
    ],
    errores: ["Forzar el giro", "Apoyarte en las manos de más"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-120": {
    pasos: [
      "Sentado en 90/90, torso erguido",
      "Subí la rodilla y la espinilla de la pierna de adelante",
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
      "Llevá las rodillas al otro lado girando la cadera",
      "Volvé al centro lento, sin forzar la rotación",
    ],
    errores: ["Forzar la rotación", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-122": {
    pasos: [
      "En cuatro puntos, llevá una rodilla hacia la mano",
      "Estirá la otra pierna atrás, cadera al frente",
      "Torso largo, inclinate adelante suave, sin forzar",
      "Sostené respirando y volvé a cuatro puntos",
    ],
    errores: ["Forzar el descenso", "Perder la posición de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-123": {
    pasos: [
      "Parado en una pierna, abdomen firme",
      "Subí la rodilla al pecho con la espalda derecha",
      "Abrazala unos segundos",
      "Bajá con control y alterná",
    ],
    errores: ["Perder el equilibrio", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-124": {
    pasos: [
      "En una pierna, agarrá la otra por tobillo y rodilla",
      "Torso erguido, llevá la tibia al pecho",
      "Tirá suave, sin forzar la rodilla",
      "Bajá y alterná de pierna",
    ],
    errores: ["Inclinar el torso hacia adelante", "Forzar la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-125": {
    pasos: [
      "Estocada larga, brazos por encima de la cabeza",
      "Apretá el glúteo de atrás, abdomen firme",
      "Llevá la cadera adelante sin arquear la lumbar",
      "Estirá hasta una tensión suave",
      "Volvé y cambiá de pierna",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-126": {
    pasos: [
      "De espaldas a la pared, espinilla contra ella",
      "Apretá el glúteo y meté la cola",
      "Subí el torso hasta una tensión suave en el muslo",
      "Zona lumbar neutra, rodilla sin forzar",
      "Mantené respirando con calma",
    ],
    errores: ["Forzar la rodilla", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-127": {
    pasos: [
      "Piernas abiertas, rodillas apenas flexionadas",
      "Bajá la cadera hacia un lado con el torso erguido",
      "Rodilla sobre el pie, profundidad cómoda",
      "Volvé al centro y alterná",
    ],
    errores: ["Cerrar la rodilla hacia adentro", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en cadera es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-128": {
    pasos: [
      "Cuatro puntos, rodillas abiertas",
      "Llevá la cadera atrás con la espalda neutra",
      "Rotá una pierna hacia afuera con control, sin forzar",
      "Volvé y alterná de pierna",
    ],
    errores: ["Forzar la apertura", "Redondear la espalda"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-129": {
    pasos: [
      "Sentate con las piernas abiertas en V, espalda estirada",
      "Inclinate desde la cadera con las manos al frente",
      "Estirá hasta una tensión suave, sin encorvarte",
      "Volvé al centro con control",
    ],
    errores: ["Redondear la espalda", "Forzar el estiramiento"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-130": {
    pasos: [
      "Parate con las piernas abiertas en V",
      "Rodillas apenas flojas, sin trabarlas",
      "Inclinate desde la cadera con la espalda estirada",
      "Bajá hasta una tensión suave, sin encorvarte",
      "Volvé al centro con control",
    ],
    errores: ["Redondear la espalda", "Doblar las rodillas de más"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-131": {
    pasos: [
      "Apoyate en cuatro puntos y estirá una pierna al costado",
      "Llevá la cadera atrás con control, torso quieto",
      "Llegá hasta una tensión suave en el aductor",
      "Volvé con control y alterná de lado",
    ],
    errores: ["Forzar el estiramiento", "Rotar el torso"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-132": {
    pasos: [
      "Apoyate en cuatro puntos, una pierna estirada al costado",
      "Rodilla de apoyo firme en el piso",
      "Pasá un brazo por debajo del torso, girando con control",
      "Llegá hasta una tensión suave, sin forzar el giro",
      "Volvé con control y alterná de lado",
    ],
    errores: ["Forzar el giro", "Perder el apoyo de la rodilla"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-133": {
    pasos: [
      "Parate con las piernas bien abiertas, agarrado de algo firme",
      "Bajá hacia un lado flexionando una rodilla",
      "Mantené apoyado el talón de la pierna que baja",
      "Bajá hasta donde llegues cómodo, sin forzar",
      "Volvé al centro con control y alterná",
    ],
    errores: ["Despegar el talón de la pierna que baja", "Forzar la profundidad"],
    cuandoParar:
      "Sentir una tensión suave en aductores es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-134": {
    pasos: [
      "Parate derecho con el abdomen firme",
      "Subí una pierna estirada al frente sin perder equilibrio",
      "Tocá la punta del pie con la mano contraria si podés",
      "Tensión suave atrás del muslo, sin forzar",
      "Bajá con control y alterná de pierna",
    ],
    errores: ["Doblar la rodilla de más", "Perder el equilibrio"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-135": {
    pasos: [
      "Apoyá las manos en la pared a la altura de la cadera",
      "Rodillas apenas flojas, sin agacharte",
      "Llevá la cadera atrás, espalda estirada, sin encorvarte",
      "Volvé a la posición inicial con control",
    ],
    errores: ["Redondear la espalda", "Doblar demasiado las rodillas"],
    cuandoParar:
      "Sentir una tensión suave en isquiotibiales es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-136": {
    pasos: [
      "Arrodillate con los brazos estirados en el piso",
      "Llevá la cadera hacia los talones",
      "Bajá el pecho hacia el piso, sin arquear la lumbar",
      "Estirá hasta una tensión suave, sin forzar el hombro",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-137": {
    pasos: [
      "Arrodillate frente a un cajón, codos apoyados y manos juntas",
      "Bajá el pecho hacia el piso con el abdomen firme",
      "Codos doblados, llevá las manos hacia la nuca",
      "Estirá hasta una tensión suave, sin arquear la lumbar",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-138": {
    pasos: [
      "Apoyá las manos en la pared y caminá hacia atrás",
      "Bajá el pecho hacia el piso con los brazos estirados",
      "Abdomen firme, sin arquear la lumbar",
      "Estirá hasta una tensión suave, sin forzar el hombro",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Arquear la zona lumbar", "Forzar el hombro"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-139": {
    pasos: [
      "Apoyá una mano en la pared con el brazo estirado",
      "Girá el torso de a poco hacia el lado contrario",
      "Hombro bajo, sin arquear la lumbar",
      "Estirá hasta una tensión suave, sin forzar",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Forzar el hombro", "Arquear la zona lumbar"],
    cuandoParar:
      "Sentir una tensión suave en hombros es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-140": {
    pasos: [
      "Acostate boca abajo con las manos bajo los hombros",
      "Subí el pecho con suavidad, sin forzar",
      "Hombros lejos de las orejas al subir",
      "Bajá con control, sin cargar la lumbar",
    ],
    errores: ["Forzar la zona lumbar", "Levantar los hombros hacia las orejas"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-141": {
    pasos: [
      "Sentate con las piernas abiertas y la espalda erguida",
      "Llevá un brazo al costado, con la cadera apoyada",
      "Dibujá un arco amplio por encima de la cabeza",
      "Mirá la mano y mantené un ritmo lento",
      "Volvé con control y alterná de brazo",
    ],
    errores: ["Forzar la zona lumbar", "Mover muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-142": {
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas",
      "Subí la cadera con los glúteos apretados",
      "Llevá un brazo lento hacia el costado contrario",
      "Cadera firme al girar, sin arquear la lumbar",
      "Volvé con control y alterná de brazo",
    ],
    errores: ["Forzar la zona lumbar", "Perder el apoyo de la cadera"],
    cuandoParar:
      "Sentir una tensión suave en columna torácica es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-143": {
    pasos: [
      "Apoyá las manos en la pared, pies un paso atrás",
      "Subí un talón mientras el otro baja",
      "Apoyá bien el talón que baja",
      "Alterná lento y con control",
    ],
    errores: ["Hacerlo muy rápido", "Despegar los talones del piso"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-144": {
    pasos: [
      "Parate con las puntas en el borde de un escalón",
      "Apoyá una mano en la pared, cuerpo derecho",
      "Bajá un talón lento mientras el otro sube",
      "Sin rebotar, alterná con control",
    ],
    errores: ["Perder el equilibrio", "Rebotar"],
    cuandoParar:
      "Sentir una tensión suave en tobillos es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-145": {
    pasos: [
      "Apoyate en cuatro puntos con las palmas enteras apoyadas",
      "Llevá el peso hacia atrás de a poco, palmas pegadas",
      "Estirá hasta una tensión suave, sin forzar la muñeca",
      "Volvé lento a la posición inicial",
    ],
    errores: ["Forzar la muñeca", "Apoyar solo la punta de los dedos"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-146": {
    pasos: [
      "Sentate derecho con los hombros bajos",
      "Inclinate despacio hacia un lado y rotá suave",
      "Sin ayudarte con las manos, en rango cómodo y sin dolor",
      "Volvé al centro con control y alterná",
    ],
    errores: ["Hacer giros rápidos", "Forzar con las manos"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-147": {
    pasos: [
      "Sentate con la espalda estirada, sin encorvarte",
      "Llevá despacio la oreja hacia el hombro",
      "Bajá el hombro contrario",
      "Tensión suave, sin tirar con la mano",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-148": {
    pasos: [
      "Sentate derecho y girá la cabeza mirando al piso",
      "Llevá la nariz hacia la axila con suavidad",
      "Hombro bajo, tensión suave sin tirar con la mano",
      "Mantené la posición respirando con calma",
    ],
    errores: ["Tirar de la cabeza con la mano", "Subir el hombro"],
    cuandoParar:
      "Sentir una tensión suave en cuello es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-149": {
    pasos: [
      "Apoyate en cuatro puntos con las manos bajo los hombros",
      "Girá las muñecas en círculos lentos y amplios",
      "Carga cómoda en las muñecas, sin dolor",
      "Cambiá de sentido con el mismo ritmo",
    ],
    errores: ["Forzar el apoyo", "Hacerlo muy rápido"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-150": {
    pasos: [
      "Estirá un brazo al frente, codo estirado y palma arriba",
      "Con la otra mano, llevá los dedos suave hacia abajo",
      "Estirá hasta una tensión suave, sin tirar fuerte",
      "Repetí con la palma hacia abajo",
    ],
    errores: ["Tirar con fuerza", "Doblar el codo"],
    cuandoParar:
      "Sentir una tensión suave en muñecas es normal. Soltá y pará si el dolor llega a 4 de 10 o más, si es punzante o si aparece hormigueo. Si se repite, consultá a un profesional.",
  },
  "EJ-151": {
    pasos: [
      "Sentate o parate con la mirada al frente",
      "Deslizá la cabeza atrás en línea recta, sin bajarla",
      "Sostené unos 5 segundos sin apretar el cuello",
      "Volvé despacio a la posición inicial",
    ],
    errores: ["Inclinar la cabeza hacia abajo", "Tirar con el cuello"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-152": {
    pasos: [
      "Pies un paso adelante y rodillas flojas",
      "Espalda, cabeza y brazos en la pared, codos a 90°",
      "Subí los brazos lento, hombros lejos de las orejas",
      "Bajá sin despegar la espalda baja ni los brazos",
    ],
    errores: ["Despegar la espalda baja", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-153": {
    pasos: [
      "Acostate boca abajo, frente apoyada y brazos al costado",
      "Subí apenas un brazo y la pierna contraria",
      "Lento, con el torso apoyado y el abdomen firme",
      "Bajá con control y alterná",
    ],
    errores: ["Levantar mucho el torso", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-154": {
    pasos: [
      "Acostate boca abajo, brazos adelante y frente apoyada",
      "Levantá los brazos en Y, luego T, luego W",
      "Omóplatos atrás y abajo, pecho apoyado",
      "Subí poco y bajá con control",
    ],
    errores: ["Levantar mucho el torso", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-155": {
    pasos: [
      "Sostené la banda al frente, a la altura del pecho",
      "Abrí los brazos juntando los omóplatos",
      "Hombros bajos y costillas abajo",
      "Volvé lento controlando la banda",
    ],
    errores: ["Encoger los hombros", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-156": {
    pasos: [
      "Acostate boca arriba, rodillas dobladas y pies apoyados",
      "Aplastá la espalda baja contra el piso inclinando la pelvis",
      "Glúteos apoyados, movimiento chico y respirando",
      "Volvé a la posición inicial con control",
    ],
    errores: ["Levantar los glúteos", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-157": {
    pasos: [
      "Acostate boca arriba con las piernas en una silla a 90°",
      "Inhalá por la nariz inflando las costillas",
      "Mantené los hombros quietos al inhalar",
      "Exhalá largo por la boca hasta bajar las costillas",
    ],
    errores: ["Elevar los hombros al inhalar", "Hacerlo muy rápido"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-158": {
    pasos: [
      "Sostené la banda con los brazos estirados al frente",
      "Separá los brazos a los costados juntando omóplatos",
      "Hombros bajos durante todo el recorrido",
      "Volvé lento controlando la banda",
    ],
    errores: ["Encoger los hombros", "Soltar la banda de golpe"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-159": {
    pasos: [
      "Apoyá los antebrazos en la pared",
      "Deslizá los brazos hacia arriba empujando la pared",
      "Hombros bajos y costillas abajo",
      "Bajá lento y con control",
    ],
    errores: ["Arquear la zona lumbar", "Encoger los hombros"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-160": {
    pasos: [
      "Apoyate en cuatro puntos con los brazos estirados",
      "Empujá el piso y separá los omóplatos",
      "Codos firmes, sin hundir el pecho",
      "Volvé lento a la posición inicial",
    ],
    errores: ["Doblar los codos", "Hundir el pecho"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-161": {
    pasos: [
      "Acostate boca abajo con las piernas estiradas",
      "Apretá el glúteo y subí una pierna unos centímetros",
      "Pelvis apoyada, sin arquear la lumbar",
      "Bajá con control y alterná",
    ],
    errores: ["Levantar mucho la pierna", "Arquear la zona lumbar"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-162": {
    pasos: [
      "Apoyá la espalda en la pared, pies un paso adelante",
      "Apoyá la espalda baja y bajá las costillas",
      "Respirá lento por la nariz",
      "Soltá con calma y repetí",
    ],
    errores: ["Arquear la zona lumbar", "Contener la respiración"],
    cuandoParar:
      "Pará si el dolor llega a 4 de 10 o más, o si es punzante. La postura se entrena de a poco: ante la duda, bajá el esfuerzo. Si se repite, consultá a un profesional.",
  },
  "EJ-163": {
    pasos: [
      "Punta de un pie en el borde del escalón, mano en la pared",
      "Usá la mano solo para el equilibrio",
      "Rodilla casi estirada, la otra pierna en el aire",
      "Bajá el talón lento por debajo del escalón, sin rebotar",
      "Subí lo más alto que puedas y hacé una pausa arriba",
    ],
    errores: ["Rebotar abajo", "Doblar la rodilla para empujar", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-164": {
    pasos: [
      "Pisá la banda con los pies al ancho de la cadera",
      "Llevá las manos a la altura de los hombros",
      "Abdomen y glúteos firmes, costillas abajo",
      "Empujá arriba hasta estirar, sin encoger los hombros",
      "Bajá lento hasta los hombros",
    ],
    errores: ["Arquear la zona lumbar", "Encoger los hombros hacia las orejas", "Soltar la bajada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-165": {
    pasos: [
      "Desde la flexión, caminá con los pies hacia las manos",
      "Subí la cadera hasta formar una V invertida",
      "Doblá los codos, a unos 45° del cuerpo",
      "Bajá la cabeza delante de las manos, sin apoyarla",
      "Empujá hasta estirar los brazos, cadera arriba",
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
      "Subí con un banco firme, mentón sobre la barra",
      "Bajá en 3 a 5 segundos, sin balancearte",
      "Hombros activos hasta estirar los brazos",
      "Apoyá los pies y volvé a subir sin tirar",
    ],
    errores: ["Soltarse de golpe abajo", "Bajar en menos de 3 segundos", "Balancearse"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-167": {
    pasos: [
      "Agarrá una mancuerna con una mano, pegada al cuerpo",
      "Torso derecho y abdomen firme, sin inclinarte",
      "Caminá con pasos cortos, hombro del peso bajo",
      "A la vuelta, cambiá de mano",
    ],
    errores: ["Inclinarse hacia el peso", "Encoger el hombro", "Alejar la mancuerna del cuerpo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-168": {
    pasos: [
      "Sentate con piernas estiradas, banda atada a algo firme",
      "Pasá la banda por el empeine, punta estirada",
      "Rodilla quieta, tirá la punta hacia la canilla",
      "Volvé lento hasta estirar el pie",
      "Al terminar, cambiá de lado",
    ],
    errores: ["Doblar la rodilla para ayudarte", "Soltar el pie de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-169": {
    pasos: [
      "Parate derecho, apoyado solo en los talones, puntas arriba",
      "Caminá con pasos cortos, puntas siempre arriba",
      "Torso derecho y brazos sueltos, sin echarte atrás",
      "Al terminar, apoyá los pies enteros",
    ],
    errores: ["Bajar las puntas en cada paso", "Inclinarse hacia atrás", "Dar pasos largos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-170": {
    pasos: [
      "Sentate en un banco alto con los pies colgando",
      "Mancuerna liviana parada entre los pies, sobre los empeines",
      "Piernas quietas, subí las puntas hacia las canillas",
      "Bajá lento hasta estirar los pies",
    ],
    errores: ["Usar una mancuerna tan pesada que se resbale", "Mover las piernas para ayudarte"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-171": {
    pasos: [
      "Talones en el borde de un escalón, puntas en el aire",
      "Mano en la pared solo para el equilibrio",
      "Rodillas estiradas y talones quietos",
      "Bajá las puntas lento por debajo del escalón, sin rebotar",
      "Subí las puntas lo más alto que puedas",
    ],
    errores: ["Doblar las rodillas", "Rebotar abajo", "Cargar el peso en la mano"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-172": {
    pasos: [
      "Parate derecho con una mancuerna a cada costado",
      "Separá los pies al ancho de la cadera",
      "Subí sobre las puntas bien alto, cuerpo derecho",
      "Hacé una pausa arriba",
      "Bajá lento hasta apoyar los talones",
    ],
    errores: ["Rebotar sin control", "Inclinar el cuerpo hacia adelante", "Hacer recorridos muy cortos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-173": {
    pasos: [
      "Sentate con la espalda derecha y los pies apoyados",
      "Mancuerna con las dos manos, brazos estirados arriba",
      "Bajá lento por detrás de la cabeza, codos hacia arriba",
      "Codos cerrados y abdomen firme, sin arquear",
      "Estirá los brazos para volver arriba",
    ],
    errores: ["Abrir los codos hacia los costados", "Arquear la espalda baja", "Bajar la mancuerna de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-174": {
    pasos: [
      "Parate con una mancuerna a cada costado, brazos estirados",
      "Subí los hombros hacia las orejas, sin rotarlos",
      "Cabeza neutra y pausa arriba",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Rotar los hombros en círculos", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-175": {
    pasos: [
      "Parate frente a la polea baja, brazos estirados",
      "Subí los hombros hacia las orejas sin doblar los codos",
      "Torso derecho y pausa arriba",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Inclinarte hacia la polea", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-176": {
    pasos: [
      "Pisá la banda con los pies al ancho de la cadera",
      "Un extremo en cada mano, brazos estirados al costado",
      "Subí los hombros a las orejas, codos estirados",
      "Cabeza neutra y pausa arriba",
      "Bajá lento hasta soltar los hombros",
    ],
    errores: ["Doblar los codos para ayudarte", "Adelantar la cabeza"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-177": {
    pasos: [
      "Parate entre poleas altas con los cables cruzados",
      "Arrancá con brazos cruzados y codos apenas doblados",
      "Abrí hasta la línea de los hombros juntando omóplatos",
      "Codos fijos y hombros bajos",
      "Volvé lento al cruce",
    ],
    errores: ["Arquear la espalda baja", "Encoger los hombros hacia las orejas", "Doblar más los codos al abrir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-178": {
    pasos: [
      "Pecho apoyado en el banco inclinado, brazos colgando",
      "Llevá los codos arriba y afuera, a unos 45 a 90°",
      "Juntá los omóplatos arriba y hacé una pausa",
      "Sin impulso, bajá lento hasta estirar los brazos",
    ],
    errores: ["Despegar el pecho del banco", "Encoger los hombros hacia las orejas", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-179": {
    pasos: [
      "Sentate mirando al respaldo, con el pecho apoyado",
      "Manijas con brazos estirados a la altura de los hombros",
      "Abrí atrás con codos apenas doblados, hombros bajos",
      "Juntá los omóplatos y volvé lento hacia adelante",
    ],
    errores: ["Despegar el pecho del respaldo", "Encoger los hombros hacia las orejas", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-180": {
    pasos: [
      "Sentate con pies apoyados y rodillas apenas dobladas",
      "Agarre más abierto que los hombros, brazos estirados",
      "Tirá al pecho con codos altos y abiertos, torso quieto",
      "Juntá los omóplatos con los hombros bajos",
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
      "Manos algo más abiertas que los hombros, cuerpo en línea",
      "Bajá el pecho con abdomen y glúteos firmes",
      "Empujá hasta estirar los brazos",
      "Arriba, empujá el piso y separá los omóplatos",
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
      "Acostate boca arriba con una mancuerna en una mano",
      "Brazo estirado hacia el techo, sobre el hombro",
      "Codo estirado, empujá arriba despegando el omóplato",
      "Cuerpo quieto, bajá lento hasta apoyar el omóplato",
      "Al terminar, cambiá de brazo",
    ],
    errores: ["Doblar el codo para empujar", "Girar el cuerpo para subir más", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-183": {
    pasos: [
      "De espaldas a la polea, agarre en una mano, un pie adelante",
      "Brazo estirado adelante, a la altura del hombro",
      "Codo estirado, empujá adelante separando el omóplato",
      "Tronco quieto y hombro bajo, volvé lento",
      "Al terminar, cambiá de brazo",
    ],
    errores: ["Doblar el codo para empujar", "Girar el tronco hacia adelante", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-184": {
    pasos: [
      "Banda por la espalda, a la altura de los omóplatos",
      "Agarrá un extremo con cada mano, brazos al frente",
      "Codos estirados, empujá adelante separando omóplatos",
      "Tronco quieto y hombros bajos, volvé lento",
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
      "Apoyo justo bajo la cadera, talones trabados",
      "Brazos cruzados sobre el pecho, cuerpo en línea",
      "Bajá el tronco lento desde la cadera, espalda neutra",
      "Subí con los glúteos hasta la línea, sin pasarte atrás",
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
      "Sentate con la espalda en el rodillo y los pies firmes",
      "Ajustá el apoyo para que la cadera quede fija",
      "Con carga moderada, extendé lento sin pasarte al final",
      "Volvé lento hacia adelante con control",
    ],
    errores: ["Empujar con impulso", "Arquear de más al final", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-187": {
    pasos: [
      "Boca abajo en el banco, cadera en el borde, piernas colgando",
      "Agarrate firme del banco con las dos manos",
      "Subí las piernas estiradas con glúteos hasta la línea",
      "Pecho apoyado, sin patear, bajá lento cerca del piso",
    ],
    errores: ["Subir las piernas más allá de la línea del cuerpo", "Patear con impulso", "Despegar el pecho del banco"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-188": {
    pasos: [
      "Panza y cadera en la pelota, pies abiertos en el piso",
      "Manos detrás de la cabeza o cruzadas en el pecho",
      "Dejá caer el tronco sobre la pelota, espalda algo redonda",
      "Subí con glúteos hasta la línea, sin arquear de más",
      "Bajá lento sin tirar del cuello y repetí",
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
      "Antebrazos en los muslos, palmas arriba, carga liviana",
      "Muñecas fuera de las rodillas, antebrazos pegados",
      "Bajá doblando las muñecas, sin abrir los dedos",
      "Subí doblando las muñecas, con ritmo controlado",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-190": {
    pasos: [
      "Antebrazos en los muslos, palmas abajo, carga liviana",
      "Muñecas fuera de las rodillas, antebrazos pegados",
      "Subí el dorso de las manos moviendo solo la muñeca",
      "Bajá lento hasta pasar un poco la línea del antebrazo",
    ],
    errores: ["Despegar los antebrazos de los muslos", "Usar demasiada carga", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-191": {
    pasos: [
      "Parate derecho, barra con palmas abajo al ancho de hombros",
      "Codos pegados, subí la barra sin balancearte",
      "Subí hasta el pecho con las muñecas firmes y rectas",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el cuerpo para subir", "Despegar los codos del cuerpo", "Doblar las muñecas hacia abajo"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-192": {
    pasos: [
      "Arrodillate en la colchoneta, talones trabados en algo firme",
      "Cuerpo recto de rodillas a cabeza",
      "Inclinate adelante lento, frenando con los isquiotibiales",
      "Cuando ya no puedas frenar, apoyá las manos",
      "Empujate con las manos para volver arriba",
    ],
    errores: ["Doblarte en la cadera", "Dejarte caer sin frenar", "Trabar los talones en algo que se mueve"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-193": {
    pasos: [
      "Boca arriba, talones sobre la pelota, brazos al costado",
      "Subí la cadera hasta quedar recto de hombros a talones",
      "Traé la pelota hacia la cola sin bajar la cadera, lento",
      "Estirá las piernas lento sin arquear la espalda baja",
      "Al terminar la serie, bajá la cadera al piso",
    ],
    errores: ["Dejar caer la cadera al doblar las rodillas", "Arquear la espalda baja", "Hacerlo de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-194": {
    pasos: [
      "Sentate con la espalda apoyada en el respaldo",
      "Almohadillas del lado de adentro de las rodillas",
      "Arrancá con las piernas abiertas hasta donde estés cómodo",
      "Cerrá apretando los muslos, sin tirones",
      "Abrí lento hasta el inicio, sin pasarte de lo cómodo",
    ],
    errores: ["Abrir más de lo cómodo al volver", "Despegar la espalda del respaldo", "Soltar el peso de golpe"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-195": {
    pasos: [
      "De costado, antebrazo de abajo bajo el hombro",
      "Rodilla de arriba en el banco, pierna de abajo libre",
      "Subí la cadera en línea, muslo apretado contra el banco",
      "Sostené respirando, sin adelantar el hombro, y bajá lento",
      "Terminá y cambiá de lado",
    ],
    errores: ["Dejar caer la cadera", "Adelantar el hombro", "Contener la respiración"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-196": {
    pasos: [
      "Boca arriba, rodillas dobladas y pies apoyados",
      "Manos junto a la cabeza, sin entrelazar ni tirar del cuello",
      "Subí los hombros y girá el tronco a la rodilla opuesta",
      "Bajá lento con la espalda baja apoyada y cambiá de lado",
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
      "De pie, derecho, mancuerna en una mano al costado",
      "Inclinate de costado sin girar ni adelantar el tronco",
      "Volvé a quedar derecho apretando el costado contrario, lento",
      "Terminá las repeticiones y cambiá de lado",
    ],
    errores: ["Girar o adelantar el tronco", "Inclinarte demasiado", "Usar demasiada carga"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-198": {
    pasos: [
      "Barra en la espalda alta, pies algo adelante de la barra",
      "Pies al ancho de hombros, destrabá la barra girándola",
      "Bajá con la cadera atrás, espalda neutra y talones apoyados",
      "Subí empujando el piso, rodillas hacia la punta de los pies",
      "Al terminar, trabá la barra en los ganchos antes de salir",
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
      "Espalda en el respaldo, pies al ancho de la cadera",
      "Destrabá las manijas y estirá las piernas sin trabarlas",
      "Bajá lento, espalda pegada y talones apoyados",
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
      "Ajustá la almohadilla detrás de la rodilla o el tobillo",
      "Pecho o antebrazos apoyados, manijas tomadas, espalda neutra",
      "Llevá la pierna atrás y arriba apretando el glúteo",
      "Volvé despacio sin arquear la espalda ni girar la cadera",
      "Terminá un lado y cambiá de pierna",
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
      "Ajustá el asiento: manijas al pecho o un poco más abajo",
      "Pecho en la almohadilla, manijas con los brazos estirados",
      "Tirá llevando los codos atrás y juntando los omóplatos",
      "Hombros lejos de las orejas, sin despegar el pecho",
      "Volvé lento hasta estirar los brazos, sin soltar el peso",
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
      "Elegí ayuda suficiente: más peso es más ayuda",
      "Desde el escalón tomá la barra, rodillas en la plataforma",
      "Tirá con los codos hacia abajo hasta pasar el mentón",
      "Hombros lejos de las orejas, bajá lento hasta estirar",
      "Pisá el escalón antes de soltar la barra",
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
      "Subí parado en los costados y arrancá a velocidad baja",
      "Pisá la cinta, caminá y subí la inclinación de a poco",
      "Erguido, mirando al frente, a ritmo en el que puedas hablar",
      "Soltá las barandas: solo para subir, bajar o equilibrarte",
      "Bajá inclinación y velocidad y frená antes de bajarte",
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
      "Subí con las manos en las barras fijas",
      "Todo el pie en los pedales, talones sin despegar",
      "Pedaleá despacio y tomá las manijas sin cargarles peso",
      "Tronco erguido, brazos empujan y tiran con las piernas",
      "Sostené un ritmo en el que puedas hablar",
    ],
    errores: ["Despegar los talones de los pedales", "Apoyar el peso en las manijas", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-205": {
    pasos: [
      "Sentate, pies atados y manija con los brazos estirados",
      "Empujá primero con las piernas, espalda firme",
      "Piernas casi estiradas, inclinate atrás y manija al abdomen",
      "Volvé al revés: brazos, tronco y rodillas, sin redondear",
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
      "Subí con manos en las barandas y todo el pie en el escalón",
      "Arrancá a velocidad baja, un escalón por vez",
      "Tronco erguido, mirando al frente",
      "Barandas solo para el equilibrio, sin cargar los brazos",
      "Bajá la velocidad hasta frenar antes de bajarte",
    ],
    errores: ["Cargar el peso en las barandas", "Pisar solo con la punta del pie", "Encorvarse hacia adelante"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-207": {
    pasos: [
      "Boca abajo en banco inclinado, mancuernas livianas colgando",
      "Codos apenas doblados, abrí los brazos hasta los hombros",
      "Pausa arriba sin encoger los hombros ni despegar el pecho",
      "Bajá lento hasta que los brazos vuelvan a colgar",
    ],
    errores: ["Despegar el pecho del banco", "Doblar los codos y convertirlo en un remo", "Tirar con impulso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-208": {
    pasos: [
      "De costado a la polea, agarre a la altura del codo",
      "Toalla entre codo y cuerpo, codo doblado a 90°",
      "Mano de afuera, antebrazo cruzado frente a la panza",
      "Girá el brazo hacia afuera, codo pegado y tronco quieto",
      "Volvé lento hasta cruzar otra vez frente a la panza",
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
      "De frente a la polea, agarre a la altura del hombro",
      "Codo a la altura del hombro, a 90°, mano hacia abajo",
      "Girá hasta que la mano quede arriba, sin mover el codo",
      "Hombro bajo y espalda baja sin arquear",
      "Volvé lento hasta que la mano quede otra vez abajo",
    ],
    errores: ["Bajar el codo durante el movimiento", "Arquear la espalda baja", "Encoger el hombro hacia la oreja"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-210": {
    pasos: [
      "De pie, mancuerna liviana en cada mano",
      "Codos al costado a la altura de hombros, a 90°, manos abajo",
      "Girá hasta que las manos queden arriba, codos quietos",
      "Espalda sin arquear, volvé lento con las manos abajo",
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
      "Sentado, mancuerna liviana, pie de ese lado algo adelante",
      "Inclinate y apoyá el codo en el muslo, antebrazo adelante",
      "Girá hasta que la mano quede arriba, codo fijo en el muslo",
      "Tronco quieto, volvé lento con el antebrazo adelante",
    ],
    errores: ["Despegar el codo del muslo", "Usar impulso del tronco", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-212": {
    pasos: [
      "Polea a la altura del pecho con un agarre simple",
      "De costado, pies al ancho de hombros, manos al pecho",
      "Estirá los brazos con abdomen firme, torso y cadera quietos",
      "Sostené un segundo sin que el cable te gire, volvé lento",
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
      "Polea arriba, de costado, pies más abiertos que los hombros",
      "Agarre con las dos manos, brazos casi estirados",
      "Llevalo en diagonal a la cadera contraria rotando el torso",
      "Girá el pie de atrás, espalda recta y sin impulso",
      "Volvé lento arriba y repetí del otro lado",
    ],
    errores: ["Mover solo los brazos", "Usar impulso", "Doblar la espalda hacia adelante en vez de rotar"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-214": {
    pasos: [
      "Pisá el medio de la banda, una punta en cada mano",
      "Codos apenas doblados, subí los brazos hasta los hombros",
      "Pausa corta arriba, con los hombros bajos",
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
      "De costado en banco o piso, mancuerna liviana arriba",
      "Brazo de arriba frente al cuerpo, codo apenas doblado y fijo",
      "Subí el brazo hacia el techo hasta casi vertical",
      "Tronco quieto, bajá lento hasta frente al cuerpo",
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
      "Polea baja: pies apoyados y rodillas apenas flexionadas",
      "Brazos estirados y pecho alto",
      "Juntá los omóplatos sin doblar los codos y hacé una pausa",
      "Tronco quieto, hombros lejos de las orejas",
      "Volvé lento hasta separar los omóplatos",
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
      "Sentate con el pecho apoyado en el respaldo",
      "Tomá las manijas con los brazos estirados",
      "Juntá los omóplatos sin doblar los codos, hombros bajos",
      "Pausa y volvé lento hasta separar los omóplatos",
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
      "Barra Smith a la cintura, manos algo más anchas que hombros",
      "Colgate con brazos estirados, cuerpo en línea y cadera firme",
      "Juntá los omóplatos y subí el pecho sin doblar los codos",
      "Pausa arriba, sin encoger los hombros",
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
      "Boca abajo en banco inclinado, una mancuerna en cada mano",
      "Codos estirados, palmas mirándose, pecho apoyado",
      "Juntá los omóplatos sin doblar los codos y hacé una pausa",
      "Hombros lejos de las orejas, bajá lento hasta separarlos",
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
      "Banda anclada abajo y en un tobillo, de espaldas al anclaje",
      "Tronco derecho, abdomen firme, mano en pared si hace falta",
      "Subí la rodilla hasta que el muslo quede paralelo al piso",
      "Bajá lento sin soltar la tensión de la banda, sin tirones",
      "Terminá las repeticiones y cambiá de pierna",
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
      "Tobillera en un tobillo, enganchada a la polea baja",
      "De espaldas, derecho, agarrado de la máquina o un respaldo",
      "Subí la rodilla al paralelo sin balancearte ni echarte atrás",
      "Bajá lento hasta apoyar el pie, abdomen firme",
      "Terminá las repeticiones y cambiá de pierna",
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
      "Boca arriba, banda chica alrededor de los dos pies",
      "Subí las piernas con rodillas a 90°, espalda baja apoyada",
      "Bajá un pie lento, la otra rodilla firme contra la banda",
      "Volvé a subirlo y alterná de pierna, respirando",
    ],
    errores: ["Despegar la espalda baja del piso", "Aguantar la respiración", "Mover las piernas rápido, sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-223": {
    pasos: [
      "Al borde de un banco firme, espalda derecha y pies apoyados",
      "Mancuerna liviana sobre el muslo, sostenida con la mano",
      "Subí la rodilla al pecho sin impulso ni echarte atrás",
      "Bajá lento hasta apoyar el pie",
      "Terminá las repeticiones y cambiá de pierna",
    ],
    errores: ["Inclinar el tronco hacia atrás", "Subir la rodilla con impulso", "Usar una mancuerna pesada"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-224": {
    pasos: [
      "De pie, barra Z en la parte angulada, palmas adelante",
      "Codos pegados a los costados y quietos",
      "Subí doblando solo los codos hasta el pecho, sin balancearte",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el tronco para subir la barra", "Despegar los codos del cuerpo", "Bajar la barra sin control"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-225": {
    pasos: [
      "Boca arriba en banco plano, barra Z sobre el pecho",
      "Brazos quietos y codos cerrados",
      "Doblá solo los codos y bajá lento hacia la frente",
      "Estirá los brazos empujando con los tríceps, sin rebotar",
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
      "Regulá el asiento: manijas a la altura del pecho",
      "Espalda apoyada, brazos abiertos y codos apenas doblados",
      "Juntá las manijas frente al pecho, codos fijos",
      "Abrí lento hasta un estiramiento suave en el pecho",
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
      "Banco dentro de la Smith, barra sobre la mitad del pecho",
      "Manos algo más abiertas que hombros, destrabá girando",
      "Bajá controlado cerca del pecho, codos un poco cerrados",
      "Empujá hasta estirar los brazos, cadera apoyada",
      "Al terminar, trabá la barra en los ganchos",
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
      "Espalda alta en el borde del banco, dentro de la Smith",
      "Barra con almohadón en la cadera, pies al ancho de cadera",
      "Destrabá y subí con los talones, apretando los glúteos",
      "Arriba, tronco y muslos en línea, sin arquear, con pausa",
      "Bajá lento sin apoyar del todo; al final trabá la barra",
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
      "Espalda bien apoyada, un pie en el centro de la plataforma",
      "Otra pierna doblada y apoyada a un costado",
      "Destrabá y bajá a unos 90° sin despegar la cadera",
      "Empujá con todo el pie, rodilla alineada, sin trabarla",
      "Al terminar las repeticiones, cambiá de pierna",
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
      "Piernas casi estiradas, puntas firmes en el borde de abajo",
      "Dejá las trabas puestas o al alcance de la mano",
      "Empujá estirando los tobillos, rodillas quietas",
      "Bajá lento dejando que las puntas vengan hacia vos",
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
      "Antebrazos apoyados y espalda contra el respaldo",
      "Piernas colgando, hombros lejos de las orejas",
      "Subí las rodillas hasta que los muslos queden paralelos",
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
      "Elegí ayuda suficiente: más peso, más ayuda",
      "Rodillas en la plataforma, manijas con brazos estirados",
      "Bajá con codos atrás y el pecho algo adelante",
      "Bajá solo hasta donde los hombros estén cómodos",
      "Empujá hasta estirar los brazos, hombros lejos de orejas",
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
      "Regulá el asiento: manijas a la altura del pecho alto",
      "Espalda pegada al respaldo, tomá las manijas",
      "Empujá adelante y arriba hasta casi estirar, sin trabar",
      "Volvé lento hasta tener las manos cerca del pecho",
    ],
    errores: ["Despegar la espalda del respaldo", "Trabar los codos del todo", "Dejar que el peso golpee al volver"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-234": {
    pasos: [
      "Parate dentro de la barra y tomá las manijas de los costados",
      "Levantala con brazos estirados y el tronco derecho",
      "Subí los hombros recto hacia las orejas, codos estirados",
      "Cabeza neutra, bajá los hombros lento",
    ],
    errores: ["Girar los hombros en círculos", "Doblar los codos para ayudarte", "Adelantar la cabeza al subir"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-235": {
    pasos: [
      "Topes del rack puestos o alguien que te asista",
      "Banco a 30° o 45°, acostate con los ojos bajo la barra",
      "Sacá la barra con manos algo más abiertas que hombros",
      "Bajá controlado a la parte alta del pecho, sin rebotar",
      "Empujá hasta estirar los brazos con la cadera apoyada",
    ],
    errores: [
      "Usar un banco tan inclinado que trabaje sobre todo el hombro",
      "Despegar la cadera del banco",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-236": {
    pasos: [
      "Boca arriba en banco plano, mancuernas sobre el pecho",
      "Palmas enfrentadas, codos apenas doblados y fijos",
      "Abrí lento solo hasta la línea del pecho",
      "Volvé a juntarlas arriba, como abrazando un árbol",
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
      "Acostate en el declinado, piernas bien trabadas en rodillos",
      "Sacá la barra con ayuda, manos algo más abiertas que hombros",
      "Bajá controlado a la parte baja del pecho",
      "Empujá hasta estirar los brazos",
      "Al terminar, devolvé la barra con ayuda",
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
      "Boca arriba en banco, mancuerna a dos manos sobre el pecho",
      "Codos apenas doblados y fijos, espalda sin arquear",
      "Bajá en arco atrás de la cabeza hasta donde estés cómodo",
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
      "Una punta de la barra en un rincón, discos en la otra",
      "Parate sobre la barra, bisagra de cadera y espalda derecha",
      "Tomala cerca de los discos con las dos manos",
      "Subí hacia el pecho con los codos atrás, tronco quieto",
      "Bajá lento hasta estirar los brazos sin perder la postura",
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
      "Palmas hacia vos, manos al ancho de los hombros",
      "Colgate con brazos estirados y abdomen firme",
      "Tirá sin balancearte hasta que la barbilla pase la barra",
      "Bajá lento hasta estirar del todo los brazos",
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
      "Barra al ancho de hombros, apoyada en los muslos",
      "Rodillas apenas dobladas y fijas",
      "Cadera atrás, barra pegada a las piernas, espalda derecha",
      "Bajá hasta sentir el estiramiento atrás de los muslos",
      "Volvé a pararte empujando la cadera adelante",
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
      "Pies anchos, puntas afuera, barra sobre el medio del pie",
      "Bajá la cadera y tomá la barra entre las piernas",
      "Rodillas afuera, espalda derecha, brazos estirados",
      "Empujá el piso subiendo cadera y tronco juntos",
      "Bajá controlado al piso llevando la cadera atrás",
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
      "Brazos estirados o apenas doblados, tronco quieto",
      "Subí hacia adelante hasta los hombros, sin encogerlos",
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
      "Sentado con respaldo, mancuernas frente a los hombros",
      "Palmas hacia vos y codos adelante",
      "Empujá arriba girando las palmas hacia adelante",
      "Estirá sin trabar los codos ni arquear la espalda",
      "Bajá controlando el giro al revés hasta el inicio",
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
      "Sentado en el banco Scott, brazos apoyados en el almohadón",
      "Barra Z en la parte angulada, palmas hacia arriba",
      "Subí doblando solo los codos, brazos sin despegar",
      "Bajá lento hasta casi estirar, sin trabar los codos",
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
      "Sentado, piernas abiertas, mancuerna en una mano",
      "Inclinate y apoyá atrás del brazo contra el muslo",
      "Subí doblando solo el codo, hombro y tronco quietos",
      "Bajá lento hasta estirar el brazo",
      "Terminá las repeticiones y cambiá de lado",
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
      "Banco inclinado a unos 45°, espalda apoyada",
      "Brazos colgando estirados, palmas hacia adelante",
      "Subí doblando solo los codos, sin adelantarlos",
      "Bajá lento hasta estirar los brazos, sin balancearte",
    ],
    errores: ["Adelantar los codos al subir", "Despegar la espalda del respaldo", "Usar un peso que te haga balancear"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-248": {
    pasos: [
      "Barra en la polea alta, de frente, pies al ancho de cadera",
      "Palmas hacia abajo y codos pegados al cuerpo",
      "Bajá estirando los codos hasta brazos rectos, tronco quieto",
      "Volvé lento hasta antebrazos paralelos al piso",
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
      "Topes del rack puestos o alguien que te asista",
      "En banco plano, manos al ancho de hombros, muñecas rectas",
      "Sacá la barra y sostenela sobre el pecho",
      "Bajá controlado al pecho bajo, codos cerca del cuerpo",
      "Empujá hasta estirar los brazos, sin rebotar",
    ],
    errores: [
      "Juntar tanto las manos que se doblen las muñecas",
      "Abrir los codos hacia los costados",
      "Entrenar solo sin los topes del rack puestos ni alguien que te asista: si la barra no sube, no tenés cómo salir",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-250": {
    pasos: [
      "Rodilla y mano en el banco, espalda derecha",
      "Mancuerna en la otra mano, brazo pegado al costado",
      "Estirá el codo atrás hasta brazo recto, sin balancear",
      "Volvé lento hasta que el antebrazo cuelgue, brazo fijo",
      "Terminá las repeticiones y cambiá de lado",
    ],
    errores: ["Dejar caer el brazo de arriba en cada repetición", "Balancear la mancuerna", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-251": {
    pasos: [
      "Al borde del banco, manos junto a la cadera, dedos adelante",
      "Cadera adelante fuera del banco, rodillas dobladas",
      "Bajá con codos atrás y la espalda cerca del banco",
      "Bajá solo hasta donde los hombros estén cómodos",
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
      "Boca arriba, rodillas dobladas y pies apoyados",
      "Manos cruzadas al pecho o junto a la cabeza, sin entrelazar",
      "Despegá los omóplatos sin tirar del cuello ni impulso",
      "Bajá lento con la espalda baja apoyada",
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
      "Cuerda en la polea alta, de rodillas frente a la máquina",
      "Cuerda con las dos manos, a los costados de la cabeza",
      "Curvá la espalda, codos a los muslos, cadera quieta",
      "Usá el abdomen, no los brazos",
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
      "De rodillas en colchoneta, rueda debajo de los hombros",
      "Apretá el abdomen y los glúteos",
      "Rodá adelante solo hasta donde la espalda baja no se hunda",
      "Volvé tirando con el abdomen, sin levantar primero la cadera",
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
      "Boca arriba, piernas estiradas y brazos al costado",
      "Apretá el abdomen con la espalda baja apoyada",
      "Subí las piernas estiradas hasta apuntar al techo",
      "Bajalas lento solo hasta donde la espalda siga apoyada",
    ],
    errores: [
      "Despegar la espalda baja del piso",
      "Bajar las piernas de golpe",
      "Empujar el piso con las manos para ayudarte",
    ],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-256": {
    pasos: [
      "Parate con los pies al ancho de la cadera",
      "Mancuernas a la altura de los hombros",
      "Abdomen y glúteos firmes, sin arquear la espalda",
      "Empujá arriba hasta estirar los brazos",
      "Bajá lento hasta los hombros",
    ],
    errores: ["Arquear la espalda para terminar la repetición", "Tomar impulso con las piernas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-257": {
    pasos: [
      "Acostate boca arriba en el piso, rodillas dobladas",
      "Mancuernas arriba del pecho, brazos estirados",
      "Bajá lento con los codos a 45 grados del cuerpo",
      "Apoyá los brazos en el piso sin golpear los codos",
      "Empujá arriba hasta estirar los brazos",
    ],
    errores: ["Abrir los codos en línea con los hombros", "Dejar caer los brazos contra el piso"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-258": {
    pasos: [
      "Cargá la mochila con libros o botellas y cerrala bien",
      "Mano en una silla firme, tronco inclinado, espalda recta",
      "Llevá la mochila a la cadera con el codo cerca del cuerpo",
      "Bajá lento y repetí antes de cambiar de lado",
    ],
    errores: ["Rotar el tronco para subir la mochila", "Redondear la espalda"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-259": {
    pasos: [
      "Mochila cargada en las dos manos, de la manija",
      "Llevá la cadera atrás e inclinate con la espalda recta",
      "Llevá la mochila al ombligo con los codos hacia atrás",
      "Bajá lento, sin mover el tronco",
    ],
    errores: ["Redondear la espalda", "Subir el tronco para ayudar al tirón"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-260": {
    pasos: [
      "Parado, con la mochila en las dos manos, de la manija",
      "Codos pegados al cuerpo y quietos",
      "Subí doblando solo los codos, sin balancear el tronco",
      "Bajá lento hasta estirar los brazos",
    ],
    errores: ["Balancear el tronco", "Adelantar los codos"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-261": {
    pasos: [
      "Boca abajo, brazos adelante, frente cerca del piso",
      "Despegá apenas el pecho y las manos",
      "Llevá los codos a las costillas juntando los omóplatos",
      "Pausá un segundo y volvé lento, sin apoyar las manos",
    ],
    errores: ["Levantar mucho el pecho y arquear la zona lumbar", "Encoger los hombros hacia las orejas"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-262": {
    pasos: [
      "Puntas de los pies en una silla firme contra la pared",
      "Manos algo más anchas que los hombros, cuerpo recto",
      "Bajá el pecho hacia el piso, codos a unos 45°",
      "Empujá hasta estirar los brazos",
    ],
    errores: ["Dejar caer la cadera", "Usar una silla que se mueve"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-263": {
    pasos: [
      "Mochila cargada en la espalda, tiras ajustadas",
      "Empeine de atrás en una silla firme, paso largo",
      "Bajá en vertical hasta la rodilla de adelante cerca de 90°",
      "Subí con ese pie y repetí antes de cambiar de lado",
    ],
    errores: ["Apoyar el peso en la pierna de atrás", "Dar un paso demasiado corto"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-264": {
    pasos: [
      "De espaldas a una silla firme, una pierna en el aire",
      "Brazos al frente; llevá la cadera atrás y bajá lento",
      "Tocá el asiento sin dejarte caer",
      "Subí con el pie entero y repetí antes de cambiar de lado",
    ],
    errores: ["Dejarse caer en la silla", "Dejar que la rodilla se vaya hacia adentro"],
    cuandoParar:
      "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.",
  },
  "EJ-265": {
    pasos: [
      "Omóplatos en el borde de un sillón o una cama firme",
      "Un pie apoyado y la otra pierna en el aire",
      "Subí la cadera hasta alinearla con hombros y rodilla",
      "Bajá lento y repetí antes de cambiar de lado",
    ],
    errores: ["Dejar caer la cadera hacia un costado", "Arquear la zona lumbar"],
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
