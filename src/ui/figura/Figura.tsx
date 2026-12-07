// REQ-F2-10 · TST-F2-021 · TST-F2-023 · TASK-D4-06 · TASK-D4-28 · TASK-D4-30 · TASK-D4-32 · TASK-D4-33 · TASK-D4-34 · TASK-D4-36 · TASK-D4-37 · TASK-D4-40 · TASK-D4-44 · DES-D4-06
// Dibujo de una ilustración (DES-D4-06): la figura en SVG con su equipo, y el componente que alterna inicio y final
// (D56). Con "reducir movimiento" se ven las dos quietas, una al lado de la otra: lo decide tema.css, sin JavaScript.
import { type ReactNode, useId } from "react";
import {
  APOYO,
  dir,
  type Miembro,
  type Objetivo,
  type Pose,
  type Punto,
  type Puntos,
  puntosDe,
  SUELO,
  todosLosPuntos,
} from "./esqueleto";
import { ladoAfuera, type TrazoFlecha, trazoFlecha } from "./flecha";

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

export type ParteMarcada = "cabeza" | "hombro" | "espalda" | "lumbar" | "cadera" | "muslo" | "mano" | "pie";

export type Ilustracion = {
  readonly inicio: Pose;
  /** Sin final, el ejercicio es una posición sostenida: se ve una sola figura. */
  readonly final?: Pose;
  readonly equipo?: readonly Equipo[];
  /** Recorte del cuadro [x, y, ancho, alto]; por defecto 0 0 200 160. */
  readonly encuadre?: readonly [number, number, number, number];
  /** Si se dibuja la línea del piso; por defecto, sí. */
  readonly suelo?: boolean;
  /** La flecha del recorrido se calcula sola entre el inicio y el final; con `false` no se dibuja. */
  readonly flecha?: false;
  /** La zona que trabaja: un aro fino que acompaña a la figura (capa común de lectura). */
  readonly zona?: ParteMarcada;
  /** Gesto chico: un círculo aparte muestra esa parte del cuerpo al doble de tamaño (reemplaza al aro de zona). */
  readonly lupa?: ParteMarcada;
};

export const ENCUADRE_BASE = [0, 0, 200, 160] as const;

/** La pared sube más allá del cuadro base: los encuadres altos (brazos arriba) la siguen viendo entera. */
const PARED_ARRIBA = -60;
const linea = (a: Punto, b: Punto) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
/** El lado lejano se corre un poco hacia atrás y arriba para que se vea detrás del cercano. */
const CORRIMIENTO_LEJOS = "translate(-3 -1.5)";

/** Dónde queda cada parte del cuerpo que se puede marcar con un aro. */
function centroDe(ps: Puntos, en: ParteMarcada): Punto {
  const sobreElTronco = (t: number): Punto => [
    ps.cadera[0] + (ps.hombro[0] - ps.cadera[0]) * t,
    ps.cadera[1] + (ps.hombro[1] - ps.cadera[1]) * t,
  ];
  switch (en) {
    case "cabeza":
      return ps.cabeza;
    case "hombro":
      return ps.hombro;
    case "espalda":
      return sobreElTronco(0.7);
    case "lumbar":
      return sobreElTronco(0.3);
    case "cadera":
      return ps.cadera;
    case "muslo":
      return [(ps.pierna.raiz[0] + ps.pierna.medio[0]) / 2, (ps.pierna.raiz[1] + ps.pierna.medio[1]) / 2];
    case "mano":
      return ps.brazo.punta;
    case "pie":
      return ps.pierna.extremo;
  }
}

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
            <path d={linea([x - 16, y], [x + 16, y])} strokeWidth={3} />
            <circle cx={x} cy={y} r={4.5} fill="var(--acento)" />
          </g>,
        );
        break;
      }
      case "aro": {
        const c = centroDe(ps, e.en);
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
  const deFrente = pose.vista === "frente";
  // De frente el tronco tiene el ancho de los hombros y de la cadera; de costado sigue la curva de la espalda.
  const [rc, rm, rh] = deFrente ? [13, 15.5, 18] : [9.5, 11, 11.5];
  const tronco = `M${lado(cadera, n, rc)} Q${lado(control, n, rm)} ${lado(hombro, n, rh)} A${rh} ${rh} 0 0 0 ${lado(hombro, n, -rh)} Q${lado(control, n, -rm)} ${lado(cadera, n, -rc)} A${rc} ${rc} 0 0 0 ${lado(cadera, n, rc)} Z`;
  const cintura = entre(cadera, control, 0.55);
  const giro = (Math.atan2(ps.cabeza[1] - ps.cuello[1], ps.cabeza[0] - ps.cuello[0]) * 180) / Math.PI + 90;
  // La nariz marca hacia dónde mira la figura de costado (de frente no hace falta).
  const mira = dir((pose.cabeza ?? pose.tronco) - 90);
  const nariz = (d: number): Punto => [ps.cabeza[0] + mira[0] * d, ps.cabeza[1] + mira[1] * d];
  return (
    <g>
      {piezasDeEquipo(equipo, pose, false)}
      {deFrente ? (
        <g>
          <Pierna m={ps.piernaLejos} />
          <Pierna m={ps.pierna} />
        </g>
      ) : (
        <>
          <g transform={CORRIMIENTO_LEJOS} opacity={0.55}>
            <Pierna m={ps.piernaLejos} />
            <Brazo m={ps.brazoLejos} />
          </g>
          <Pierna m={ps.pierna} />
        </>
      )}
      <path d={capsula(hombro, ps.cabeza, 4.2, 3.6)} {...forma} />
      <path d={tronco} {...forma} />
      {/* La cintura del short y, de costado, el pectoral y la línea del abdomen. */}
      <path d={`M${lado(cintura, n, rc + 0.5)} L${lado(cintura, n, -rc - 0.5)}`} {...detalle} strokeWidth={1.4} />
      {deFrente ? (
        <path
          d={`M${lado(entre(cintura, control, 0.3), n, 0)} L${lado(entre(control, hombro, 0.6), n, 0)}`}
          {...detalle}
        />
      ) : (
        <>
          <path
            d={`M${lado(entre(control, hombro, 0.45), n, -10.5)} Q${lado(entre(control, hombro, 0.3), n, -3)} ${lado(entre(control, hombro, 0.75), n, -1)}`}
            {...detalle}
          />
          <path
            d={`M${lado(entre(cintura, control, 0.3), n, -5)} L${lado(entre(control, hombro, 0.2), n, -5.5)}`}
            {...detalle}
          />
        </>
      )}
      <ellipse
        cx={ps.cabeza[0]}
        cy={ps.cabeza[1]}
        rx={6.6}
        ry={8.2}
        transform={`rotate(${n1(giro)} ${n1(ps.cabeza[0])} ${n1(ps.cabeza[1])})`}
        {...forma}
      />
      {!deFrente && <path data-marca="nariz" d={linea(nariz(6.4), nariz(9.4))} {...detalle} strokeWidth={LINEA} />}
      {deFrente && <Brazo m={ps.brazoLejos} />}
      <Brazo m={ps.brazo} />
      {piezasDeEquipo(equipo, pose, true)}
    </g>
  );
}

/** El punto que más se mueve entre el inicio y el final: de ahí sale la flecha del recorrido. */
function recorrido(inicio: Pose, final: Pose): readonly [Punto, Punto] | undefined {
  const a = puntosDe(inicio);
  const b = puntosDe(final);
  const pares: readonly (readonly [Punto, Punto])[] = [
    [a.brazo.punta, b.brazo.punta],
    [a.brazoLejos.punta, b.brazoLejos.punta],
    [a.pierna.punta, b.pierna.punta],
    [a.piernaLejos.punta, b.piernaLejos.punta],
    [a.pierna.medio, b.pierna.medio],
    [a.cabeza, b.cabeza],
    [a.cadera, b.cadera],
  ];
  let mejor: readonly [Punto, Punto] | undefined;
  let largo = MOVIMIENTO_MINIMO;
  for (const par of pares) {
    const d = Math.hypot(par[1][0] - par[0][0], par[1][1] - par[0][1]);
    if (d > largo) {
      largo = d;
      mejor = par;
    }
  }
  return mejor;
}
/** Por debajo de esto el gesto es más chico que el trazo y la flecha no ayuda. */
const MOVIMIENTO_MINIMO = 20;

/** La flecha del recorrido (capa común de lectura): curva, corrida hacia afuera del cuerpo, del inicio al final. */
export function flechaDe(ilustracion: Ilustracion): TrazoFlecha | undefined {
  const { inicio, final, equipo = [] } = ilustracion;
  // Las guías de los tests ya llevan su marca (D104).
  if (final === undefined || ilustracion.flecha === false) return undefined;
  if (equipo.some((e) => e.tipo === "aro" || e.tipo === "puntaje")) return undefined;
  const par = recorrido(inicio, final);
  if (par === undefined) return undefined;
  const [de, a] = par;
  // Hacia afuera: del lado contrario al centro del cuerpo en la pose final.
  const ps = puntosDe(final);
  const centro: Punto = [(ps.cadera[0] + ps.hombro[0]) / 2, (ps.cadera[1] + ps.hombro[1]) / 2];
  const lejos = ladoAfuera(de, a, centro);
  const afuera = trazoFlecha(de, a, lejos);
  // Con piso, la flecha no puede quedar por debajo: si pasa, va del otro lado del recorrido.
  const bajoElPiso = ilustracion.suelo !== false && afuera.puntos.some((q) => q[1] > SUELO - 3);
  return bajoElPiso ? trazoFlecha(de, a, [-lejos[0], -lejos[1]]) : afuera;
}

function Flecha({ ilustracion }: { ilustracion: Ilustracion }) {
  const f = flechaDe(ilustracion);
  if (f === undefined) return null;
  return (
    <g data-marca="flecha">
      <path d={f.cuerpo} fill="none" stroke="var(--marca)" strokeWidth={2.6} strokeLinecap="round" />
      <path d={f.punta} fill="var(--marca)" stroke="var(--marca)" strokeWidth={1} strokeLinejoin="round" />
    </g>
  );
}

const MARGEN = 14;
const PROPORCION = ENCUADRE_BASE[2] / ENCUADRE_BASE[3];
const ALTO_MINIMO = 96;

/** El equipo de la ilustración: el suyo más el aro de la zona que trabaja, si la declara. */
const equipoDe = (ilustracion: Ilustracion): readonly Equipo[] =>
  ilustracion.zona === undefined
    ? (ilustracion.equipo ?? [])
    : [...(ilustracion.equipo ?? []), { tipo: "aro", en: ilustracion.zona, radio: 13 }];

/**
 * El cuadro de una ilustración. Si no declara `encuadre`, se calcula para que la figura (las dos poses, su equipo y la
 * flecha) lo llene, con la misma proporción de siempre y el piso a la misma altura.
 */
export function encuadreDe(ilustracion: Ilustracion): readonly [number, number, number, number] {
  return lupaDe(ilustracion)?.encuadre ?? cuadroDe(ilustracion);
}

type Cuadro = readonly [number, number, number, number];

/** El cuadro sin contar la lupa. `extra` suma puntos que también tienen que entrar. */
function cuadroDe(ilustracion: Ilustracion, extra: readonly Punto[] = []): Cuadro {
  if (ilustracion.encuadre !== undefined && extra.length === 0) return ilustracion.encuadre;
  const poses = ilustracion.final === undefined ? [ilustracion.inicio] : [ilustracion.inicio, ilustracion.final];
  const pts: Punto[] = [];
  for (const pose of poses) {
    const ps = puntosDe(pose);
    pts.push(...todosLosPuntos(ps));
    for (const e of equipoDe(ilustracion)) {
      if (e.tipo === "barra") {
        const c = e.en === "nuca" ? ps.hombro : ps.brazo.punta;
        pts.push([c[0] - 4, c[1] - 4], [c[0] + 4, c[1] + 4]);
      } else if (e.tipo === "plataforma") {
        const c = ps.pierna.extremo;
        pts.push([c[0] + 12, c[1] - 16], [c[0] + 12, c[1] + 12]);
      } else if (e.tipo === "aro") {
        const c = centroDe(ps, e.en);
        pts.push([c[0] - e.radio + MARGEN / 2, c[1] - e.radio + MARGEN / 2], [c[0] + e.radio - MARGEN / 2, c[1]]);
      }
    }
  }
  for (const e of equipoDe(ilustracion)) {
    if (e.tipo === "pared") pts.push([e.x - MARGEN + 4, SUELO], [e.x + MARGEN - 4, SUELO]);
    else if (e.tipo === "banco") pts.push([e.x[0], e.y], [e.x[1], e.y]);
    else if (e.tipo === "barraFija") pts.push(e.en, [e.en[0], e.en[1] - 4]);
    else if (e.tipo === "tabla") pts.push(e.de, e.a);
    else if (e.tipo === "puntaje") pts.push(e.en, e.rotulo);
  }
  pts.push(...(flechaDe(ilustracion)?.puntos ?? []));
  if (ilustracion.encuadre !== undefined) {
    const [ex, ey, ew, eh] = ilustracion.encuadre;
    pts.length = 0;
    pts.push([ex + MARGEN, ey + MARGEN], [ex + ew - MARGEN, ey + eh - MARGEN]);
  }
  pts.push(...extra);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const conPiso = ilustracion.suelo !== false;
  const abajo = conPiso ? SUELO + 6 : maxY + MARGEN;
  const alto = Math.max(abajo - (minY - MARGEN), (maxX - minX + 2 * MARGEN) / PROPORCION, ALTO_MINIMO);
  const ancho = alto * PROPORCION;
  const y = conPiso ? abajo - alto : (minY + maxY) / 2 - alto / 2;
  const r = (v: number) => Math.round(v * 10) / 10;
  return [r((minX + maxX) / 2 - ancho / 2), r(y), r(ancho), r(alto)];
}

/** Radio del círculo de la lupa, en unidades del cuadro. */
const RADIO_LUPA = 25;
/** Lo que la lupa agranda: un círculo de este radio alrededor de la parte (el doble de tamaño). */
const RADIO_FOCO = RADIO_LUPA / 2;
/** Aire mínimo entre la lupa y la figura. */
const DESPEJE_LUPA = 6;

export type LupaCalculada = { foco: Punto; radioFoco: number; centro: Punto; radio: number; encuadre: Cuadro };

/**
 * Dónde va la lupa de un gesto chico: el foco sigue a la parte del cuerpo (entre el inicio y el final) y el círculo
 * agrandado va en la esquina de arriba más despejada. Si la figura no deja lugar, el cuadro se ensancha del lado
 * contrario al foco para hacérselo.
 */
export function lupaDe(ilustracion: Ilustracion): LupaCalculada | undefined {
  if (ilustracion.lupa === undefined) return undefined;
  const poses = ilustracion.final === undefined ? [ilustracion.inicio] : [ilustracion.inicio, ilustracion.final];
  const centros = poses.map((pose) => centroDe(puntosDe(pose), ilustracion.lupa as ParteMarcada));
  const [a, b] = [centros[0] as Punto, centros[centros.length - 1] as Punto];
  // Si la parte se mueve, el foco se abre para que no se salga de la lupa.
  const radioFoco = Math.max(RADIO_FOCO, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 8);
  const medioY = (a[1] + b[1]) / 2;
  // Con piso, el aro del foco no baja del borde del cuadro.
  const foco: Punto = [
    (a[0] + b[0]) / 2,
    ilustracion.suelo === false ? medioY : Math.min(medioY, SUELO + 4 - radioFoco),
  ];
  const figura = poses.flatMap((pose) => todosLosPuntos(puntosDe(pose)));
  const libre = (c: Punto) => Math.min(...figura.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1])));
  const esquinas = ([x, y, w]: Cuadro): Punto[] => [
    [x + RADIO_LUPA + 3, y + RADIO_LUPA + 3],
    [x + w - RADIO_LUPA - 3, y + RADIO_LUPA + 3],
  ];
  const base = cuadroDe(ilustracion);
  const mejor = esquinas(base).reduce((m, c) => (libre(c) > libre(m) ? c : m));
  if (libre(mejor) >= RADIO_LUPA + DESPEJE_LUPA)
    return { foco, radioFoco, centro: mejor, radio: RADIO_LUPA, encuadre: base };
  // No hay esquina libre: se suma una franja del ancho de la lupa del lado contrario al foco.
  const xs = figura.map((q) => q[0]);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const aLaIzquierda = foco[0] - minX > maxX - foco[0];
  const franja = 2 * RADIO_LUPA + DESPEJE_LUPA;
  const encuadre = cuadroDe(ilustracion, [[aLaIzquierda ? minX - franja : maxX + franja, foco[1]]]);
  const centro = esquinas(encuadre)[aLaIzquierda ? 0 : 1] as Punto;
  return { foco, radioFoco, centro, radio: RADIO_LUPA, encuadre };
}

/** La lupa: el foco marcado sobre la figura, una línea fina y el círculo con esa parte agrandada. */
function Lupa({ ilustracion, children }: { ilustracion: Ilustracion; children: ReactNode }) {
  const l = lupaDe(ilustracion);
  // Cada lupa tiene su propio recorte: uno compartido deja de andar cuando el primero queda oculto (movimiento reducido).
  const recorte = useId();
  if (l === undefined) return null;
  const { foco, radioFoco, centro, radio } = l;
  const largo = Math.hypot(centro[0] - foco[0], centro[1] - foco[1]) || 1;
  const u: Punto = [(centro[0] - foco[0]) / largo, (centro[1] - foco[1]) / largo];
  return (
    <g data-marca="lupa">
      <circle cx={foco[0]} cy={foco[1]} r={radioFoco} fill="none" stroke="var(--marca)" strokeWidth={1.2} />
      <path
        d={linea(
          [foco[0] + u[0] * radioFoco, foco[1] + u[1] * radioFoco],
          [centro[0] - u[0] * radio, centro[1] - u[1] * radio],
        )}
        stroke="var(--marca)"
        strokeWidth={1}
      />
      <clipPath id={recorte}>
        <circle cx={centro[0]} cy={centro[1]} r={radio} />
      </clipPath>
      <circle cx={centro[0]} cy={centro[1]} r={radio} fill="var(--superficie-2)" />
      <g clipPath={`url(#${recorte})`}>
        <g
          transform={`translate(${n1(centro[0])} ${n1(centro[1])}) scale(${(radio / radioFoco).toFixed(2)}) translate(${n1(-foco[0])} ${n1(-foco[1])})`}
        >
          {ilustracion.suelo !== false && (
            <path d={linea([foco[0] - 200, SUELO], [foco[0] + 200, SUELO])} stroke="var(--borde)" strokeWidth={2} />
          )}
          {children}
        </g>
      </g>
      <circle cx={centro[0]} cy={centro[1]} r={radio} fill="none" stroke="var(--marca)" strokeWidth={1.6} />
    </g>
  );
}

function Lienzo({ ilustracion, children }: { ilustracion: Ilustracion; children: ReactNode }) {
  const [x, y, w, h] = encuadreDe(ilustracion);
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" focusable="false">
      {ilustracion.suelo !== false && (
        <path d={linea([x, SUELO], [x + w, SUELO])} stroke="var(--borde)" strokeWidth={2} />
      )}
      {children}
      <Lupa ilustracion={ilustracion}>{children}</Lupa>
    </svg>
  );
}

/** Nombre accesible de la ilustración (TST-F2-021). */
export const textoAlternativo = (nombre: string, ilustracion: Ilustracion) =>
  ilustracion.final === undefined ? `${nombre}: posición a sostener` : `${nombre}: posición de inicio y posición final`;

export function IlustracionEjercicio({ nombre, ilustracion }: { nombre: string; ilustracion: Ilustracion }) {
  const equipo = equipoDe(ilustracion);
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
              <Flecha ilustracion={ilustracion} />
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
                  {rotulo === "Final" && <Flecha ilustracion={ilustracion} />}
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
