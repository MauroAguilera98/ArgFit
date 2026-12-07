// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-28 · TASK-D4-29 · DES-D4-06
// Ilustraciones propias de los ejercicios (D52): pose de inicio, pose final y equipo, por código EJ-NNN. Muestran lo mismo
// que los pasos de la ficha y ningún error común. Piloto de 10 ejercicios para el OK de Mauro (TASK-D4-06); el resto
// llega con TASK-D4-07 y TASK-D4-08. [SUPUESTO] Entran en la revisión profesional de PAR-45 junto con los textos.

import { APOYO } from "../ui/figura/esqueleto";
import type { Ilustracion } from "../ui/figura/Figura";

const PARADO = { cadera: [100, 73] as const, tronco: 180 };
const PIES: readonly [number, number] = [100, APOYO];
// Acostado boca arriba, con la cabeza a la izquierda: la cadera va a la altura que deja la espalda apoyada (figura de contorno, D101).
const ACOSTADO = 141;
const BOCA_ARRIBA = { tronco: -90, cabeza: -92 };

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
      cadera: [95, 64],
      tronco: 180,
      cabeza: 175,
      brazo: { hacia: [100, 10], doblez: "abajo" },
      pierna: { a: [8, -18] },
      pie: 60,
    },
    equipo: [{ tipo: "barraFija", en: [100, 10] }],
    encuadre: [0, -4, 200, 200],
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
      tronco: 126,
      curva: -5,
      cabeza: 150,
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
      brazo: { a: [172, 176] },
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
    },
    final: {
      cadera: [124, 88],
      tronco: 176,
      brazo: { hacia: [168, 56], doblez: "abajo" },
      pierna: { hacia: [152, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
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
  // Retracción de mentón: parado, la cabeza va hacia atrás sin levantar el mentón. Encuadre del torso para que se note.
  "EJ-151": {
    inicio: { ...PARADO, cabeza: 158, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, cabeza: 188, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [60, 0, 80, 90],
  },
};

/** La ilustración de un ejercicio de la biblioteca, si ya tiene. Los ejercicios propios no tienen. */
export const ilustracionDe = (id: string): Ilustracion | undefined => ILUSTRACIONES[id];
