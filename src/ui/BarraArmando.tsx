// REQ-F1-05 · DES-F1-02 · TASK-D1-09
// La barra que se arma en el cuestionario del inicio (idea original que eligió Mauro): cada pregunta le suma un par de
// discos, uno a cada lado, de los más grandes a los más chicos, como se carga una barra de verdad. El par de la pregunta
// que se ve entra deslizándose; con la última pregunta la barra queda cargada y hace una repetición. Solo dibujo: el
// avance lo dicen el `progressbar` que la envuelve y "N de M".
import { useEffect, useRef } from "react";

const ANCHO = 320;
const ALTO = 56;
const MEDIO = ALTO / 2;
const TOPE_IZQ = 92;
const TOPE_DER = ANCHO - TOPE_IZQ;
/** Lugar para discos de cada lado, del tope a la punta de la barra. */
const LUGAR = TOPE_IZQ - 8;
const PASO_MAXIMO = 16;
const ALTO_MAYOR = 48;
const ALTO_MENOR = 22;

export type DiscoArmado = { clave: string; par: number; lado: "izq" | "der"; x: number; ancho: number; alto: number };

/** Los pares de discos de una barra de `total` preguntas: el primero junto al tope y el más alto; el último, el más bajo. */
export function discosArmando(total: number): DiscoArmado[] {
  const n = Math.max(0, Math.floor(Number.isFinite(total) ? total : 0));
  const paso = n > 0 ? Math.min(PASO_MAXIMO, LUGAR / n) : PASO_MAXIMO;
  const ancho = paso * 0.75;
  const lista: DiscoArmado[] = [];
  for (let par = 0; par < n; par++) {
    const alto = n === 1 ? ALTO_MAYOR : ALTO_MAYOR - ((ALTO_MAYOR - ALTO_MENOR) * par) / (n - 1);
    lista.push({ clave: `${par}-izq`, par, lado: "izq", x: TOPE_IZQ - 4 - ancho - par * paso, ancho, alto });
    lista.push({ clave: `${par}-der`, par, lado: "der", x: TOPE_DER + 4 + par * paso, ancho, alto });
  }
  return lista;
}

/** `cargados`: pares ya puestos (la pregunta que se ve incluida). El siguiente se marca como hueco. */
export function BarraArmando({ cargados, total }: { cargados: number; total: number }) {
  // Solo entra el par que se suma al avanzar: al volver con "Atrás" no se repite la animación.
  const visto = useRef(0);
  const entraDesde = visto.current;
  useEffect(() => {
    visto.current = Math.max(visto.current, cargados);
  }, [cargados]);
  const completa = total > 0 && cargados >= total;
  return (
    <svg
      className="barra-armando-dibujo"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      aria-hidden="true"
      focusable="false"
      data-completa={completa}
    >
      <g className="barra-armando-carga">
        <rect className="barra-semana-barra" x={4} y={MEDIO - 3} width={ANCHO - 8} height={6} rx={3} />
        <rect className="barra-semana-tope" x={TOPE_IZQ} y={MEDIO - 10} width={8} height={20} rx={2} />
        <rect className="barra-semana-tope" x={TOPE_DER - 8} y={MEDIO - 10} width={8} height={20} rx={2} />
        {discosArmando(total).map((d) => {
          const cargado = d.par < cargados;
          if (!cargado && d.par !== cargados) return null;
          const entra = cargado && d.par === cargados - 1 && d.par >= entraDesde;
          const clase = cargado ? `barra-semana-disco cargado${entra ? " entra" : ""}` : "barra-semana-disco";
          return (
            <rect
              key={d.clave}
              className={clase}
              data-lado={d.lado}
              data-par={d.par}
              x={d.x}
              y={MEDIO - d.alto / 2}
              width={d.ancho}
              height={d.alto}
              rx={Math.min(3, d.ancho / 3)}
            />
          );
        })}
      </g>
    </svg>
  );
}
