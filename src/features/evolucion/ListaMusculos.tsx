// REQ-F10-15 · TST-F10-034 · TST-F10-035 · TASK-F10-12 · DES-F10-08
// Lista de músculos trabajados de Evolución (pedido de Mauro): de a cinco, con una flecha a cada lado que pasa a los
// cinco anteriores o siguientes. Los nombres son los de las zonas de la figura. La barra de cada músculo se mide contra
// el que más series tiene en todo el período, no solo en la página, para que dos páginas se puedan comparar.
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type SeriesDeMusculo, textoSeries } from "../../domain/evolucion";
import { IconoFlechaDerecha, IconoFlechaIzquierda } from "../../ui/Iconos";
import { lista } from "../estilos";

export const MUSCULOS_POR_PAGINA = 5;

type Sentido = "antes" | "despues";

export function ListaMusculos({ filas }: { filas: readonly SeriesDeMusculo[] }) {
  const paginas = Math.max(1, Math.ceil(filas.length / MUSCULOS_POR_PAGINA));
  const [pagina, setPagina] = useState(0);
  const [sentido, setSentido] = useState<Sentido | null>(null);
  const actual = Math.min(pagina, paginas - 1);
  const maximo = Math.max(1, ...filas.map((f) => f.series));
  const desde = actual * MUSCULOS_POR_PAGINA;
  const visibles = filas.slice(desde, desde + MUSCULOS_POR_PAGINA);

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
        <li key={f.musculo}>
          <span className="evolucion-grupo-nombre">{f.musculo}</span>
          <span className="evolucion-barra" aria-hidden="true">
            <span
              className="evolucion-barra-relleno"
              style={{ width: `${Math.max(2, Math.round((f.series * 100) / maximo))}%` }}
            />
          </span>
          <span className="evolucion-grupo-valor">
            <strong>{textoSeries(f.series)}</strong> series
          </span>
        </li>
      ))}
    </ul>
  );
  if (paginas === 1) return listaEl;

  const hasta = desde + visibles.length;
  return (
    <div className="evolucion-musculos">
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
