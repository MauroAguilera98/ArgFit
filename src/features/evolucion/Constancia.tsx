// REQ-F10-08 · TST-F10-015 · TST-F10-016 · TASK-F10-09 · DES-F10-04 · REQ-F10-10 · TST-F10-020 · TST-F10-031
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07 · REQ-F10-11 · TST-F10-032 · TASK-D4-48
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// Mapa de constancia (DES-F10-04): un cuadrado por día de las semanas del período elegido (1, 4 o 13; REQ-F10-08). Solo dibuja lo que devuelve
// `constancia`; el total y cada semana van también en texto, para no depender del color. Los días con alguna sesión
// completa se pueden tocar (DES-F10-07): un botón encima de su cuadrado abre debajo el detalle de ese día. El día elegido
// vive solo en la pantalla.
import { useState } from "react";
import {
  type Constancia as DatosConstancia,
  fechaDiaConstancia,
  type SesionDelHistorial,
  textoDiaConstancia,
  textoSemanaConstancia,
} from "../../domain/evolucion";
import type { DiaLogico, EjercicioPropio } from "../../domain/tipos";
import { DetalleSesion, duracionYEjercicios, TIPO_TEXTO } from "./DetalleSesion";

export const LADO = 20;
export const PASO = 25;
const MARGEN_IZQ = 20;
const INICIALES = ["L", "M", "X", "J", "V", "S", "D"] as const;

/** Ancho del dibujo en unidades del `viewBox`; cada día que se puede tocar ocupa un `PASO` entero (con la separación). */
export const anchoMapa = (semanas: number): number => MARGEN_IZQ + PASO * semanas - (PASO - LADO);
const altoMapa = PASO * 7 - (PASO - LADO);

/** "esta semana" con una sola columna; si no, "las últimas N semanas". */
const tramo = (semanas: number): string => (semanas === 1 ? "esta semana" : `las últimas ${semanas} semanas`);
const dias = (n: number): string => (n === 1 ? "día entrenado" : "días entrenados");

export const textoConstancia = (c: DatosConstancia): string =>
  `${c.diasEntrenados} ${dias(c.diasEntrenados)} en ${tramo(c.semanas.length)}`;

/** Ancho máximo del dibujo en px: con 12 semanas o más llena 420 px; con menos, los cuadrados quedan del mismo tamaño. */
const ANCHO_MAXIMO = 420;
const anchoMaximo = (semanas: number): number =>
  Math.min(ANCHO_MAXIMO, Math.round((ANCHO_MAXIMO * anchoMapa(semanas)) / anchoMapa(12)));

type Props = {
  datos: DatosConstancia;
  /** Las sesiones completas y cortadas de un día, con su detalle (REQ-F10-10). */
  sesionesDelDia: (dia: DiaLogico) => SesionDelHistorial[];
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
};

const porciento = (n: number, total: number) => `${(100 * n) / total}%`;

export function Constancia({ datos, sesionesDelDia, propios }: Props) {
  const [elegido, setElegido] = useState<{ dia: DiaLogico; indice: number } | null>(null);
  const ancho = anchoMapa(datos.semanas.length);
  const conSesiones = datos.semanas.filter((s) => s.fuerza + s.movilidad > 0 || s.pausa);
  const delDia = elegido === null ? [] : sesionesDelDia(elegido.dia);
  return (
    <section className="constancia" aria-labelledby="titulo-constancia">
      <h2 id="titulo-constancia">Tu constancia</h2>
      <p className="constancia-total">
        <strong>{datos.diasEntrenados}</strong> {`${dias(datos.diasEntrenados)} en ${tramo(datos.semanas.length)}`}
      </p>
      <div className="constancia-lienzo" style={{ maxWidth: `${anchoMaximo(datos.semanas.length)}px` }}>
        <svg
          className="constancia-mapa"
          viewBox={`0 0 ${ancho} ${altoMapa}`}
          role="img"
          aria-label={`Mapa de constancia: ${textoConstancia(datos)}`}
        >
          {INICIALES.map((letra, d) => (
            <text key={letra} className="constancia-letra" x={10} y={d * PASO + 15} textAnchor="middle">
              {letra}
            </text>
          ))}
          {/* Las semanas en pausa llevan una franja detrás de sus días (pedido de Mauro, DES-F10-04). */}
          {datos.semanas.map((s, i) =>
            s.pausa ? (
              <rect
                key={`pausa-${s.lunes}`}
                className="constancia-pausa"
                data-semana={s.lunes}
                x={MARGEN_IZQ + i * PASO - 1}
                y={0}
                width={LADO + 2}
                height={altoMapa}
                rx={6}
              />
            ) : null,
          )}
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
          {/* Una sesión cortada (incompleta) se marca con una raya en diagonal sobre su día (pedido de Mauro, REQ-F10-14). */}
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) =>
              d.cortadas > 0 ? (
                <line
                  key={`cortada-${d.dia}`}
                  className="constancia-cortada"
                  data-dia={d.dia}
                  x1={MARGEN_IZQ + i * PASO + 4}
                  y1={j * PASO + LADO - 4}
                  x2={MARGEN_IZQ + i * PASO + LADO - 4}
                  y2={j * PASO + 4}
                />
              ) : null,
            ),
          )}
        </svg>
        {/* Solo los días con alguna sesión completa o cortada son botones; los demás quedan como cuadrados del dibujo (TST-F10-031). */}
        <div className="constancia-toques">
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) => {
              if (d.futuro || d.sesiones + d.cortadas === 0) return null;
              const abierto = elegido?.dia === d.dia;
              return (
                <button
                  key={d.dia}
                  type="button"
                  className="constancia-toque"
                  data-dia={d.dia}
                  aria-pressed={abierto}
                  aria-controls={abierto ? "constancia-detalle" : undefined}
                  aria-label={textoDiaConstancia(d, j)}
                  style={{
                    left: porciento(MARGEN_IZQ + i * PASO - (PASO - LADO) / 2, ancho),
                    top: porciento(j * PASO - (PASO - LADO) / 2, altoMapa),
                    width: porciento(PASO, ancho),
                    height: porciento(PASO, altoMapa),
                  }}
                  onClick={() => setElegido(abierto ? null : { dia: d.dia, indice: j })}
                />
              );
            }),
          )}
        </div>
      </div>
      <ul className="constancia-leyenda" aria-hidden="true">
        <li data-tipo="fuerza">fuerza</li>
        <li data-tipo="movilidad">movilidad o postura</li>
        <li data-tipo="hoy">hoy</li>
        {datos.semanas.some((s) => s.pausa) && <li data-tipo="pausa">semana en pausa</li>}
        {datos.semanas.some((s) => s.dias.some((d) => d.cortadas > 0)) && <li data-tipo="cortada">sesión cortada</li>}
      </ul>
      <ul className="solo-lector">
        {conSesiones.map((s) => (
          <li key={s.lunes}>{textoSemanaConstancia(s)}</li>
        ))}
      </ul>
      {elegido !== null && (
        <section
          id="constancia-detalle"
          className="constancia-detalle"
          aria-label={`Sesiones del ${fechaDiaConstancia(elegido.dia, elegido.indice)}`}
        >
          <h3>{fechaDiaConstancia(elegido.dia, elegido.indice)}</h3>
          {delDia.map((s) => (
            <article key={s.id} className="constancia-detalle-sesion">
              <p className="constancia-detalle-cabeza">
                <strong>{s.nombreDia ?? TIPO_TEXTO[s.tipo]}</strong>
                {s.cortada && <span className="constancia-etiqueta-cortada"> · cortada</span>} ·{" "}
                {duracionYEjercicios(s)}
              </p>
              <DetalleSesion sesion={s} propios={propios} />
            </article>
          ))}
        </section>
      )}
    </section>
  );
}
