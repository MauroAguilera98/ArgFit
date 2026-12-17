// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TST-F4-148 · TASK-D4-13 · DES-D4-07 · TASK-D4-81 · DES-D4-54
// Barra de la semana (DES-D4-07, pedido de Mauro del 2026-12-11): una barra de pesas con un par de discos por sesión
// de fuerza planificada; cada sesión hecha carga un disco de cada lado, así la barra nunca queda despareja. Es lo
// primero que se ve al abrir el Plan. El dibujo es apoyo: el dato que se lee y se anuncia es "N de M sesiones".
// Ideas originales (2026-12-11): solo entra deslizándose el par que la persona todavía no vio (`animarDesde`), y el
// resumen de cierre de una sesión de fuerza muestra el mismo dibujo con el par recién ganado (DES-D4-21).
// Festejo de la semana completa (pedido de Mauro del 2026-12-11): cuando entra el par que carga la barra, la barra
// sube como al bloquear un levantamiento, los topes se ponen verdes, los discos se encienden en una ola de colores del
// centro a las puntas, saltan chispas de las dos puntas y cae el sello "Semana completa" en el medio con una onda. Pasa
// una sola vez (cuando ese par es nuevo para la persona) y nunca con movimiento reducido.

/** Cuántos pares van cargados: de 0 a las planificadas, aunque haya más hechas (TST-F4-046). */
export function discosCargados(hechas: number, planificadas: number): number {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0 || hechas <= 0) return 0;
  return Math.min(Math.floor(planificadas), Math.floor(hechas));
}

/**
 * La línea debajo de la barra; sin culpa (P4): solo dice que está cargada. Sin sesiones no explica cómo se carga
 * (pedido de Mauro, 2026-12-17, DES-D4-54: el dibujo ya lo muestra) y a mitad de semana no dice cuánto falta (pedido de
 * Mauro, 2026-12-12: "sacale el texto que dice “te faltan x sesiones para cargar la barra”"): eso ya lo dice el número
 * de arriba.
 */
export function lineaBarra(hechas: number, planificadas: number): string | null {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0) return null;
  if (hechas < planificadas) return null;
  if (hechas === planificadas) return "Barra cargada.";
  return `Barra cargada y ${hechas - planificadas} de yapa.`;
}

// Medidas del dibujo (viewBox 320 × 72): barra fina al medio, topes y discos de 16 px con 4 px entre uno y otro. Cada
// punta tiene 84 px libres: con 5 o más sesiones los discos se angostan para que entren todos.
const ANCHO = 320;
const ALTO = 72;
const MEDIO = ALTO / 2;
const TOPE_IZQ = 92;
const TOPE_DER = ANCHO - TOPE_IZQ;
const MEDIO_X = ANCHO / 2;
const PUNTA = TOPE_IZQ - 8;
const PASO = 20;
const ALTO_DISCO = 56;

type Disco = { clave: string; sesion: number; x: number; ancho: number; lado: "izq" | "der"; cargado: boolean };

/**
 * La línea del resumen de cierre cuando la sesión cargó un par de discos (DES-D4-21): cuál fue, y si con él la barra
 * quedó llena. Sin culpa (P4): nunca dice cuánto falta.
 */
export function lineaDiscoNuevo(hechas: number, planificadas: number): string | null {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0 || hechas <= 0) return null;
  if (hechas < planificadas) return `Cargaste el par ${hechas} de ${planificadas}.`;
  if (hechas === planificadas) return `Cargaste el par ${hechas} de ${planificadas}: barra cargada.`;
  return `Barra cargada y ${hechas - planificadas} de yapa.`;
}

/** Sesión k (desde 0): un disco a cada lado, en el mismo lugar desde el tope hacia afuera; los dos se cargan juntos. */
function discos(planificadas: number, cargados: number): Disco[] {
  const total = Math.max(0, Math.floor(planificadas));
  const paso = total > 0 ? Math.min(PASO, PUNTA / total) : PASO;
  const ancho = paso * 0.8;
  const lista: Disco[] = [];
  for (let k = 0; k < total; k++) {
    const cargado = k < cargados;
    lista.push({ clave: `${k}-izq`, sesion: k, x: TOPE_IZQ - 4 - ancho - k * paso, ancho, lado: "izq", cargado });
    lista.push({ clave: `${k}-der`, sesion: k, x: TOPE_DER + 4 + k * paso, ancho, lado: "der", cargado });
  }
  return lista;
}

/**
 * Si el par que carga la barra entra ahora (es nuevo para la persona), a los cuántos milisegundos empieza el festejo:
 * cuando ese último par termina de entrar. Si no hay festejo, null.
 */
export function retrasoFestejo(planificadas: number, cargados: number, animarDesde = 0): number | null {
  const total = Number.isFinite(planificadas) ? Math.floor(planificadas) : 0;
  if (total <= 0 || cargados < total || animarDesde >= total) return null;
  return (total - 1 - Math.max(0, animarDesde)) * 90 + 420;
}

// Chispas que saltan de cada punta: ángulo (grados, hacia afuera de la izquierda; la derecha es su espejo), distancia
// (1 a 3) y radio de cada una. Rotan amarillo, verde y azul.
const CHISPAS = [
  { angulo: 180, distancia: 3, radio: 2.5 },
  { angulo: 158, distancia: 2, radio: 1.8 },
  { angulo: 202, distancia: 2, radio: 2 },
  { angulo: 140, distancia: 1, radio: 1.5 },
  { angulo: 220, distancia: 1, radio: 1.5 },
  { angulo: 170, distancia: 1, radio: 3 },
  { angulo: 194, distancia: 3, radio: 1.5 },
  { angulo: 128, distancia: 2, radio: 2 },
  { angulo: 232, distancia: 2, radio: 2 },
  { angulo: 186, distancia: 2, radio: 1.2 },
] as const;

const TONOS = ["amarillo", "verde", "azul"] as const;

type Chispa = {
  clave: string;
  x: number;
  angulo: number;
  distancia: number;
  radio: number;
  tono: string;
  retraso: number;
};

/** Las chispas de las dos puntas, ya ubicadas; sin festejo, ninguna. */
function chispas(retraso: number | null): Chispa[] {
  if (retraso === null) return [];
  return (["izq", "der"] as const).flatMap((lado) =>
    CHISPAS.map((t, i) => ({
      clave: `${lado}-${i}`,
      x: lado === "izq" ? 6 : ANCHO - 6,
      angulo: lado === "izq" ? t.angulo : 180 - t.angulo,
      distancia: t.distancia,
      radio: t.radio,
      tono: TONOS[i % TONOS.length] ?? "amarillo",
      retraso: retraso + 60 + i * 18,
    })),
  );
}

/**
 * La ola de colores del festejo: un brillo encima de cada disco cargado, del tope hacia la punta, los dos lados a la
 * vez. Sin festejo, ninguno.
 */
function brillos(
  planificadas: number,
  cargados: number,
  retraso: number | null,
): { clave: string; x: number; ancho: number; retraso: number }[] {
  if (retraso === null) return [];
  return discos(planificadas, cargados)
    .filter((d) => d.cargado)
    .map((d) => ({ clave: d.clave, x: d.x, ancho: d.ancho, retraso: retraso + 80 + d.sesion * 70 }));
}

/** El sello del medio de la barra cuando está cargada; con `retraso`, cae con el festejo. */
function SelloSemana({ retraso }: { retraso: number | null }) {
  return (
    <g
      className={`barra-semana-sello${retraso !== null ? " festeja" : ""}`}
      style={retraso !== null ? { animationDelay: `${retraso + 140}ms` } : undefined}
    >
      <rect x={MEDIO_X - 54} y={MEDIO - 11} width={108} height={22} rx={11} />
      <text x={MEDIO_X} y={MEDIO + 1} textAnchor="middle" dominantBaseline="middle">
        Semana completa
      </text>
    </g>
  );
}

/**
 * El dibujo de la barra con sus discos (decorativo, `aria-hidden`). Los pares cargados desde la sesión `animarDesde`
 * (contando desde 0) entran deslizándose, los dos discos de un par a la vez; los ya vistos quedan quietos. Con la barra
 * cargada lleva el sello "Semana completa", y si el par que la cargó es nuevo, el festejo.
 */
export function DibujoBarra({
  planificadas,
  cargados,
  completa,
  animarDesde = 0,
}: {
  planificadas: number;
  cargados: number;
  completa: boolean;
  animarDesde?: number;
}) {
  const retraso = completa ? retrasoFestejo(planificadas, cargados, animarDesde) : null;
  const festeja = retraso !== null;
  const conRetraso = retraso !== null ? { animationDelay: `${retraso}ms` } : undefined;
  return (
    <svg
      className="barra-semana-svg"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      aria-hidden="true"
      focusable="false"
      data-completa={completa}
      data-festejo={festeja}
    >
      <g className="barra-semana-carga" style={conRetraso}>
        <rect className="barra-semana-barra" x={4} y={MEDIO - 3} width={ANCHO - 8} height={6} rx={3} />
        <rect
          className="barra-semana-tope"
          style={conRetraso}
          x={TOPE_IZQ}
          y={MEDIO - 12}
          width={8}
          height={24}
          rx={2}
        />
        <rect
          className="barra-semana-tope"
          style={conRetraso}
          x={TOPE_DER - 8}
          y={MEDIO - 12}
          width={8}
          height={24}
          rx={2}
        />
        {discos(planificadas, cargados).map((d) => {
          const entra = d.cargado && d.sesion >= animarDesde;
          const clase = d.cargado ? `barra-semana-disco cargado${entra ? " entra" : ""}` : "barra-semana-disco";
          return (
            <rect
              key={d.clave}
              className={clase}
              data-lado={d.lado}
              style={entra ? { animationDelay: `${(d.sesion - animarDesde) * 90}ms` } : undefined}
              x={d.x}
              y={MEDIO - ALTO_DISCO / 2}
              width={d.ancho}
              height={ALTO_DISCO}
              rx={4}
            />
          );
        })}
        {brillos(planificadas, cargados, retraso).map((b) => (
          <rect
            key={b.clave}
            className="barra-semana-brillo"
            style={{ animationDelay: `${b.retraso}ms` }}
            x={b.x}
            y={MEDIO - ALTO_DISCO / 2}
            width={b.ancho}
            height={ALTO_DISCO}
            rx={4}
          />
        ))}
      </g>
      {festeja && (
        <ellipse
          className="barra-semana-onda"
          style={{ animationDelay: `${(retraso ?? 0) + 300}ms` }}
          cx={MEDIO_X}
          cy={MEDIO}
          rx={56}
          ry={14}
        />
      )}
      {completa && <SelloSemana retraso={retraso} />}
      {chispas(retraso).map((g) => (
        <g key={g.clave} transform={`rotate(${g.angulo} ${g.x} ${MEDIO})`}>
          <circle
            className={`barra-semana-chispa lejos-${g.distancia} ${g.tono}`}
            style={{ animationDelay: `${g.retraso}ms` }}
            cx={g.x}
            cy={MEDIO}
            r={g.radio}
          />
        </g>
      ))}
    </svg>
  );
}

export function BarraSemana({
  hechas,
  planificadas,
  animarDesde = 0,
}: {
  hechas: number;
  planificadas: number;
  /** Desde qué sesión se anima la entrada de su par: los que la persona ya vio quedan quietos. */
  animarDesde?: number;
}) {
  const cargados = discosCargados(hechas, planificadas);
  const completa = planificadas > 0 && hechas >= planificadas;
  const linea = lineaBarra(hechas, planificadas);
  const retraso = completa ? retrasoFestejo(planificadas, cargados, animarDesde) : null;
  return (
    <figure
      className="barra-semana tarjeta"
      role="img"
      aria-label={`${hechas} de ${planificadas} sesiones de fuerza esta semana`}
      data-completa={completa}
    >
      <figcaption className="barra-semana-texto" aria-hidden="true">
        <span className="barra-semana-dato">
          <span
            className={`barra-semana-numero${retraso !== null ? " festeja" : ""}`}
            style={retraso !== null ? { animationDelay: `${retraso}ms` } : undefined}
          >
            {hechas}
          </span>
          <span className="barra-semana-de"> de {planificadas}</span>
        </span>
        <span className="barra-semana-que">sesiones de fuerza esta semana</span>
      </figcaption>
      <DibujoBarra planificadas={planificadas} cargados={cargados} completa={completa} animarDesde={animarDesde} />
      {linea !== null && (
        <p className="barra-semana-linea" aria-hidden="true">
          {linea}
        </p>
      )}
    </figure>
  );
}
