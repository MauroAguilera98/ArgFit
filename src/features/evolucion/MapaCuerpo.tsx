// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras y en la tabla, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): cuando la figura entra en pantalla, cada zona pintada se llena de
// abajo hacia arriba, primero la de más series (`data-orden`). Pedidos de Mauro: la silueta y los músculos son los de
// sus dos imágenes de referencia, calcados (`mapaCuerpoFormas`), sin color hasta que tienen series; la espalda va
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
import {
  ABDOMINALES,
  ADUCTORES,
  ANTEBRAZO_ESPALDAS,
  ANTEBRAZO_FRENTE,
  BICEPS,
  CUADRICEPS,
  DORSAL,
  ESPALDA_ALTA,
  FLEXOR_CADERA,
  GLUTEOS,
  HOMBRO_ESPALDAS,
  HOMBRO_FRENTE,
  ISQUIOTIBIALES,
  LUMBARES,
  OBLICUOS_ESPALDAS,
  OBLICUOS_FRENTE,
  PANTORRILLA_ESPALDAS,
  PANTORRILLA_FRENTE,
  PECHO,
  SERRATO,
  SILUETA_ESPALDAS,
  SILUETA_FRENTE,
  TRAPECIO_ESPALDAS,
  TRAPECIO_FRENTE,
  TRICEPS,
  VASTO_EXTERNO,
} from "./mapaCuerpoFormas";

type Punto = readonly [number, number];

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

/** Varios músculos de una zona, cada uno a los dos lados del eje, en un solo trazo. */
const partes = (cx: number, formas: readonly (readonly Punto[])[]): string => formas.map((f) => par(cx, f)).join("");

/** Una zona de la figura; las de la espalda y el core dicen además qué parte son. */
type Zona = { grupo: GrupoCuerpo; zona?: ZonaCuerpo; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { grupo: "Hombros", d: partes(FRENTE, HOMBRO_FRENTE) },
  { grupo: "Espalda", zona: "Trapecio", d: partes(FRENTE, TRAPECIO_FRENTE) },
  { grupo: "Espalda", zona: "Dorsales", d: partes(FRENTE, SERRATO) },
  { grupo: "Pecho", d: partes(FRENTE, PECHO) },
  { grupo: "Bíceps", d: partes(FRENTE, BICEPS) + partes(FRENTE, ANTEBRAZO_FRENTE) },
  { grupo: "Core", zona: "Abdominales", d: partes(FRENTE, ABDOMINALES) },
  { grupo: "Core", zona: "Oblicuos", d: partes(FRENTE, OBLICUOS_FRENTE) },
  { grupo: "Cuádriceps", d: partes(FRENTE, CUADRICEPS) },
  { grupo: "Glúteos", d: partes(FRENTE, ADUCTORES) },
  { grupo: "Pantorrillas", d: partes(FRENTE, PANTORRILLA_FRENTE) },
  { grupo: "Hombros", d: partes(ESPALDAS, HOMBRO_ESPALDAS) },
  { grupo: "Espalda", zona: "Trapecio", d: partes(ESPALDAS, TRAPECIO_ESPALDAS) },
  { grupo: "Espalda", zona: "Espalda alta", d: partes(ESPALDAS, ESPALDA_ALTA) },
  { grupo: "Espalda", zona: "Dorsales", d: partes(ESPALDAS, DORSAL) },
  { grupo: "Espalda", zona: "Lumbares", d: partes(ESPALDAS, LUMBARES) },
  { grupo: "Core", zona: "Oblicuos", d: partes(ESPALDAS, OBLICUOS_ESPALDAS) },
  { grupo: "Tríceps", d: partes(ESPALDAS, TRICEPS) },
  { grupo: "Bíceps", d: partes(ESPALDAS, ANTEBRAZO_ESPALDAS) },
  { grupo: "Glúteos", d: partes(ESPALDAS, GLUTEOS) },
  { grupo: "Cuádriceps", d: partes(ESPALDAS, VASTO_EXTERNO) },
  { grupo: "Isquiotibiales", d: partes(ESPALDAS, ISQUIOTIBIALES) },
  { grupo: "Pantorrillas", d: partes(ESPALDAS, PANTORRILLA_ESPALDAS) },
];

/** El flexor de cadera, que en la biblioteca es movilidad: solo trazo, nunca se pinta. */
const DETALLE = partes(FRENTE, FLEXOR_CADERA);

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
        <path className="mapa-cuerpo-silueta" d={entera(FRENTE, SILUETA_FRENTE)} />
        <path className="mapa-cuerpo-silueta" d={entera(ESPALDAS, SILUETA_ESPALDAS)} />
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
