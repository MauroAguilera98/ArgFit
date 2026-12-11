// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// Barra de la semana (DES-D4-07, pedido de Mauro del 2026-12-11): una barra de pesas con un disco por sesión de fuerza
// planificada; cada sesión hecha carga un disco, alternando lados como en el gimnasio. Es lo primero que se ve al abrir
// el Plan. El dibujo es apoyo: el dato que se lee y se anuncia es "N de M sesiones".
// Ideas originales (2026-12-11): solo entra deslizándose el disco que la persona todavía no vio (`animarDesde`), y el
// resumen de cierre de una sesión de fuerza muestra el mismo dibujo con el disco recién ganado (DES-D4-21).

/** Cuántos discos van cargados: de 0 a las planificadas, aunque haya más hechas (TST-F4-046). */
export function discosCargados(hechas: number, planificadas: number): number {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0 || hechas <= 0) return 0;
  return Math.min(Math.floor(planificadas), Math.floor(hechas));
}

/** La línea debajo del número; sin culpa (P4): dice cuánto falta, nunca que algo quedó sin hacer. */
export function lineaBarra(hechas: number, planificadas: number): string | null {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0) return null;
  if (hechas <= 0) return "Cada sesión de fuerza carga un disco.";
  if (hechas < planificadas) {
    const falta = planificadas - hechas;
    return falta === 1
      ? "Te falta 1 sesión para cargar la barra."
      : `Te faltan ${falta} sesiones para cargar la barra.`;
  }
  if (hechas === planificadas) return "Barra cargada.";
  return `Barra cargada y ${hechas - planificadas} de yapa.`;
}

// Medidas del dibujo (viewBox 320 × 72): barra fina al medio, topes y discos de 16 px con 4 px entre uno y otro.
const ANCHO = 320;
const ALTO = 72;
const MEDIO = ALTO / 2;
const TOPE_IZQ = 92;
const TOPE_DER = ANCHO - TOPE_IZQ;
const DISCO = 16;
const PASO = 20;
const ALTO_DISCO = 56;

type Disco = { clave: number; x: number; lado: "izq" | "der"; cargado: boolean };

/**
 * La línea del resumen de cierre cuando la sesión cargó un disco (DES-D4-21): cuál fue, y si con él la barra quedó llena.
 * Sin culpa (P4): nunca dice cuánto falta.
 */
export function lineaDiscoNuevo(hechas: number, planificadas: number): string | null {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0 || hechas <= 0) return null;
  if (hechas < planificadas) return `Cargaste el disco ${hechas} de ${planificadas}.`;
  if (hechas === planificadas) return `Cargaste el disco ${hechas} de ${planificadas}: barra cargada.`;
  return `Barra cargada y ${hechas - planificadas} de yapa.`;
}

/** Disco k (desde 0): los pares van a la izquierda y los impares a la derecha, del tope hacia afuera. */
function discos(planificadas: number, cargados: number): Disco[] {
  const total = Math.max(0, Math.floor(planificadas));
  return Array.from({ length: total }, (_, k) => {
    const lado = k % 2 === 0 ? "izq" : "der";
    const lugar = Math.floor(k / 2);
    const x = lado === "izq" ? TOPE_IZQ - 4 - DISCO - lugar * PASO : TOPE_DER + 4 + lugar * PASO;
    return { clave: k, x, lado, cargado: k < cargados };
  });
}

/**
 * El dibujo de la barra con sus discos (decorativo, `aria-hidden`). Los discos cargados desde `animarDesde` (contando desde
 * 0) entran deslizándose; los anteriores ya se vieron y quedan quietos.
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
  return (
    <svg
      className="barra-semana-svg"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      aria-hidden="true"
      focusable="false"
      data-completa={completa}
    >
      <rect className="barra-semana-barra" x={4} y={MEDIO - 3} width={ANCHO - 8} height={6} rx={3} />
      <rect className="barra-semana-tope" x={TOPE_IZQ} y={MEDIO - 12} width={8} height={24} rx={2} />
      <rect className="barra-semana-tope" x={TOPE_DER - 8} y={MEDIO - 12} width={8} height={24} rx={2} />
      {discos(planificadas, cargados).map((d) => {
        const entra = d.cargado && d.clave >= animarDesde;
        const clase = d.cargado ? `barra-semana-disco cargado${entra ? " entra" : ""}` : "barra-semana-disco";
        return (
          <rect
            key={d.clave}
            className={clase}
            data-lado={d.lado}
            style={entra ? { animationDelay: `${(d.clave - animarDesde) * 90}ms` } : undefined}
            x={d.x}
            y={MEDIO - ALTO_DISCO / 2}
            width={DISCO}
            height={ALTO_DISCO}
            rx={4}
          />
        );
      })}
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
  /** Desde qué disco se anima la entrada: los que la persona ya vio quedan quietos. */
  animarDesde?: number;
}) {
  const cargados = discosCargados(hechas, planificadas);
  const completa = planificadas > 0 && hechas >= planificadas;
  const linea = lineaBarra(hechas, planificadas);
  return (
    <figure
      className="barra-semana tarjeta"
      role="img"
      aria-label={`${hechas} de ${planificadas} sesiones de fuerza esta semana`}
      data-completa={completa}
    >
      <figcaption className="barra-semana-texto" aria-hidden="true">
        <span className="barra-semana-dato">
          <span className="barra-semana-numero">{hechas}</span>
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
