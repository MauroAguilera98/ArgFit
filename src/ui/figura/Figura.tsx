// REQ-F2-10 · TST-F2-021 · TST-F2-023 · TASK-D4-06 · TASK-D4-28 · TASK-D4-30 · TASK-D4-32 · TASK-D4-33 · TASK-D4-34 · TASK-D4-36 · TASK-D4-37 · DES-D4-06
// Dibujo de una ilustración (DES-D4-06): la figura en SVG con su equipo, y el componente que alterna inicio y final
// (D56). Con "reducir movimiento" se ven las dos quietas, una al lado de la otra: lo decide tema.css, sin JavaScript.
import type { ReactNode } from "react";
import { APOYO, dir, type Miembro, type Objetivo, type Pose, type Punto, puntosDe, SUELO } from "./esqueleto";

export type Equipo =
  | { readonly tipo: "barra"; readonly en: "manos" | "nuca" }
  | { readonly tipo: "mancuerna"; readonly en: "manos" | "manoCerca" }
  | { readonly tipo: "banco"; readonly x: readonly [number, number]; readonly y: number }
  | { readonly tipo: "barraFija"; readonly en: Punto }
  | { readonly tipo: "pared"; readonly x: number }
  | { readonly tipo: "colchoneta"; readonly x: readonly [number, number] }
  /** Una banda elástica, de un punto fijo (o relativo al hombro o la cadera) a las manos o al tobillo del lado cercano. */
  | { readonly tipo: "banda"; readonly de: Objetivo; readonly a: "manos" | "tobillo" }
  /** Una tabla recta entre dos puntos: respaldo, banco inclinado o poste de una máquina. */
  | { readonly tipo: "tabla"; readonly de: Punto; readonly a: Punto }
  /** La plataforma de una prensa: acompaña la planta del pie del lado cercano. */
  | { readonly tipo: "plataforma"; readonly empuje?: Punto }
  /** Un palo pegado a la espalda, de la cabeza a la cadera: acompaña la inclinación del tronco. */
  | { readonly tipo: "palo"; readonly en: "espalda" }
  /** Marca de las guías de los tests (D104): un aro fino alrededor de una parte del cuerpo; acompaña a la figura en cada pose. */
  | { readonly tipo: "aro"; readonly en: ParteMarcada; readonly radio: number }
  /** Marca de las guías de los tests (D104): un punto chico donde empieza un puntaje, con su número al lado. */
  | { readonly tipo: "puntaje"; readonly en: Punto; readonly rotulo: Punto; readonly numero: number };

export type ParteMarcada = "cabeza" | "hombro" | "lumbar" | "cadera" | "pie";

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

/** La pared sube más allá del cuadro base: los encuadres altos (brazos arriba) la siguen viendo entera. */
const PARED_ARRIBA = -60;
const linea = (a: Punto, b: Punto) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
/** El lado lejano se corre un poco hacia atrás y arriba para que se vea detrás del cercano. */
const CORRIMIENTO_LEJOS = "translate(-3 -1.5)";

function piezasDeEquipo(equipo: readonly Equipo[], pose: Pose, delante: boolean): ReactNode[] {
  const ps = puntosDe(pose);
  const nuca: Punto = (() => {
    const d = dir(pose.tronco);
    return [ps.hombro[0] + d[1] * 5, ps.hombro[1] - d[0] * 5 - 2];
  })();
  const piezas: ReactNode[] = [];
  equipo.forEach((e, i) => {
    const clave = `${e.tipo}-${i}`;
    const esDelante =
      e.tipo === "barra" || e.tipo === "mancuerna" || e.tipo === "banda" || e.tipo === "aro" || e.tipo === "puntaje";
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
            <path d={linea([x - 16, 0], [x + 16, 0])} strokeWidth={3} strokeOpacity={0.6} />
            <circle cx={x} cy={y} r={4.5} fill="var(--acento)" />
          </g>,
        );
        break;
      }
      case "aro": {
        const c: Punto =
          e.en === "cabeza"
            ? ps.cabeza
            : e.en === "hombro"
              ? ps.hombro
              : e.en === "cadera"
                ? ps.cadera
                : e.en === "pie"
                  ? ps.pierna.extremo
                  : [
                      ps.cadera[0] + (ps.hombro[0] - ps.cadera[0]) * 0.3,
                      ps.cadera[1] + (ps.hombro[1] - ps.cadera[1]) * 0.3,
                    ];
        piezas.push(
          <circle
            key={clave}
            data-marca="aro"
            cx={c[0]}
            cy={c[1]}
            r={e.radio}
            fill="none"
            stroke="var(--marca)"
            strokeWidth={1.3}
          />,
        );
        break;
      }
      case "puntaje":
        piezas.push(
          <g key={clave} data-marca="puntaje">
            <circle cx={e.en[0]} cy={e.en[1]} r={2.2} fill="var(--marca)" />
            <text x={e.rotulo[0]} y={e.rotulo[1] + 2.8} fontSize={8} textAnchor="middle" fill="var(--marca)">
              {e.numero}
            </text>
          </g>,
        );
        break;
      case "pared":
        piezas.push(
          <path key={clave} d={linea([e.x, PARED_ARRIBA], [e.x, SUELO])} stroke="var(--texto-suave)" strokeWidth={3} />,
        );
        break;
      case "banda": {
        const origen: Punto =
          "desde" in e.de
            ? [
                (e.de.desde === "hombro" ? ps.hombro : ps.cadera)[0] + e.de.d[0],
                (e.de.desde === "hombro" ? ps.hombro : ps.cadera)[1] + e.de.d[1],
              ]
            : e.de;
        const destino = e.a === "manos" ? ps.brazo.punta : ps.pierna.punta;
        piezas.push(
          <path
            key={clave}
            d={linea(origen, destino)}
            stroke="var(--acento)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray="5 3"
          />,
        );
        break;
      }
      case "tabla":
        piezas.push(
          <path key={clave} d={linea(e.de, e.a)} stroke="var(--acento)" strokeWidth={6} strokeLinecap="round" />,
        );
        break;
      case "palo": {
        const largo = Math.hypot(ps.hombro[0] - ps.cadera[0], ps.hombro[1] - ps.cadera[1]) || 1;
        const eje: Punto = [(ps.hombro[0] - ps.cadera[0]) / largo, (ps.hombro[1] - ps.cadera[1]) / largo];
        const atras: Punto = [eje[1], -eje[0]];
        const en = (t: number): Punto => [
          ps.cadera[0] + eje[0] * t + atras[0] * 12,
          ps.cadera[1] + eje[1] * t + atras[1] * 12,
        ];
        piezas.push(
          <path key={clave} d={linea(en(-8), en(70))} stroke="var(--acento)" strokeWidth={3} strokeLinecap="round" />,
        );
        break;
      }
      case "plataforma": {
        // Perpendicular a la canilla, apoyada en la planta: la planta mira hacia donde empuja la pierna.
        const { medio, punta, extremo } = ps.pierna;
        const largo = Math.hypot(punta[0] - medio[0], punta[1] - medio[1]) || 1;
        // Con `empuje`, la plataforma va sobre un riel fijo y no cambia de ángulo entre el inicio y el final.
        const fijo = e.empuje === undefined ? undefined : Math.hypot(e.empuje[0], e.empuje[1]) || 1;
        const empuje: Punto =
          e.empuje !== undefined && fijo !== undefined
            ? [e.empuje[0] / fijo, e.empuje[1] / fijo]
            : [(punta[0] - medio[0]) / largo, (punta[1] - medio[1]) / largo];
        const centro: Punto = [
          (punta[0] + extremo[0]) / 2 + empuje[0] * 7,
          (punta[1] + extremo[1]) / 2 + empuje[1] * 7,
        ];
        const lado: Punto = [-empuje[1], empuje[0]];
        piezas.push(
          <path
            key={clave}
            d={linea(
              [centro[0] + lado[0] * 22, centro[1] + lado[1] * 22],
              [centro[0] - lado[0] * 22, centro[1] - lado[1] * 22],
            )}
            stroke="var(--acento)"
            strokeWidth={6}
            strokeLinecap="round"
          />,
        );
        break;
      }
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

// Figura de contorno (D101): cada parte del cuerpo es una forma con volumen, de línea fina y relleno del color de la
// superficie, para acercarse a las ilustraciones de fuente abierta. Los radios están en unidades del cuadro.
const LINEA = 1.6;
const DETALLE = 0.9;
const n1 = (n: number) => n.toFixed(1);
const entre = (a: Punto, b: Punto, t: number): Punto => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Normal unitaria del segmento de a hacia b. */
const normal = (a: Punto, b: Punto): Punto => {
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / largo, (b[0] - a[0]) / largo];
};
const lado = (p: Punto, n: Punto, r: number) => `${n1(p[0] + n[0] * r)} ${n1(p[1] + n[1] * r)}`;

/** Una forma redondeada que se afina de `a` (radio `r1`) a `b` (radio `r2`). */
function capsula(a: Punto, b: Punto, r1: number, r2: number): string {
  const n = normal(a, b);
  return `M${lado(a, n, r1)} L${lado(b, n, r2)} A${r2} ${r2} 0 0 0 ${lado(b, n, -r2)} L${lado(a, n, -r1)} A${r1} ${r1} 0 0 0 ${lado(a, n, r1)} Z`;
}

const forma = {
  fill: "var(--superficie)",
  stroke: "var(--texto)",
  strokeWidth: LINEA,
  strokeLinejoin: "round",
} as const;
const detalle = { fill: "none", stroke: "var(--texto)", strokeWidth: DETALLE, strokeLinecap: "round" } as const;

function Pierna({ m }: { m: Miembro }) {
  const n = normal(m.raiz, m.medio);
  const dobladillo = entre(m.raiz, m.medio, 0.55);
  return (
    <g>
      <path d={capsula(m.punta, m.extremo, 3.6, 2.6)} {...forma} />
      <path d={capsula(m.medio, m.punta, 5.6, 3.6)} {...forma} />
      <path d={capsula(m.raiz, m.medio, 9, 6)} {...forma} />
      {/* El dobladillo del short y la línea del muslo. */}
      <path d={`M${lado(dobladillo, n, 7.6)} L${lado(dobladillo, n, -7.6)}`} {...detalle} strokeWidth={1.4} />
      <path
        d={`M${lado(entre(dobladillo, m.medio, 0.2), n, 2)} L${lado(entre(dobladillo, m.medio, 0.85), n, 1)}`}
        {...detalle}
      />
    </g>
  );
}

function Brazo({ m }: { m: Miembro }) {
  const mitad = entre(m.raiz, m.medio, 0.5);
  return (
    <g>
      <path d={capsula(m.medio, m.punta, 4.2, 2.9)} {...forma} />
      <circle cx={m.punta[0]} cy={m.punta[1]} r={3.3} {...forma} />
      <path d={capsula(m.raiz, m.medio, 5.6, 4.2)} {...forma} />
      <circle cx={m.raiz[0]} cy={m.raiz[1]} r={6.2} {...forma} />
      <path d={`M${lado(mitad, [0, 0], 0)} L${lado(entre(mitad, m.medio, 0.7), [0, 0], 0)}`} {...detalle} />
    </g>
  );
}

/** Una pose con su equipo, como grupo de SVG. */
export function FiguraPose({ pose, equipo = [] }: { pose: Pose; equipo?: readonly Equipo[] }) {
  const ps = puntosDe(pose);
  const { cadera, hombro, control } = ps;
  const n = normal(cadera, hombro);
  // El tronco sigue la curva de la espalda: más ancho en el pecho que en la cadera.
  const tronco = `M${lado(cadera, n, 9.5)} Q${lado(control, n, 11)} ${lado(hombro, n, 11.5)} A11.5 11.5 0 0 0 ${lado(hombro, n, -11.5)} Q${lado(control, n, -11)} ${lado(cadera, n, -9.5)} A9.5 9.5 0 0 0 ${lado(cadera, n, 9.5)} Z`;
  const cintura = entre(cadera, control, 0.55);
  const giro = (Math.atan2(ps.cabeza[1] - ps.cuello[1], ps.cabeza[0] - ps.cuello[0]) * 180) / Math.PI + 90;
  return (
    <g>
      {piezasDeEquipo(equipo, pose, false)}
      <g transform={CORRIMIENTO_LEJOS} opacity={0.55}>
        <Pierna m={ps.piernaLejos} />
        <Brazo m={ps.brazoLejos} />
      </g>
      <Pierna m={ps.pierna} />
      <path d={capsula(hombro, ps.cabeza, 4.2, 3.6)} {...forma} />
      <path d={tronco} {...forma} />
      {/* La cintura del short, el pectoral y la línea del abdomen. */}
      <path d={`M${lado(cintura, n, 10)} L${lado(cintura, n, -10)}`} {...detalle} strokeWidth={1.4} />
      <path
        d={`M${lado(entre(control, hombro, 0.45), n, -10.5)} Q${lado(entre(control, hombro, 0.3), n, -3)} ${lado(entre(control, hombro, 0.75), n, -1)}`}
        {...detalle}
      />
      <path
        d={`M${lado(entre(cintura, control, 0.3), n, -5)} L${lado(entre(control, hombro, 0.2), n, -5.5)}`}
        {...detalle}
      />
      <ellipse
        cx={ps.cabeza[0]}
        cy={ps.cabeza[1]}
        rx={6.6}
        ry={8.2}
        transform={`rotate(${n1(giro)} ${n1(ps.cabeza[0])} ${n1(ps.cabeza[1])})`}
        {...forma}
      />
      <Brazo m={ps.brazo} />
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
