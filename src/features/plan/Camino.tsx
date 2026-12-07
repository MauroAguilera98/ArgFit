// REQ-F4-18 · TST-F4-047 · TST-F4-072 · TST-F4-073 · TASK-D4-42 · DES-D4-30
// Camino de la semana (DES-D4-30): siete paradas unidas por una línea, una por día. Solo dibuja lo que recibe: el estado de
// cada día lo calcula `estadoDeDia` y acá no se decide ninguna regla.
import type { EstadoDia } from "../../domain/dias";

export type ParadaCamino = {
  clave: string;
  /** Letra del día dentro del círculo (L, M, X…). */
  letra: string;
  /** Nombre del día, en minúsculas ("lunes"). */
  dia: string;
  /** Lo que toca: el nombre de la sesión de fuerza, "Movilidad" o "Libre". */
  que: string;
  tipo: "fuerza" | "movilidad" | "libre";
  estado: EstadoDia;
  /** Texto visible del estado: "hecho", "pasó" o vacío. */
  estadoCorto: string;
  esHoy: boolean;
};

export const ANCHO_CAMINO = 320;
const PASO = 60;
const MARGEN = 36;
/** Zigzag: la x del centro de cada parada, que se repite si hubiera más de siete. */
const XS = [48, 100, 56, 104, 44, 96, 60] as const;
/** Los rótulos van todos a la derecha, alineados en esta x. */
export const X_ROTULO = 140;

export const altoCamino = (n: number) => MARGEN * 2 + PASO * Math.max(0, n - 1);

/** Centro de cada parada, de arriba hacia abajo. */
export function puntosCamino(n: number): [number, number][] {
  return Array.from({ length: Math.max(0, n) }, (_, i) => [XS[i % XS.length] ?? XS[0], MARGEN + PASO * i]);
}

/** Curva que une los puntos en orden, saliendo y llegando en vertical. */
export function trazoCamino(puntos: readonly [number, number][]): string {
  return puntos
    .map(([x, y], i) => {
      const previo = puntos[i - 1];
      if (previo === undefined) return `M${x} ${y}`;
      return `C${previo[0]} ${previo[1] + PASO / 2} ${x} ${y - PASO / 2} ${x} ${y}`;
    })
    .join(" ");
}

const porciento = (valor: number, total: number) => `${((valor / total) * 100).toFixed(2)}%`;

export function Camino({ paradas }: { paradas: readonly ParadaCamino[] }) {
  const puntos = puntosCamino(paradas.length);
  const alto = altoCamino(paradas.length);
  const hoy = paradas.findIndex((p) => p.esHoy);
  return (
    <div className="camino" style={{ aspectRatio: `${ANCHO_CAMINO} / ${alto}` }}>
      <svg viewBox={`0 0 ${ANCHO_CAMINO} ${alto}`} aria-hidden="true" focusable="false">
        <path className="camino-linea" d={trazoCamino(puntos)} />
        {hoy > 0 && <path className="camino-recorrido" d={trazoCamino(puntos.slice(0, hoy + 1))} />}
      </svg>
      <ol className="camino-paradas">
        {paradas.map((p, i) => {
          const [x, y] = puntos[i] ?? [0, 0];
          return (
            <li
              key={p.clave}
              className="camino-parada"
              data-estado={p.estado}
              data-tipo={p.tipo}
              aria-current={p.esHoy ? "date" : undefined}
              aria-label={`${p.dia}: ${p.estado}${p.esHoy && p.estado !== "hoy" ? " (hoy)" : ""}`}
              style={{ left: porciento(x, ANCHO_CAMINO), top: porciento(y, alto) }}
            >
              <span className="camino-nodo" aria-hidden="true">
                {p.letra}
              </span>
              <span
                className="camino-rotulo"
                aria-hidden="true"
                style={{ left: `${(((X_ROTULO - x) / ANCHO_CAMINO) * 100).toFixed(2)}cqw` }}
              >
                <span className="camino-dia">{p.dia}</span>
                <span className="camino-que">{p.que}</span>
                <span className="camino-estado">{p.estadoCorto}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
