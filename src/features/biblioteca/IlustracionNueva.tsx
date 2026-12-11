// REQ-F2-18 · REQ-F3-01 · REQ-F3-02 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52 · TST-F2-052 · TST-F2-054 · TST-F2-056 · TST-F2-057 · TST-F2-060 · TST-F2-061 · TST-F2-062 · TASK-D4-59 · TASK-D4-66 · TASK-D4-67 · DES-D4-42
// La ilustración nueva de un ejercicio, dentro de un recuadro 4:3 de bordes redondeados con el fondo claro de la propia imagen,
// también con el tema oscuro. Con movimiento, dos capas de la misma imagen (una corrida a la figura de inicio y otra a la de
// final, cada una recortada en la columna que separa las figuras) alternan con el fundido de siempre (`fig-a` y `fig-b`, 2,4 s,
// DES-D4-06) dentro de una ventana que entra entera en el recuadro. Quieta y entera, con el inicio a la izquierda y el final a la
// derecha, si el dispositivo pide reducir el movimiento o el ejercicio no tiene recorte (`movimientoNuevas.ts`). Sirve para las
// incluidas (dirección del empaquetado) y para las descargadas (`blob:` leído de la caché). Si la imagen no carga avisa con
// `alFallar` para que quien la usa muestre lo de siempre y no una imagen rota. Debajo, el aviso de errores.
import { type CSSProperties, useSyncExternalStore } from "react";
import { ALTO_NUEVA, ANCHO_NUEVA, type RecorteNueva, recorteNuevaDe } from "../../catalogo/movimientoNuevas";
import { URL_REPORTE } from "../../config/version";
import { AvisoIlustraciones } from "./AvisoIlustraciones";

/** Proporción (ancho / alto) del recuadro de la ficha (4:3) y de la imagen de la tarjeta (`.tarjeta-imagen`, 200:160). */
export const MARCO_FICHA = 4 / 3;
export const MARCO_TARJETA = 200 / 160;

const REDUCIR = "(prefers-reduced-motion: reduce)";

/** `true` si el dispositivo pide reducir el movimiento. Sin `matchMedia`, `false`. Sigue los cambios mientras la pantalla está abierta. */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(
    (avisar) => {
      if (typeof window.matchMedia !== "function") return () => undefined;
      const consulta = window.matchMedia(REDUCIR);
      if (typeof consulta.addEventListener !== "function") return () => undefined;
      consulta.addEventListener("change", avisar);
      return () => consulta.removeEventListener("change", avisar);
    },
    () => typeof window.matchMedia === "function" && window.matchMedia(REDUCIR).matches,
    () => false,
  );
}

/** El recorte con el que se mueve la ilustración del ejercicio, o `undefined` si va quieta y entera (sin recorte o con movimiento reducido). */
export function useRecorteNueva(id: string): RecorteNueva | undefined {
  const reducido = useMovimientoReducido();
  return reducido ? undefined : recorteNuevaDe(id);
}

const porcentaje = (n: number) => `${Math.round(n * 1e4) / 1e4}%`;

/** Estilo en línea de la ventana del recorte y de cada una de sus dos capas (lo comparten la ficha y las guías de los tests). */
export type EstilosCapas = { ventana: CSSProperties; inicio: CSSProperties; final: CSSProperties };

/**
 * La ventana entra entera y centrada (contain) en un recuadro de proporción `marco`: si es más ancha que el recuadro la limita
 * el ancho, si no, el alto. Cada capa es la misma imagen de 800 × 600 corrida a su origen; los porcentajes de `clip-path` son
 * de la propia capa, por eso van sobre 800 y 600. Con corte en escalón (`yq` y `c2`) el recorte es un polígono: la columna `c`
 * por encima de la fila `yq` y la `c2` por debajo.
 */
export function estilosCapas(recorte: RecorteNueva, marco: number): EstilosCapas {
  const [w, h, xl, yl, xr, yr, c, yq, c2] = recorte;
  const proporcion = w / h;
  const ancha = proporcion >= marco;
  const capa = (x: number, y: number) => ({
    width: porcentaje((ANCHO_NUEVA / w) * 100),
    height: porcentaje((ALTO_NUEVA / h) * 100),
    left: porcentaje((-x / w) * 100),
    top: porcentaje((-y / h) * 100),
  });
  const px = (n: number) => porcentaje((n / ANCHO_NUEVA) * 100);
  const py = (n: number) => porcentaje((n / ALTO_NUEVA) * 100);
  const escalon = yq !== undefined && c2 !== undefined;
  const corteInicio = escalon
    ? `polygon(0 0, ${px(c)} 0, ${px(c)} ${py(yq)}, ${px(c2)} ${py(yq)}, ${px(c2)} 100%, 0 100%)`
    : `inset(0 ${px(ANCHO_NUEVA - c)} 0 0)`;
  const corteFinal = escalon
    ? `polygon(${px(c)} 0, 100% 0, 100% 100%, ${px(c2)} 100%, ${px(c2)} ${py(yq)}, ${px(c)} ${py(yq)})`
    : `inset(0 0 0 ${px(c)})`;
  return {
    ventana: {
      aspectRatio: `${w} / ${h}`,
      width: ancha ? "100%" : porcentaje((proporcion / marco) * 100),
      height: ancha ? porcentaje((marco / proporcion) * 100) : "100%",
    },
    inicio: { ...capa(xl, yl), clipPath: corteInicio },
    final: { ...capa(xr, yr), clipPath: corteFinal },
  };
}

/** La ventana del recorte y sus dos capas (ver `estilosCapas`). */
export function CapasNueva({
  url,
  recorte,
  marco,
  alFallar,
}: {
  url: string;
  recorte: RecorteNueva;
  marco: number;
  alFallar: () => void;
}) {
  const estilos = estilosCapas(recorte, marco);
  return (
    <div className="nueva-ventana" data-testid="nueva-ventana" style={estilos.ventana}>
      <img className="nueva-capa fig-a" src={url} alt="" onError={alFallar} style={estilos.inicio} />
      <img className="nueva-capa fig-b" src={url} alt="" onError={alFallar} style={estilos.final} />
    </div>
  );
}

type Props = {
  /** Código del ejercicio (`EJ-NNN`): con él se busca el recorte de sus dos posiciones. */
  id: string;
  nombre: string;
  url: string;
  alFallar: () => void;
  /** Link del formulario de reportes (`null`: el aviso no lo nombra). Por defecto, el del build. */
  urlReporte?: string | null;
};

export function IlustracionNueva({ id, nombre, url, alFallar, urlReporte = URL_REPORTE }: Props) {
  const recorte = useRecorteNueva(id);
  return (
    <>
      {recorte === undefined ? (
        <figure className="ilustracion-nueva">
          <img
            src={url}
            alt={`${nombre}: posición de inicio a la izquierda y posición final a la derecha`}
            width={ANCHO_NUEVA}
            height={ALTO_NUEVA}
            onError={alFallar}
          />
        </figure>
      ) : (
        <figure
          className="ilustracion-nueva ilustracion-nueva-animada"
          role="img"
          aria-label={`${nombre}: posición de inicio y posición final`}
        >
          <CapasNueva url={url} recorte={recorte} marco={MARCO_FICHA} alFallar={alFallar} />
        </figure>
      )}
      <AvisoIlustraciones urlReporte={urlReporte} />
    </>
  );
}
