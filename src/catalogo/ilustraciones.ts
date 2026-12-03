// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · DES-D4-06
// Ilustraciones propias de los ejercicios (D52): pose de inicio, pose final y equipo, por código EJ-NNN. Muestran lo mismo
// que los pasos de la ficha y ningún error común. Piloto de 10 ejercicios para el OK de Mauro (TASK-D4-06); el resto
// llega con TASK-D4-07 y TASK-D4-08. [SUPUESTO] Entran en la revisión profesional de PAR-45 junto con los textos.

import { APOYO } from "../ui/figura/esqueleto";
import type { Ilustracion } from "../ui/figura/Figura";

const PARADO = { cadera: [100, 73] as const, tronco: 180 };
const PIES: readonly [number, number] = [100, APOYO];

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
  // Retracción de mentón: parado, la cabeza va hacia atrás sin levantar el mentón. Encuadre del torso para que se note.
  "EJ-151": {
    inicio: { ...PARADO, cabeza: 158, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    final: { ...PARADO, cabeza: 188, brazo: { a: [2, 2] }, pierna: { hacia: PIES, doblez: "adelante" } },
    encuadre: [60, 0, 80, 90],
  },
};

/** La ilustración de un ejercicio de la biblioteca, si ya tiene. Los ejercicios propios no tienen. */
export const ilustracionDe = (id: string): Ilustracion | undefined => ILUSTRACIONES[id];
