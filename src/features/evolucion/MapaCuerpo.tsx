// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras y en la tabla, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): cuando la figura entra en pantalla, cada zona pintada se llena de abajo hacia
// arriba, primero la de más series (`data-orden`). La espalda va dividida en trapecio, espalda alta, dorsales y lumbares,
// cada zona con sus propias series (pedido de Mauro).
import { useRef } from "react";
import {
  GRUPOS_CUERPO,
  type GrupoCuerpo,
  nivelesCuerpo,
  nivelesEspalda,
  type SeriesDeGrupo,
  textoSeries,
} from "../../domain/evolucion";
import type { ZonaEspalda } from "../../domain/gruposMusculares";
import { useALaVista } from "../../ui/useALaVista";

/** Rectángulo de puntas redondeadas como trazo. */
const caja = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;

/** Las dos mitades de una zona, espejadas respecto del eje `cx` de la figura. */
const par = (cx: number, x: number, y: number, w: number, h: number, r: number): string =>
  `${caja(cx - x - w, y, w, h, r)}${caja(cx + x, y, w, h, r)}`;

const FRENTE = 62;
const ESPALDAS = 198;
export const ANCHO_MAPA = 260;
export const ALTO_MAPA = 262;

const silueta = (cx: number): string =>
  [
    caja(cx - 7, 32, 14, 12, 3),
    caja(cx - 27, 40, 54, 96, 12),
    par(cx, 30, 44, 13, 52, 6),
    par(cx, 31, 92, 11, 44, 5),
    par(cx, 2, 130, 23, 70, 9),
    par(cx, 4, 196, 18, 58, 8),
  ].join("");

/** El trapecio: del cuello a los hombros y en punta hasta la mitad de la espalda. */
const trapecio = (cx: number): string => `M${cx - 6} 42H${cx + 6}L${cx + 20} 51L${cx + 7} 68H${cx - 7}L${cx - 20} 51Z`;

/** Un dorsal: ancho bajo la axila y en punta hacia la cintura (`lado` 1 a la derecha del eje, -1 a la izquierda). */
const dorsal = (cx: number, lado: 1 | -1): string => {
  const x = (d: number) => cx + lado * d;
  return [
    `M${x(11)} 73L${x(22)} 62Q${x(25)} 60 ${x(25)} 64`,
    `L${x(24)} 87Q${x(24)} 89 ${x(22)} 91`,
    `L${x(13)} 103Q${x(11)} 105 ${x(11)} 102Z`,
  ].join("");
};

/** Una zona de la figura; las de la espalda dicen además qué parte son. */
type Zona = { grupo: GrupoCuerpo; zona?: ZonaEspalda; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { grupo: "Hombros", d: par(FRENTE, 22, 41, 21, 17, 8) },
  { grupo: "Pecho", d: par(FRENTE, 1.5, 50, 20, 22, 6) },
  { grupo: "Bíceps", d: par(FRENTE, 30, 61, 13, 30, 6) },
  { grupo: "Core", d: caja(FRENTE - 17, 76, 34, 46, 8) },
  { grupo: "Cuádriceps", d: par(FRENTE, 3, 138, 21, 54, 9) },
  { grupo: "Hombros", d: par(ESPALDAS, 22, 41, 21, 17, 8) },
  { grupo: "Espalda", zona: "Trapecio", d: trapecio(ESPALDAS) },
  { grupo: "Espalda", zona: "Espalda alta", d: caja(ESPALDAS - 8, 72, 16, 23, 5) },
  { grupo: "Espalda", zona: "Dorsales", d: `${dorsal(ESPALDAS, -1)}${dorsal(ESPALDAS, 1)}` },
  { grupo: "Espalda", zona: "Lumbares", d: caja(ESPALDAS - 9, 99, 18, 14, 5) },
  { grupo: "Tríceps", d: par(ESPALDAS, 30, 61, 13, 30, 6) },
  { grupo: "Glúteos", d: par(ESPALDAS, 1.5, 116, 22, 24, 9) },
  { grupo: "Isquiotibiales", d: par(ESPALDAS, 3, 144, 21, 48, 9) },
  { grupo: "Pantorrillas", d: par(ESPALDAS, 4.5, 200, 17, 36, 8) },
];

/**
 * Las series de cada grupo pintado, de mayor a menor, para quien no ve la figura; la espalda dice también sus zonas
 * ("Espalda 6 series (Dorsales 4, Espalda alta 2)").
 */
export function textoMapaCuerpo(grupos: readonly SeriesDeGrupo[], espalda: readonly SeriesDeGrupo[] = []): string {
  const pintados = grupos.filter((g) => g.series > 0 && (GRUPOS_CUERPO as readonly string[]).includes(g.grupo));
  const zonas = espalda.filter((z) => z.series > 0).map((z) => `${z.grupo} ${textoSeries(z.series)}`);
  return pintados
    .map((g) => {
      const base = `${g.grupo} ${textoSeries(g.series)} series`;
      return g.grupo === "Espalda" && zonas.length > 0 ? `${base} (${zonas.join(", ")})` : base;
    })
    .join(", ");
}

type PropsMapa = {
  grupos: readonly SeriesDeGrupo[];
  /** Series de cada zona de la espalda (`seriesPorZonaEspalda`); sin ellas, la espalda entera toma el nivel del grupo. */
  espalda?: readonly SeriesDeGrupo[];
};

export function MapaCuerpo({ grupos, espalda }: PropsMapa) {
  const ref = useRef<HTMLElement>(null);
  // La figura se llena recién cuando se ve al menos un tercio (pedido de Mauro): si está más abajo, no se pierde la animación.
  const visto = useALaVista(ref, { umbral: 0.35 });
  const niveles = nivelesCuerpo(grupos);
  const nivelesZona = nivelesEspalda(grupos, espalda);
  const texto = textoMapaCuerpo(grupos, espalda);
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
          <g key={cx} className="mapa-cuerpo-silueta">
            <circle cx={cx} cy={18} r={14} />
            <path d={silueta(cx)} />
          </g>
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
