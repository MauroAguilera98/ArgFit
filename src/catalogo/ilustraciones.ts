// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-28 · TASK-D4-29 · TASK-D4-30 · TASK-D4-31 · TASK-D4-32 · TASK-D4-35 · TASK-D4-36 · TASK-D4-37 · TASK-D4-40 · DES-D4-06 · TASK-F2-10 · TASK-F2-11
// Ilustraciones propias de los ejercicios (D52): pose de inicio, pose final y equipo, por código EJ-NNN. Muestran lo mismo
// que los pasos de la ficha y ningún error común. Piloto de 10 ejercicios para el OK de Mauro (TASK-D4-06); el resto
// llega con TASK-D4-07 y TASK-D4-08. [SUPUESTO] Entran en la revisión profesional de PAR-45 junto con los textos.

import { APOYO, type Ilustracion, SUELO } from "./figura";

const PARADO = { cadera: [100, 73] as const, tronco: 180 };
const PIES: readonly [number, number] = [100, APOYO];
// Acostado boca arriba, con la cabeza a la izquierda: la cadera va a la altura que deja la espalda apoyada (figura de contorno, D101).
const ACOSTADO = 141;
const BOCA_ARRIBA = { tronco: -90, cabeza: -92 };

// De frente [SUPUESTO, TASK-D4-36]: la misma figura con un brazo y una pierna para cada lado.
const DE_FRENTE = {
  ...PARADO,
  vista: "frente",
  pierna: { hacia: [106, APOYO], doblez: "adelante" },
  pie: 90,
  piernaLejos: { hacia: [94, APOYO], doblez: "atras" },
  pieLejos: -90,
} as const;
// De frente con las piernas bien abiertas: la cadera la pone cada pose.
const ABIERTO = {
  vista: "frente",
  pierna: { hacia: [134, APOYO], doblez: "adelante" },
  pie: 90,
  piernaLejos: { hacia: [62, APOYO], doblez: "atras" },
  pieLejos: -90,
} as const;
// Sentado en 90/90, de costado: la pierna de adelante doblada con el talón hacia adentro y la de atrás hacia atrás.
const SENTADO_90_90 = {
  cadera: [92, ACOSTADO],
  pierna: { a: [84, -86] },
  pie: 180,
  piernaLejos: { a: [-84, -92] },
  pieLejos: -90,
} as const;
// Una rodilla en el piso y el otro pie adelante, con el tronco erguido.
const SEMIARRODILLADO = {
  cadera: [92, 110],
  tronco: 180,
  pierna: { a: [88, 0] },
  piernaLejos: { a: [0, -90] },
  pieLejos: -90,
} as const;
// En cuatro puntos, visto desde arriba (sin piso): la cabeza a la derecha, las manos adelante y una rodilla abierta.
const CUADRUPEDIA_ARRIBA = {
  cadera: [80, 70],
  tronco: 90,
  cabeza: 90,
  brazo: { hacia: [142, 94], doblez: "abajo" },
  brazoLejos: { hacia: [142, 46], doblez: "arriba" },
  piernaLejos: { a: [-156, -90] },
  pieLejos: -90,
} as const;

export const ILUSTRACIONES: Readonly<Record<string, Ilustracion>> = {
  // Sentadilla trasera con barra: de parado a muslos paralelos, la barra en la espalda alta.
  "EJ-001": {
    inicio: {
      ...PARADO,
      brazo: { hacia: { desde: "hombro", d: [-6, 1] }, doblez: "abajo" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: {
      cadera: [76, 113],
      tronco: 140,
      cabeza: 160,
      brazo: { hacia: { desde: "hombro", d: [-6, 1] }, doblez: "abajo" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "barra", en: "nuca" }],
  },
  // Peso muerto rumano con mancuernas: bisagra de cadera con la espalda firme y las rodillas apenas flexionadas.
  "EJ-017": {
    inicio: { ...PARADO, brazo: { a: [4, 4] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [72, 82],
      tronco: 115,
      brazo: { a: [0, 0] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Puente de glúteos: boca arriba con los pies apoyados; sube la cadera hasta alinear hombros, cadera y rodillas.
  "EJ-020": {
    inicio: {
      cadera: [100, APOYO],
      tronco: -90,
      cabeza: -100,
      brazo: { a: [90, 90] },
      pierna: { hacia: [138, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [93.7, 125.3],
      tronco: -59,
      cabeza: -100,
      brazo: { a: [90, 90] },
      pierna: { hacia: [138, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [24, 176] }],
  },
  // Press banca con barra: acostado en el banco, de brazos estirados a la barra cerca del pecho.
  "EJ-025": {
    inicio: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { hacia: { desde: "hombro", d: [8, -18] }, doblez: "abajo" },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 120 },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Flexiones de brazos: cuerpo en línea de la cabeza a los talones; baja el pecho cerca del piso.
  "EJ-029": {
    inicio: {
      cadera: [98.7, 114.1],
      tronco: 110.1,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
    final: {
      cadera: [102.3, 129.9],
      tronco: 97.7,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
  },
  // Remo con mancuerna a una mano: mano y rodilla del lado lejano en el banco; la mancuerna sube hacia la cadera.
  "EJ-041": {
    inicio: {
      cadera: [80, 78],
      tronco: 95,
      cabeza: 100,
      brazo: { a: [0, 0] },
      brazoLejos: { hacia: [128, 116], doblez: "atras" },
      pierna: { hacia: [62, APOYO], doblez: "adelante" },
      piernaLejos: { a: [4, -90] },
      pieLejos: -90,
    },
    final: {
      cadera: [80, 78],
      tronco: 95,
      cabeza: 100,
      brazo: { hacia: { desde: "hombro", d: [-16, 16] }, doblez: "arriba" },
      brazoLejos: { hacia: [128, 116], doblez: "atras" },
      pierna: { hacia: [62, APOYO], doblez: "adelante" },
      piernaLejos: { a: [4, -90] },
      pieLejos: -90,
    },
    equipo: [
      { tipo: "banco", x: [36, 140], y: 116 },
      { tipo: "mancuerna", en: "manoCerca" },
    ],
  },
  // Dominadas: de colgado con los brazos estirados a la barbilla por encima de la barra.
  "EJ-044": {
    inicio: {
      cadera: [100, 103],
      tronco: 180,
      brazo: { hacia: [100, 10], doblez: "adelante" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    final: {
      cadera: [96, 55],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    equipo: [{ tipo: "barraFija", en: [100, 10] }],
    encuadre: [0, -16, 200, 200],
    suelo: false,
  },
  // Plancha frontal: antebrazos y punta de los pies en el piso, el cuerpo en línea recta. Posición sostenida.
  "EJ-058": {
    inicio: {
      cadera: [96.4, 129.3],
      tronco: 98.2,
      brazo: { a: [0, 90] },
      pierna: { hacia: [22, 140], doblez: "abajo" },
      pie: 15,
    },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Gato y camello: en cuatro puntos; redondea la espalda mirando al ombligo y después la arquea mirando al frente.
  "EJ-085": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      curva: 9,
      cabeza: 25,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [96, 110],
      tronco: 104,
      curva: -7,
      cabeza: 130,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Primera tanda de movilidad con la figura de contorno (D101, TASK-D4-28).
  // Elevación activa de pierna recta: boca arriba, una pierna doblada; la otra sube estirada, sin doblar la rodilla ni levantar la cadera.
  "EJ-092": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      piernaLejos: { hacia: [134, APOYO], doblez: "arriba" },
      pierna: { a: [86, 86] },
      pie: 180,
      pieLejos: 90,
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      piernaLejos: { hacia: [134, APOYO], doblez: "arriba" },
      pierna: { a: [150, 150] },
      pie: -120,
      pieLejos: 90,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Rodilla a la pared: un pie adelante; la rodilla va hacia la pared y el talón no se levanta.
  "EJ-093": {
    inicio: {
      cadera: [125, 78],
      tronco: 180,
      brazo: { hacia: [168, 46], doblez: "abajo" },
      pierna: { hacia: [150, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [132, 79],
      tronco: 178,
      brazo: { hacia: [168, 46], doblez: "abajo" },
      pierna: { hacia: [150, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 174 }],
  },
  // Deslizamientos en el piso: boca arriba con las rodillas flexionadas; los brazos van por el piso por encima de la cabeza.
  "EJ-096": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [112, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [112, ACOSTADO],
      brazo: { a: [-80, -86] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [8, 190] }],
  },
  // Sentadilla profunda asistida: en cuclillas con los talones apoyados, sostenido de un soporte firme. Posición sostenida.
  "EJ-105": {
    inicio: {
      cadera: [78, 124],
      tronco: 158,
      cabeza: 170,
      brazo: { hacia: [141, 84], doblez: "abajo" },
      pierna: { hacia: [100, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 146 }],
  },
  // Rodilla al pecho de pie: parado sobre una pierna, la otra rodilla sube y se abraza con la espalda derecha.
  "EJ-123": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      ...PARADO,
      brazo: { hacia: [133, 62], doblez: "abajo" },
      pierna: { a: [122, 8] },
      pie: 80,
      pieLejos: 90,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
    },
  },
  // Estocada con brazos arriba: estocada larga, tronco derecho y brazos por encima de la cabeza.
  "EJ-125": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [98, 100],
      tronco: 180,
      brazo: { a: [178, 180] },
      pierna: { hacia: [142, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [38, 139], doblez: "abajo" },
      pieLejos: 15,
    },
    encuadre: [0, -12, 200, 172],
  },
  // Patada de isquios de pie: una pierna sube estirada al frente y la mano contraria va hacia la punta del pie.
  "EJ-134": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      ...PARADO,
      brazo: { a: [4, 4] },
      brazoLejos: { a: [62, 64] },
      pierna: { a: [70, 70] },
      pie: 160,
      pieLejos: 90,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
    },
  },
  // Bisagra con manos en la pared: la cadera va hacia atrás con la espalda larga y las rodillas apenas flexionadas.
  "EJ-135": {
    inicio: {
      cadera: [114, 74],
      tronco: 152,
      cabeza: 158,
      brazo: { hacia: [168, 73], doblez: "abajo" },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [80, 82],
      tronco: 100,
      cabeza: 108,
      brazo: { hacia: [168, 73], doblez: "abajo" },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 174 }],
  },
  // Cobra activa: boca abajo con las manos bajo los hombros; el pecho sube con suavidad, sin estirar del todo los brazos.
  "EJ-140": {
    inicio: {
      cadera: [92, ACOSTADO],
      tronco: 92,
      cabeza: 96,
      brazo: { a: [-110, 55] },
      pierna: { a: [-91, -93] },
      pie: -90,
    },
    final: {
      cadera: [92, ACOSTADO],
      tronco: 132,
      curva: -3,
      cabeza: 168,
      brazo: { hacia: [138, APOYO], doblez: "atras" },
      pierna: { a: [-91, -93] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [8, 188] }],
  },
  // Puente con alcance de brazo: con la cadera arriba, un brazo sube para cruzar hacia el otro lado.
  "EJ-142": {
    inicio: {
      cadera: [93.7, 125.3],
      tronco: -59,
      cabeza: -100,
      brazo: { a: [90, 90] },
      pierna: { hacia: [138, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [93.7, 125.3],
      tronco: -59,
      cabeza: -100,
      brazo: { a: [-166, -150] },
      brazoLejos: { a: [90, 90] },
      pierna: { hacia: [138, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [24, 176] }],
  },
  // Segunda tanda de movilidad con la figura de contorno (D101, TASK-D4-29).
  // Dorsal con manos en un banco: de rodillas, las manos en el banco; el pecho baja con la cabeza entre los brazos, sin arquear la zona lumbar.
  "EJ-097": {
    inicio: {
      cadera: [80, 108],
      tronco: 112,
      cabeza: 112,
      brazo: { hacia: [164, 102], doblez: "arriba" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [80, 108],
      tronco: 88,
      cabeza: 92,
      brazo: { hacia: [172, 102], doblez: "arriba" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "banco", x: [152, 194], y: 106 }],
  },
  // Deslizamiento de isquios: boca arriba; el talón se desliza por el piso hasta estirar la pierna, sin levantar la cadera.
  "EJ-112": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { hacia: [126, APOYO], doblez: "arriba" },
      piernaLejos: { hacia: [136, APOYO], doblez: "arriba" },
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { a: [86, 86] },
      pie: 180,
      piernaLejos: { hacia: [136, APOYO], doblez: "arriba" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Isquios sentado en el borde de una silla: una pierna estirada con el talón en el piso; el tronco se inclina con la espalda larga.
  "EJ-113": {
    inicio: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { a: [20, 70] },
      pierna: { hacia: [145, APOYO], doblez: "arriba" },
      pie: 150,
      piernaLejos: { hacia: [112, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [90, 97],
      tronco: 148,
      cabeza: 148,
      brazo: { a: [40, 80] },
      pierna: { hacia: [145, APOYO], doblez: "arriba" },
      pie: 150,
      piernaLejos: { hacia: [112, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "banco", x: [44, 98], y: 106 }],
  },
  // Isquios de pie con el talón en un escalón bajo: rodilla casi estirada; el tronco se inclina con la espalda larga.
  "EJ-114": {
    inicio: {
      ...PARADO,
      brazo: { a: [5, 5] },
      pierna: { hacia: [150, 128], doblez: "arriba" },
      pie: 150,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [97, 76],
      tronco: 142,
      cabeza: 142,
      brazo: { a: [8, 8] },
      pierna: { hacia: [150, 128], doblez: "arriba" },
      pie: 150,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "banco", x: [136, 174], y: 132 }],
  },
  // Sóleo en la pared: la rodilla de atrás se flexiona y el talón de atrás sigue en el piso.
  "EJ-116": {
    inicio: {
      cadera: [122, 77],
      tronco: 178,
      brazo: { hacia: [168, 48], doblez: "abajo" },
      pierna: { hacia: [152, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pie: 90,
      pieLejos: 90,
    },
    final: {
      cadera: [124, 88],
      tronco: 176,
      brazo: { hacia: [168, 56], doblez: "abajo" },
      pierna: { hacia: [152, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pie: 90,
      pieLejos: 90,
    },
    equipo: [{ tipo: "pared", x: 174 }],
  },
  // Puntas de pie contra la pared: la espalda en la pared y los pies un paso adelante; suben las puntas sin mover las rodillas.
  "EJ-118": {
    inicio: {
      cadera: [75, 79],
      tronco: 183,
      cabeza: 180,
      brazo: { a: [2, 2] },
      pierna: { hacia: [104, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [75, 79],
      tronco: 183,
      cabeza: 180,
      brazo: { a: [2, 2] },
      pierna: { hacia: [104, APOYO], doblez: "adelante" },
      pie: 128,
    },
    equipo: [{ tipo: "pared", x: 61 }],
  },
  // Rezo con codos en un cajón: de rodillas, los codos apoyados; el pecho baja hacia el piso sin arquear la zona lumbar.
  "EJ-137": {
    inicio: {
      cadera: [80, 108],
      tronco: 112,
      cabeza: 112,
      brazo: { hacia: [152, 77], doblez: "adelante" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [80, 108],
      tronco: 96,
      cabeza: 98,
      brazo: { hacia: [152, 77], doblez: "adelante" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "banco", x: [136, 186], y: 105 }],
  },
  // Dorsal en la pared: manos en la pared, pasos hacia atrás; el pecho baja con los brazos estirados y la espalda larga.
  "EJ-138": {
    inicio: {
      cadera: [126, 74],
      tronco: 176,
      brazo: { hacia: [170, 40], doblez: "abajo" },
      pierna: { hacia: [128, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [78, 77],
      tronco: 98,
      cabeza: 96,
      brazo: { hacia: [170, 64], doblez: "abajo" },
      pierna: { hacia: [88, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 174 }],
  },
  // Pantorrilla alternada en la pared: manos en la pared y pies un paso atrás; sube un talón mientras el otro baja.
  "EJ-143": {
    inicio: {
      cadera: [114, 75],
      tronco: 165,
      brazo: { hacia: [170, 45], doblez: "abajo" },
      pierna: { hacia: [95, 143], doblez: "adelante" },
      pie: 62,
      piernaLejos: { hacia: [94, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [114, 75],
      tronco: 165,
      brazo: { hacia: [170, 45], doblez: "abajo" },
      pierna: { hacia: [94, APOYO], doblez: "adelante" },
      pie: 90,
      piernaLejos: { hacia: [95, 143], doblez: "adelante" },
      pieLejos: 62,
    },
    equipo: [{ tipo: "pared", x: 174 }],
  },
  // Bajada lenta de pantorrilla: en el borde de un escalón, con apoyo en la pared; baja un talón lento mientras el otro sube.
  "EJ-144": {
    inicio: {
      cadera: [100, 51.5],
      tronco: 180,
      brazo: { hacia: [138, 26], doblez: "abajo" },
      pierna: { hacia: [100, 126], doblez: "adelante" },
      piernaLejos: { hacia: [100, 126], doblez: "adelante" },
    },
    final: {
      cadera: [100, 56],
      tronco: 180,
      brazo: { hacia: [138, 30], doblez: "abajo" },
      pierna: { hacia: [100, 131], doblez: "adelante" },
      pie: 117,
      piernaLejos: { hacia: [100, 121], doblez: "adelante" },
      pieLejos: 63,
    },
    equipo: [
      { tipo: "banco", x: [102, 142], y: 130 },
      { tipo: "pared", x: 144 },
    ],
    encuadre: [0, -26, 200, 186],
  },
  // Tercera tanda con la figura de contorno: los ejercicios de fuerza sin ilustración de fuente abierta (D101, TASK-D4-30).
  // Sentadilla a cajón: la cadera va atrás y baja hasta rozar el asiento, sin dejarse caer.
  "EJ-004": {
    inicio: { ...PARADO, brazo: { a: [4, 4] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [76, 94],
      tronco: 150,
      cabeza: 160,
      brazo: { a: [92, 92] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "banco", x: [36, 84], y: 109 }],
  },
  // Prensa de piernas: espalda y cadera en el respaldo; baja hasta unos 90° de rodilla y empuja sin trabar las rodillas.
  "EJ-006": {
    inicio: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [150, 112], doblez: "arriba" },
      pie: -162,
    },
    final: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [132, 118], doblez: "arriba" },
      pie: -162,
    },
    equipo: [
      { tipo: "tabla", de: [70, 139], a: [41, 95] },
      { tipo: "tabla", de: [70, 142], a: [98, 144] },
      { tipo: "plataforma", empuje: [18, -6] },
    ],
  },
  // Peso muerto convencional: la barra sobre el empeine, el pecho adelante y la espalda firme; sube empujando el piso.
  "EJ-015": {
    inicio: {
      cadera: [70, 108],
      tronco: 115,
      cabeza: 128,
      brazo: { hacia: [107, 138], doblez: "atras" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: { ...PARADO, brazo: { a: [6, 6] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Press con mancuernas en banco plano: de brazos estirados a codos cerca de 90°.
  "EJ-026": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [45, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Flexiones con agarraderas: el cuerpo en línea; baja el pecho entre las manos y empuja hasta estirar los brazos.
  "EJ-030": {
    inicio: {
      cadera: [98.7, 106],
      tronco: 110.1,
      brazo: { hacia: [140, 140], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
    final: {
      cadera: [102.3, 126],
      tronco: 97.7,
      brazo: { hacia: [140, 140], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Press de pecho con banda: la banda pasa por la espalda; empuja hacia adelante hasta estirar los brazos.
  "EJ-031": {
    inicio: {
      ...PARADO,
      brazo: { a: [-60, 85] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: { ...PARADO, brazo: { a: [90, 90] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "banda", de: { desde: "hombro", d: [-13, 10] }, a: "manos" }],
  },
  // Remo con apoyo en el pecho: el pecho en el banco inclinado; los codos van atrás y los brazos bajan hasta estirarse.
  "EJ-040": {
    inicio: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { a: [0, 0] },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { hacia: { desde: "hombro", d: [-9, 24] }, doblez: "atras" },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [84, 101], a: [112, 77] },
      { tipo: "tabla", de: [112, 80], a: [112, 149] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Dominadas asistidas con banda: la banda va de la barra a los pies; tira llevando los codos a las costillas y baja controlando.
  "EJ-046": {
    inicio: {
      cadera: [100, 103],
      tronco: 180,
      brazo: { hacia: [100, 10], doblez: "adelante" },
      pierna: { a: [30, -80] },
      pie: -60,
    },
    final: {
      cadera: [96, 55],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [30, -80] },
      pie: -60,
    },
    equipo: [
      { tipo: "barraFija", en: [100, 10] },
      { tipo: "banda", de: [100, 10], a: "tobillo" },
    ],
    encuadre: [0, -16, 200, 200],
    suelo: false,
  },
  // Press francés: acostado, de brazos estirados a la barra cerca de la frente, flexionando solo los codos.
  "EJ-055": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { hacia: [51, 90], doblez: "arriba" },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Extensión de tríceps con banda: la banda sujeta arriba; los codos quedan pegados y los brazos se estiran hacia abajo.
  "EJ-057": {
    inicio: { ...PARADO, brazo: { a: [6, 122] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [6, 14] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "banda", de: [132, 4], a: "manos" }],
  },
  // Press con mancuerna a un brazo en banco: empuja hasta estirar el brazo, sin girar el torso.
  "EJ-071": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [75, 180] },
      brazoLejos: { a: [90, 90] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [180, 180] },
      brazoLejos: { a: [90, 90] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "mancuerna", en: "manoCerca" },
    ],
  },
  // Curl femoral con banda: boca abajo, la banda en el tobillo y anclada; el talón va hacia el glúteo sin levantar la cadera.
  "EJ-075": {
    inicio: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 96,
      brazo: { a: [-110, 55] },
      pierna: { a: [-91, -93] },
      pie: -90,
    },
    final: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 96,
      brazo: { a: [-110, 55] },
      pierna: { a: [-91, 150] },
      pie: -150,
      piernaLejos: { a: [-91, -93] },
      pieLejos: -90,
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 190] },
      { tipo: "banda", de: [8, 144], a: "tobillo" },
    ],
  },
  // Cuarta tanda con la figura de contorno: movilidad y postura (D101, TASK-D4-31).
  // Figura 4 boca arriba: un tobillo sobre la rodilla contraria; el muslo de abajo va hacia el pecho.
  "EJ-089": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      piernaLejos: { hacia: [134, APOYO], doblez: "arriba" },
      pierna: { hacia: [122, 110], doblez: "arriba" },
      pie: 150,
      pieLejos: 90,
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: [102, 119], doblez: "arriba" },
      piernaLejos: { a: [162, 48] },
      pierna: { hacia: [108, 102], doblez: "arriba" },
      pie: 150,
      pieLejos: 120,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Isquiotibiales boca arriba con banda: la banda en el pie y la pierna estirada hacia el techo; las manos tiran suave.
  "EJ-091": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: [80, 118], doblez: "abajo" },
      piernaLejos: { a: [88, 88] },
      pierna: { a: [140, 140] },
      pie: -130,
      pieLejos: 180,
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: [80, 118], doblez: "abajo" },
      piernaLejos: { a: [88, 88] },
      pierna: { a: [166, 166] },
      pie: -104,
      pieLejos: 180,
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 190] },
      { tipo: "banda", de: [80, 118], a: "tobillo" },
    ],
  },
  // Tirón de tibia al pecho de pie: parado sobre una pierna; la otra sube cruzada, agarrada del tobillo y la rodilla, sin inclinar el torso.
  "EJ-124": {
    inicio: { ...DE_FRENTE, brazo: { a: [5, 5] }, brazoLejos: { a: [-5, -5] } },
    final: {
      ...PARADO,
      vista: "frente",
      brazo: { hacia: [132, 60], doblez: "adelante" },
      brazoLejos: { hacia: [99, 66], doblez: "atras" },
      pierna: { a: [116, -82] },
      pie: -90,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
      pieLejos: 90,
    },
  },
  // Rezo de dorsal en el piso: de rodillas con los brazos estirados y las manos quietas; la cadera va a los talones y baja el pecho.
  "EJ-136": {
    inicio: {
      cadera: [72, 108],
      tronco: 96,
      cabeza: 84,
      brazo: { hacia: [134, APOYO], doblez: "abajo" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [47, 120],
      tronco: 80,
      cabeza: 76,
      brazo: { hacia: [134, APOYO], doblez: "arriba" },
      pierna: { a: [45, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 146] }],
  },
  // Dedos y muñeca en cuadrupedia: las palmas no se despegan; el peso va hacia atrás con los brazos estirados.
  "EJ-145": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [75.5, 116],
      tronco: 100,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [33, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Brazo y pierna contraria boca abajo: boca abajo con los brazos a los costados; suben unos centímetros un brazo y la pierna contraria.
  "EJ-153": {
    inicio: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 94,
      brazo: { a: [-88, -90] },
      pierna: { a: [-91, -93] },
      pie: -90,
    },
    final: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 94,
      brazo: { a: [-104, -106] },
      brazoLejos: { a: [-88, -90] },
      pierna: { a: [-91, -93] },
      piernaLejos: { a: [-101, -102] },
      pie: -90,
      pieLejos: -100,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Inclinación pélvica boca arriba: rodillas flexionadas; la espalda baja se aplasta contra el piso y vuelve.
  "EJ-156": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      curva: -5,
      brazo: { a: [88, 84] },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Respiración 90/90: boca arriba con las piernas sobre una silla, cadera y rodillas a 90°. Posición sostenida.
  "EJ-157": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: [78, 130], doblez: "arriba" },
      pierna: { a: [180, 90] },
      pie: 180,
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 120] },
      { tipo: "banco", x: [104, 150], y: 108 },
    ],
  },
  // Extensión de cadera boca abajo: las piernas estiradas; una sube unos centímetros sin girar la cadera.
  "EJ-161": {
    inicio: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 96,
      brazo: { a: [-110, 55] },
      pierna: { a: [-91, -93] },
      pie: -90,
    },
    final: {
      cadera: [104, ACOSTADO],
      tronco: 92,
      cabeza: 96,
      brazo: { a: [-110, 55] },
      pierna: { a: [-102, -103] },
      piernaLejos: { a: [-91, -93] },
      pie: -100,
      pieLejos: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Postura de pared sostenida: la espalda y la cabeza en la pared, los pies un paso adelante. Posición sostenida.
  "EJ-162": {
    inicio: {
      cadera: [75, 79],
      tronco: 183,
      cabeza: 180,
      brazo: { a: [2, 2] },
      pierna: { hacia: [104, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 61 }],
  },
  // Quinta tanda con la figura de contorno: movilidad y postura (D101, TASK-D4-32).
  // Deslizamientos en la pared: espalda, cabeza y brazos en la pared, codos a 90°; los brazos suben sin despegarse.
  "EJ-080": {
    inicio: { ...DE_FRENTE, brazo: { a: [70, 172] }, brazoLejos: { a: [-70, -172] } },
    final: { ...DE_FRENTE, brazo: { a: [152, 158] }, brazoLejos: { a: [-152, -158] } },
    encuadre: [0, -26, 200, 186],
  },
  // Extensión torácica sobre el respaldo: sentado, las manos detrás de la cabeza; la espalda alta se extiende sobre el respaldo.
  "EJ-084": {
    inicio: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [0, -12] }, doblez: "adelante" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [90, 97],
      tronco: 190,
      curva: -4,
      cabeza: 214,
      brazo: { hacia: { desde: "hombro", d: [-4, -12] }, doblez: "adelante" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [76, 120], y: 106 },
      { tipo: "tabla", de: [78, 104], a: [78, 67] },
    ],
  },
  // Rana activa: en cuatro puntos con las rodillas abiertas; la cadera va hacia atrás con la espalda neutra.
  "EJ-090": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [80, 114],
      tronco: 101,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [25, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Tríceps y dorsal por encima de la cabeza: un brazo arriba con el codo flexionado; la otra mano empuja suave el codo.
  "EJ-099": {
    inicio: {
      ...PARADO,
      brazo: { a: [178, 178] },
      brazoLejos: { a: [3, 3] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: {
      ...PARADO,
      brazo: { a: [178, -18] },
      brazoLejos: { hacia: { desde: "hombro", d: [2, -24] }, doblez: "adelante" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    encuadre: [0, -26, 200, 186],
  },
  // Círculos de cadera en cuadrupedia: una rodilla se levanta y la cadera dibuja círculos amplios.
  "EJ-104": {
    inicio: { ...CUADRUPEDIA_ARRIBA, pierna: { a: [-24, -90] }, pie: -90 },
    final: { ...CUADRUPEDIA_ARRIBA, pierna: { a: [-4, -90] }, pie: -90 },
    suelo: false,
  },
  // Glúteo sentado: un tobillo cruzado sobre la rodilla contraria; el tronco se inclina con la espalda larga.
  "EJ-110": {
    inicio: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { a: [30, 80] },
      pierna: { hacia: [134, 102], doblez: "arriba" },
      pie: 60,
      piernaLejos: { hacia: [122, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [90, 97],
      tronco: 164,
      cabeza: 162,
      brazo: { a: [40, 85] },
      pierna: { hacia: [134, 102], doblez: "arriba" },
      pie: 60,
      piernaLejos: { hacia: [122, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "banco", x: [48, 100], y: 106 }],
  },
  // Cuádriceps semiarrodillado contra la pared: la espinilla de atrás apoyada en la pared; la cadera va hacia atrás, el tronco sube.
  "EJ-126": {
    inicio: {
      cadera: [88, 136],
      tronco: 140,
      cabeza: 140,
      brazo: { hacia: [126, APOYO], doblez: "atras" },
      pierna: { hacia: [136, APOYO], doblez: "arriba" },
      piernaLejos: { a: [-71, -174] },
      pieLejos: 180,
    },
    final: {
      cadera: [74, 118],
      tronco: 174,
      cabeza: 176,
      brazo: { a: [40, 70] },
      pierna: { hacia: [136, APOYO], doblez: "arriba" },
      piernaLejos: { a: [-36, -174] },
      pieLejos: 180,
    },
    equipo: [{ tipo: "pared", x: 40 }],
  },
  // Ángeles en la pared: espalda, cabeza y brazos en la pared con los codos a 90°; los brazos suben y bajan sin perder el contacto.
  "EJ-152": {
    inicio: { ...DE_FRENTE, brazo: { a: [70, 172] }, brazoLejos: { a: [-70, -172] } },
    final: { ...DE_FRENTE, brazo: { a: [140, 164] }, brazoLejos: { a: [-140, -164] } },
    encuadre: [0, -26, 200, 186],
  },
  // Deslizamiento escapular en la pared: de frente, los antebrazos apoyados; los brazos suben empujando la pared.
  "EJ-159": {
    inicio: {
      cadera: [138, 74],
      tronco: 180,
      brazo: { hacia: [168, 20], doblez: "abajo" },
      pierna: { hacia: [140, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [138, 74],
      tronco: 180,
      brazo: { hacia: [168, -4], doblez: "abajo" },
      pierna: { hacia: [140, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 174 }],
    encuadre: [0, -26, 200, 186],
  },
  // Protracción escapular en cuadrupedia: los brazos estirados; los omóplatos se separan empujando el piso y vuelven.
  "EJ-160": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      curva: -3,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [96, 110],
      tronco: 104,
      curva: 5,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Sexta tanda con la figura de contorno: movilidad (D101, TASK-D4-35).
  // Dislocaciones de hombro con banda o palo: los brazos estirados van del frente a por encima de la cabeza y hacia atrás, sin forzar.
  "EJ-079": {
    inicio: { ...PARADO, brazo: { a: [62, 62] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [-122, -122] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [0, -26, 200, 186],
  },
  // Hilo de la aguja: en cuatro puntos, un brazo pasa por debajo del otro; el hombro y la cabeza bajan girando el torso.
  "EJ-086": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [96, 110],
      tronco: 97,
      cabeza: 62,
      brazo: { hacia: [98, 144], doblez: "abajo" },
      brazoLejos: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Rotación torácica en cuadrupedia: una mano detrás de la cabeza; el codo se abre hacia el techo girando el torso, sin mover la cadera.
  "EJ-102": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 96,
      brazo: { hacia: { desde: "hombro", d: [10, -3] }, doblez: "abajo" },
      brazoLejos: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 108,
      brazo: { hacia: { desde: "hombro", d: [10, -6] }, doblez: "arriba" },
      brazoLejos: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Círculos de tobillo: sentado con un pie suelto; el tobillo dibuja círculos amplios sin mover la rodilla.
  "EJ-115": {
    inicio: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { a: [20, 70] },
      pierna: { a: [78, 38] },
      pie: 70,
      piernaLejos: { hacia: [122, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { a: [20, 70] },
      pierna: { a: [78, 38] },
      pie: 140,
      piernaLejos: { hacia: [122, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "banco", x: [48, 100], y: 106 }],
  },
  // Movilidad de tobillo con banda: la banda en el empeine, enganchada atrás; la rodilla va hacia adelante sin despegar el talón.
  "EJ-117": {
    inicio: {
      cadera: [102, 77],
      tronco: 180,
      brazo: { a: [-20, 40] },
      pierna: { hacia: [128, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [78, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [111, 80],
      tronco: 178,
      brazo: { a: [-20, 40] },
      pierna: { hacia: [128, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [78, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "banda", de: [36, 146], a: "tobillo" }],
  },
  // Paloma activa: una rodilla adelante, la otra pierna estirada hacia atrás; el tronco se inclina suave hacia adelante.
  "EJ-122": {
    inicio: {
      cadera: [96, 132],
      tronco: 158,
      cabeza: 162,
      brazo: { a: [6, 6] },
      pierna: { a: [75, -86] },
      pie: -90,
      piernaLejos: { a: [-78, -86] },
      pieLejos: -90,
    },
    final: {
      cadera: [96, 132],
      tronco: 116,
      cabeza: 112,
      brazo: { hacia: [150, APOYO], doblez: "atras" },
      pierna: { a: [75, -86] },
      pie: -90,
      piernaLejos: { a: [-78, -86] },
      pieLejos: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // V sentado activa: sentado con las piernas abiertas y la espalda larga; el tronco se inclina con las manos al frente.
  "EJ-129": {
    inicio: {
      cadera: [72, ACOSTADO],
      tronco: 180,
      brazo: { a: [35, 75] },
      pierna: { a: [88, 88] },
      pie: 180,
    },
    final: {
      cadera: [72, ACOSTADO],
      tronco: 142,
      cabeza: 140,
      brazo: { hacia: [130, 136], doblez: "arriba" },
      pierna: { a: [88, 88] },
      pie: 180,
    },
    equipo: [{ tipo: "colchoneta", x: [30, 180] }],
  },
  // V de pie activa: parado con las piernas abiertas; el tronco se inclina hacia adelante con la espalda larga.
  "EJ-130": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [92, 75],
      tronco: 104,
      cabeza: 104,
      brazo: { a: [2, 2] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
  },
  // Movilidad de muñecas en cuadrupedia: las manos bajo los hombros; el peso se mueve suave sobre las muñecas.
  "EJ-149": {
    inicio: {
      cadera: [96, 110],
      tronco: 104,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [110, 110],
      tronco: 104,
      cabeza: 100,
      brazo: { hacia: [139, APOYO], doblez: "atras" },
      pierna: { a: [-22, -90] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [20, 180] }],
  },
  // Flexores y extensores de muñeca: un brazo estirado al frente; la otra mano lleva los dedos suave hacia abajo. Posición sostenida.
  "EJ-150": {
    inicio: {
      ...PARADO,
      brazo: { a: [90, 90] },
      brazoLejos: { hacia: { desde: "hombro", d: [46, 4] }, doblez: "abajo" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
  },
  // Séptima tanda con la figura de contorno: las 21 que faltaban (D101, TASK-D4-36). [SUPUESTO] Los ejercicios que se
  // mueven de costado o girando se dibujan de frente (un brazo y una pierna para cada lado) o desde arriba (sin piso).
  // Rotación externa de hombro, de frente: los codos pegados a las costillas y a 90°; los antebrazos se abren hacia afuera.
  "EJ-082": {
    inicio: { ...DE_FRENTE, brazo: { a: [4, 62] }, brazoLejos: { a: [-4, -62] } },
    final: { ...DE_FRENTE, brazo: { a: [4, 100] }, brazoLejos: { a: [-4, -100] } },
  },
  // Libro abierto, visto desde arriba: de costado con las rodillas flexionadas y los brazos al frente; el brazo de arriba se abre hacia atrás.
  "EJ-083": {
    inicio: {
      cadera: [124, 84],
      tronco: -90,
      cabeza: -90,
      brazo: { a: [180, 180] },
      pierna: { a: [172, 96] },
      pie: 180,
    },
    final: {
      cadera: [124, 84],
      tronco: -90,
      cabeza: -90,
      brazo: { a: [4, 4] },
      brazoLejos: { a: [180, 180] },
      pierna: { a: [172, 96] },
      pie: 180,
    },
    suelo: false,
  },
  // Cadera 90/90: sentado con una pierna doblada adelante y la otra hacia atrás; el tronco erguido se inclina suave hacia la de adelante.
  "EJ-088": {
    inicio: { ...SENTADO_90_90, tronco: 180, brazo: { a: [12, 50] } },
    final: { ...SENTADO_90_90, tronco: 152, cabeza: 150, brazo: { hacia: [128, 144], doblez: "arriba" } },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Rotación torácica sentado con palo: las manos sostienen el palo en los hombros; el torso gira sin mover la cadera (se ve un codo adelante y otro atrás).
  "EJ-100": {
    inicio: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [5, -3] }, doblez: "abajo" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [90, 97],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [24, -2] }, doblez: "abajo" },
      brazoLejos: { hacia: { desde: "hombro", d: [-24, -2] }, doblez: "abajo" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "banco", x: [48, 100], y: 106 }],
  },
  // Rotación torácica semiarrodillado: una rodilla en el piso, las manos detrás de la cabeza; el torso gira hacia la pierna de adelante.
  "EJ-101": {
    inicio: {
      ...SEMIARRODILLADO,
      brazo: { hacia: { desde: "hombro", d: [0, -12] }, doblez: "adelante" },
    },
    final: {
      ...SEMIARRODILLADO,
      brazo: { hacia: { desde: "hombro", d: [4, -12] }, doblez: "adelante" },
      brazoLejos: { hacia: { desde: "hombro", d: [-4, -12] }, doblez: "atras" },
    },
    equipo: [{ tipo: "colchoneta", x: [30, 170] }],
  },
  // Balanceos laterales de pierna, de frente: las manos apoyadas adelante; una pierna va de un lado al otro con control.
  "EJ-109": {
    inicio: {
      ...PARADO,
      vista: "frente",
      brazo: { a: [72, 118] },
      brazoLejos: { a: [-72, -118] },
      pierna: { a: [-22, -22] },
      pie: -90,
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      ...PARADO,
      vista: "frente",
      brazo: { a: [72, 118] },
      brazoLejos: { a: [-72, -118] },
      pierna: { a: [44, 44] },
      pie: 90,
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
  },
  // Bisagra con palo en la espalda: el palo toca cabeza, espalda alta y cola; la cadera va atrás con las rodillas apenas flexionadas.
  "EJ-111": {
    inicio: {
      ...PARADO,
      brazo: { hacia: { desde: "hombro", d: [-11, -16] }, doblez: "adelante" },
      brazoLejos: { hacia: { desde: "cadera", d: [-11, -6] }, doblez: "atras" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: {
      cadera: [84, 80],
      tronco: 118,
      brazo: { hacia: { desde: "hombro", d: [-2, -22] }, doblez: "adelante" },
      brazoLejos: { hacia: { desde: "cadera", d: [-10, -12] }, doblez: "atras" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "palo", en: "espalda" }],
  },
  // Transición de cadera 0 a 90: sentado con las rodillas flexionadas y los pies apoyados; las dos rodillas caen hacia un lado.
  "EJ-119": {
    inicio: {
      cadera: [78, ACOSTADO],
      tronco: 184,
      brazo: { a: [60, 96] },
      pierna: { hacia: [126, APOYO], doblez: "arriba" },
    },
    final: { ...SENTADO_90_90, tronco: 180, brazo: { a: [60, 96] } },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Rotaciones externas en 90/90: sentado en 90/90; la espinilla de atrás se levanta rotando la cadera y vuelve lento.
  "EJ-120": {
    inicio: { ...SENTADO_90_90, tronco: 180, brazo: { a: [12, 50] } },
    final: { ...SENTADO_90_90, tronco: 180, brazo: { a: [12, 50] }, piernaLejos: { a: [-84, -118] }, pieLejos: -118 },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Rotaciones internas en 90/90: sentado con las manos apoyadas atrás; las rodillas pasan de un costado al otro rotando la cadera.
  "EJ-121": {
    inicio: {
      cadera: [100, ACOSTADO],
      tronco: 196,
      cabeza: 186,
      brazo: { hacia: [64, APOYO], doblez: "atras" },
      pierna: { hacia: [148, APOYO], doblez: "arriba" },
    },
    final: {
      ...SENTADO_90_90,
      cadera: [100, ACOSTADO],
      tronco: 196,
      cabeza: 186,
      brazo: { hacia: [64, APOYO], doblez: "atras" },
    },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Estocada lateral alternada sin peso, de frente: piernas abiertas; la cadera baja hacia un lado con el torso erguido.
  "EJ-127": {
    inicio: { ...ABIERTO, cadera: [98, 84], tronco: 180, brazo: { a: [30, 150] } },
    final: { ...ABIERTO, cadera: [120, 98], tronco: 180, brazo: { a: [30, 150] } },
  },
  // Rotación en rana, vista desde arriba: en cuatro puntos con las rodillas abiertas; la cadera va atrás y una pierna rota hacia afuera.
  "EJ-128": {
    inicio: { ...CUADRUPEDIA_ARRIBA, pierna: { a: [-24, -90] }, pie: -90 },
    final: { ...CUADRUPEDIA_ARRIBA, cadera: [70, 70], pierna: { a: [-24, -50] }, pie: -50 },
    suelo: false,
  },
  // Balanceo de aductores, visto desde arriba: en cuatro puntos con una pierna estirada al costado; la cadera va hacia atrás con control.
  "EJ-131": {
    inicio: { ...CUADRUPEDIA_ARRIBA, pierna: { a: [3, 3] }, pie: 90 },
    final: { ...CUADRUPEDIA_ARRIBA, cadera: [68, 70], pierna: { hacia: [84, 144], doblez: "adelante" }, pie: 90 },
    suelo: false,
  },
  // Hilo de la aguja de aductores, visto desde arriba: una pierna estirada al costado; un brazo pasa por debajo del torso.
  "EJ-132": {
    inicio: { ...CUADRUPEDIA_ARRIBA, pierna: { a: [3, 3] }, pie: 90 },
    final: {
      ...CUADRUPEDIA_ARRIBA,
      pierna: { a: [3, 3] },
      pie: 90,
      brazo: { hacia: [108, 40], doblez: "adelante" },
    },
    suelo: false,
  },
  // Cosaco asistido, de frente: piernas bien abiertas; una rodilla se flexiona y la cadera baja hacia ese lado, la otra pierna queda estirada.
  "EJ-133": {
    inicio: {
      vista: "frente",
      cadera: [102, 90],
      tronco: 180,
      brazo: { a: [50, 110] },
      pierna: { hacia: [148, APOYO], doblez: "adelante" },
      pie: 90,
      piernaLejos: { hacia: [56, APOYO], doblez: "atras" },
      pieLejos: -90,
    },
    final: {
      vista: "frente",
      cadera: [124, 116],
      tronco: 176,
      brazo: { a: [50, 110] },
      pierna: { hacia: [148, APOYO], doblez: "adelante" },
      pie: 90,
      piernaLejos: { hacia: [56, APOYO], doblez: "atras" },
      pieLejos: 180,
    },
  },
  // Pectoral en la pared: una mano apoyada con el brazo estirado a la altura del hombro; el torso gira hacia el lado contrario. Posición sostenida.
  "EJ-139": {
    inicio: {
      ...PARADO,
      brazo: { a: [-90, -90] },
      brazoLejos: { a: [3, 3] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "pared", x: 47 }],
  },
  // Arcoíris sentado, de frente: piernas abiertas; un brazo dibuja un arco por encima de la cabeza y el tronco lo acompaña.
  "EJ-141": {
    inicio: {
      vista: "frente",
      cadera: [100, ACOSTADO],
      tronco: 180,
      brazo: { a: [70, 70] },
      brazoLejos: { a: [-40, -80] },
      pierna: { a: [86, 86] },
      pie: 180,
      piernaLejos: { a: [-86, -86] },
      pieLejos: 180,
    },
    final: {
      vista: "frente",
      cadera: [100, ACOSTADO],
      tronco: 196,
      cabeza: 198,
      brazo: { a: [-168, -140] },
      brazoLejos: { a: [-40, -80] },
      pierna: { a: [86, 86] },
      pie: 180,
      piernaLejos: { a: [-86, -86] },
      pieLejos: 180,
    },
    equipo: [{ tipo: "colchoneta", x: [10, 190] }],
  },
  // Inclinaciones y rotaciones suaves de cuello, de frente: la espalda larga y los hombros bajos; la cabeza se inclina despacio hacia un lado.
  "EJ-146": {
    inicio: { ...DE_FRENTE, cabeza: 180, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    final: { ...DE_FRENTE, cabeza: 160, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    encuadre: [45, -4, 110, 88],
  },
  // Trapecio superior, de frente: la oreja va despacio hacia el hombro, sin levantar el hombro contrario.
  "EJ-147": {
    inicio: { ...DE_FRENTE, cabeza: 180, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    final: { ...DE_FRENTE, cabeza: 210, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    encuadre: [45, -4, 110, 88],
  },
  // Elevador de la escápula: la cabeza gira hacia un lado y la nariz baja suave hacia la axila, con la espalda derecha.
  "EJ-148": {
    inicio: { ...PARADO, cabeza: 180, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, cabeza: 136, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [60, 0, 80, 90],
  },
  // Retracción escapular con banda, de frente: los brazos se abren juntando los omóplatos y vuelven lento.
  "EJ-155": {
    inicio: { ...DE_FRENTE, brazo: { a: [62, 62] }, brazoLejos: { a: [-62, -62] } },
    final: { ...DE_FRENTE, brazo: { a: [92, 92] }, brazoLejos: { a: [-92, -92] } },
  },
  // Retracción de mentón: parado, la cabeza va hacia atrás sin levantar el mentón. Encuadre del torso para que se note.
  "EJ-151": {
    inicio: { ...PARADO, cabeza: 158, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, cabeza: 188, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [60, 0, 80, 90],
  },
  // Ejercicios de fuerza nuevos con la figura de contorno (D117, TASK-F2-11).
  // Elevación de talones a una pierna: la punta del pie en el borde del escalón y una mano en la pared; el talón baja por debajo del escalón y sube alto.
  "EJ-163": {
    inicio: {
      cadera: [99, 58],
      tronco: 180,
      brazo: { hacia: [141, 36], doblez: "abajo" },
      pierna: { hacia: [100, 131.7], doblez: "adelante" },
      pie: 115,
      piernaLejos: { a: [8, -75] },
      pieLejos: -30,
    },
    final: {
      cadera: [101.5, 45],
      tronco: 180,
      brazo: { hacia: [141, 23], doblez: "abajo" },
      pierna: { hacia: [102.9, 118.6], doblez: "adelante" },
      pie: 40,
      piernaLejos: { a: [8, -75] },
      pieLejos: -30,
    },
    equipo: [
      { tipo: "banco", x: [104, 142], y: 130 },
      { tipo: "pared", x: 146 },
    ],
    encuadre: [0, -28, 200, 186],
  },
  // Press de hombros de pie con banda, de frente: la banda bajo los pies; de las manos a la altura de los hombros a los brazos estirados arriba.
  "EJ-164": {
    inicio: { ...DE_FRENTE, brazo: { a: [40, 175] }, brazoLejos: { a: [-40, -175] } },
    final: { ...DE_FRENTE, brazo: { a: [172, 180] }, brazoLejos: { a: [-172, -180] } },
    equipo: [{ tipo: "banda", de: [106, APOYO], a: "manos" }],
    encuadre: [0, -30, 200, 188],
  },
  // Flexiones en pica: la cadera arriba en V invertida; los codos se doblan y la cabeza baja hacia un punto delante de las manos, sin apoyarla.
  "EJ-165": {
    inicio: {
      cadera: [92, 70],
      tronco: 31.6,
      cabeza: 10,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [80, 141], doblez: "adelante" },
      pie: 50,
    },
    final: {
      cadera: [117.7, 78],
      tronco: 24.6,
      cabeza: 50,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [80, 141], doblez: "adelante" },
      pie: 50,
    },
  },
  // Dominadas negativas: de la barbilla por encima de la barra baja lento hasta colgar con los brazos estirados.
  "EJ-166": {
    inicio: {
      cadera: [96, 55],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    final: {
      cadera: [100, 103],
      tronco: 180,
      brazo: { hacia: [100, 10], doblez: "adelante" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    equipo: [{ tipo: "barraFija", en: [100, 10] }],
    encuadre: [0, -16, 200, 200],
    suelo: false,
  },
  // Paseo con una mancuerna de un lado: camina con pasos cortos, el torso derecho y la mancuerna pegada al costado.
  "EJ-167": {
    inicio: {
      cadera: [100, 76],
      tronco: 180,
      brazo: { a: [0, 0] },
      brazoLejos: { a: [12, 18] },
      pierna: { hacia: [116, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [84, 146], doblez: "adelante" },
      pieLejos: 70,
    },
    final: {
      cadera: [100, 76],
      tronco: 180,
      brazo: { a: [0, 0] },
      brazoLejos: { a: [-12, -6] },
      pierna: { hacia: [84, 146], doblez: "adelante" },
      pie: 70,
      piernaLejos: { hacia: [116, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "mancuerna", en: "manoCerca" }],
    flecha: false,
  },
  // Puntas con banda, sentado: piernas estiradas y la banda del frente al pie; la punta sube hacia la canilla.
  "EJ-168": {
    inicio: {
      cadera: [62, ACOSTADO],
      tronco: 192,
      brazo: { hacia: [44, 144], doblez: "atras" },
      pierna: { a: [90, 90] },
      pie: 135,
    },
    final: {
      cadera: [62, ACOSTADO],
      tronco: 192,
      brazo: { hacia: [44, 144], doblez: "atras" },
      pierna: { a: [90, 90] },
      pie: 200,
    },
    equipo: [{ tipo: "banda", de: [178, 128], a: "tobillo" }],
  },
  // Caminata en talones: las puntas arriba en cada paso, con el torso derecho.
  "EJ-169": {
    inicio: {
      cadera: [96, 72],
      tronco: 180,
      brazo: { a: [20, 35] },
      brazoLejos: { a: [-18, 0] },
      pierna: { hacia: [108, 145], doblez: "adelante" },
      pie: 125,
      piernaLejos: { hacia: [86, 145], doblez: "adelante" },
      pieLejos: 125,
    },
    final: {
      cadera: [106, 72],
      tronco: 180,
      brazo: { a: [-18, 0] },
      brazoLejos: { a: [20, 35] },
      pierna: { hacia: [96, 145], doblez: "adelante" },
      pie: 125,
      piernaLejos: { hacia: [118, 145], doblez: "adelante" },
      pieLejos: 125,
    },
  },
  // Puntas sentado con mancuerna: en el borde de un banco alto, los pies colgando; las puntas suben hacia las canillas.
  "EJ-170": {
    inicio: {
      cadera: [82, 98],
      tronco: 180,
      brazo: { hacia: [104, 100], doblez: "atras" },
      pierna: { a: [90, 0] },
      pie: 35,
    },
    final: {
      cadera: [82, 98],
      tronco: 180,
      brazo: { hacia: [104, 100], doblez: "atras" },
      pierna: { a: [90, 0] },
      pie: 115,
    },
    equipo: [{ tipo: "banco", x: [48, 112], y: 102 }],
  },
  // Puntas con los talones en un escalón y una mano en la pared: las puntas bajan por debajo del escalón y suben.
  "EJ-171": {
    inicio: {
      cadera: [99, 52],
      tronco: 180,
      brazo: { hacia: [141, 32], doblez: "abajo" },
      pierna: { hacia: [100, 126], doblez: "adelante" },
      pie: 40,
    },
    final: {
      cadera: [99, 52],
      tronco: 180,
      brazo: { hacia: [141, 32], doblez: "abajo" },
      pierna: { hacia: [100, 126], doblez: "adelante" },
      pie: 125,
    },
    equipo: [
      { tipo: "banco", x: [62, 104], y: 130 },
      { tipo: "pared", x: 146 },
    ],
    encuadre: [0, -28, 200, 186],
  },
  // Talones con mancuernas: parado con una mancuerna en cada mano; sube sobre las puntas y baja lento.
  "EJ-172": {
    inicio: { ...PARADO, brazo: { a: [3, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [100, 64.6],
      tronco: 180,
      brazo: { a: [3, 2] },
      pierna: { hacia: [100, 139.6], doblez: "adelante" },
      pie: 40,
    },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Tríceps por encima de la cabeza, sentado: la mancuerna baja por detrás de la cabeza con los codos arriba y sube.
  "EJ-173": {
    inicio: {
      cadera: [90, 106],
      tronco: 180,
      brazo: { a: [168, -20] },
      pierna: { hacia: [126, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [90, 106],
      tronco: 180,
      brazo: { a: [174, 178] },
      pierna: { hacia: [126, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [64, 112], y: 110 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Encogimientos con mancuernas, de frente: los brazos estirados a los costados con una mancuerna en cada mano.
  "EJ-174": {
    inicio: { ...DE_FRENTE, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Encogimientos en polea, de frente: el cable sale de la polea baja, entre los pies, hasta las manos.
  "EJ-175": {
    inicio: { ...DE_FRENTE, brazo: { a: [4, 4] }, brazoLejos: { a: [-4, -4] } },
    equipo: [{ tipo: "banda", de: [100, 146], a: "manos" }],
  },
  // Encogimientos con banda, de frente: la banda pisada bajo el pie y agarrada con los brazos estirados.
  "EJ-176": {
    inicio: { ...DE_FRENTE, brazo: { a: [4, 4] }, brazoLejos: { a: [-4, -4] } },
    equipo: [{ tipo: "banda", de: [106, 146], a: "manos" }],
  },
  // Apertura invertida en polea, de frente: de los brazos cruzados adelante a abiertos en línea con los hombros.
  "EJ-177": {
    inicio: {
      ...DE_FRENTE,
      brazo: { hacia: [94, 66], doblez: "adelante" },
      brazoLejos: { hacia: [106, 66], doblez: "atras" },
    },
    final: { ...DE_FRENTE, brazo: { a: [86, 92] }, brazoLejos: { a: [-86, -92] } },
    equipo: [{ tipo: "banda", de: [40, 30], a: "manos" }],
  },
  // Remo con codos abiertos en banco inclinado: el pecho apoyado y los codos suben hacia afuera.
  "EJ-178": {
    inicio: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { a: [0, 0] },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { hacia: { desde: "hombro", d: [-12, 16] }, doblez: "atras" },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [84, 101], a: [112, 77] },
      { tipo: "tabla", de: [112, 80], a: [112, 149] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Apertura invertida en máquina: sentado con el pecho en el respaldo; los brazos van de adelante hacia atrás.
  "EJ-179": {
    inicio: {
      cadera: [84, 106],
      tronco: 180,
      brazo: { a: [90, 90] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 106],
      tronco: 180,
      brazo: { a: [-72, -72] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [58, 104], y: 110 },
      { tipo: "tabla", de: [93, 98], a: [93, 66] },
    ],
  },
  // Remo con codos abiertos en polea: sentado con los pies apoyados; la barra llega al pecho con los codos atrás.
  "EJ-180": {
    inicio: {
      cadera: [70, 120],
      tronco: 180,
      brazo: { a: [90, 90] },
      pierna: { hacia: [132, 132], doblez: "arriba" },
      pie: 170,
    },
    final: {
      cadera: [70, 120],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [0, 8] }, doblez: "atras" },
      pierna: { hacia: [132, 132], doblez: "arriba" },
      pie: 170,
    },
    equipo: [
      { tipo: "banco", x: [44, 96], y: 124 },
      { tipo: "banda", de: [196, 76], a: "manos" },
      { tipo: "tabla", de: [138, 140], a: [138, 120] },
    ],
  },
  // Flexiones con protracción: arriba, con los brazos estirados, el pecho sube un poco más y separa los omóplatos.
  "EJ-181": {
    inicio: {
      cadera: [98.7, 114.1],
      tronco: 110.1,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
    final: {
      cadera: [98.7, 112.6],
      tronco: 110.1,
      curva: 8,
      brazo: { hacia: [140, APOYO], doblez: "atras" },
      pierna: { hacia: [28, 140], doblez: "abajo" },
      pie: 15,
    },
  },
  // Puñetazo acostado con mancuerna: boca arriba con el brazo estirado hacia el techo. El gesto del omóplato es chico: una sola figura.
  "EJ-182": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [180, 180] },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 190] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Puñetazo en polea: de espaldas a la polea, con un pie adelante y el brazo estirado al frente. Una sola figura.
  "EJ-183": {
    inicio: {
      ...PARADO,
      brazo: { a: [90, 90] },
      pierna: { hacia: [112, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [88, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "banda", de: [24, 64], a: "manos" }],
  },
  // Puñetazo con banda de pie: la banda pasa por la espalda y los brazos van estirados al frente. Una sola figura.
  "EJ-184": {
    inicio: { ...PARADO, brazo: { a: [90, 90] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "banda", de: { desde: "hombro", d: [-13, 10] }, a: "manos" }],
  },
  // Hiperextensión a 45 grados: las piernas en el banco inclinado; el tronco baja doblándose en la cadera y sube hasta la línea.
  "EJ-185": {
    inicio: {
      cadera: [100, 92],
      tronco: 60,
      cabeza: 50,
      brazo: { hacia: { desde: "hombro", d: [-6, 10] }, doblez: "abajo" },
      pierna: { a: [-45, -45] },
      pie: -45,
    },
    final: {
      cadera: [100, 92],
      tronco: 135,
      cabeza: 140,
      brazo: { hacia: { desde: "hombro", d: [-3, 14] }, doblez: "abajo" },
      pierna: { a: [-45, -45] },
      pie: -45,
    },
    equipo: [{ tipo: "tabla", de: [54, 146], a: [104, 98] }],
  },
  // Extensión lumbar en máquina: sentado, el tronco va de inclinado hacia adelante a derecho, con las manos en los muslos.
  "EJ-186": {
    inicio: {
      cadera: [84, 106],
      tronco: 140,
      cabeza: 140,
      brazo: { hacia: { desde: "cadera", d: [16, -4] }, doblez: "atras" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 106],
      tronco: 188,
      cabeza: 182,
      brazo: { hacia: { desde: "cadera", d: [16, -4] }, doblez: "atras" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "banco", x: [58, 104], y: 110 }],
  },
  // Hiperextensión inversa en banco: boca abajo con la cadera en el borde; las piernas estiradas suben hasta la línea del cuerpo.
  "EJ-187": {
    inicio: {
      cadera: [92, 99],
      tronco: 90,
      cabeza: 94,
      brazo: { hacia: [166, 106], doblez: "abajo" },
      pierna: { a: [-50, -50] },
      pie: -40,
    },
    final: {
      cadera: [92, 99],
      tronco: 90,
      cabeza: 94,
      brazo: { hacia: [166, 106], doblez: "abajo" },
      pierna: { a: [-92, -92] },
      pie: -90,
    },
    equipo: [{ tipo: "banco", x: [86, 192], y: 103 }],
  },
  // Extensión de espalda en fitball: la cadera sobre la pelota y los pies atrás; el tronco sube hasta la línea de las piernas.
  "EJ-188": {
    inicio: {
      cadera: [94, 98],
      tronco: 50,
      cabeza: 45,
      brazo: { hacia: { desde: "hombro", d: [-8, 10] }, doblez: "abajo" },
      pierna: { hacia: [32, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [94, 98],
      tronco: 128,
      cabeza: 132,
      brazo: { hacia: { desde: "hombro", d: [-3, 14] }, doblez: "abajo" },
      pierna: { hacia: [32, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "pelota", centro: [98, 126], radio: 24 }],
  },
  // Curl de muñeca con mancuernas: sentado con los antebrazos en los muslos; solo la muñeca sube la mancuerna.
  "EJ-189": {
    inicio: {
      cadera: [84, 106],
      tronco: 165,
      brazo: { hacia: { desde: "cadera", d: [44, -2] }, doblez: "abajo" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [58, 104], y: 110 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Curl de muñeca invertido: la misma posición, con las palmas hacia abajo; la muñeca levanta el dorso de la mano.
  "EJ-190": {
    inicio: {
      cadera: [84, 106],
      tronco: 165,
      brazo: { hacia: { desde: "cadera", d: [44, -2] }, doblez: "abajo" },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [58, 104], y: 110 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Curl invertido con barra: palmas hacia abajo; los codos quedan quietos y la barra sube hasta el pecho.
  "EJ-191": {
    inicio: { ...PARADO, brazo: { a: [10, 10] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [10, 140] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Curl nórdico asistido: de rodillas con los talones sujetos; el cuerpo baja recto hacia adelante.
  "EJ-192": {
    inicio: {
      cadera: [96, 106],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [10, 12] }, doblez: "abajo" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [124.2, 118.6],
      tronco: 132,
      cabeza: 130,
      brazo: { hacia: { desde: "hombro", d: [12, 6] }, doblez: "abajo" },
      pierna: { a: [-48, -90] },
      pie: -90,
    },
    equipo: [
      { tipo: "colchoneta", x: [30, 170] },
      { tipo: "tabla", de: [40, 136], a: [64, 136] },
    ],
  },
  // Curl femoral con fitball: cadera arriba y talones en la pelota; las rodillas la traen hacia la cadera.
  "EJ-193": {
    inicio: {
      cadera: [96, 118],
      tronco: -76,
      cabeza: -96,
      brazo: { a: [92, 92] },
      pierna: { hacia: [160, 116], doblez: "arriba" },
    },
    final: {
      cadera: [96, 112],
      tronco: -64,
      cabeza: -96,
      brazo: { a: [92, 92] },
      pierna: { hacia: [134, 116], doblez: "arriba" },
    },
    equipo: [{ tipo: "pelota", radio: 16 }],
  },
  // Aducción de cadera en máquina, de frente: sentado con las piernas abiertas; las piernas se cierran.
  "EJ-194": {
    inicio: {
      cadera: [100, 80],
      tronco: 180,
      vista: "frente",
      brazo: { a: [10, 10] },
      brazoLejos: { a: [-10, -10] },
      pierna: { hacia: [140, 140], doblez: "adelante" },
      piernaLejos: { hacia: [60, 140], doblez: "atras" },
      pie: 90,
      pieLejos: -90,
    },
    final: {
      cadera: [100, 80],
      tronco: 180,
      vista: "frente",
      brazo: { a: [10, 10] },
      brazoLejos: { a: [-10, -10] },
      pierna: { hacia: [106, 150], doblez: "adelante" },
      piernaLejos: { hacia: [94, 150], doblez: "atras" },
      pie: 90,
      pieLejos: -90,
    },
    equipo: [{ tipo: "banco", x: [80, 120], y: 84 }],
    suelo: false,
  },
  // Plancha de Copenhague con rodilla apoyada: de costado sobre el antebrazo y la rodilla de arriba en el banco.
  "EJ-195": {
    inicio: {
      cadera: [100, 120],
      tronco: 100,
      cabeza: 100,
      vista: "frente",
      brazo: { a: [0, 90] },
      brazoLejos: { a: [-84, -84] },
      pierna: { a: [-95, -95] },
      pie: -95,
      piernaLejos: { a: [-70, -70] },
      pieLejos: -70,
    },
    equipo: [{ tipo: "banco", x: [14, 66], y: 120 }],
  },
  // Crunch con giro: boca arriba; los hombros se despegan y un codo va hacia la rodilla contraria.
  "EJ-196": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: { desde: "hombro", d: [-14, -6] }, doblez: "arriba" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [96, ACOSTADO],
      tronco: -125,
      cabeza: -120,
      brazo: { hacia: { desde: "hombro", d: [-12, -10] }, doblez: "arriba" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Inclinación lateral con mancuerna, de frente: mancuerna en una mano; el tronco se inclina de costado.
  "EJ-197": {
    inicio: { ...DE_FRENTE, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    final: { ...DE_FRENTE, tronco: 162, brazo: { a: [16, 16] }, brazoLejos: { a: [8, 8] } },
    equipo: [{ tipo: "mancuerna", en: "manoCerca" }],
  },
  // Sentadilla en máquina Smith: como la sentadilla con barra, con la barra en su riel y los pies un poco adelante.
  "EJ-198": {
    inicio: {
      cadera: [98, 74],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [-6, 1] }, doblez: "abajo" },
      pierna: { hacia: [108, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 112],
      tronco: 162,
      cabeza: 172,
      brazo: { hacia: { desde: "hombro", d: [-6, 1] }, doblez: "abajo" },
      pierna: { hacia: [108, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [95, SUELO], a: [95, 4] },
      { tipo: "barra", en: "nuca" },
    ],
  },
  // Sentadilla hack en máquina: la espalda contra el respaldo inclinado, que baja por su riel con la cadera.
  "EJ-199": {
    inicio: {
      cadera: [92, 76],
      tronco: -166,
      cabeza: -172,
      brazo: { hacia: { desde: "hombro", d: [8, 2] }, doblez: "abajo" },
      pierna: { hacia: [112, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [100, 110],
      tronco: -166,
      cabeza: -172,
      brazo: { hacia: { desde: "hombro", d: [8, 2] }, doblez: "abajo" },
      pierna: { hacia: [112, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "tabla", de: [94, 146], a: [62, 22] }],
  },
  // Patada de glúteo en máquina: el pecho sobre la almohadilla y una pierna que va de doblada a estirada hacia atrás.
  "EJ-200": {
    inicio: {
      cadera: [92, 84],
      tronco: 125,
      cabeza: 115,
      brazo: { hacia: { desde: "hombro", d: [10, 24] }, doblez: "atras" },
      pierna: { hacia: [100, 128], doblez: "adelante" },
      pie: 20,
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [92, 84],
      tronco: 125,
      cabeza: 115,
      brazo: { hacia: { desde: "hombro", d: [10, 24] }, doblez: "atras" },
      pierna: { hacia: [30, 70], doblez: "abajo" },
      pie: -150,
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [
      { tipo: "tabla", de: [104, 92], a: [134, 72] },
      { tipo: "tabla", de: [140, 82], a: [140, SUELO] },
    ],
  },
  // Remo en máquina con apoyo en el pecho: sentado, el pecho contra la almohadilla, de brazos estirados a codos atrás.
  "EJ-201": {
    inicio: {
      cadera: [72, 118],
      tronco: 174,
      brazo: { a: [90, 90] },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [72, 118],
      tronco: 174,
      brazo: { hacia: { desde: "hombro", d: [0, 10] }, doblez: "atras" },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [46, 92], y: 124 },
      { tipo: "tabla", de: [100, 112], a: [101, 80] },
      { tipo: "tabla", de: [160, SUELO], a: [160, 50] },
      { tipo: "banda", de: [160, 76], a: "manos" },
    ],
  },
  // Dominadas asistidas en máquina: de rodillas sobre la plataforma, que empuja hacia arriba y ayuda a subir.
  "EJ-202": {
    inicio: {
      cadera: [100, 103],
      tronco: 180,
      brazo: { hacia: [100, 10], doblez: "adelante" },
      pierna: { a: [30, -80] },
      pie: -60,
    },
    final: {
      cadera: [96, 55],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [30, -80] },
      pie: -60,
    },
    equipo: [
      { tipo: "barraFija", en: [100, 10] },
      { tipo: "tabla", de: [150, SUELO], a: [150, 4] },
      { tipo: "banda", de: [150, 140], a: "tobillo" },
    ],
    encuadre: [0, -16, 200, 200],
    suelo: false,
  },
  // Caminata en cinta con inclinación: un paso largo, erguido, sobre la cinta inclinada.
  "EJ-203": {
    inicio: {
      cadera: [96, 72],
      tronco: 182,
      brazo: { a: [-20, 20] },
      brazoLejos: { a: [24, 70] },
      pierna: { hacia: [116, 144], doblez: "adelante" },
      pie: 100,
      piernaLejos: { hacia: [74, 148], doblez: "adelante" },
      pieLejos: 60,
    },
    final: {
      cadera: [96, 72],
      tronco: 182,
      brazo: { a: [24, 70] },
      brazoLejos: { a: [-20, 20] },
      pierna: { hacia: [74, 148], doblez: "adelante" },
      pie: 60,
      piernaLejos: { hacia: [116, 144], doblez: "adelante" },
      pieLejos: 100,
    },
    equipo: [
      { tipo: "tabla", de: [40, 153], a: [150, 146] },
      { tipo: "tabla", de: [152, 146], a: [160, 70] },
      { tipo: "tabla", de: [160, 72], a: [136, 74] },
    ],
  },
  // Elíptico: parado sobre los pedales, con las manos en las manijas que van y vienen con las piernas.
  "EJ-204": {
    inicio: {
      cadera: [98, 62],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [30, 22] }, doblez: "abajo" },
      brazoLejos: { hacia: { desde: "hombro", d: [18, 28] }, doblez: "abajo" },
      pierna: { hacia: [116, 132], doblez: "adelante" },
      piernaLejos: { hacia: [80, 136], doblez: "adelante" },
    },
    final: {
      cadera: [98, 62],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [18, 28] }, doblez: "abajo" },
      brazoLejos: { hacia: { desde: "hombro", d: [30, 22] }, doblez: "abajo" },
      pierna: { hacia: [80, 136], doblez: "adelante" },
      piernaLejos: { hacia: [116, 132], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [60, 146], a: [150, 146] },
      { tipo: "tabla", de: [148, 146], a: [148, 30] },
      { tipo: "tabla", de: [148, 40], a: [132, 42] },
    ],
  },
  // Remo ergómetro: de las rodillas dobladas con los brazos adelante a las piernas estiradas con la manija en el abdomen.
  "EJ-205": {
    inicio: {
      cadera: [88, 136],
      tronco: 150,
      brazo: { a: [100, 100] },
      pierna: { hacia: [138, 134], doblez: "arriba" },
      pie: 160,
    },
    final: {
      cadera: [64, 136],
      tronco: -168,
      cabeza: -176,
      brazo: { hacia: { desde: "hombro", d: [12, 20] }, doblez: "atras" },
      pierna: { hacia: [138, 134], doblez: "arriba" },
      pie: 160,
    },
    equipo: [
      { tipo: "tabla", de: [30, 146], a: [160, 146] },
      { tipo: "tabla", de: [150, 142], a: [150, 112] },
      { tipo: "banda", de: [150, 116], a: "manos" },
    ],
  },
  // Escaladora: un pie en el escalón de arriba y el otro en el de abajo, erguido y con las manos en las barandas.
  "EJ-206": {
    inicio: {
      cadera: [96, 66],
      tronco: 182,
      brazo: { hacia: { desde: "hombro", d: [30, 22] }, doblez: "abajo" },
      pierna: { hacia: [116, 122], doblez: "adelante" },
      piernaLejos: { hacia: [96, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [102, 60],
      tronco: 182,
      brazo: { hacia: { desde: "hombro", d: [28, 26] }, doblez: "abajo" },
      pierna: { hacia: [110, 128], doblez: "adelante" },
      piernaLejos: { hacia: [84, 122], doblez: "adelante" },
      pieLejos: 40,
    },
    equipo: [
      { tipo: "tabla", de: [100, 130], a: [136, 130] },
      { tipo: "tabla", de: [76, 152], a: [112, 152] },
      { tipo: "tabla", de: [146, SUELO], a: [146, 60] },
    ],
  },
  // Pájaros acostado en banco inclinado: el pecho apoyado; los brazos casi estirados suben hacia los costados.
  "EJ-207": {
    inicio: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { a: [0, 0] },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { a: [-40, -30] },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [84, 101], a: [112, 77] },
      { tipo: "tabla", de: [112, 80], a: [112, 149] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Rotación externa en polea con el codo pegado al cuerpo, de frente: el antebrazo va de cruzado frente a la panza a
  // abierto hacia afuera, con el codo quieto al costado.
  "EJ-208": {
    inicio: { ...DE_FRENTE, brazo: { a: [4, -80] }, brazoLejos: { a: [-4, -4] } },
    final: { ...DE_FRENTE, brazo: { a: [4, 70] }, brazoLejos: { a: [-4, -4] } },
    equipo: [{ tipo: "banda", de: [40, 92], a: "manos" }],
  },
  // Rotación externa en polea con el brazo a la altura del hombro, de frente: el codo arriba y quieto; la mano va de
  // abajo a arriba.
  "EJ-209": {
    inicio: { ...DE_FRENTE, brazo: { a: [90, 4] }, brazoLejos: { a: [-4, -4] } },
    final: { ...DE_FRENTE, brazo: { a: [90, 176] }, brazoLejos: { a: [-4, -4] } },
    equipo: [{ tipo: "banda", de: [160, 120], a: "manos" }],
  },
  // Rotación externa con mancuernas, de frente: los codos a la altura de los hombros; las manos van de abajo a arriba.
  "EJ-210": {
    inicio: { ...DE_FRENTE, brazo: { a: [90, 4] }, brazoLejos: { a: [-90, -4] } },
    final: { ...DE_FRENTE, brazo: { a: [90, 176] }, brazoLejos: { a: [-90, -176] } },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Rotación externa sentado con el codo en el muslo: el tronco inclinado hacia adelante; el antebrazo va de adelante a
  // arriba.
  "EJ-211": {
    inicio: {
      cadera: [82, 98],
      tronco: 140,
      brazo: { a: [20, 90] },
      pierna: { a: [90, 0] },
    },
    final: {
      cadera: [82, 98],
      tronco: 140,
      brazo: { a: [20, 170] },
      pierna: { a: [90, 0] },
    },
    equipo: [
      { tipo: "banco", x: [48, 112], y: 102 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Pallof press en polea: de pie, de costado a la polea; las manos van del pecho a los brazos estirados al frente sin
  // que el torso gire.
  "EJ-212": {
    inicio: {
      ...PARADO,
      brazo: { hacia: { desde: "hombro", d: [14, 14] }, doblez: "abajo" },
      pierna: { hacia: [112, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [88, APOYO], doblez: "adelante" },
    },
    final: {
      ...PARADO,
      brazo: { a: [90, 90] },
      pierna: { hacia: [112, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [88, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [30, SUELO], a: [30, 20] },
      { tipo: "banda", de: [30, 38], a: "manos" },
    ],
  },
  // Leñador en polea: la polea arriba; las manos bajan en diagonal desde arriba y atrás hasta adelante de la cadera.
  "EJ-213": {
    inicio: {
      ...PARADO,
      brazo: { a: [-150, -160] },
      pierna: { hacia: [114, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [86, APOYO], doblez: "adelante" },
    },
    final: {
      ...PARADO,
      brazo: { a: [25, 35] },
      pierna: { hacia: [114, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [86, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [30, SUELO], a: [30, 8] },
      { tipo: "banda", de: [30, 12], a: "manos" },
    ],
    encuadre: [0, -26, 200, 186],
  },
  // Elevaciones laterales con banda, de frente: la banda pisada bajo los pies; los brazos suben a los costados hasta la
  // altura de los hombros.
  "EJ-214": {
    inicio: { ...DE_FRENTE, brazo: { a: [4, 4] }, brazoLejos: { a: [-4, -4] } },
    final: { ...DE_FRENTE, brazo: { a: [86, 92] }, brazoLejos: { a: [-86, -92] } },
    equipo: [{ tipo: "banda", de: [100, 146], a: "manos" }],
  },
  // Elevación lateral acostado de costado, de frente: el brazo de arriba va de frente al cuerpo a apuntar al techo.
  "EJ-215": {
    inicio: {
      cadera: [112, 134],
      tronco: -90,
      cabeza: -90,
      vista: "frente",
      brazo: { a: [90, 94] },
      brazoLejos: { a: [-90, -90] },
      pierna: { a: [90, 90] },
      pie: 180,
      piernaLejos: { a: [90, 90] },
      pieLejos: 180,
    },
    final: {
      cadera: [112, 134],
      tronco: -90,
      cabeza: -90,
      vista: "frente",
      brazo: { a: [176, 176] },
      brazoLejos: { a: [-90, -90] },
      pierna: { a: [90, 90] },
      pie: 180,
      piernaLejos: { a: [90, 90] },
      pieLejos: 180,
    },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Retracción escapular en polea baja, sentado: los brazos quedan estirados hacia la polea; solo se juntan los
  // omóplatos.
  "EJ-216": {
    inicio: {
      cadera: [72, 118],
      tronco: 180,
      brazo: { a: [90, 90] },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [46, 92], y: 124 },
      { tipo: "banda", de: [170, 130], a: "manos" },
    ],
  },
  // Retracción escapular en la máquina de remo: el pecho contra la almohadilla y los brazos estirados.
  "EJ-217": {
    inicio: {
      cadera: [72, 118],
      tronco: 174,
      brazo: { a: [90, 90] },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [46, 92], y: 124 },
      { tipo: "tabla", de: [100, 112], a: [101, 80] },
      { tipo: "tabla", de: [160, SUELO], a: [160, 50] },
      { tipo: "banda", de: [160, 76], a: "manos" },
    ],
  },
  // Retracción escapular en barra baja: colgado bajo la barra con los talones en el piso y los brazos estirados.
  "EJ-218": {
    inicio: {
      cadera: [96, 126],
      tronco: -104,
      cabeza: -104,
      brazo: { a: [180, 180] },
      pierna: { a: [76, 76] },
      pie: 180,
    },
    equipo: [{ tipo: "tabla", de: [24, 66], a: [84, 66] }],
  },
  // Retracción escapular boca abajo en banco inclinado: los brazos cuelgan estirados; solo se juntan los omóplatos.
  "EJ-219": {
    inicio: {
      cadera: [70, 96],
      tronco: 130,
      cabeza: 140,
      brazo: { a: [0, 0] },
      pierna: { hacia: [14, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [84, 101], a: [112, 77] },
      { tipo: "tabla", de: [112, 80], a: [112, 149] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Elevación de rodilla de pie con banda: de espaldas al anclaje, la rodilla sube hasta que el muslo queda paralelo al piso.
  "EJ-220": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      ...PARADO,
      brazo: { a: [3, 3] },
      pierna: { a: [96, 4] },
      pie: 90,
      pieLejos: 90,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "banda", de: [30, 142], a: "tobillo" }],
  },
  // Elevación de rodilla en polea baja: la tobillera enganchada atrás, la rodilla sube hasta el muslo paralelo al piso.
  "EJ-221": {
    inicio: { ...PARADO, brazo: { a: [3, 3] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      ...PARADO,
      brazo: { a: [3, 3] },
      pierna: { a: [96, 4] },
      pie: 90,
      pieLejos: 90,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [
      { tipo: "tabla", de: [24, SUELO], a: [24, 50] },
      { tipo: "banda", de: [24, 142], a: "tobillo" },
    ],
  },
  // Marcha boca arriba: las rodillas arriba en ángulo recto; un pie baja hacia el piso y la otra rodilla se queda.
  "EJ-222": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { a: [176, 92] },
      pie: 180,
      piernaLejos: { a: [176, 92] },
      pieLejos: 180,
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 84] },
      pierna: { a: [116, 100] },
      pie: 180,
      piernaLejos: { a: [176, 92] },
      pieLejos: 180,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Elevación de rodilla sentado: en el borde del banco, la mancuerna sobre el muslo; la rodilla sube hacia el pecho.
  "EJ-223": {
    inicio: {
      cadera: [82, 98],
      tronco: 180,
      brazo: { hacia: [116, 94], doblez: "abajo" },
      pierna: { a: [90, 0] },
      pie: 90,
    },
    final: {
      cadera: [82, 98],
      tronco: 180,
      brazo: { hacia: [114, 80], doblez: "abajo" },
      pierna: { a: [116, 22] },
      pie: 110,
      piernaLejos: { a: [90, 0] },
      pieLejos: 90,
    },
    equipo: [
      { tipo: "banco", x: [48, 112], y: 102 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Curl con barra Z: de pie, los codos pegados al cuerpo; la barra sube doblando solo los codos.
  "EJ-224": {
    inicio: { ...PARADO, brazo: { a: [4, 6] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [8, 150] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Press francés con barra Z: acostado, de brazos estirados a la barra cerca de la frente, flexionando solo los codos.
  "EJ-225": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { hacia: [51, 90], doblez: "arriba" },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Aperturas de pecho en máquina: sentado con la espalda en el respaldo; los brazos van de abiertos a juntos adelante.
  "EJ-226": {
    inicio: {
      cadera: [84, 106],
      tronco: 180,
      brazo: { a: [-70, -60] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 106],
      tronco: 180,
      brazo: { a: [86, 92] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [58, 104], y: 110 },
      { tipo: "tabla", de: [77, 104], a: [77, 58] },
    ],
  },
  // Press banca en máquina Smith: acostado en el banco; la barra baja por su riel hasta cerca del pecho.
  "EJ-227": {
    inicio: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { hacia: { desde: "hombro", d: [8, -18] }, doblez: "abajo" },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 120 },
      { tipo: "tabla", de: [30, SUELO], a: [30, 20] },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Hip thrust en máquina Smith: la espalda alta en el banco y la barra sobre la cadera; la cadera sube hasta quedar en
  // línea con el tronco y los muslos.
  "EJ-228": {
    inicio: {
      cadera: [94, 140],
      tronco: -121,
      cabeza: -110,
      brazo: { hacia: { desde: "cadera", d: [0, -8] }, doblez: "arriba" },
      pierna: { hacia: [140, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [100, 116],
      tronco: -90,
      cabeza: -110,
      brazo: { hacia: { desde: "cadera", d: [0, -8] }, doblez: "arriba" },
      pierna: { hacia: [140, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [14, 62], y: 120 },
      { tipo: "tabla", de: [100, SUELO], a: [100, 40] },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Prensa a una pierna: como la prensa, con un solo pie en la plataforma; la otra pierna descansa doblada.
  "EJ-229": {
    inicio: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [150, 112], doblez: "arriba" },
      pie: -162,
      piernaLejos: { a: [130, 10] },
    },
    final: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [132, 118], doblez: "arriba" },
      pie: -162,
      piernaLejos: { a: [130, 10] },
    },
    equipo: [
      { tipo: "tabla", de: [70, 139], a: [41, 95] },
      { tipo: "tabla", de: [70, 142], a: [98, 144] },
      { tipo: "plataforma", empuje: [18, -6] },
    ],
  },
  // Elevación de talones en la prensa: las piernas casi estiradas y la punta de los pies en el borde de la plataforma;
  // solo se mueven los tobillos.
  "EJ-230": {
    inicio: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [152, 111], doblez: "arriba" },
      pie: -178,
    },
    final: {
      cadera: [82, 130],
      tronco: -146,
      cabeza: -146,
      brazo: { a: [20, 70] },
      pierna: { hacia: [152, 111], doblez: "arriba" },
      pie: -140,
    },
    equipo: [
      { tipo: "tabla", de: [70, 139], a: [41, 95] },
      { tipo: "tabla", de: [70, 142], a: [98, 144] },
      { tipo: "plataforma" },
    ],
    lupa: "pie",
  },
  // Elevación de rodillas en paralelas: sostenido con los antebrazos y la espalda en el respaldo; las rodillas suben
  // hasta que los muslos quedan paralelos al piso.
  "EJ-231": {
    inicio: {
      cadera: [100, 62],
      tronco: 180,
      brazo: { a: [2, 90] },
      pierna: { a: [4, 0] },
      pie: 60,
    },
    final: {
      cadera: [100, 62],
      tronco: 180,
      brazo: { a: [2, 90] },
      pierna: { a: [96, 2] },
      pie: 60,
    },
    equipo: [
      { tipo: "tabla", de: [93, SUELO], a: [93, 22] },
      { tipo: "tabla", de: [96, 47], a: [128, 47] },
    ],
  },
  // Fondos asistidos en máquina: las rodillas en la plataforma de ayuda y las manos en las manijas; el cuerpo baja
  // doblando los codos.
  "EJ-232": {
    inicio: {
      cadera: [100, 80],
      tronco: 170,
      brazo: { hacia: [108, 86], doblez: "atras" },
      pierna: { a: [6, -80] },
      pie: -90,
    },
    final: {
      cadera: [100, 100],
      tronco: 165,
      brazo: { hacia: [108, 86], doblez: "atras" },
      pierna: { a: [6, -80] },
      pie: -90,
    },
    equipo: [
      { tipo: "barraFija", en: [108, 86] },
      { tipo: "tabla", de: [150, SUELO], a: [150, 30] },
      { tipo: "tabla", de: [150, 86], a: [112, 86] },
    ],
  },
  // Press inclinado en máquina: sentado contra el respaldo inclinado; las manos van del pecho hacia adelante y arriba.
  "EJ-233": {
    inicio: {
      cadera: [84, 110],
      tronco: -155,
      cabeza: -165,
      brazo: { hacia: { desde: "hombro", d: [14, 4] }, doblez: "abajo" },
      pierna: { hacia: [124, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 110],
      tronco: -155,
      cabeza: -165,
      brazo: { a: [125, 125] },
      pierna: { hacia: [124, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [62, 104], y: 116 },
      { tipo: "tabla", de: [81, 114], a: [60, 70] },
    ],
  },
  // Encogimientos con barra hexagonal, de frente: parado dentro de la barra; solo suben los hombros.
  "EJ-234": {
    inicio: { ...DE_FRENTE, brazo: { a: [6, 6] }, brazoLejos: { a: [-6, -6] } },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Press inclinado con barra: acostado en el banco inclinado, de brazos estirados a la barra cerca de la parte alta del
  // pecho.
  "EJ-235": {
    inicio: {
      cadera: [104, 116],
      tronco: -125,
      cabeza: -115,
      brazo: { a: [180, 180] },
      pierna: { hacia: [142, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [104, 116],
      tronco: -125,
      cabeza: -115,
      brazo: { hacia: { desde: "hombro", d: [8, -16] }, doblez: "abajo" },
      pierna: { hacia: [142, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "tabla", de: [104, 121], a: [62, 92] },
      { tipo: "banco", x: [96, 126], y: 122 },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Aperturas con mancuernas: acostado en el banco; los brazos, apenas doblados, bajan abiertos hasta la altura del pecho.
  "EJ-236": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [180, 176] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [-75, -60] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Press declinado con barra: acostado con la cabeza más baja que la cadera y las piernas trabadas; la barra baja a la
  // parte baja del pecho.
  "EJ-237": {
    inicio: {
      cadera: [100, 106],
      tronco: -70,
      cabeza: -78,
      brazo: { a: [180, 180] },
      pierna: { a: [70, 0] },
    },
    final: {
      cadera: [100, 106],
      tronco: -70,
      cabeza: -78,
      brazo: { hacia: { desde: "hombro", d: [10, -16] }, doblez: "abajo" },
      pierna: { a: [70, 0] },
    },
    equipo: [
      { tipo: "tabla", de: [104, 111], a: [54, 129] },
      { tipo: "tabla", de: [96, SUELO], a: [96, 112] },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Pullover con mancuerna: acostado en el banco; la mancuerna va de sobre el pecho a atrás de la cabeza en un arco.
  "EJ-238": {
    inicio: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [178, 174] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 114],
      tronco: -90,
      brazo: { a: [-112, -118] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 124 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Remo en T: inclinado desde la cadera con la espalda derecha; la barra, apoyada en el piso por un extremo, sube al
  // pecho.
  "EJ-239": {
    inicio: {
      cadera: [72, 82],
      tronco: 125,
      cabeza: 140,
      brazo: { a: [0, 0] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    final: {
      cadera: [72, 82],
      tronco: 125,
      cabeza: 140,
      brazo: { hacia: { desde: "hombro", d: [-8, 20] }, doblez: "atras" },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [
      { tipo: "banda", de: [20, 148], a: "manos" },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Dominadas con agarre supino: de colgado con los brazos estirados a la barbilla por encima de la barra.
  "EJ-240": {
    inicio: {
      cadera: [100, 103],
      tronco: 180,
      brazo: { hacia: [100, 10], doblez: "adelante" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    final: {
      cadera: [96, 55],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    equipo: [{ tipo: "barraFija", en: [100, 10] }],
    encuadre: [0, -16, 200, 200],
    suelo: false,
  },
  // Peso muerto rumano con barra: bisagra de cadera con la espalda firme, las rodillas apenas flexionadas y la barra
  // pegada a las piernas.
  "EJ-241": {
    inicio: { ...PARADO, brazo: { a: [4, 4] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: {
      cadera: [72, 82],
      tronco: 115,
      brazo: { a: [-4, -4] },
      pierna: { hacia: PIES, doblez: "adelante" },
    },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Peso muerto sumo, de frente: los pies bien separados; de la cadera baja con la barra en el piso a parado.
  "EJ-242": {
    inicio: {
      ...ABIERTO,
      cadera: [98, 106],
      tronco: 180,
      brazo: { a: [4, 4] },
      brazoLejos: { a: [-4, -4] },
    },
    final: {
      ...ABIERTO,
      cadera: [98, 80],
      tronco: 180,
      brazo: { a: [4, 4] },
      brazoLejos: { a: [-4, -4] },
    },
    equipo: [{ tipo: "barra", en: "manos" }],
  },
  // Elevaciones frontales con mancuernas: de pie; los brazos estirados suben adelante hasta la altura de los hombros.
  "EJ-243": {
    inicio: { ...PARADO, brazo: { a: [4, 4] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [90, 90] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
  },
  // Press Arnold con mancuernas: sentado con respaldo; las mancuernas van de frente a los hombros, con los codos
  // adelante, a arriba de la cabeza.
  "EJ-244": {
    inicio: {
      cadera: [90, 106],
      tronco: 180,
      brazo: { a: [80, 172] },
      pierna: { hacia: [126, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [90, 106],
      tronco: 180,
      brazo: { a: [174, 178] },
      pierna: { hacia: [126, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [64, 112], y: 110 },
      { tipo: "tabla", de: [84, 106], a: [84, 58] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Curl predicador con barra Z: sentado, la parte de atrás de los brazos en el almohadón; la barra sube doblando solo
  // los codos.
  "EJ-245": {
    inicio: {
      cadera: [84, 106],
      tronco: 165,
      brazo: { a: [45, 60] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [84, 106],
      tronco: 165,
      brazo: { a: [45, 165] },
      pierna: { hacia: [122, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [58, 104], y: 110 },
      { tipo: "tabla", de: [96, 76], a: [114, 94] },
      { tipo: "tabla", de: [112, 94], a: [112, 120] },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Curl concentrado: sentado e inclinado, el codo contra el muslo; la mancuerna sube doblando solo el codo.
  "EJ-246": {
    inicio: {
      cadera: [82, 98],
      tronco: 140,
      cabeza: 150,
      brazo: { a: [2, 0] },
      pierna: { a: [90, 0] },
    },
    final: {
      cadera: [82, 98],
      tronco: 140,
      cabeza: 150,
      brazo: { a: [2, 168] },
      pierna: { a: [90, 0] },
    },
    equipo: [
      { tipo: "banco", x: [48, 112], y: 102 },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Curl inclinado con mancuernas: sentado en el banco inclinado con los brazos colgando; las mancuernas suben doblando
  // solo los codos.
  "EJ-247": {
    inicio: {
      cadera: [96, 108],
      tronco: -155,
      cabeza: -165,
      brazo: { a: [0, 0] },
      pierna: { hacia: [134, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [96, 108],
      tronco: -155,
      cabeza: -165,
      brazo: { a: [0, 150] },
      pierna: { hacia: [134, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [88, 124], y: 112 },
      { tipo: "tabla", de: [94, 112], a: [70, 62] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Extensión de tríceps en polea con barra: de pie frente a la polea alta, los codos pegados; la barra baja hasta
  // estirar los brazos.
  "EJ-248": {
    inicio: { ...PARADO, brazo: { a: [6, 90] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [6, 8] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [
      { tipo: "tabla", de: [160, SUELO], a: [160, 10] },
      { tipo: "banda", de: [160, 16], a: "manos" },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Press banca con agarre cerrado: acostado en el banco; la barra baja a la parte baja del pecho con los codos pegados.
  "EJ-249": {
    inicio: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { a: [180, 180] },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [110, 116],
      tronco: -90,
      brazo: { hacia: { desde: "hombro", d: [12, -16] }, doblez: "abajo" },
      pierna: { hacia: [150, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "banco", x: [40, 124], y: 120 },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Patada de tríceps: una rodilla y una mano en el banco, el brazo pegado al cuerpo; el antebrazo va de colgando a
  // estirado hacia atrás.
  "EJ-250": {
    inicio: {
      cadera: [80, 78],
      tronco: 95,
      cabeza: 100,
      brazo: { a: [-80, 0] },
      brazoLejos: { hacia: [128, 116], doblez: "atras" },
      pierna: { hacia: [62, APOYO], doblez: "adelante" },
      piernaLejos: { a: [4, -90] },
      pieLejos: -90,
    },
    final: {
      cadera: [80, 78],
      tronco: 95,
      cabeza: 100,
      brazo: { a: [-80, -84] },
      brazoLejos: { hacia: [128, 116], doblez: "atras" },
      pierna: { hacia: [62, APOYO], doblez: "adelante" },
      piernaLejos: { a: [4, -90] },
      pieLejos: -90,
    },
    equipo: [
      { tipo: "banco", x: [36, 140], y: 116 },
      { tipo: "mancuerna", en: "manoCerca" },
    ],
  },
  // Fondos en banco: las manos en el borde del banco detrás de la cadera; el cuerpo baja doblando los codos.
  "EJ-251": {
    inicio: {
      cadera: [88, 100],
      tronco: 180,
      brazo: { hacia: [78, 104], doblez: "atras" },
      pierna: { hacia: [142, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [88, 122],
      tronco: 180,
      brazo: { hacia: [78, 104], doblez: "atras" },
      pierna: { hacia: [142, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "banco", x: [24, 82], y: 110 }],
  },
  // Crunch abdominal: boca arriba con las rodillas dobladas; sube solo la parte alta de la espalda.
  "EJ-252": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { hacia: { desde: "hombro", d: [-14, -6] }, doblez: "arriba" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    final: {
      cadera: [96, ACOSTADO],
      tronco: -118,
      cabeza: -112,
      brazo: { hacia: { desde: "hombro", d: [-12, -10] }, doblez: "arriba" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Crunch en polea de rodillas: arrodillado frente a la polea alta con la cuerda junto a la cabeza; la espalda se
  // curva llevando los codos hacia los muslos.
  "EJ-253": {
    inicio: {
      cadera: [92, 110],
      tronco: 172,
      brazo: { hacia: { desde: "hombro", d: [8, -8] }, doblez: "abajo" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [92, 110],
      tronco: 110,
      curva: 4,
      cabeza: 100,
      brazo: { hacia: { desde: "hombro", d: [8, -8] }, doblez: "abajo" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    equipo: [
      { tipo: "tabla", de: [164, SUELO], a: [164, 10] },
      { tipo: "banda", de: [164, 16], a: "manos" },
    ],
  },
  // Rueda abdominal: de rodillas con la rueda bajo los hombros; la rueda va hacia adelante estirando el cuerpo sin que
  // se hunda la zona lumbar.
  "EJ-254": {
    inicio: {
      cadera: [86, 110],
      tronco: 120,
      brazo: { hacia: [126, 136], doblez: "atras" },
      pierna: { a: [0, -90] },
      pie: -90,
    },
    final: {
      cadera: [62, 119],
      tronco: 100,
      brazo: { hacia: [146, 136], doblez: "atras" },
      pierna: { a: [40, -90] },
      pie: -90,
    },
    equipo: [
      { tipo: "colchoneta", x: [10, 190] },
      { tipo: "barra", en: "manos" },
    ],
  },
  // Elevación de piernas acostado: boca arriba con los brazos al costado; las piernas estiradas suben hasta apuntar al
  // techo.
  "EJ-255": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [90, 90] },
      pierna: { a: [90, 90] },
      pie: 180,
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [90, 90] },
      pierna: { a: [178, 178] },
      pie: 90,
    },
    equipo: [{ tipo: "colchoneta", x: [14, 190] }],
  },
  // Press de hombros de pie con mancuernas: de los hombros a los brazos estirados arriba. De frente.
  "EJ-256": {
    inicio: { ...DE_FRENTE, brazo: { a: [40, 175] }, brazoLejos: { a: [-40, -175] } },
    final: { ...DE_FRENTE, brazo: { a: [172, 180] }, brazoLejos: { a: [-172, -180] } },
    equipo: [{ tipo: "mancuerna", en: "manos" }],
    encuadre: [0, -30, 200, 188],
  },
  // Press en el piso con mancuernas: de los brazos estirados sobre el pecho a la parte de arriba del brazo apoyada en el piso.
  "EJ-257": {
    inicio: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [180, 180] },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    final: {
      ...BOCA_ARRIBA,
      cadera: [96, ACOSTADO],
      brazo: { a: [88, 180] },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 190] },
      { tipo: "mancuerna", en: "manos" },
    ],
  },
  // Los de "Sin equipo" (D164). Remo a una mano con mochila: la otra mano en una silla; el codo sube hacia la cadera.
  "EJ-258": {
    inicio: {
      cadera: [72, 80],
      tronco: 108,
      brazo: { a: [0, 0] },
      brazoLejos: { hacia: [136, 104], doblez: "atras" },
      pierna: { hacia: [66, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [48, APOYO], doblez: "adelante" },
    },
    final: {
      cadera: [72, 80],
      tronco: 108,
      brazo: { hacia: { desde: "hombro", d: [-14, 22] }, doblez: "arriba" },
      brazoLejos: { hacia: [136, 104], doblez: "atras" },
      pierna: { hacia: [66, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [48, APOYO], doblez: "adelante" },
    },
    equipo: [
      { tipo: "banco", x: [128, 172], y: 108 },
      { tipo: "mochila", en: "manos" },
    ],
  },
  // Remo inclinado con mochila: cadera atrás y espalda recta; la mochila sube al ombligo.
  "EJ-259": {
    inicio: { cadera: [72, 80], tronco: 122, brazo: { a: [0, 0] }, pierna: { hacia: [92, APOYO], doblez: "adelante" } },
    final: {
      cadera: [72, 80],
      tronco: 122,
      brazo: { hacia: { desde: "hombro", d: [-12, 24] }, doblez: "arriba" },
      pierna: { hacia: [92, APOYO], doblez: "adelante" },
    },
    equipo: [{ tipo: "mochila", en: "manos" }],
  },
  // Curl de bíceps con mochila: los codos quietos y la mochila sube al pecho.
  "EJ-260": {
    inicio: { ...PARADO, brazo: { a: [4, 20] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, brazo: { a: [4, 135] }, pierna: { hacia: PIES, doblez: "adelante" } },
    equipo: [{ tipo: "mochila", en: "manos" }],
  },
  // Jalón boca abajo: de los brazos estirados adelante a los codos en las costillas, sin apoyar las manos.
  "EJ-261": {
    inicio: {
      cadera: [92, 143],
      tronco: 101,
      cabeza: 98,
      brazo: { a: [97, 97] },
      pierna: { a: [-88, -88] },
      pie: -90,
    },
    final: {
      cadera: [92, 143],
      tronco: 101,
      cabeza: 98,
      brazo: { a: [-104, 84] },
      pierna: { a: [-88, -88] },
      pie: -90,
    },
    equipo: [{ tipo: "colchoneta", x: [8, 194] }],
  },
  // Flexiones con los pies en una silla: el cuerpo en línea; baja el pecho cerca del piso.
  "EJ-262": {
    inicio: {
      cadera: [104, 101],
      tronco: 91,
      brazo: { hacia: [147, APOYO], doblez: "atras" },
      pierna: { hacia: [30, 100], doblez: "abajo" },
      pie: 15,
    },
    final: {
      cadera: [102, 116],
      tronco: 72,
      brazo: { hacia: [147, APOYO], doblez: "atras" },
      pierna: { hacia: [30, 100], doblez: "abajo" },
      pie: 15,
    },
    equipo: [{ tipo: "banco", x: [10, 48], y: 110 }],
  },
  // Sentadilla búlgara con mochila: el empeine de atrás en una silla; baja en vertical sobre la pierna de adelante.
  "EJ-263": {
    inicio: {
      cadera: [112, 74],
      tronco: 180,
      brazo: { hacia: { desde: "hombro", d: [12, 14] }, doblez: "abajo" },
      pierna: { hacia: [118, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [52, 102], doblez: "abajo" },
      pieLejos: -90,
    },
    final: {
      cadera: [98, 106],
      tronco: 175,
      brazo: { hacia: { desde: "hombro", d: [12, 14] }, doblez: "abajo" },
      pierna: { hacia: [126, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [52, 102], doblez: "abajo" },
      pieLejos: -90,
    },
    equipo: [
      { tipo: "banco", x: [20, 60], y: 106 },
      { tipo: "mochila", en: "espalda" },
    ],
  },
  // Sentadilla a una pierna hasta una silla: una pierna en el aire; la cadera va atrás hasta tocar el asiento.
  "EJ-264": {
    inicio: {
      ...PARADO,
      brazo: { a: [88, 88] },
      pierna: { a: [40, 30] },
      pie: 125,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
      pieLejos: 90,
    },
    final: {
      cadera: [66, 110],
      tronco: 158,
      cabeza: 170,
      brazo: { a: [88, 88] },
      pierna: { a: [86, 82] },
      pie: 172,
      piernaLejos: { hacia: PIES, doblez: "adelante" },
      pieLejos: 90,
    },
    equipo: [{ tipo: "banco", x: [22, 72], y: 116 }],
  },
  // Empuje de cadera a una pierna: los omóplatos en el borde de un sillón; la cadera sube hasta la línea de hombros y rodilla.
  "EJ-265": {
    inicio: {
      cadera: [92, 134],
      tronco: -128,
      brazo: { hacia: { desde: "hombro", d: [14, 8] }, doblez: "abajo" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
      piernaLejos: { a: [120, 120] },
      pieLejos: -150,
    },
    final: {
      cadera: [97, 109],
      tronco: -92,
      brazo: { hacia: { desde: "hombro", d: [16, -8] }, doblez: "arriba" },
      pierna: { hacia: [134, APOYO], doblez: "arriba" },
      piernaLejos: { a: [96, 96] },
      pieLejos: -175,
    },
    equipo: [{ tipo: "banco", x: [22, 66], y: 112 }],
  },
};

/** La ilustración de un ejercicio de la biblioteca, si ya tiene. Los ejercicios propios no tienen. */
export const ilustracionDe = (id: string): Ilustracion | undefined => ILUSTRACIONES[id];
