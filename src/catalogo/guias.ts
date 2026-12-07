// REQ-F3-01 · REQ-F3-02 · TST-F3-001 · TST-F3-004 · TASK-D4-10 · TASK-D4-33 · TASK-D4-37 · DES-D4-06
// Imágenes guía de los tests (DES-D4-06): la misma figura de contorno de las ilustraciones, una por zona del test de
// movilidad (sirve para los dos lados) y una por ítem del chequeo de postura. Donde el puntaje se lee como un ángulo que
// se ve de costado, un punto con su número señala dónde empieza cada puntaje; en las demás, un aro fino rodea lo que hay que mirar (D104) (los cortes de `src/data/tests.ts`).

import { APOYO, type Pose, type Punto } from "../ui/figura/esqueleto";
import type { Ilustracion, ParteMarcada } from "../ui/figura/Figura";

const ACOSTADO = 141;

/** El punto donde empieza un puntaje: sobre el radio que sale de `centro` con esa elevación (grados sobre la horizontal). */
const puntaje = (centro: Punto, grados: number, radio: number, numero: number) => {
  const r = (grados * Math.PI) / 180;
  const en = (d: number): Punto => [centro[0] + d * Math.cos(r), centro[1] - d * Math.sin(r)];
  return { tipo: "puntaje", en: en(radio), rotulo: en(radio + 9), numero } as const;
};
const aro = (en: ParteMarcada, radio: number) => ({ tipo: "aro", en, radio }) as const;

// Parado con la espalda y la cadera contra la pared.
const PARED_X = 60;
const CONTRA_LA_PARED = {
  cadera: [72, 73],
  tronco: 180,
  brazo: { a: [2, 2] },
  pierna: { hacia: [74, APOYO], doblez: "adelante" },
} as const satisfies Pose;
const HOMBRO_PARED: Punto = [72, 29];

// Sentado al borde de una silla, con la espalda derecha y los pies apoyados.
const SENTADO = {
  cadera: [90, 97],
  tronco: 180,
  pierna: { hacia: [122, APOYO], doblez: "adelante" },
} as const;
const SILLA = { tipo: "banco", x: [44, 98], y: 106 } as const;

const CADERA_ACOSTADO: Punto = [96, ACOSTADO];

export const GUIAS_MOVILIDAD: Readonly<Record<string, Ilustracion>> = {
  // El brazo sube estirado por delante hasta tocar la pared; marcas en 90°, 120°, 150° y 170°.
  hombros: {
    inicio: { ...CONTRA_LA_PARED, brazo: { a: [90, 90] }, brazoLejos: { a: [2, 2] } },
    final: { ...CONTRA_LA_PARED, brazo: { a: [172, 172] }, brazoLejos: { a: [2, 2] } },
    equipo: [
      { tipo: "pared", x: PARED_X },
      ...[0, 30, 60, 80].map((sobreElFrente, i) => puntaje(HOMBRO_PARED, sobreElFrente, 55, i + 1)),
    ],
    encuadre: [0, -40, 200, 200],
  },
  // Sentado con las manos en los hombros, sosteniendo el palo: el giro del tronco no se ve de costado, se muestra la posición.
  toracica: {
    inicio: { ...SENTADO, brazo: { hacia: { desde: "hombro", d: [6, -3] }, doblez: "adelante" } },
    equipo: [SILLA, aro("hombro", 17)],
  },
  // Sentado al borde de la silla con las manos apoyadas: el pie va hacia afuera con la rodilla quieta (se muestra la posición).
  cadera: {
    inicio: { ...SENTADO, brazo: { a: [-10, 20] } },
    equipo: [SILLA, aro("pie", 9)],
  },
  // Boca arriba, una pierna sube estirada y la otra no se despega del piso; marcas en 45°, 60°, 70° y 80°.
  isquiotibiales: {
    inicio: {
      tronco: -90,
      cabeza: -92,
      cadera: CADERA_ACOSTADO,
      brazo: { a: [88, 84] },
      piernaLejos: { a: [88, 88] },
      pierna: { a: [100, 100] },
      pie: 180,
      pieLejos: 180,
    },
    final: {
      tronco: -90,
      cabeza: -92,
      cadera: CADERA_ACOSTADO,
      brazo: { a: [88, 84] },
      piernaLejos: { a: [88, 88] },
      pierna: { a: [160, 160] },
      pie: -110,
      pieLejos: 180,
    },
    equipo: [
      { tipo: "colchoneta", x: [14, 190] },
      ...[45, 60, 70, 80].map((elevacion, i) => puntaje(CADERA_ACOSTADO, elevacion, 88, i + 1)),
    ],
  },
  // Un pie adelante; la rodilla va hacia la pared y el talón sigue apoyado.
  tobillos: {
    inicio: {
      cadera: [128, 78],
      tronco: 180,
      brazo: { hacia: [168, 46], doblez: "abajo" },
      pierna: { hacia: [152, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pie: 90,
      pieLejos: 90,
    },
    // La rodilla llega a tocar la pared con el talón apoyado.
    final: {
      cadera: [136, 96],
      tronco: 176,
      brazo: { hacia: [168, 60], doblez: "abajo" },
      pierna: { hacia: [152, APOYO], doblez: "adelante" },
      piernaLejos: { hacia: [100, APOYO], doblez: "adelante" },
      pie: 90,
      pieLejos: 90,
    },
    // La cinta en el piso, de la punta del pie a la pared: es la distancia que se mide.
    equipo: [{ tipo: "pared", x: 174 }, { tipo: "tabla", de: [165, 150], a: [172, 150] }, aro("pie", 9)],
  },
};

const PARED = { tipo: "pared", x: PARED_X } as const;
// Con la nuca apoyada, la cabeza queda apenas más atrás que el tronco.
const NUCA_EN_LA_PARED = 190;
const TORSO: readonly [number, number, number, number] = [20, -2, 130, 104];

export const GUIAS_POSTURA: Readonly<Record<string, Ilustracion>> = {
  // De la cabeza adelantada a la nuca en la pared, sin levantar el mentón.
  cabeza: {
    inicio: { ...CONTRA_LA_PARED, cabeza: 154 },
    final: { ...CONTRA_LA_PARED, cabeza: NUCA_EN_LA_PARED },
    equipo: [PARED, aro("cabeza", 12.5)],
    encuadre: TORSO,
  },
  // De los hombros caídos hacia adelante a los dos hombros apoyados en la pared.
  hombros: {
    inicio: { ...CONTRA_LA_PARED, tronco: 175, curva: 2, cabeza: 164, brazo: { a: [14, 10] } },
    final: { ...CONTRA_LA_PARED, cabeza: NUCA_EN_LA_PARED },
    equipo: [PARED, aro("hombro", 13)],
    encuadre: TORSO,
  },
  // Una mano plana entre la zona lumbar y la pared.
  lumbar: {
    inicio: {
      ...CONTRA_LA_PARED,
      cabeza: NUCA_EN_LA_PARED,
      brazo: { a: [2, 2] },
      brazoLejos: { hacia: [65, 61], doblez: "adelante" },
    },
    equipo: [PARED, aro("lumbar", 12)],
    encuadre: TORSO,
  },
  // De la pelvis volcada (la cola hacia afuera y la cintura arqueada) a la pelvis pareja.
  pelvis: {
    inicio: { ...CONTRA_LA_PARED, cadera: [76, 73], tronco: 186, curva: -5, cabeza: NUCA_EN_LA_PARED },
    final: { ...CONTRA_LA_PARED, cabeza: NUCA_EN_LA_PARED },
    equipo: [PARED, aro("cadera", 14)],
    encuadre: [20, 16, 130, 104],
  },
};

/** Qué mira cada ítem del chequeo de postura y qué se busca ver (pedido de Mauro, 2026-12-07). */
export const OBJETIVOS_POSTURA: Readonly<Record<string, { mide: string; buscas: string }>> = {
  cabeza: {
    mide: "Si la cabeza queda adelantada respecto de los hombros.",
    buscas:
      "Con los talones, la cola y la espalda en la pared, la nuca llega a tocarla mirando al frente, sin levantar el mentón.",
  },
  hombros: {
    mide: "Si los hombros quedan caídos hacia adelante.",
    buscas: "Los dos hombros apoyan en la pared sin empujarlos y sin arquear la espalda.",
  },
  lumbar: {
    mide: "Cuánta curva hace la zona lumbar.",
    buscas: "Entre la zona lumbar y la pared entra una mano plana, justa: ni queda lugar de sobra ni cuesta pasarla.",
  },
  pelvis: {
    mide: "Si la pelvis queda volcada hacia adelante o hacia atrás.",
    buscas: "La cintura queda pareja, como en la segunda figura: sin sacar la cola ni esconderla.",
  },
};

/** La imagen guía de una medición: la clave de movilidad trae el lado ("hombros_izq"), la de postura no. */
export function guiaDe(tipo: "movilidad" | "postura", clave: string): Ilustracion | undefined {
  return tipo === "movilidad" ? GUIAS_MOVILIDAD[clave.split("_")[0] ?? ""] : GUIAS_POSTURA[clave];
}

/** Si la guía trae una marca por puntaje (hombros e isquiotibiales del test de movilidad), para avisarlo debajo del dibujo. */
export const tieneMarcas = (tipo: "movilidad" | "postura", clave: string) =>
  tipo === "movilidad" && (guiaDe(tipo, clave)?.equipo ?? []).some((e) => e.tipo === "puntaje");

/** Qué mide el ítem y qué se busca ver; solo el chequeo de postura lo trae. */
export const objetivoDe = (tipo: "movilidad" | "postura", clave: string) =>
  tipo === "postura" ? OBJETIVOS_POSTURA[clave] : undefined;
