// REQ-F2-13 · TST-F2-032 · TASK-D4-25 · DES-D4-26
// Una ilustración de fuente abierta (CC BY-SA 4.0): la silueta se usa como máscara y se pinta con el color del texto, así sigue
// al tema claro y al oscuro. Mismo movimiento y mismo texto alternativo que las propias (DES-D4-06, D56).
import { CREDITO_ABIERTAS } from "../../catalogo/creditosAbiertas";
import type { IlustracionAbierta as Abierta } from "../../catalogo/ilustracionesAbiertas";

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

type Props = { nombre: string; abierta: Abierta };

export function IlustracionAbierta({ nombre, abierta }: Props) {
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
            </div>
            <div className="ilustracion-quieta" data-testid="ilustracion-quieta">
              <div>
                <Dibujo url={inicio} />
                <p aria-hidden="true">Inicio</p>
              </div>
              <div>
                <Dibujo url={final} />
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
