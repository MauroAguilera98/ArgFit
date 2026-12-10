// REQ-F5-24 · TST-F5-069 · TST-F5-070 · TST-F5-071 · TASK-F5-15 · DES-F5-06 · DES-D4-44 · TASK-D4-62
// "¿Qué discos pongo?" (DES-F5-06): ventana emergente que solo muestra la barra y los discos de cada lado para la carga
// escrita. No escribe en el campo ni en la base. La cuenta la hace `discosPorLado` (domain/discos.ts).
import { useId } from "react";
import { type ArmadoBarra, discosPorLado, listaDeDiscos, numeroTexto } from "../../domain/discos";
import type { Unidad } from "../../domain/tipos";
import { Ventana } from "../../ui/Ventana";
import { boton } from "../estilos";

type Props = {
  /** Carga total escrita, con la barra incluida, en centésimas de `unidad`. */
  carga: number;
  unidad: Unidad;
  barra: number;
  discos: readonly number[];
  alCerrar: () => void;
};

const ANCHO = 240;
const ALTO = 100;
const CENTRO = ALTO / 2;
/** Donde terminan las mangas por dentro: los discos se apilan hacia afuera desde acá. */
const TOPE_IZQ = 84;
const TOPE_DER = ANCHO - TOPE_IZQ;
const LUGAR = TOPE_IZQ - 8;

/** Dibujo simple de la barra con los discos de cada lado; decorativo, el texto dice lo mismo. */
function Dibujo({ porLado, mayor }: { porLado: readonly number[]; mayor: number }) {
  const paso = porLado.length === 0 ? 0 : Math.min(10, LUGAR / porLado.length);
  const ancho = Math.max(2, paso - 2);
  const alto = (d: number) => 24 + (60 * d) / Math.max(1, mayor);
  return (
    <svg className="discos-dibujo" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true" focusable="false">
      <rect className="discos-barra" x={4} y={CENTRO - 3} width={ANCHO - 8} height={6} rx={2} />
      {porLado.map((d, i) => {
        const h = alto(d);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: los discos se repiten y su orden es fijo.
          <g key={i}>
            <rect
              className="discos-disco"
              x={TOPE_IZQ - (i + 1) * paso}
              y={CENTRO - h / 2}
              width={ancho}
              height={h}
              rx={2}
            />
            <rect
              className="discos-disco"
              x={TOPE_DER + i * paso + 2}
              y={CENTRO - h / 2}
              width={ancho}
              height={h}
              rx={2}
            />
          </g>
        );
      })}
    </svg>
  );
}

function Detalle({
  armado,
  carga,
  barra,
  unidad,
}: {
  armado: ArmadoBarra;
  carga: number;
  barra: number;
  unidad: Unidad;
}) {
  const kg = (c: number) => `${numeroTexto(c)} ${unidad}`;
  if (armado.tipo === "menor") {
    return (
      <p className="discos-linea">
        La carga ({kg(carga)}) es menor que la barra: la barra sola pesa {kg(barra)}.
      </p>
    );
  }
  if (armado.tipo === "barra sola") return <p className="discos-linea">Con {kg(carga)} va la barra sola.</p>;
  return (
    <>
      <p className="discos-linea">
        <strong>De cada lado: {armado.porLado.length === 0 ? "ningún disco" : listaDeDiscos(armado.porLado)}</strong>
      </p>
      {!armado.exacto && <p className="discos-linea">Lo más cercano sin pasarte: {kg(armado.total)}</p>}
    </>
  );
}

export function VentanaDiscos({ carga, unidad, barra, discos, alCerrar }: Props) {
  const idTitulo = useId();
  const armado = discosPorLado(carga, barra, discos);
  return (
    <Ventana idTitulo={idTitulo}>
      <h2 id={idTitulo}>¿Qué discos pongo?</h2>
      <p className="discos-linea">
        Para {numeroTexto(carga)} {unidad}:
      </p>
      <p className="discos-linea">
        <strong>
          Barra de {numeroTexto(barra)} {unidad}
        </strong>
      </p>
      <Detalle armado={armado} carga={carga} barra={barra} unidad={unidad} />
      {/* DES-D4-44: con la carga menor que la barra no se dibuja una barra vacía; el texto de arriba lo explica. */}
      {armado.tipo !== "menor" && (
        <Dibujo porLado={armado.tipo === "discos" ? armado.porLado : []} mayor={Math.max(0, ...discos)} />
      )}
      <p>
        <button type="button" className="primario" style={{ ...boton, width: "100%" }} onClick={alCerrar}>
          Cerrar
        </button>
      </p>
    </Ventana>
  );
}
