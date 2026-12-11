// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras y en la tabla, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): cuando la figura entra en pantalla, cada zona pintada se llena de
// abajo hacia arriba, primero la de más series (`data-orden`). Pedidos de Mauro: la figura es el contorno de un
// hombre musculoso, la espalda va dividida en trapecio, espalda alta, dorsales y lumbares, y el core en abdominales y
// oblicuos, cada zona con sus propias series.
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

const FRENTE = 62;
const ESPALDAS = 198;
export const ANCHO_MAPA = 260;
export const ALTO_MAPA = 262;

/**
 * Contorno de un hombre musculoso (pedido de Mauro), la mitad derecha: hombros anchos, cintura angosta, brazos y
 * piernas marcados por fuera y nada de detalle adentro.
 */
const CONTORNO = pares([
  0, 3, 7, 4, 10, 11, 10, 20, 8, 27, 7, 31, 9, 35, 12, 38, 19, 41, 29, 44, 37, 48, 42, 56, 45, 65, 46, 75, 44, 86, 42,
  94, 45, 104, 44, 116, 40, 127, 42, 134, 40, 140, 35, 141, 33, 134, 34, 127, 35, 116, 35, 104, 34, 95, 34, 84, 33, 73,
  28, 63, 29, 72, 28, 82, 24, 98, 20, 112, 20, 122, 23, 132, 28, 146, 28, 160, 25, 176, 20, 192, 19, 198, 23, 210, 22,
  222, 16, 238, 11, 248, 15, 256, 12, 259, 4, 258, 4, 248, 7, 226, 6, 212, 4, 200, 5, 190, 6, 172, 5, 156, 2, 146, 0,
  141,
]);

/** Deltoides, el mismo de frente y de espaldas. */
const HOMBRO = pares([29, 47, 36, 49, 41, 56, 42, 64, 37, 66, 32, 60, 28, 52]);

/** Pectoral. */
const PECTORAL = pares([2, 50, 14, 47, 25, 51, 27, 58, 24, 68, 14, 72, 3, 70, 2, 60]);

/** Bíceps de frente, tríceps de espaldas. */
const BRAZO = pares([35.5, 69, 42, 68, 44, 78, 42, 89, 37.5, 92, 35.5, 80]);

/** Recto abdominal, una sola zona (Mauro): los ejercicios no separan la parte alta de la baja. */
const ABDOMINALES = pares([0, 76, 7, 76, 10, 90, 9, 108, 7, 122, 0, 125]);

/** Oblicuos, a los costados del abdomen. */
const OBLICUO = pares([12, 80, 23, 86, 21, 100, 18, 113, 13, 118, 12, 100]);

/** Cuádriceps. */
const CUADRICEPS = pares([5, 146, 14, 138, 24, 142, 26, 158, 23, 178, 17, 188, 9, 186, 5, 166]);

/** Trapecio: del cuello a los hombros y en punta hasta la mitad de la espalda. */
const TRAPECIO = pares([0, 37, 7, 37, 11, 40, 22, 45, 16, 50, 7, 62, 0, 70]);

/** Espalda alta, entre el trapecio y el dorsal, sobre el omóplato. */
const ESPALDA_ALTA = pares([9, 56, 17, 52, 24, 55, 25, 63, 19, 67, 11, 70, 8, 64]);

/** Dorsal: ancho bajo la axila y en punta hacia la cintura. */
const DORSAL = pares([12, 80, 22, 71, 27, 68, 27, 80, 23, 96, 15, 106, 11, 98]);

/** Lumbares, al pie de la columna. */
const LUMBARES = pares([0, 100, 6, 100, 9, 108, 8, 118, 0, 120]);

/** Glúteos. */
const GLUTEO = pares([2, 124, 12, 121, 19, 126, 22, 136, 20, 146, 10, 148, 3, 142]);

/** Isquiotibiales. */
const ISQUIOTIBIAL = pares([5, 154, 14, 150, 24, 154, 25, 168, 21, 184, 14, 190, 7, 186, 5, 170]);

/** Pantorrillas. */
const PANTORRILLA = pares([6, 204, 14, 200, 21, 208, 21, 222, 16, 234, 10, 236, 8, 222]);

/** Una zona de la figura; las de la espalda y el core dicen además qué parte son. */
type Zona = { grupo: GrupoCuerpo; zona?: ZonaCuerpo; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { grupo: "Hombros", d: par(FRENTE, HOMBRO) },
  { grupo: "Pecho", d: par(FRENTE, PECTORAL) },
  { grupo: "Bíceps", d: par(FRENTE, BRAZO) },
  { grupo: "Core", zona: "Abdominales", d: entera(FRENTE, ABDOMINALES) },
  { grupo: "Core", zona: "Oblicuos", d: par(FRENTE, OBLICUO) },
  { grupo: "Cuádriceps", d: par(FRENTE, CUADRICEPS) },
  { grupo: "Hombros", d: par(ESPALDAS, HOMBRO) },
  { grupo: "Espalda", zona: "Trapecio", d: entera(ESPALDAS, TRAPECIO) },
  { grupo: "Espalda", zona: "Espalda alta", d: par(ESPALDAS, ESPALDA_ALTA) },
  { grupo: "Espalda", zona: "Dorsales", d: par(ESPALDAS, DORSAL) },
  { grupo: "Espalda", zona: "Lumbares", d: entera(ESPALDAS, LUMBARES) },
  { grupo: "Tríceps", d: par(ESPALDAS, BRAZO) },
  { grupo: "Glúteos", d: par(ESPALDAS, GLUTEO) },
  { grupo: "Isquiotibiales", d: par(ESPALDAS, ISQUIOTIBIAL) },
  { grupo: "Pantorrillas", d: par(ESPALDAS, PANTORRILLA) },
];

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
      </svg>
      <figcaption className="mapa-cuerpo-leyenda">
        De frente y de espaldas. Más intenso: más series en el período. Sin color: sin series.
      </figcaption>
    </figure>
  );
}
