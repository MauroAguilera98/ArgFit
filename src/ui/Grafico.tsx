// REQ-F10-05 · REQ-F10-06 · TST-F10-009 · TST-F10-010 · TST-F10-011 · TASK-F10-02 · TASK-D4-61 · TASK-D4-73
// REQ-F10-03 · REQ-F10-05 · TST-F10-005 · TST-F10-009 · TASK-F10-11 · DES-F10-02
// Gráfico accesible en SVG propio, sin librerías (DES-F10-02, DES-D1-06): líneas o barras con `viewBox` y ancho 100 % del
// contenedor (entra en 360 px sin scroll horizontal), "Ver como tabla" con las mismas filas, resumen en texto para el lector
// de pantalla y formas o patrones además del color. Con más de 200 puntos agrupa por semana. La línea se dibuja al
// aparecer y el punto más alto queda sellado.
import { type CSSProperties, useState } from "react";
import { inicioDeDia } from "../domain/semana";
import { semanaDe } from "../domain/tiempo";
import { fechaCorta, fechaLegible } from "./fechas";

export type PuntoGrafico = {
  /** Día lógico o texto del eje. */
  fecha: string;
  valor: number;
  /** Texto completo de la fila, para el lector de pantalla y la tabla. */
  etiqueta: string;
  /** Estado de una barra o un punto: se distingue con patrón o forma, no solo con color. */
  marca?: "cumplida" | "pausa" | null;
};
export type LineaReferencia = { valor: number; nombre: string };

type Props = {
  titulo: string;
  tipo: "linea" | "barras";
  puntos: readonly PuntoGrafico[];
  lineas?: readonly LineaReferencia[];
  /** Resumen en texto ("Fuerza: de 48 a 57 en 3 meses, rango C"). */
  resumen: string;
  /** Nombre de la columna del valor en la tabla ("Puntaje", "XP"). */
  columnaValor: string;
  /** Texto de un valor en el eje, el aviso de un solo dato y la tabla (la carga pasa la unidad con coma decimal). */
  formato?: ((valor: number) => string) | undefined;
};

export const MAX_PUNTOS = 200;
const ANCHO = 320;
const ALTO = 184;
const MARGEN = 8;
/** Espacio a la izquierda para los valores del eje y abajo para las fechas. */
const IZQ = 34;
const BAJO = 24;
/** Tamaño del texto dentro del dibujo, en unidades del viewBox. */
const TEXTO = 12;

/** Con más de 200 puntos se queda el último de cada semana (DES-F10-02). */
export function agruparPorSemana(puntos: readonly PuntoGrafico[]): PuntoGrafico[] {
  if (puntos.length <= MAX_PUNTOS) return [...puntos];
  const porSemana = new Map<string, PuntoGrafico>();
  for (const p of puntos) {
    let clave = p.fecha;
    try {
      clave = semanaDe(inicioDeDia(p.fecha));
    } catch {
      // Una fecha que no es un día lógico queda como está.
    }
    porSemana.set(clave, p);
  }
  return [...porSemana.values()];
}

export function Grafico({ titulo, tipo, puntos: todos, lineas = [], resumen, columnaValor, formato }: Props) {
  const [tabla, setTabla] = useState(false);
  const vistos = new Map<string, number>();
  // Clave estable: la fecha y cuántas veces ya apareció (un día puede tener más de una sesión).
  const puntos = agruparPorSemana(todos).map((p) => {
    const n = (vistos.get(p.fecha) ?? 0) + 1;
    vistos.set(p.fecha, n);
    return { ...p, clave: `${p.fecha}#${n}` };
  });
  const texto = (v: number): string => (formato ? formato(v) : String(v));
  const valores = [...puntos.map((p) => p.valor), ...lineas.map((l) => l.valor)];
  const maximo = Math.max(1, ...valores);
  const minimo = tipo === "barras" ? 0 : Math.min(0, ...valores);
  const rango = Math.max(1, maximo - minimo);
  const base = ALTO - BAJO;
  const y = (v: number) => base - ((v - minimo) / rango) * (base - 2 * MARGEN);
  const x = (i: number) =>
    puntos.length <= 1 ? (IZQ + ANCHO - MARGEN) / 2 : IZQ + (i * (ANCHO - MARGEN - IZQ)) / (puntos.length - 1);
  const ancho = (ANCHO - MARGEN - IZQ) / Math.max(1, puntos.length);
  // TASK-D4-61: el valor más alto va en amarillo sol (el primero, si hay empate); un máximo en cero no se destaca.
  const tope = Math.max(...puntos.map((q) => q.valor));
  const iMax = maximo > 0 ? puntos.findIndex((p) => p.valor === tope) : -1;
  const idPatron = `patron-${titulo.replace(/\W+/g, "-")}`;
  return (
    <figure style={{ margin: "16px 0", maxWidth: "100%" }}>
      <figcaption>
        <strong>{titulo}</strong>
      </figcaption>
      <p>{resumen}</p>
      {!tabla && tipo === "linea" && puntos.length < 2 && (
        <p role="note" className="grafico-pocos">
          {puntos.length === 0
            ? "Todavía no hay datos para dibujar."
            : `Hay un solo dato: ${puntos[0] ? texto(puntos[0].valor) : ""} (${columnaValor}, ${puntos[0] ? fechaLegible(puntos[0].fecha) : ""}). Necesitás al menos 2 para ver la tendencia.`}
        </p>
      )}
      {!tabla && !(tipo === "linea" && puntos.length < 2) && (
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          width="100%"
          height={ALTO}
          role="img"
          aria-label={`${titulo}. ${resumen}`}
          style={{ display: "block", maxWidth: "100%", height: "auto", aspectRatio: `${ANCHO} / ${ALTO}` }}
        >
          <defs>
            <pattern id={idPatron} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" className="grafico-trazo" strokeWidth="2" />
            </pattern>
          </defs>
          <line x1={IZQ} y1={base} x2={ANCHO - MARGEN} y2={base} stroke="currentColor" opacity="0.6" />
          <line x1={IZQ} y1={MARGEN} x2={IZQ} y2={base} stroke="currentColor" opacity="0.6" />
          <text x={IZQ - 4} y={MARGEN + TEXTO - 2} fontSize={TEXTO} textAnchor="end" fill="currentColor">
            {formato ? formato(maximo) : Math.round(maximo * 10) / 10}
          </text>
          <text x={IZQ - 4} y={base} fontSize={TEXTO} textAnchor="end" fill="currentColor">
            {formato ? formato(minimo) : Math.round(minimo * 10) / 10}
          </text>
          <text x={IZQ} y={ALTO - 4} fontSize={TEXTO} textAnchor="start" fill="currentColor">
            {puntos[0] ? fechaCorta(puntos[0].fecha) : ""}
          </text>
          <text x={ANCHO - MARGEN} y={ALTO - 4} fontSize={TEXTO} textAnchor="end" fill="currentColor">
            {puntos.length > 1 ? fechaCorta(puntos[puntos.length - 1]?.fecha ?? "") : ""}
          </text>
          {lineas.map((l) => (
            <g key={l.nombre}>
              <line
                x1={IZQ}
                x2={ANCHO - MARGEN}
                y1={y(l.valor)}
                y2={y(l.valor)}
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity="0.5"
              />
              {/* 12 unidades del viewBox: a 360 px de pantalla el dibujo casi no escala, así que son unos 12 px. Cerca del
                  borde de arriba el nombre va debajo de la línea para que no se corte. */}
              <text
                x={ANCHO - MARGEN}
                y={y(l.valor) - 3 < TEXTO ? y(l.valor) + TEXTO : y(l.valor) - 3}
                fontSize={TEXTO}
                textAnchor="end"
                fill="currentColor"
              >
                {l.nombre}
              </text>
            </g>
          ))}
          {tipo === "linea" ? (
            // Idea original que eligió Mauro (DES-F10-02): la línea se dibuja de izquierda a derecha, cada punto
            // aparece cuando la línea llega (`--dibujo-t`, de 0 a 1) y el más alto queda con un sello.
            <g className="grafico-dibujo">
              <polyline
                fill="none"
                className="grafico-trazo grafico-linea"
                strokeWidth="2"
                points={puntos.map((p, i) => `${x(i)},${y(p.valor)}`).join(" ")}
              />
              {iMax >= 0 && (
                <circle
                  className="grafico-sello"
                  cx={x(iMax)}
                  cy={y(puntos[iMax]?.valor ?? 0)}
                  r={9}
                  aria-hidden="true"
                />
              )}
              {puntos.map((p, i) => {
                const t = Math.round((i / Math.max(1, puntos.length - 1)) * 100) / 100;
                return (
                  <circle
                    key={p.clave}
                    cx={x(i)}
                    cy={y(p.valor)}
                    r={i === iMax ? 5 : 3.5}
                    className={i === iMax ? "grafico-maximo" : "grafico-relleno"}
                    data-t={t}
                    style={{ "--dibujo-t": t } as CSSProperties}
                  />
                );
              })}
            </g>
          ) : (
            puntos.map((p, i) => {
              const alto = base - y(p.valor);
              return (
                <g key={p.clave}>
                  <rect
                    x={IZQ + i * ancho + 1}
                    y={y(p.valor)}
                    width={Math.max(1, ancho - 2)}
                    height={Math.max(0, alto)}
                    className={
                      i === iMax
                        ? "grafico-maximo"
                        : p.marca === "pausa"
                          ? "grafico-trazo"
                          : "grafico-relleno grafico-trazo"
                    }
                    fill={p.marca === "pausa" && i !== iMax ? `url(#${idPatron})` : undefined}
                    fillOpacity={p.marca === "cumplida" || i === iMax ? 1 : 0.55}
                  />
                  {p.marca === "pausa" && (
                    <text
                      x={IZQ + i * ancho + ancho / 2}
                      y={base - 2}
                      fontSize={TEXTO}
                      textAnchor="middle"
                      fill="currentColor"
                    >
                      P
                    </text>
                  )}
                </g>
              );
            })
          )}
        </svg>
      )}
      {!tabla && !(tipo === "linea" && puntos.length < 2) && (
        <p className="grafico-leyenda">
          {iMax >= 0 && (
            <span>
              <span
                className={tipo === "linea" ? "grafico-leyenda-punto" : "grafico-leyenda-barra"}
                aria-hidden="true"
              />
              {tipo === "linea" ? "Punto destacado: el más alto." : "Barra destacada: la más alta."}
            </span>
          )}
          {puntos.some((p) => p.marca === "pausa") && (
            <span>
              <b aria-hidden="true">P</b> Semana en pausa.
            </span>
          )}
          {puntos.some((p) => p.marca === "cumplida") && (
            <span>
              <span className="grafico-leyenda-llena" aria-hidden="true" />
              Barra llena: semana cumplida.
            </span>
          )}
        </p>
      )}
      <p>
        <button type="button" className="alternar-vista" aria-pressed={tabla} onClick={() => setTabla((t) => !t)}>
          {tabla ? "Ver gráfico" : "Ver como tabla"}
        </button>
      </p>
      {tabla && (
        <div style={{ overflowX: "auto", maxWidth: "100%" }}>
          <table className="evolucion-tabla">
            <caption>{titulo}</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">{columnaValor}</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {puntos.map((p, i) => (
                <tr key={p.clave}>
                  <th scope="row">{fechaLegible(p.fecha)}</th>
                  <td>{texto(p.valor)}</td>
                  <td>
                    {p.marca === "cumplida" ? "cumplida" : p.marca === "pausa" ? "pausa" : ""}
                    {i === iMax && <span className="grafico-maximo-texto">{p.marca ? " · " : ""}más alto</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}
