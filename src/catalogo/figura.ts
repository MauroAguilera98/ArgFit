// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-40 · DES-D4-06 · DES-D1-02
// Forma de los datos de una ilustración (DES-D4-06): lo que escribe `catalogo/` (poses, equipo y marcas) y dibuja
// `ui/figura/`. Solo tipos y medidas del cuadro, sin React. Vive acá para que el catálogo no dependa de `ui/` (DES-D1-02).
//
// Ángulos en grados, absolutos: 0 = hacia abajo, 90 = hacia adelante (derecha), 180 = hacia arriba, -90 = hacia atrás.

export type Punto = readonly [number, number];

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

export type Equipo =
  | { readonly tipo: "barra"; readonly en: "manos" | "nuca" }
  | { readonly tipo: "mancuerna"; readonly en: "manos" | "manoCerca" }
  /** Una mochila cargada, colgada de las manos o puesta en la espalda (D164). */
  | { readonly tipo: "mochila"; readonly en: "manos" | "espalda" }
  | { readonly tipo: "banco"; readonly x: readonly [number, number]; readonly y: number }
  | { readonly tipo: "barraFija"; readonly en: Punto }
  | { readonly tipo: "pared"; readonly x: number }
  | { readonly tipo: "colchoneta"; readonly x: readonly [number, number] }
  /** Una banda elástica, de un punto fijo (o relativo al hombro o la cadera) a las manos o al tobillo del lado cercano. */
  | { readonly tipo: "banda"; readonly de: Objetivo; readonly a: "manos" | "tobillo" }
  /** Una tabla recta entre dos puntos: respaldo, banco inclinado o poste de una máquina. */
  | { readonly tipo: "tabla"; readonly de: Punto; readonly a: Punto }
  /** La plataforma de una prensa: acompaña la planta del pie del lado cercano. */
  | { readonly tipo: "plataforma"; readonly empuje?: Punto }
  /**
   * Una pelota de ejercicio (fitball), apoyada en el piso: centro y radio en unidades del cuadro. Sin centro, rueda bajo el
   * tobillo del lado cercano (los talones apoyados encima) y acompaña a la pierna en cada pose.
   */
  | { readonly tipo: "pelota"; readonly centro?: Punto; readonly radio: number }
  /** Un palo pegado a la espalda, de la cabeza a la cadera: acompaña la inclinación del tronco. */
  | { readonly tipo: "palo"; readonly en: "espalda" }
  /** Marca de las guías de los tests (D104): un aro fino alrededor de una parte del cuerpo; acompaña a la figura en cada pose. */
  | { readonly tipo: "aro"; readonly en: ParteMarcada; readonly radio: number }
  /** Marca de las guías de los tests (D104): un punto chico donde empieza un puntaje, con su número al lado. */
  | { readonly tipo: "puntaje"; readonly en: Punto; readonly rotulo: Punto; readonly numero: number };

export type ParteMarcada = "cabeza" | "hombro" | "espalda" | "lumbar" | "cadera" | "muslo" | "mano" | "pie";

export type Ilustracion = {
  readonly inicio: Pose;
  /** Sin final, el ejercicio es una posición sostenida: se ve una sola figura. */
  readonly final?: Pose;
  readonly equipo?: readonly Equipo[];
  /** Recorte del cuadro [x, y, ancho, alto]; por defecto 0 0 200 160. */
  readonly encuadre?: readonly [number, number, number, number];
  /** Si se dibuja la línea del piso; por defecto, sí. */
  readonly suelo?: boolean;
  /** La flecha del recorrido se calcula sola entre el inicio y el final; con `false` no se dibuja. */
  readonly flecha?: false;
  /** La zona que trabaja: un aro fino que acompaña a la figura (capa común de lectura). */
  readonly zona?: ParteMarcada;
  /** Gesto chico: un círculo aparte muestra esa parte del cuerpo al doble de tamaño (reemplaza al aro de zona). */
  readonly lupa?: ParteMarcada;
};
