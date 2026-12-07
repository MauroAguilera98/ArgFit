// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-40 · DES-D4-06
// Esqueleto de la figura (DES-D4-06): vista de costado, mirando a la derecha, en un cuadro de 200 de ancho con el piso en
// y = 152. Cada segmento tiene un largo fijo; una pose da la cadera, el ángulo del tronco y cómo va cada brazo y pierna:
// por ángulos o hacia un punto (cinemática inversa de dos segmentos). Funciones puras, sin React.
//
// Ángulos en grados, absolutos: 0 = hacia abajo, 90 = hacia adelante (derecha), 180 = hacia arriba, -90 = hacia atrás.

export type Punto = readonly [number, number];

export const LARGOS = {
  tronco: 44,
  cuello: 6,
  cabeza: 8, // radio
  brazo: 25,
  antebrazo: 24,
  muslo: 38,
  canilla: 37,
  pie: 11,
} as const;

/** Grosor del trazo de los segmentos; la mitad es lo que un segmento "apoya" sobre el piso. */
export const GROSOR = 8;
export const SUELO = 152;
/** Altura del centro de un segmento apoyado en el piso. */
export const APOYO = SUELO - GROSOR / 2;

/** Hacia dónde se dobla la articulación del medio (codo o rodilla) cuando la extremidad va hacia un punto. */
export type Doblez = "adelante" | "atras" | "arriba" | "abajo";

/** Un punto fijo del cuadro, o uno relativo al hombro o a la cadera de la misma pose. */
export type Objetivo = Punto | { readonly desde: "hombro" | "cadera"; readonly d: Punto };

export type Extremidad =
  | { readonly a: readonly [number, number] }
  | { readonly hacia: Objetivo; readonly doblez: Doblez };

export type Pose = {
  readonly cadera: Punto;
  readonly tronco: number;
  /** Curva de la espalda: positivo la redondea hacia atrás, negativo la arquea. En unidades del cuadro. */
  readonly curva?: number;
  /** Dirección del cuello y la cabeza; por defecto, la del tronco. */
  readonly cabeza?: number;
  readonly brazo: Extremidad;
  /** El brazo del lado lejano; por defecto, igual al cercano. */
  readonly brazoLejos?: Extremidad;
  readonly pierna: Extremidad;
  readonly piernaLejos?: Extremidad;
  /** Ángulo del pie; por defecto 90 (apoyado, hacia adelante). */
  readonly pie?: number;
  readonly pieLejos?: number;
  /** Vista de frente (DES-D4-06): hombros y caderas con ancho; `brazo` y `pierna` son los de la derecha del dibujo. */
  readonly vista?: "frente";
};

export type Miembro = { readonly raiz: Punto; readonly medio: Punto; readonly punta: Punto; readonly extremo: Punto };

export type Puntos = {
  readonly cadera: Punto;
  readonly hombro: Punto;
  /** Punto de control de la curva de la espalda (igual al medio del tronco si no hay curva). */
  readonly control: Punto;
  readonly cuello: Punto;
  readonly cabeza: Punto;
  /** Ojo: marca hacia dónde mira la cabeza. */
  readonly ojo: Punto;
  readonly brazo: Miembro;
  readonly brazoLejos: Miembro;
  readonly pierna: Miembro;
  readonly piernaLejos: Miembro;
};

const rad = (g: number) => (g * Math.PI) / 180;
export const dir = (g: number): Punto => [Math.sin(rad(g)), Math.cos(rad(g))];
const mas = (p: Punto, d: Punto, l = 1): Punto => [p[0] + d[0] * l, p[1] + d[1] * l];
const distancia = (a: Punto, b: Punto) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Ángulo (en la convención de arriba) de la dirección de a hacia b. */
const anguloHacia = (a: Punto, b: Punto) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

/**
 * Cinemática inversa de dos segmentos: la articulación del medio para ir de `raiz` hacia `objetivo`. Si el objetivo queda
 * más lejos de lo que alcanza, la extremidad se estira hacia él; si queda demasiado cerca, se dobla al máximo.
 */
export function articulacion(raiz: Punto, objetivo: Punto, l1: number, l2: number, doblez: Doblez): Punto {
  const d = Math.min(Math.max(distancia(raiz, objetivo), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.001);
  const base = anguloHacia(raiz, objetivo);
  const alfa = (Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * 180) / Math.PI;
  const a = mas(raiz, dir(base + alfa), l1);
  const b = mas(raiz, dir(base - alfa), l1);
  const elegir = { adelante: a[0] >= b[0], atras: a[0] <= b[0], arriba: a[1] <= b[1], abajo: a[1] >= b[1] }[doblez];
  return elegir ? a : b;
}

function resolverObjetivo(o: Objetivo, hombro: Punto, cadera: Punto): Punto {
  if ("desde" in o) return mas(o.desde === "hombro" ? hombro : cadera, o.d);
  return o;
}

function miembro(
  raiz: Punto,
  e: Extremidad,
  l1: number,
  l2: number,
  hombro: Punto,
  cadera: Punto,
  anguloExtremo: number,
  lExtremo: number,
): Miembro {
  let medio: Punto;
  let punta: Punto;
  if ("a" in e) {
    medio = mas(raiz, dir(e.a[0]), l1);
    punta = mas(medio, dir(e.a[1]), l2);
  } else {
    const objetivo = resolverObjetivo(e.hacia, hombro, cadera);
    medio = articulacion(raiz, objetivo, l1, l2, e.doblez);
    punta = mas(medio, dir(anguloHacia(medio, objetivo)), l2);
  }
  return { raiz, medio, punta, extremo: mas(punta, dir(anguloExtremo), lExtremo) };
}

/** Medio ancho de hombros y de caderas en la vista de frente. */
export const ANCHO_FRENTE = { hombros: 13, caderas: 7 } as const;

export function puntosDe(p: Pose): Puntos {
  const cadera = p.cadera;
  const dTronco = dir(p.tronco);
  const hombro = mas(cadera, dTronco, LARGOS.tronco);
  // La normal "hacia atrás" del tronco: el vector del tronco girado 90° hacia la espalda.
  const atras: Punto = [dTronco[1], -dTronco[0]];
  const centro = mas(cadera, dTronco, LARGOS.tronco / 2);
  // Una curva cuadrática se aleja de la recta la mitad de lo que se aleja su control: por eso el doble.
  const control = mas(centro, atras, (p.curva ?? 0) * 2);
  const aCabeza = p.cabeza ?? p.tronco;
  const cuello = mas(hombro, dir(aCabeza), LARGOS.cuello);
  const cabeza = mas(cuello, dir(aCabeza), LARGOS.cabeza);
  const ojo = mas(mas(cabeza, dir(aCabeza - 90), 4), dir(aCabeza), 1.5);
  // De frente, los brazos salen de los dos hombros y las piernas de los dos lados de la cadera.
  const deFrente = p.vista === "frente";
  const alLado: Punto = [-dTronco[1], dTronco[0]];
  const raiz = (centro0: Punto, ancho: number, signo: 1 | -1): Punto =>
    deFrente ? mas(centro0, alLado, ancho * signo) : centro0;
  const brazo = miembro(
    raiz(hombro, ANCHO_FRENTE.hombros, 1),
    p.brazo,
    LARGOS.brazo,
    LARGOS.antebrazo,
    hombro,
    cadera,
    0,
    0,
  );
  const brazoLejos = miembro(
    raiz(hombro, ANCHO_FRENTE.hombros, -1),
    p.brazoLejos ?? p.brazo,
    LARGOS.brazo,
    LARGOS.antebrazo,
    hombro,
    cadera,
    0,
    0,
  );
  const pierna = miembro(
    raiz(cadera, ANCHO_FRENTE.caderas, 1),
    p.pierna,
    LARGOS.muslo,
    LARGOS.canilla,
    hombro,
    cadera,
    p.pie ?? 90,
    LARGOS.pie,
  );
  const piernaLejos = miembro(
    raiz(cadera, ANCHO_FRENTE.caderas, -1),
    p.piernaLejos ?? p.pierna,
    LARGOS.muslo,
    LARGOS.canilla,
    hombro,
    cadera,
    p.pieLejos ?? p.pie ?? 90,
    LARGOS.pie,
  );
  return { cadera, hombro, control, cuello, cabeza, ojo, brazo, brazoLejos, pierna, piernaLejos };
}

/** Todos los puntos de la figura, para controlar que entra en el cuadro. */
export function todosLosPuntos(ps: Puntos): Punto[] {
  const m = (x: Miembro) => [x.raiz, x.medio, x.punta, x.extremo];
  return [
    ps.cadera,
    ps.hombro,
    ps.cuello,
    ps.cabeza,
    ...m(ps.brazo),
    ...m(ps.brazoLejos),
    ...m(ps.pierna),
    ...m(ps.piernaLejos),
  ];
}
