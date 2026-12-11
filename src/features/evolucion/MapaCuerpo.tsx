// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras y en la tabla, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): al aparecer, cada zona pintada se llena de abajo hacia arriba, primero la de más series
// (`data-orden`); la ficha de la biblioteca usa la misma figura para los músculos que trabaja el ejercicio.
import {
  GRUPOS_CUERPO,
  type GrupoCuerpo,
  nivelesCuerpo,
  type SeriesDeGrupo,
  textoSeries,
} from "../../domain/evolucion";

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

type Zona = { grupo: GrupoCuerpo; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { grupo: "Hombros", d: par(FRENTE, 22, 41, 21, 17, 8) },
  { grupo: "Pecho", d: par(FRENTE, 1.5, 50, 20, 22, 6) },
  { grupo: "Bíceps", d: par(FRENTE, 30, 61, 13, 30, 6) },
  { grupo: "Core", d: caja(FRENTE - 17, 76, 34, 46, 8) },
  { grupo: "Cuádriceps", d: par(FRENTE, 3, 138, 21, 54, 9) },
  { grupo: "Hombros", d: par(ESPALDAS, 22, 41, 21, 17, 8) },
  { grupo: "Espalda", d: caja(ESPALDAS - 21, 50, 42, 62, 9) },
  { grupo: "Tríceps", d: par(ESPALDAS, 30, 61, 13, 30, 6) },
  { grupo: "Glúteos", d: par(ESPALDAS, 1.5, 116, 22, 24, 9) },
  { grupo: "Isquiotibiales", d: par(ESPALDAS, 3, 144, 21, 48, 9) },
  { grupo: "Pantorrillas", d: par(ESPALDAS, 4.5, 200, 17, 36, 8) },
];

/** Las series de cada grupo pintado, de mayor a menor, para quien no ve la figura. */
export function textoMapaCuerpo(grupos: readonly SeriesDeGrupo[]): string {
  const pintados = grupos.filter((g) => g.series > 0 && (GRUPOS_CUERPO as readonly string[]).includes(g.grupo));
  return pintados.map((g) => `${g.grupo} ${textoSeries(g.series)} series`).join(", ");
}

type PropsMapa = {
  grupos: readonly SeriesDeGrupo[];
  /**
   * Con texto, la figura acompaña a otra imagen (la ficha de la biblioteca): el dibujo va oculto para el lector de
   * pantalla y se lee este texto. Sin texto, el dibujo es la imagen de lo trabajado en el período.
   */
  etiqueta?: string;
  /** El texto debajo de la figura; por defecto, el de Evolución. */
  leyenda?: string;
};

export function MapaCuerpo({ grupos, etiqueta, leyenda }: PropsMapa) {
  const niveles = nivelesCuerpo(grupos);
  const texto = textoMapaCuerpo(grupos);
  if (texto === "") return null;
  // Orden de llenado: el de `grupos` (de más a menos series), solo entre los que se pintan.
  const pintados = grupos.filter((g) => (GRUPOS_CUERPO as readonly string[]).includes(g.grupo) && g.series > 0);
  const orden = (grupo: GrupoCuerpo): number | undefined => {
    const i = pintados.findIndex((g) => g.grupo === grupo);
    return i < 0 || niveles[grupo] === 0 ? undefined : Math.min(i, ORDEN_MAXIMO);
  };
  const dibujo = (
    <>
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
          data-nivel={niveles[z.grupo]}
          data-orden={orden(z.grupo)}
          d={z.d}
        />
      ))}
    </>
  );
  return (
    <figure className="mapa-cuerpo">
      {etiqueta !== undefined && <p className="solo-lector">{etiqueta}</p>}
      {etiqueta === undefined ? (
        <svg
          className="mapa-cuerpo-figura"
          viewBox={`0 0 ${ANCHO_MAPA} ${ALTO_MAPA}`}
          role="img"
          aria-label={`Figura del cuerpo con lo trabajado: ${texto}`}
        >
          {dibujo}
        </svg>
      ) : (
        <svg
          className="mapa-cuerpo-figura"
          viewBox={`0 0 ${ANCHO_MAPA} ${ALTO_MAPA}`}
          aria-hidden="true"
          focusable="false"
        >
          {dibujo}
        </svg>
      )}
      <figcaption className="mapa-cuerpo-leyenda">
        {leyenda ?? "De frente y de espaldas. Más intenso: más series en el período. Sin color: sin series."}
      </figcaption>
    </figure>
  );
}
