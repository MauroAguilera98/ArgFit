// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// Mapa de constancia (DES-F10-04): un cuadrado por día de las últimas 12 semanas. Solo dibuja lo que devuelve
// `constancia`; el total y cada semana van también en texto, para no depender del color.
import { type Constancia as DatosConstancia, textoSemanaConstancia } from "../../domain/evolucion";

const LADO = 20;
const PASO = 25;
const MARGEN_IZQ = 20;
const INICIALES = ["L", "M", "X", "J", "V", "S", "D"] as const;

export const textoConstancia = (c: DatosConstancia): string =>
  `${c.diasEntrenados} ${c.diasEntrenados === 1 ? "día entrenado" : "días entrenados"} en las últimas ${c.semanas.length} semanas`;

export function Constancia({ datos }: { datos: DatosConstancia }) {
  const ancho = MARGEN_IZQ + PASO * datos.semanas.length - (PASO - LADO);
  const alto = PASO * 7 - (PASO - LADO);
  const conSesiones = datos.semanas.filter((s) => s.fuerza + s.movilidad > 0);
  return (
    <section className="constancia" aria-labelledby="titulo-constancia">
      <h2 id="titulo-constancia">Tu constancia</h2>
      <p className="constancia-total">
        <strong>{datos.diasEntrenados}</strong>{" "}
        {`${datos.diasEntrenados === 1 ? "día entrenado" : "días entrenados"} en las últimas ${datos.semanas.length} semanas`}
      </p>
      <svg
        className="constancia-mapa"
        viewBox={`0 0 ${ancho} ${alto}`}
        role="img"
        aria-label={`Mapa de constancia: ${textoConstancia(datos)}`}
      >
        {INICIALES.map((letra, d) => (
          <text key={letra} className="constancia-letra" x={10} y={d * PASO + 15} textAnchor="middle">
            {letra}
          </text>
        ))}
        {datos.semanas.map((s, i) =>
          s.dias.map((d, j) => (
            <rect
              key={d.dia}
              className="constancia-dia"
              data-dia={d.dia}
              data-tipo={d.futuro ? "futuro" : (d.tipo ?? "vacio")}
              data-hoy={d.hoy ? "si" : undefined}
              x={MARGEN_IZQ + i * PASO + 1}
              y={j * PASO + 1}
              width={LADO - 2}
              height={LADO - 2}
              rx={4}
            />
          )),
        )}
      </svg>
      <ul className="constancia-leyenda" aria-hidden="true">
        <li data-tipo="fuerza">fuerza</li>
        <li data-tipo="movilidad">movilidad o postura</li>
        <li data-tipo="hoy">hoy</li>
      </ul>
      <ul className="solo-lector">
        {conSesiones.map((s) => (
          <li key={s.lunes}>{textoSemanaConstancia(s)}</li>
        ))}
      </ul>
    </section>
  );
}
