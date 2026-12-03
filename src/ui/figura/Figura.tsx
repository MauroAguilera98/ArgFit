// REQ-F2-10 · TST-F2-021 · TST-F2-023 · TASK-D4-06 · DES-D4-06
// Dibujo de una ilustración (DES-D4-06): la figura en SVG con su equipo, y el componente que alterna inicio y final
// (D56). Con "reducir movimiento" se ven las dos quietas, una al lado de la otra: lo decide tema.css, sin JavaScript.
import type { ReactNode } from "react";
import { APOYO, dir, GROSOR, LARGOS, type Miembro, type Pose, type Punto, puntosDe, SUELO } from "./esqueleto";

export type Equipo =
  | { readonly tipo: "barra"; readonly en: "manos" | "nuca" }
  | { readonly tipo: "mancuerna"; readonly en: "manos" | "manoCerca" }
  | { readonly tipo: "banco"; readonly x: readonly [number, number]; readonly y: number }
  | { readonly tipo: "barraFija"; readonly en: Punto }
  | { readonly tipo: "pared"; readonly x: number }
  | { readonly tipo: "colchoneta"; readonly x: readonly [number, number] };

export type Ilustracion = {
  readonly inicio: Pose;
  /** Sin final, el ejercicio es una posición sostenida: se ve una sola figura. */
  readonly final?: Pose;
  readonly equipo?: readonly Equipo[];
  /** Recorte del cuadro [x, y, ancho, alto]; por defecto 0 0 200 160. */
  readonly encuadre?: readonly [number, number, number, number];
  /** Si se dibuja la línea del piso; por defecto, sí. */
  readonly suelo?: boolean;
};

export const ENCUADRE_BASE = [0, 0, 200, 160] as const;

const linea = (a: Punto, b: Punto) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const camino = (m: Miembro) =>
  `M${m.raiz[0].toFixed(1)} ${m.raiz[1].toFixed(1)} L${m.medio[0].toFixed(1)} ${m.medio[1].toFixed(1)} L${m.punta[0].toFixed(1)} ${m.punta[1].toFixed(1)} L${m.extremo[0].toFixed(1)} ${m.extremo[1].toFixed(1)}`;

const trazo = {
  fill: "none",
  strokeWidth: GROSOR,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** El lado lejano se corre un poco hacia atrás y arriba para que se vea detrás del cercano. */
const CORRIMIENTO_LEJOS = "translate(-2.5 -1.5)";

function piezasDeEquipo(equipo: readonly Equipo[], pose: Pose, delante: boolean): ReactNode[] {
  const ps = puntosDe(pose);
  const nuca: Punto = (() => {
    const d = dir(pose.tronco);
    return [ps.hombro[0] + d[1] * 5, ps.hombro[1] - d[0] * 5 - 2];
  })();
  const piezas: ReactNode[] = [];
  equipo.forEach((e, i) => {
    const clave = `${e.tipo}-${i}`;
    const esDelante = e.tipo === "barra" || e.tipo === "mancuerna";
    if (esDelante !== delante) return;
    switch (e.tipo) {
      case "barra": {
        const c = e.en === "nuca" ? nuca : ps.brazo.punta;
        piezas.push(
          <g key={clave}>
            <circle
              cx={c[0]}
              cy={c[1]}
              r={14}
              fill="var(--acento)"
              fillOpacity={0.35}
              stroke="var(--acento)"
              strokeWidth={3}
            />
            <circle cx={c[0]} cy={c[1]} r={3} fill="var(--acento)" />
          </g>,
        );
        break;
      }
      case "mancuerna": {
        const manos = e.en === "manos" ? [ps.brazoLejos.punta, ps.brazo.punta] : [ps.brazo.punta];
        for (const [j, m] of manos.entries()) {
          piezas.push(
            <circle
              key={`${clave}-${j === 0 && manos.length > 1 ? "lejos" : "cerca"}`}
              cx={m[0]}
              cy={m[1]}
              r={6}
              fill="var(--acento)"
              stroke="var(--acento)"
              strokeWidth={2}
              fillOpacity={j === 0 && manos.length > 1 ? 0.45 : 1}
            />,
          );
        }
        break;
      }
      case "banco": {
        const [x1, x2] = e.x;
        piezas.push(
          <g key={clave} stroke="var(--acento)" strokeLinecap="round">
            <path d={linea([x1, e.y + 3], [x2, e.y + 3])} strokeWidth={6} />
            <path
              d={`${linea([x1 + 8, e.y + 6], [x1 + 8, SUELO])} ${linea([x2 - 8, e.y + 6], [x2 - 8, SUELO])}`}
              strokeWidth={3}
            />
          </g>,
        );
        break;
      }
      case "barraFija": {
        const [x, y] = e.en;
        piezas.push(
          <g key={clave} stroke="var(--acento)" strokeLinecap="round">
            <path d={linea([x, y], [x, 0])} strokeWidth={2} strokeOpacity={0.6} />
            <circle cx={x} cy={y} r={3.5} fill="var(--acento)" />
          </g>,
        );
        break;
      }
      case "pared":
        piezas.push(<path key={clave} d={linea([e.x, 0], [e.x, SUELO])} stroke="var(--texto-suave)" strokeWidth={3} />);
        break;
      case "colchoneta":
        piezas.push(
          <path
            key={clave}
            d={linea([e.x[0], SUELO - 1.5], [e.x[1], SUELO - 1.5])}
            stroke="var(--acento)"
            strokeOpacity={0.5}
            strokeWidth={3}
            strokeLinecap="round"
          />,
        );
        break;
    }
  });
  return piezas;
}

/** Una pose con su equipo, como grupo de SVG. */
export function FiguraPose({ pose, equipo = [] }: { pose: Pose; equipo?: readonly Equipo[] }) {
  const ps = puntosDe(pose);
  const espalda = `M${ps.cadera[0].toFixed(1)} ${ps.cadera[1].toFixed(1)} Q${ps.control[0].toFixed(1)} ${ps.control[1].toFixed(1)} ${ps.hombro[0].toFixed(1)} ${ps.hombro[1].toFixed(1)}`;
  return (
    <g>
      {piezasDeEquipo(equipo, pose, false)}
      <g transform={CORRIMIENTO_LEJOS} stroke="var(--texto-suave)" {...trazo}>
        <path d={camino(ps.piernaLejos)} />
        <path d={camino(ps.brazoLejos)} />
      </g>
      <g stroke="var(--texto)" {...trazo}>
        <path d={camino(ps.pierna)} />
        <path d={espalda} strokeWidth={GROSOR + 3} />
        <path d={linea(ps.hombro, ps.cuello)} />
      </g>
      <circle cx={ps.cabeza[0]} cy={ps.cabeza[1]} r={LARGOS.cabeza} fill="var(--texto)" />
      <circle cx={ps.ojo[0]} cy={ps.ojo[1]} r={1.6} fill="var(--superficie)" />
      <path d={camino(ps.brazo)} stroke="var(--texto)" {...trazo} />
      {piezasDeEquipo(equipo, pose, true)}
    </g>
  );
}

function Lienzo({ ilustracion, children }: { ilustracion: Ilustracion; children: ReactNode }) {
  const [x, y, w, h] = ilustracion.encuadre ?? ENCUADRE_BASE;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" focusable="false">
      {ilustracion.suelo !== false && (
        <path d={linea([x, SUELO], [x + w, SUELO])} stroke="var(--borde)" strokeWidth={2} />
      )}
      {children}
    </svg>
  );
}

/** Nombre accesible de la ilustración (TST-F2-021). */
export const textoAlternativo = (nombre: string, ilustracion: Ilustracion) =>
  ilustracion.final === undefined ? `${nombre}: posición a sostener` : `${nombre}: posición de inicio y posición final`;

export function IlustracionEjercicio({ nombre, ilustracion }: { nombre: string; ilustracion: Ilustracion }) {
  const equipo = ilustracion.equipo ?? [];
  const { inicio, final } = ilustracion;
  return (
    <figure className="ilustracion" role="img" aria-label={textoAlternativo(nombre, ilustracion)}>
      {final === undefined ? (
        <div className="ilustracion-sola">
          <Lienzo ilustracion={ilustracion}>
            <FiguraPose pose={inicio} equipo={equipo} />
          </Lienzo>
        </div>
      ) : (
        <>
          <div className="ilustracion-animada">
            <Lienzo ilustracion={ilustracion}>
              <g className="fig-a">
                <FiguraPose pose={inicio} equipo={equipo} />
              </g>
              <g className="fig-b">
                <FiguraPose pose={final} equipo={equipo} />
              </g>
            </Lienzo>
          </div>
          <div className="ilustracion-quieta" data-testid="ilustracion-quieta">
            {[
              ["Inicio", inicio],
              ["Final", final],
            ].map(([rotulo, pose]) => (
              <div key={rotulo as string}>
                <Lienzo ilustracion={ilustracion}>
                  <FiguraPose pose={pose as Pose} equipo={equipo} />
                </Lienzo>
                <p aria-hidden="true">{rotulo as string}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </figure>
  );
}

export { APOYO, SUELO };
