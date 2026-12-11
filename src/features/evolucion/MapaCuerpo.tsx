// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras y en la tabla, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): cuando la figura entra en pantalla, cada zona pintada se llena de
// abajo hacia arriba, primero la de más series (`data-orden`). Pedidos de Mauro: la figura es un hombre musculoso
// como en sus dos imágenes de referencia, con cada músculo dibujado y sin color hasta que tiene series; la espalda va
// dividida en trapecio, espalda alta, dorsales y lumbares, y el core en abdominales y oblicuos, cada zona con sus
// propias series.
import { useRef } from "react";
import {
  GRUPOS_CUERPO,
  type GrupoCuerpo,
  nivelesCuerpo,
  nivelesZonas,
  type SeriesDeGrupo,
  textoSeries,
} from "../../domain/evolucion";
import { grupoDeZona, ZONAS_CUERPO, type ZonaCuerpo } from "../../domain/gruposMusculares";
import { useALaVista } from "../../ui/useALaVista";

type Punto = readonly [number, number];

/** Puntos escritos de corrido, `[x1, y1, x2, y2, ...]`. */
const pares = (numeros: readonly number[]): Punto[] =>
  Array.from({ length: numeros.length / 2 }, (_, i): Punto => [numeros[2 * i] ?? 0, numeros[2 * i + 1] ?? 0]);

/** Un decimal alcanza para el trazo. */
const num = (v: number): string => String(Math.round(v * 10) / 10);

/** Curva cerrada y suave que pasa por todos los puntos (Catmull-Rom escrita como Bézier cúbicas). */
export const curva = (puntos: readonly Punto[]): string => {
  const p = (i: number) => puntos[(i + puntos.length) % puntos.length] as Punto;
  const tramos = puntos.map((_, i) => {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)] as const;
    const control = (k: 0 | 1) => [b[k] + (c[k] - a[k]) / 6, c[k] - (d[k] - b[k]) / 6] as const;
    const [x1, x2] = control(0);
    const [y1, y2] = control(1);
    return `C${num(x1)} ${num(y1)} ${num(x2)} ${num(y2)} ${num(c[0])} ${num(c[1])}`;
  });
  const [x, y] = p(0);
  return `M${num(x)} ${num(y)}${tramos.join("")}Z`;
};

/** Una forma simétrica: la mitad derecha (`[dx, y]` desde el eje, de arriba hacia abajo) y su espejo. */
const entera = (cx: number, mitad: readonly Punto[]): string => {
  const derecha = mitad.map(([dx, y]): Punto => [cx + dx, y]);
  const izquierda = mitad.slice(1, -1).map(([dx, y]): Punto => [cx - dx, y]);
  return curva([...derecha, ...izquierda.reverse()]);
};

/** Las dos mitades de una zona, una a cada lado del eje `cx`. */
const par = (cx: number, puntos: readonly Punto[]): string =>
  [1, -1].map((lado) => curva(puntos.map(([dx, y]): Punto => [cx + lado * dx, y]))).join("");

const FRENTE = 64;
const ESPALDAS = 196;
export const ANCHO_MAPA = 260;
export const ALTO_MAPA = 254;

/**
 * Contorno de un hombre musculoso, la mitad derecha, siguiendo las dos imágenes de referencia de Mauro: cabeza,
 * hombros anchos, cintura angosta, brazos un poco abiertos con la mano y pies.
 */
const CONTORNO = pares([
  0, 4, 6.5, 5.3, 10.8, 10.1, 12.4, 16.8, 13.1, 21.3, 12.6, 26.7, 10.8, 31.7, 9.5, 36.4, 9.7, 40.2, 14.2, 43.2, 22.3,
  47.2, 30.8, 50.7, 35.4, 55, 38.1, 61.4, 39.2, 68.8, 39.6, 76.9, 40.8, 86.4, 43.5, 95.8, 45.9, 105.2, 47.5, 116.1,
  49.4, 125.2, 54, 128.9, 58.3, 133.1, 59.7, 135.6, 56.7, 137.1, 55.6, 139, 56.4, 145.1, 55.4, 150.1, 52.9, 151.8, 49.4,
  151.4, 46.3, 149.5, 44, 144.4, 42.4, 137.7, 40.5, 131.6, 39.4, 126.2, 36.7, 117.4, 32.9, 108.6, 29.7, 101.9, 27.5,
  94.5, 25.1, 86.6, 23.5, 85, 21.6, 91.8, 20.7, 99.2, 21.6, 108, 23.2, 118.8, 25.4, 129.6, 26.9, 140.4, 27.4, 150.5,
  26.9, 160.6, 25.4, 170.1, 23.9, 178.8, 24.4, 188.3, 26.2, 198.4, 25.8, 207.9, 24, 218, 22.4, 226.8, 23, 234.9, 26.5,
  241.3, 30, 245.7, 28.1, 248.9, 20.2, 249, 14.6, 247.5, 11.6, 241.6, 11.6, 232.2, 10.8, 220, 8.6, 209.2, 7.8, 199.8,
  8.4, 191.7, 6.8, 182.2, 5.1, 171.4, 3.5, 160.6, 1.9, 152.5, 0, 149.1,
]);

/** Deltoides de frente. */
const HOMBRO = pares([
  18.9, 51.2, 27.7, 49.1, 34.8, 52.6, 37.5, 60.7, 38.1, 69.9, 36.5, 76.1, 34.6, 77.4, 32.9, 70.8, 29.2, 63.7, 24.3,
  57.2,
]);

/** Deltoides de espaldas. */
const HOMBRO_ATRAS = pares([
  26.5, 51, 33.5, 52.6, 37.5, 59.6, 38.6, 67.5, 37.5, 75.3, 35.6, 77.2, 33.2, 71, 29.2, 63.7, 23.2, 56.4,
]);

/** Trapecio de frente: la parte que se ve entre el cuello y el hombro. */
const TRAPECIO_FRENTE = pares([10.3, 40.5, 14.6, 43.2, 23, 47.2, 26.5, 48.8, 18.9, 49.6, 13, 46.1, 10.8, 43.4]);

/** Pectoral. */
const PECTORAL = pares([
  1.4, 54.2, 10.8, 52.1, 20.2, 52.9, 25.4, 57.3, 27.5, 63.1, 26.7, 67.7, 23.8, 74.2, 18.6, 78, 10.8, 79.1, 4.1, 78.2,
  1.4, 74.5, 1.1, 63.4,
]);

/** Bíceps. */
const BICEPS = pares([28.6, 72.3, 33.5, 72, 37.3, 78.5, 38.6, 88, 37.3, 94.7, 34.3, 97.7, 30.5, 93.4, 28.4, 85]);

/** Recto abdominal, una sola zona (Mauro); las líneas del abdomen van como detalle. */
const ABDOMINALES = pares([0, 80.4, 7.6, 79.9, 12.2, 81.8, 13, 93.8, 12.7, 108, 12.2, 120.1, 8.4, 127.5, 0, 130.2]);

/** Oblicuos, a los costados del abdomen. */
const OBLICUO = pares([
  14.6, 81.5, 19.7, 80.4, 21.9, 86.6, 20.2, 98.5, 20.5, 109.3, 21.3, 119, 18.1, 125.8, 14.3, 122.3, 13.8, 106.6, 13.8,
  93.1,
]);

/** Cuádriceps. */
const CUADRICEPS = pares([
  14.9, 128.9, 21.6, 126.2, 25.4, 130.9, 26.5, 140.4, 26.7, 152.5, 25.1, 166, 23, 174.8, 18.9, 178.2, 13.5, 179.5, 8.4,
  174.4, 5.7, 163.6, 4.9, 153.9, 8.1, 140.6,
]);

/** Trapecio de espaldas: del cuello a los hombros y en punta hasta la mitad de la espalda. */
const TRAPECIO = pares([
  0, 38.8, 5.4, 39.9, 11.5, 44.5, 20.2, 48.6, 26.5, 50.2, 21.6, 53.3, 15.9, 58, 11.1, 67.5, 6.8, 76.9, 2.7, 83.7, 0,
  85.8,
]);

/** Espalda alta, sobre el omóplato, entre el trapecio y el dorsal. */
const ESPALDA_ALTA = pares([
  13.5, 61.5, 20.2, 57.7, 27.5, 63.7, 29.7, 70.2, 27.5, 74.2, 18.9, 74.7, 12.2, 72, 11.3, 67.5,
]);

/** Dorsal: ancho bajo la axila y en punta hacia la cintura. */
const DORSAL = pares([
  7.6, 78, 17.6, 76.6, 25.4, 76.4, 24, 83.9, 21.1, 91.8, 18.6, 99.9, 15.7, 108, 13, 106.6, 10.5, 97.2, 8.1, 86.6,
]);

/** Lumbares, al pie de la columna. */
const LUMBARES = pares([0, 88, 3.8, 88.8, 7, 98.5, 9.5, 108, 5.9, 112, 0, 113.6]);

/** Tríceps. */
const TRICEPS = pares([30.8, 78.2, 36.5, 78.2, 39.2, 84.3, 40.5, 92.4, 38.3, 99.3, 35.4, 98.8, 31.3, 90.7, 28.9, 82.3]);

/** Glúteos. */
const GLUTEO = pares([
  1.1, 118.2, 9.5, 114.2, 18.9, 113.9, 23, 119, 25.4, 129.6, 26.2, 139, 24.3, 146.4, 17.6, 150.5, 8.1, 150.1, 1.4,
  144.4, 0.5, 132.2,
]);

/** Isquiotibiales. */
const ISQUIOTIBIAL = pares([
  5.4, 153.9, 14.9, 152.2, 25.1, 153.6, 26.2, 164.7, 24.3, 174.8, 20.2, 182.2, 14.9, 184.2, 9.5, 180.9, 6.5, 172.8, 5.1,
  162,
]);

/** Pantorrilla, cabeza interna. */
const GEMELO_INTERNO = pares([
  9.5, 195.7, 11.3, 187.9, 15.4, 185.2, 17, 193, 16.7, 205.2, 14.9, 216.6, 11.9, 217.3, 9.5, 207.9,
]);

/** Pantorrilla, cabeza externa. */
const GEMELO_EXTERNO = pares([
  18.4, 185.4, 22.1, 186.2, 24.6, 194.4, 24.6, 205.2, 22.4, 216, 19.7, 216, 18.4, 205.2, 18.1, 193,
]);

/** Detalle de frente, solo trazo: línea del abdomen y sus cortes, antebrazo, rodilla, tibia y clavícula. */
const DETALLE_FRENTE = [
  pares([0, 81, 0, 128.2]),
  pares([0, 92.3, 12.7, 91.8]),
  pares([0, 104.2, 12.7, 103.9]),
  pares([0, 115.8, 12.2, 115.5]),
  pares([35.1, 101.5, 40, 112, 44, 122.8]),
  pares([12.4, 183.6, 16.2, 186.2, 20.2, 183.6]),
  pares([15.9, 194.4, 17.3, 207.9, 16.5, 225.4]),
  pares([1.9, 48.6, 16.2, 50.7, 21.6, 52.1]),
];

/** Detalle de espaldas, solo trazo: antebrazo, la división del isquiotibial y el tendón de Aquiles. */
const DETALLE_ESPALDAS = [
  pares([35.1, 101.5, 40, 112, 44, 122.8]),
  pares([15.4, 153.9, 15.1, 181.9]),
  pares([14, 218.7, 14.9, 233.5]),
];

/** Una zona de la figura; las de la espalda y el core dicen además qué parte son. */
type Zona = { grupo: GrupoCuerpo; zona?: ZonaCuerpo; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { grupo: "Hombros", d: par(FRENTE, HOMBRO) },
  { grupo: "Espalda", zona: "Trapecio", d: par(FRENTE, TRAPECIO_FRENTE) },
  { grupo: "Pecho", d: par(FRENTE, PECTORAL) },
  { grupo: "Bíceps", d: par(FRENTE, BICEPS) },
  { grupo: "Core", zona: "Abdominales", d: entera(FRENTE, ABDOMINALES) },
  { grupo: "Core", zona: "Oblicuos", d: par(FRENTE, OBLICUO) },
  { grupo: "Cuádriceps", d: par(FRENTE, CUADRICEPS) },
  { grupo: "Hombros", d: par(ESPALDAS, HOMBRO_ATRAS) },
  { grupo: "Espalda", zona: "Trapecio", d: entera(ESPALDAS, TRAPECIO) },
  { grupo: "Espalda", zona: "Espalda alta", d: par(ESPALDAS, ESPALDA_ALTA) },
  { grupo: "Espalda", zona: "Dorsales", d: par(ESPALDAS, DORSAL) },
  { grupo: "Espalda", zona: "Lumbares", d: entera(ESPALDAS, LUMBARES) },
  { grupo: "Tríceps", d: par(ESPALDAS, TRICEPS) },
  { grupo: "Glúteos", d: par(ESPALDAS, GLUTEO) },
  { grupo: "Isquiotibiales", d: par(ESPALDAS, ISQUIOTIBIAL) },
  { grupo: "Pantorrillas", d: par(ESPALDAS, GEMELO_INTERNO) + par(ESPALDAS, GEMELO_EXTERNO) },
];

/** Una línea abierta a cada lado del eje; la que va sobre el eje se traza una sola vez. */
const trazo = (cx: number, puntos: readonly Punto[]): string => {
  const lados = puntos.every(([dx]) => dx === 0) ? [1] : [1, -1];
  return lados
    .map((lado) => puntos.map(([dx, y], i) => `${i === 0 ? "M" : "L"}${num(cx + lado * dx)} ${num(y)}`).join(""))
    .join("");
};

/** Las líneas de detalle de las dos figuras, en un solo trazo: no se pintan, solo dan forma al cuerpo. */
const DETALLE =
  DETALLE_FRENTE.map((l) => trazo(FRENTE, l)).join("") + DETALLE_ESPALDAS.map((l) => trazo(ESPALDAS, l)).join("");

/**
 * Las series de cada grupo pintado, de mayor a menor, para quien no ve la figura; la espalda y el core dicen también
 * sus zonas ("Espalda 6 series (Dorsales 4, Espalda alta 2)").
 */
export function textoMapaCuerpo(grupos: readonly SeriesDeGrupo[], zonas: readonly SeriesDeGrupo[] = []): string {
  const pintados = grupos.filter((g) => g.series > 0 && (GRUPOS_CUERPO as readonly string[]).includes(g.grupo));
  const deGrupo = (grupo: string) =>
    zonas
      .filter((z) => z.series > 0 && ZONAS_CUERPO.some((c) => c === z.grupo && grupoDeZona(c) === grupo))
      .map((z) => `${z.grupo} ${textoSeries(z.series)}`);
  return pintados
    .map((g) => {
      const base = `${g.grupo} ${textoSeries(g.series)} series`;
      const detalle = deGrupo(g.grupo);
      return detalle.length > 0 ? `${base} (${detalle.join(", ")})` : base;
    })
    .join(", ");
}

type PropsMapa = {
  grupos: readonly SeriesDeGrupo[];
  /** Series de cada zona de la espalda y el core (`seriesPorZona`); sin ellas, cada zona toma el nivel de su grupo. */
  zonas?: readonly SeriesDeGrupo[];
};

export function MapaCuerpo({ grupos, zonas }: PropsMapa) {
  const ref = useRef<HTMLElement>(null);
  // La figura se llena recién cuando se ve al menos un tercio (pedido de Mauro): si está más abajo, no se pierde la animación.
  const visto = useALaVista(ref, { umbral: 0.35 });
  const niveles = nivelesCuerpo(grupos);
  const nivelesZona = nivelesZonas(grupos, zonas);
  const texto = textoMapaCuerpo(grupos, zonas);
  if (texto === "") return null;
  // Orden de llenado: el de `grupos` (de más a menos series), solo entre los que se pintan.
  const pintados = grupos.filter((g) => (GRUPOS_CUERPO as readonly string[]).includes(g.grupo) && g.series > 0);
  const nivelDe = (z: Zona) => (z.zona === undefined ? niveles[z.grupo] : nivelesZona[z.zona]);
  const orden = (z: Zona): number | undefined => {
    const i = pintados.findIndex((g) => g.grupo === z.grupo);
    return i < 0 || nivelDe(z) === 0 ? undefined : Math.min(i, ORDEN_MAXIMO);
  };
  return (
    <figure className="mapa-cuerpo" ref={ref} data-visto={visto ? "" : undefined}>
      <svg
        className="mapa-cuerpo-figura"
        viewBox={`0 0 ${ANCHO_MAPA} ${ALTO_MAPA}`}
        role="img"
        aria-label={`Figura del cuerpo con lo trabajado: ${texto}`}
      >
        {[FRENTE, ESPALDAS].map((cx) => (
          <path key={cx} className="mapa-cuerpo-silueta" d={entera(cx, CONTORNO)} />
        ))}
        {ZONAS.map((z, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: lista fija; Hombros aparece en las dos figuras.
            key={i}
            className="mapa-cuerpo-zona"
            data-grupo={z.grupo}
            data-zona={z.zona}
            data-nivel={nivelDe(z)}
            data-orden={orden(z)}
            d={z.d}
          />
        ))}
        <path className="mapa-cuerpo-detalle" d={DETALLE} />
      </svg>
      <figcaption className="mapa-cuerpo-leyenda">
        De frente y de espaldas. Más intenso: más series en el período. Sin color: sin series.
      </figcaption>
    </figure>
  );
}
