// REQ-F3-01 · REQ-F3-02 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52
// Guías de los tests con las ilustraciones nuevas (DES-D4-52, D137): una WebP de 800 × 600 por guía en `./guias-nuevas/`
// (`movilidad-<zona>.webp` y `postura-<ítem>.webp`), con el inicio a la izquierda y el final a la derecha. Entran en el
// empaquetado como archivo aparte (nunca dentro del JavaScript, `?no-inline`) y el service worker las guarda con el resto, así
// que se ven sin conexión. Cuentan para PAR-72. Este módulo solo lo usan las pantallas de los tests, que cargan en su propio
// chunk (la ruta de evaluación es diferida), así que las direcciones no pesan en el JavaScript inicial (PAR-62).
// Junto a cada imagen va su recorte (mismo formato que `movimientoNuevas.ts`) y la marca de D104 en coordenadas de la imagen:
// los cuatro puntos numerados donde empieza cada puntaje (hombros e isquiotibiales de movilidad, los mismos ángulos que la
// guía de contorno de `guias.ts`) o un aro sobre lo que hay que mirar, uno por figura. Las 8 guías tienen imagen; una guía
// sin entrada acá sigue con la figura de contorno.

import type { RecorteNueva } from "./movimientoNuevas";

const ARCHIVOS = import.meta.glob<string>("./guias-nuevas/*.webp", {
  query: "?no-inline",
  import: "default",
  eager: true,
});

export type TipoGuia = "movilidad" | "postura";
/** Un punto en píxeles de la imagen de 800 × 600. */
export type PuntoImagen = readonly [x: number, y: number];

/** Un punto por puntaje: dónde empieza (`en`), dónde va su número (`rotulo`) y el número (1 a 4). */
export type PuntoPuntaje = { readonly en: PuntoImagen; readonly rotulo: PuntoImagen; readonly numero: number };

/** La marca de una figura (la de inicio o la de final). */
export type MarcaFigura =
  | {
      readonly tipo: "puntajes";
      /** El vértice del ángulo (hombro o cadera) y el radio sobre el que van los puntos. */
      readonly centro: PuntoImagen;
      readonly radio: number;
      readonly puntos: readonly PuntoPuntaje[];
    }
  | { readonly tipo: "aro"; readonly centro: PuntoImagen; readonly radio: number };

export type GuiaNueva = {
  readonly url: string;
  readonly recorte: RecorteNueva;
  readonly marca: { readonly inicio: MarcaFigura; readonly final: MarcaFigura };
};

/** Separación entre el punto y su número, en píxeles de la imagen (como `puntaje()` de `guias.ts`, a la escala de la imagen). */
export const SEPARACION_ROTULO = 28;
/** Margen mínimo del número con el borde de arriba de la ventana del recorte: si no entra, el número va a la derecha del punto. */
const MARGEN_ROTULO = 16;

/**
 * Los puntos de un puntaje medido como ángulo: punto = (cx + r·cos θ, cy − r·sin θ) con θ en grados sobre la horizontal hacia +x.
 * El número va sobre el mismo radio, un poco más afuera; si así quedaría fuera de la ventana del recorte (arriba de `techo`),
 * va a la derecha del punto, a la misma altura. Los números de `abajo` van debajo del punto: en hombros, el radio del 1 cae
 * sobre la mano de la figura y el número no se leería.
 */
export function puntosDePuntaje(
  centro: PuntoImagen,
  radio: number,
  angulos: readonly number[],
  techo: number,
  abajo: readonly number[] = [],
): PuntoPuntaje[] {
  return angulos.map((grados, i) => {
    const t = (grados * Math.PI) / 180;
    const en = (d: number): PuntoImagen => [centro[0] + d * Math.cos(t), centro[1] - d * Math.sin(t)];
    const punto = en(radio);
    const afuera = en(radio + SEPARACION_ROTULO);
    const rotulo: PuntoImagen = abajo.includes(i + 1)
      ? [punto[0], punto[1] + SEPARACION_ROTULO]
      : afuera[1] < techo + MARGEN_ROTULO
        ? [punto[0] + SEPARACION_ROTULO, punto[1]]
        : afuera;
    return { en: punto, rotulo, numero: i + 1 };
  });
}

const corrido = (p: PuntoImagen, dx: number): PuntoImagen => [p[0] + dx, p[1]];

/** Los puntajes de las dos figuras: la de final es la de inicio corrida `dx` en x. */
function puntajes(
  recorte: RecorteNueva,
  centro: PuntoImagen,
  radio: number,
  angulos: readonly number[],
  dx: number,
  abajo: readonly number[] = [],
): GuiaNueva["marca"] {
  const [, , , yl, , yr] = recorte;
  const otro = corrido(centro, dx);
  return {
    inicio: { tipo: "puntajes", centro, radio, puntos: puntosDePuntaje(centro, radio, angulos, yl, abajo) },
    final: { tipo: "puntajes", centro: otro, radio, puntos: puntosDePuntaje(otro, radio, angulos, yr, abajo) },
  };
}

const aro = (x: number, y: number, radio: number): MarcaFigura => ({ tipo: "aro", centro: [x, y], radio });

type Medida = { recorte: RecorteNueva; marca: GuiaNueva["marca"] };

const HOMBROS: RecorteNueva = [252, 528, 132, 36, 492, 36, 438];
const ISQUIOTIBIALES: RecorteNueva = [380, 245, 17, 170, 399, 170, 400];

/** Recorte y marca de cada guía con imagen, medidos sobre cada imagen. Clave: `<tipo>:<zona o ítem>`. */
export const MEDIDAS_GUIAS: Readonly<Record<string, Medida>> = {
  // Brazo estirado al frente (90°) y arriba contra la pared: puntos en 90°, 120°, 150° y 170° de elevación. El 1 cae sobre la
  // mano de la figura de inicio: su número va debajo.
  "movilidad:hombros": { recorte: HOMBROS, marca: puntajes(HOMBROS, [178, 205], 150, [0, 30, 60, 80], 360, [1]) },
  // Pierna estirada que sube: puntos en 45°, 60°, 70° y 80°.
  "movilidad:isquiotibiales": {
    recorte: ISQUIOTIBIALES,
    marca: puntajes(ISQUIOTIBIALES, [205, 372], 150, [45, 60, 70, 80], 382),
  },
  // El giro del tronco: aro sobre el pecho.
  "movilidad:toracica": {
    recorte: [361, 492, 25, 72, 415, 72, 401],
    marca: { inicio: aro(200, 235, 75), final: aro(590, 235, 75) },
  },
  // El pie que va hacia afuera con la rodilla quieta.
  "movilidad:cadera": {
    recorte: [281, 510, 64, 54, 464, 54, 399],
    marca: { inicio: aro(257, 515, 32), final: aro(702, 498, 34) },
  },
  // La nuca contra la pared: el aro va sobre el hueco entre la nuca y la pared (al final, donde se apoya), no sobre la cabeza
  // entera (pedido de Mauro, 2026-12-11).
  "postura:cabeza": {
    recorte: [155, 280, 156, 37, 503, 37, 407],
    marca: { inicio: aro(222, 110, 24), final: aro(551, 105, 24) },
  },
  // El hombro contra la pared: al inicio la espalda alta y los hombros se separan de la pared y la cabeza se adelanta; al final
  // apoyan. El aro va sobre el hueco entre el hombro y la pared. La figura de inicio llega a x = 299: la ventana mide 160.
  "postura:hombros": {
    recorte: [160, 280, 147, 37, 514, 37, 404],
    marca: { inicio: aro(200, 196, 26), final: aro(558, 201, 26) },
  },
  // El pie de adelante, con el talón apoyado mientras la rodilla va a la pared.
  "movilidad:tobillos": {
    recorte: [255, 532, 87, 37, 461, 37, 402],
    marca: { inicio: aro(270, 528, 36), final: aro(628, 528, 36) },
  },
  // La zona lumbar contra la pared y, al final, la mano plana en el hueco.
  "postura:lumbar": {
    recorte: [173, 330, 161, 20, 455, 20, 397],
    marca: { inicio: aro(222, 290, 34), final: aro(500, 295, 38) },
  },
};

/** Archivos con un nombre neutro: el service worker los pide por la red al instalarse y una dirección no nombra una zona de
 * salud (TST-F1-030). `postura-espalda.webp` es la guía de la zona lumbar. */
const ITEM_DEL_ARCHIVO: Readonly<Record<string, string>> = { espalda: "lumbar" };

/** Dirección empaquetada de la imagen de cada guía, por clave `<tipo>:<zona o ítem>`. */
export const URLS_GUIAS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ARCHIVOS).flatMap(([ruta, url]) => {
    const m = ruta.match(/\/(movilidad|postura)-([a-z]+)\.webp$/);
    return m === null ? [] : [[`${m[1]}:${ITEM_DEL_ARCHIVO[m[2] ?? ""] ?? m[2]}`, url]];
  }),
);

/** La clave de la guía de una medición: la de movilidad trae el lado ("hombros_izq") y se usa la zona, como `guiaDe`. */
export const claveGuia = (tipo: TipoGuia, clave: string) =>
  `${tipo}:${tipo === "movilidad" ? (clave.split("_")[0] ?? "") : clave}`;

/** La guía con imagen nueva de una medición, o `undefined` si esa guía sigue con la figura de contorno. */
export function guiaNuevaDe(tipo: TipoGuia, clave: string): GuiaNueva | undefined {
  const k = claveGuia(tipo, clave);
  const url = URLS_GUIAS[k];
  const medida = MEDIDAS_GUIAS[k];
  return url === undefined || medida === undefined ? undefined : { url, ...medida };
}
