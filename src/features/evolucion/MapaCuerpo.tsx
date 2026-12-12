// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// REQ-F10-16 · TST-F10-036 · TST-F10-037 · TASK-F10-13 · DES-F10-09
// Mapa del cuerpo (DES-F10-05): dos figuras, de frente y de espaldas, con cada grupo pintado según sus series del período.
// Pinta lo hecho y nada más: los números siguen en las barras, y la descripción va en texto.
// Idea original que eligió Mauro (DES-F10-05): cuando la figura entra en pantalla, cada zona pintada se llena de
// abajo hacia arriba, primero la de más series (`data-orden`). Pedidos de Mauro: la silueta y los músculos son los de
// sus dos imágenes de referencia, calcados (`mapaCuerpoFormas`), sin color hasta que tienen series; la espalda va
// dividida en trapecio superior, trapecio medio, romboides, infraespinoso y redondos, dorsales y lumbares, el deltoides
// en anterior, lateral y posterior, y el core en abdominales y oblicuos, cada zona con sus propias series.
// El músculo principal de cada ejercicio se pinta más oscuro que los que lo acompañan. Tocar un músculo
// con series lo elige: se ilumina acá y se marca en la lista (REQ-F10-16); con el teclado se elige desde la lista. Un
// músculo pintado solo porque acompaña a otro (el antebrazo al bíceps) elige a ese otro; el tibial es uno propio.
import { useRef } from "react";
import {
  GRUPOS_CUERPO,
  nivelesZonas,
  type SeriesDeGrupo,
  type SeriesDeZona,
  textoSeries,
} from "../../domain/evolucion";
import { ACOMPANA, grupoDeZona, ZONAS_CUERPO, type ZonaCuerpo } from "../../domain/gruposMusculares";
import { useALaVista } from "../../ui/useALaVista";
import {
  ABDOMINALES,
  ADUCTORES_ESPALDAS,
  ADUCTORES_FRENTE,
  ANTEBRAZO_ESPALDAS,
  ANTEBRAZO_FRENTE,
  BICEPS,
  CUADRICEPS,
  DORSAL,
  FLEXOR_CADERA,
  GLUTEOS,
  HOMBRO_ANTERIOR,
  HOMBRO_ESPALDAS,
  HOMBRO_LATERAL_FRENTE,
  HOMBRO_POSTERIOR,
  INFRAESPINOSO,
  ISQUIOTIBIALES,
  LUMBARES,
  OBLICUOS_ESPALDAS,
  OBLICUOS_FRENTE,
  PANTORRILLA_ESPALDAS,
  PANTORRILLA_FRENTE,
  PECHO,
  ROMBOIDES,
  SERRATO,
  SILUETA_ESPALDAS,
  SILUETA_FRENTE,
  TIBIAL,
  TRAPECIO_ESPALDAS,
  TRAPECIO_FRENTE,
  TRAPECIO_MEDIO,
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

/** Una zona de la figura: qué músculo es (su grupo sale de ahí) y su trazo. */
type Zona = { zona: ZonaCuerpo; d: string };

/** Hasta dónde se escalona el llenado (DES-F10-05): del décimo grupo en adelante entran juntos. */
export const ORDEN_MAXIMO = 9;

export const ZONAS: readonly Zona[] = [
  { zona: "Hombros anteriores", d: partes(FRENTE, HOMBRO_ANTERIOR) },
  { zona: "Hombros laterales", d: partes(FRENTE, HOMBRO_LATERAL_FRENTE) },
  { zona: "Trapecio superior", d: partes(FRENTE, TRAPECIO_FRENTE) },
  { zona: "Serrato", d: partes(FRENTE, SERRATO) },
  { zona: "Pecho", d: partes(FRENTE, PECHO) },
  { zona: "Bíceps", d: partes(FRENTE, BICEPS) },
  { zona: "Antebrazo", d: partes(FRENTE, ANTEBRAZO_FRENTE) },
  { zona: "Abdominales", d: partes(FRENTE, ABDOMINALES) },
  { zona: "Oblicuos", d: partes(FRENTE, OBLICUOS_FRENTE) },
  { zona: "Cuádriceps", d: partes(FRENTE, CUADRICEPS) },
  { zona: "Aductores", d: partes(FRENTE, ADUCTORES_FRENTE) },
  { zona: "Pantorrillas", d: partes(FRENTE, PANTORRILLA_FRENTE) },
  { zona: "Tibial", d: partes(FRENTE, TIBIAL) },
  { zona: "Hombros laterales", d: partes(ESPALDAS, HOMBRO_ESPALDAS) },
  { zona: "Hombros posteriores", d: partes(ESPALDAS, HOMBRO_POSTERIOR) },
  { zona: "Trapecio superior", d: partes(ESPALDAS, TRAPECIO_ESPALDAS) },
  { zona: "Trapecio medio", d: partes(ESPALDAS, TRAPECIO_MEDIO) },
  { zona: "Romboides", d: partes(ESPALDAS, ROMBOIDES) },
  { zona: "Infraespinoso y redondos", d: partes(ESPALDAS, INFRAESPINOSO) },
  { zona: "Dorsales", d: partes(ESPALDAS, DORSAL) },
  { zona: "Lumbares", d: partes(ESPALDAS, LUMBARES) },
  { zona: "Oblicuos", d: partes(ESPALDAS, OBLICUOS_ESPALDAS) },
  { zona: "Tríceps", d: partes(ESPALDAS, TRICEPS) },
  { zona: "Antebrazo", d: partes(ESPALDAS, ANTEBRAZO_ESPALDAS) },
  { zona: "Glúteos", d: partes(ESPALDAS, GLUTEOS) },
  { zona: "Aductores", d: partes(ESPALDAS, ADUCTORES_ESPALDAS) },
  { zona: "Cuádriceps", d: partes(ESPALDAS, VASTO_EXTERNO) },
  { zona: "Isquiotibiales", d: partes(ESPALDAS, ISQUIOTIBIALES) },
  { zona: "Pantorrillas", d: partes(ESPALDAS, PANTORRILLA_ESPALDAS) },
];

/** El flexor de cadera, que en la biblioteca es movilidad: solo trazo, nunca se pinta. */
const DETALLE = partes(FRENTE, FLEXOR_CADERA);

/**
 * Las series de cada grupo pintado, de mayor a menor, para quien no ve la figura; si el grupo tiene más de una zona con
 * series, o una que no se llama como él, las dice también ("Espalda 6 series (Dorsales 4, Trapecio medio 2)").
 */
export function textoMapaCuerpo(grupos: readonly SeriesDeGrupo[], zonas: readonly SeriesDeGrupo[] = []): string {
  const pintados = grupos.filter((g) => g.series > 0 && (GRUPOS_CUERPO as readonly string[]).includes(g.grupo));
  const deGrupo = (grupo: string) =>
    zonas.filter((z) => z.series > 0 && ZONAS_CUERPO.some((c) => c === z.grupo && grupoDeZona(c) === grupo));
  return pintados
    .map((g) => {
      const base = `${g.grupo} ${textoSeries(g.series)} series`;
      const detalle = deGrupo(g.grupo);
      const solo = detalle.length === 1 && detalle[0]?.grupo === g.grupo;
      return detalle.length === 0 || solo
        ? base
        : `${base} (${detalle.map((z) => `${z.grupo} ${textoSeries(z.series)}`).join(", ")})`;
    })
    .join(", ");
}

type PropsMapa = {
  grupos: readonly SeriesDeGrupo[];
  /** Series de cada zona (`seriesPorZona`); sin ellas, cada zona toma el nivel de su grupo. */
  zonas?: readonly SeriesDeZona[];
  /** El músculo elegido en la figura o en la lista; `null` si no hay. */
  elegida?: ZonaCuerpo | null;
  /** Tocar un músculo con series lo elige; tocarlo otra vez lo suelta. */
  onElegir?: (zona: ZonaCuerpo | null) => void;
};

/** Lo único que dice la figura (pedido de Mauro): cómo se elige un músculo. */
const TOCAR = "Tocá un músculo de la lista para verlo en la imagen.";

const esZona = (v: string | null | undefined): v is ZonaCuerpo => (ZONAS_CUERPO as readonly unknown[]).includes(v);

export function MapaCuerpo({ grupos, zonas, elegida = null, onElegir }: PropsMapa) {
  const ref = useRef<HTMLElement>(null);
  // La figura se llena recién cuando se ve al menos un tercio (pedido de Mauro): si está más abajo, no se pierde la animación.
  const visto = useALaVista(ref, { umbral: 0.35 });
  const niveles = nivelesZonas(grupos, zonas);
  const texto = textoMapaCuerpo(grupos, zonas);
  if (texto === "") return null;
  // Orden de llenado: el de `grupos` (de más a menos series), solo entre los que se pintan.
  const pintados = grupos.filter((g) => (GRUPOS_CUERPO as readonly string[]).includes(g.grupo) && g.series > 0);
  const orden = (z: Zona): number | undefined => {
    const i = pintados.findIndex((g) => g.grupo === grupoDeZona(z.zona));
    return i < 0 || niveles[z.zona] === 0 ? undefined : Math.min(i, ORDEN_MAXIMO);
  };
  // Se elige un músculo con series: los que solo acompañan pintados (antebrazo, aductores…) no están en la lista.
  const conSeries = (z: ZonaCuerpo): boolean => (zonas ?? []).some((x) => x.grupo === z && x.series > 0);
  // Qué músculo elige tocar la zona: el suyo si tiene series, o aquel con el que se pinta (`ACOMPANA`), o ninguno.
  const aElegir = (z: ZonaCuerpo): ZonaCuerpo | null => {
    if (conSeries(z)) return z;
    const otra = ACOMPANA[z];
    return otra !== undefined && niveles[z] > 0 && conSeries(otra) ? otra : null;
  };
  const tocar = (objetivo: EventTarget) => {
    if (onElegir === undefined || !(objetivo instanceof Element)) return;
    const zona = objetivo.closest("[data-zona]")?.getAttribute("data-zona");
    const musculo = esZona(zona) ? aElegir(zona) : null;
    if (musculo !== null) onElegir(elegida === musculo ? null : musculo);
  };
  return (
    <figure className="mapa-cuerpo" ref={ref} data-visto={visto ? "" : undefined} onPointerUp={(e) => tocar(e.target)}>
      <svg
        className="mapa-cuerpo-figura"
        data-con-elegida={elegida === null ? undefined : ""}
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
            data-grupo={grupoDeZona(z.zona)}
            data-zona={z.zona}
            data-nivel={niveles[z.zona]}
            data-orden={orden(z)}
            data-tocable={onElegir !== undefined && aElegir(z.zona) !== null ? "" : undefined}
            data-elegida={elegida !== null && aElegir(z.zona) === elegida ? "" : undefined}
            d={z.d}
          />
        ))}
        <path className="mapa-cuerpo-detalle" d={DETALLE} />
      </svg>
      {onElegir !== undefined && <figcaption className="mapa-cuerpo-leyenda">{TOCAR}</figcaption>}
    </figure>
  );
}
