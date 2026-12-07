// REQ-F2-13 · TST-F2-032 · TASK-D4-25 · TASK-D4-44 · DES-D4-26
// Una ilustración de fuente abierta (CC BY-SA 4.0): la silueta se usa como máscara y se pinta con el color del texto, así sigue
// al tema claro y al oscuro. Mismo movimiento y mismo texto alternativo que las propias (DES-D4-06, D56).
import { CREDITO_ABIERTAS } from "../../catalogo/creditosAbiertas";
import type { FlechaAbierta } from "../../catalogo/flechasAbiertas";
import type { IlustracionAbierta as Abierta } from "../../catalogo/ilustracionesAbiertas";
import { ladoAfuera, trazoFlecha } from "../../ui/figura/flecha";

/** Una posición sola. La tarjeta de la Biblioteca la usa así, quieta: es decorativa y el crédito está en la ficha. */
export function Dibujo({ url, clase }: { url: string; clase?: string }) {
  const mascara = `url("${url}")`;
  return (
    <span
      className={clase === undefined ? "abierta-dibujo" : `abierta-dibujo ${clase}`}
      style={{ maskImage: mascara, WebkitMaskImage: mascara }}
      aria-hidden="true"
    />
  );
}

/** El cuadro de la flecha mide 100 x 100 (porcentaje del dibujo): la mitad del cuadro de la figura propia. */
const ESCALA_FLECHA = 0.5;

/** La flecha del recorrido sobre el dibujo (D106), con el color de la marca. Va encima, en la misma celda. */
export function FlechaSobreDibujo({ flecha }: { flecha: FlechaAbierta }) {
  const [x1, y1, x2, y2, cx, cy] = flecha;
  const trazo = trazoFlecha([x1, y1], [x2, y2], ladoAfuera([x1, y1], [x2, y2], [cx, cy]), ESCALA_FLECHA);
  return (
    <svg className="abierta-capa abierta-flecha" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g data-marca="flecha">
        <path d={trazo.cuerpo} fill="none" stroke="var(--marca)" strokeWidth={1.4} strokeLinecap="round" />
        <path d={trazo.punta} fill="var(--marca)" stroke="var(--marca)" strokeWidth={0.5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

type Props = { nombre: string; abierta: Abierta; flecha?: FlechaAbierta | undefined };

export function IlustracionAbierta({ nombre, abierta, flecha }: Props) {
  const { inicio, final } = abierta;
  return (
    <>
      <figure
        className="ilustracion"
        role="img"
        aria-label={
          final === undefined ? `${nombre}: posición a sostener` : `${nombre}: posición de inicio y posición final`
        }
      >
        {final === undefined ? (
          <div className="ilustracion-sola">
            <Dibujo url={inicio} />
          </div>
        ) : (
          <>
            <div className="ilustracion-animada abierta-pila">
              <Dibujo url={inicio} clase="abierta-capa fig-a" />
              <Dibujo url={final} clase="abierta-capa fig-b" />
              {flecha !== undefined && <FlechaSobreDibujo flecha={flecha} />}
            </div>
            <div className="ilustracion-quieta" data-testid="ilustracion-quieta">
              <div>
                <Dibujo url={inicio} />
                <p aria-hidden="true">Inicio</p>
              </div>
              <div>
                <div className="abierta-pila">
                  <Dibujo url={final} clase="abierta-capa" />
                  {flecha !== undefined && <FlechaSobreDibujo flecha={flecha} />}
                </div>
                <p aria-hidden="true">Final</p>
              </div>
            </div>
          </>
        )}
      </figure>
      <p className="ilustracion-credito">{CREDITO_ABIERTAS}</p>
    </>
  );
}
