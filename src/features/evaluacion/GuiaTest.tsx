// REQ-F3-01 · REQ-F3-02 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52
// La imagen guía de una medición de los tests de movilidad y postura (DES-D4-52). Si la guía tiene ilustración nueva, la muestra
// en el mismo recuadro y con el mismo movimiento que las ilustraciones nuevas de la ficha (DES-D4-42): dos capas de la misma
// imagen que alternan con el fundido de siempre. Cada capa lleva encima su marca de D104 en una capa SVG con las coordenadas de
// la imagen (800 × 600), recortada y animada con ella: la marca de inicio acompaña a la figura de inicio y la de final a la de
// final. Con "reducir movimiento", la imagen entera y quieta con las marcas de las dos figuras. Sin el aviso de errores de las
// ilustraciones nuevas. Sin imagen nueva, o si la imagen no carga, la figura de contorno de siempre con su marca: nunca una
// imagen rota ni un recuadro vacío.
import { useState } from "react";
import type { Ilustracion } from "../../catalogo/figura";
import { guiaNuevaDe, type MarcaFigura, type TipoGuia } from "../../catalogo/guiasNuevas";
import { ALTO_NUEVA, ANCHO_NUEVA } from "../../catalogo/movimientoNuevas";
import { IlustracionEjercicio } from "../../ui/figura/Figura";
import { estilosCapas, MARCO_FICHA, useMovimientoReducido } from "../biblioteca/IlustracionNueva";

/** Grosor del trazo y tamaños de la marca, en píxeles de la imagen: el recuadro mide unos 330 px a 360 px de pantalla (≈ 0,41). */
const TRAZO = 6;
const RADIO_PUNTO = 10;
const TAMANO_NUMERO = 30;

/** La marca de una figura, en coordenadas de la imagen. El aro, los puntos y los números llevan un halo del fondo de la imagen
 * para leerse también encima de partes oscuras del dibujo (pared, pelo, zapatillas). */
function Marca({ marca }: { marca: MarcaFigura }) {
  if (marca.tipo === "aro")
    return (
      <>
        <circle
          data-halo="aro"
          cx={marca.centro[0]}
          cy={marca.centro[1]}
          r={marca.radio}
          fill="none"
          stroke="var(--fondo-imagen)"
          strokeWidth={TRAZO + 6}
        />
        <circle
          data-marca="aro"
          cx={marca.centro[0]}
          cy={marca.centro[1]}
          r={marca.radio}
          fill="none"
          stroke="var(--marca-imagen)"
          strokeWidth={TRAZO}
        />
      </>
    );
  return (
    <>
      {marca.puntos.map((p) => (
        <g key={p.numero} data-marca="puntaje">
          <circle
            cx={p.en[0]}
            cy={p.en[1]}
            r={RADIO_PUNTO}
            fill="var(--marca-imagen)"
            stroke="var(--fondo-imagen)"
            strokeWidth={3}
          />
          <text
            x={p.rotulo[0]}
            y={p.rotulo[1]}
            fontSize={TAMANO_NUMERO}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--marca-imagen)"
            stroke="var(--fondo-imagen)"
            strokeWidth={6}
            paintOrder="stroke"
          >
            {p.numero}
          </text>
        </g>
      ))}
    </>
  );
}

/** La capa SVG de las marcas, del tamaño de la imagen: la de una figura (capas animadas) o las dos (imagen quieta). */
function CapaMarcas({ inicio, final }: { inicio?: MarcaFigura; final?: MarcaFigura }) {
  return (
    <svg className="guia-marcas" viewBox={`0 0 ${ANCHO_NUEVA} ${ALTO_NUEVA}`} aria-hidden="true" focusable="false">
      {inicio !== undefined && <Marca marca={inicio} />}
      {final !== undefined && <Marca marca={final} />}
    </svg>
  );
}

type Props = {
  tipo: TipoGuia;
  /** La clave de la medición (en movilidad trae el lado: "hombros_izq"). */
  clave: string;
  /** "Imagen guía: <consigna>". */
  nombre: string;
  /** La guía de contorno de siempre: se muestra si no hay imagen nueva o si no carga. */
  guia: Ilustracion | undefined;
};

export function GuiaTest({ tipo, clave, nombre, guia }: Props) {
  const nueva = guiaNuevaDe(tipo, clave);
  const reducido = useMovimientoReducido();
  // La dirección que no cargó: si la medición cambia a otra imagen, se vuelve a intentar.
  const [fallo, setFallo] = useState<string | null>(null);
  if (nueva === undefined || fallo === nueva.url)
    return guia === undefined ? null : <IlustracionEjercicio nombre={nombre} ilustracion={guia} />;
  const alFallar = () => setFallo(nueva.url);
  const etiqueta = `${nombre}: posición de inicio y posición final`;

  if (reducido)
    return (
      <div className="ilustracion-nueva guia-nueva" role="img" aria-label={etiqueta}>
        <div className="guia-nueva-capa guia-nueva-entera">
          <img src={nueva.url} alt="" width={ANCHO_NUEVA} height={ALTO_NUEVA} onError={alFallar} />
          <CapaMarcas inicio={nueva.marca.inicio} final={nueva.marca.final} />
        </div>
      </div>
    );

  const estilos = estilosCapas(nueva.recorte, MARCO_FICHA);
  return (
    <div className="ilustracion-nueva ilustracion-nueva-animada guia-nueva" role="img" aria-label={etiqueta}>
      <div className="nueva-ventana" data-testid="nueva-ventana" style={estilos.ventana}>
        <div className="nueva-capa guia-nueva-capa fig-a" data-figura="inicio" style={estilos.inicio}>
          <img src={nueva.url} alt="" onError={alFallar} />
          <CapaMarcas inicio={nueva.marca.inicio} />
        </div>
        <div className="nueva-capa guia-nueva-capa fig-b" data-figura="final" style={estilos.final}>
          <img src={nueva.url} alt="" onError={alFallar} />
          <CapaMarcas final={nueva.marca.final} />
        </div>
      </div>
    </div>
  );
}
