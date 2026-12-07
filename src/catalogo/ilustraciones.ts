// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-28 · DES-D4-06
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
  // Retracción de mentón: parado, la cabeza va hacia atrás sin levantar el mentón. Encuadre del torso para que se note.
  "EJ-151": {
    inicio: { ...PARADO, cabeza: 158, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, cabeza: 188, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [60, 0, 80, 90],
  },
};

/** La ilustración de un ejercicio de la biblioteca, si ya tiene. Los ejercicios propios no tienen. */
export const ilustracionDe = (id: string): Ilustracion | undefined => ILUSTRACIONES[id];
