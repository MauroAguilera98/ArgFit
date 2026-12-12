// REQ-F10-15 · TST-F10-034 · TST-F10-035 · TASK-F10-12 · DES-F10-08
// REQ-F10-16 · TST-F10-036 · TST-F10-037 · TASK-F10-13 · DES-F10-09
// Lista de músculos de Evolución (pedido de Mauro): todos los de la figura, los que no tienen series al final con 0
// (pedido del 2026-12-12), de a cinco, con una flecha a cada lado que pasa a los
// cinco anteriores o siguientes. Los nombres son los de las zonas de la figura. La barra de cada músculo se mide contra
// el que más series tiene en todo el período, no solo en la página, para que dos páginas se puedan comparar. Cada músculo
// de la figura es un botón: tocarlo lo ilumina en la figura, y tocarlo en la figura lo trae a la vista acá (REQ-F10-16).
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type SeriesDeMusculo, textoSeries } from "../../domain/evolucion";
import type { ZonaCuerpo } from "../../domain/gruposMusculares";
import { IconoFlechaDerecha, IconoFlechaIzquierda } from "../../ui/Iconos";
import { lista } from "../estilos";

export const MUSCULOS_POR_PAGINA = 5;

type Sentido = "antes" | "despues";

type PropsLista = {
  filas: readonly SeriesDeMusculo[];
  /** El músculo elegido, en la lista o en la figura; `null` si no hay. */
  elegida?: ZonaCuerpo | null;
  /** Tocar un músculo de la lista lo elige; tocarlo otra vez lo suelta. */
  onElegir?: (zona: ZonaCuerpo | null) => void;
};

const movimientoReducido = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ListaMusculos({ filas, elegida = null, onElegir }: PropsLista) {
  const paginas = Math.max(1, Math.ceil(filas.length / MUSCULOS_POR_PAGINA));
  const [pagina, setPagina] = useState(0);
  const [sentido, setSentido] = useState<Sentido | null>(null);
  const actual = Math.min(pagina, paginas - 1);
  const maximo = Math.max(1, ...filas.map((f) => f.series));
  const desde = actual * MUSCULOS_POR_PAGINA;
  const visibles = filas.slice(desde, desde + MUSCULOS_POR_PAGINA);

  // Elegido en la figura: la lista pasa a su página y se trae a la vista (REQ-F10-16). Solo cuando cambia el elegido,
  // así las flechas siguen pasando de página con un músculo elegido.
  const marco = useRef<HTMLDivElement>(null);
  const actualRef = useRef(actual);
  actualRef.current = actual;
  const indiceElegida = elegida === null ? -1 : filas.findIndex((f) => f.zona === elegida);
  useEffect(() => {
    if (indiceElegida < 0) return;
    const nueva = Math.floor(indiceElegida / MUSCULOS_POR_PAGINA);
    if (nueva !== actualRef.current) {
      setSentido(nueva > actualRef.current ? "despues" : "antes");
      setPagina(nueva);
    }
    marco.current?.scrollIntoView?.({ block: "nearest", behavior: movimientoReducido() ? "auto" : "smooth" });
  }, [indiceElegida]);

  // Al llegar a una punta, la flecha que se tocó se apaga: el foco pasa a la otra para no perderse.
  const antesRef = useRef<HTMLButtonElement>(null);
  const despuesRef = useRef<HTMLButtonElement>(null);
  const ir = (nueva: number) => {
    const s: Sentido = nueva > actual ? "despues" : "antes";
    const tocada = s === "despues" ? despuesRef.current : antesRef.current;
    const otra = s === "despues" ? antesRef.current : despuesRef.current;
    const teniaFoco = document.activeElement === tocada;
    flushSync(() => {
      setSentido(s);
      setPagina(nueva);
    });
    if (teniaFoco && tocada?.disabled) otra?.focus();
  };

  const listaEl = (
    <ul key={actual} style={lista} className="evolucion-grupos" data-sentido={sentido ?? undefined}>
      {visibles.map((f) => (
        <li key={f.musculo} data-zona={f.zona ?? undefined} data-sin-series={f.series === 0 ? "" : undefined}>
          {f.zona === null || onElegir === undefined ? (
            <span className="evolucion-grupo-fila">
              <Fila fila={f} maximo={maximo} />
            </span>
          ) : (
            <button
              type="button"
              className="evolucion-grupo-fila"
              aria-pressed={elegida === f.zona}
              onClick={() => onElegir(elegida === f.zona ? null : f.zona)}
            >
              <Fila fila={f} maximo={maximo} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
  if (paginas === 1) return <div ref={marco}>{listaEl}</div>;

  const hasta = desde + visibles.length;
  return (
    <div ref={marco} className="evolucion-musculos">
      <button
        ref={antesRef}
        type="button"
        className="boton-enlace evolucion-musculos-flecha"
        disabled={actual === 0}
        aria-label="Músculos anteriores"
        onClick={() => ir(actual - 1)}
      >
        <IconoFlechaIzquierda />
      </button>
      {listaEl}
      <button
        ref={despuesRef}
        type="button"
        className="boton-enlace evolucion-musculos-flecha"
        disabled={actual === paginas - 1}
        aria-label="Músculos siguientes"
        onClick={() => ir(actual + 1)}
      >
        <IconoFlechaDerecha />
      </button>
      <p className="evolucion-musculos-cuenta" aria-live="polite">
        {desde + 1} a {hasta} de {filas.length}
      </p>
    </div>
  );
}

function Fila({ fila, maximo }: { fila: SeriesDeMusculo; maximo: number }) {
  return (
    <>
      <span className="evolucion-grupo-nombre">{fila.musculo}</span>
      <span className="evolucion-barra" aria-hidden="true">
        <span
          className="evolucion-barra-relleno"
          style={{ width: fila.series === 0 ? "0%" : `${Math.max(2, Math.round((fila.series * 100) / maximo))}%` }}
        />
      </span>
      <span className="evolucion-grupo-valor">
        <strong>{textoSeries(fila.series)}</strong> series
      </span>
    </>
  );
}
