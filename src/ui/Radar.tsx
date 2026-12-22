// REQ-F7-15 · TST-F7-044 · TST-F7-045 · TASK-D4-41 · DES-D4-29 · TASK-D4-73
// Radar de atributos (DES-D4-29): un eje por atributo, empezando arriba. La marca de cada eje queda a una distancia del
// centro proporcional al puntaje. No calcula reglas: dibuja los puntajes y rangos que recibe.

export type EjeRadar = { nombre: string; puntaje: number | null; rango: string | null; atenuado?: boolean };

const CX = 170;
const CY = 140;
const R = 84;

/** Fracción del eje que ocupa un puntaje: de 0 a 1. Sin medir, no finito o negativo es 0; más de 100 es 1 (TST-F7-045). */
export function fraccionRadar(puntaje: number | null): number {
  if (puntaje === null || !Number.isFinite(puntaje) || puntaje <= 0) return 0;
  return Math.min(1, puntaje / 100);
}

/** Dirección del eje i de n: el primero apunta hacia arriba y siguen en sentido horario. */
function direccion(i: number, n: number): [number, number] {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return [Math.cos(a), Math.sin(a)];
}

/** Vértice de cada eje para sus puntajes, en coordenadas del dibujo. */
export function puntosRadar(puntajes: readonly (number | null)[]): [number, number][] {
  return puntajes.map((p, i) => {
    const [dx, dy] = direccion(i, puntajes.length);
    const f = fraccionRadar(p);
    return [CX + R * f * dx, CY + R * f * dy];
  });
}

const poligono = (puntos: readonly [number, number][]) =>
  puntos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Dónde va el rótulo de un eje: afuera del borde, alineado según el lado. */
function rotulo(i: number, n: number): { x: number; y: number; ancla: "start" | "middle" | "end" } {
  const [dx, dy] = direccion(i, n);
  const x = CX + (R + 14) * dx;
  const y = CY + (R + 14) * dy;
  const ancla = Math.abs(dx) < 0.3 ? "middle" : dx > 0 ? "start" : "end";
  // Arriba el rótulo sube, abajo baja y a los costados queda a la altura del vértice.
  const corrido = dy < -0.9 ? -22 : dy > 0.3 ? 12 : -4;
  return { x, y: y + corrido, ancla };
}

export function textoRadar(ejes: readonly EjeRadar[]): string {
  const partes = ejes.map((e) =>
    e.puntaje === null || e.rango === null
      ? `${e.nombre} sin medir`
      : `${e.nombre} ${e.puntaje} de 100, rango ${e.rango}`,
  );
  return `Tus atributos: ${partes.join("; ")}`;
}

export function Radar({ ejes }: { ejes: readonly EjeRadar[] }) {
  const n = ejes.length;
  if (n < 3) return null;
  const borde = puntosRadar(ejes.map(() => 100));
  const guia = puntosRadar(ejes.map(() => 50));
  const valores = puntosRadar(ejes.map((e) => e.puntaje));
  return (
    <figure className="radar" role="img" aria-label={textoRadar(ejes)}>
      <svg viewBox="0 0 340 280" aria-hidden="true" focusable="false">
        <polygon className="radar-borde" points={poligono(borde)} />
        <polygon className="radar-guia" points={poligono(guia)} />
        {borde.map(([x, y], i) => (
          <path key={ejes[i]?.nombre} className="radar-eje" d={`M${CX} ${CY}L${x.toFixed(1)} ${y.toFixed(1)}`} />
        ))}
        <polygon className="radar-valores" points={poligono(valores)} />
        {valores.map(([x, y], i) => (
          <circle
            key={ejes[i]?.nombre}
            className="radar-punto"
            data-eje={ejes[i]?.nombre}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            r={5}
          />
        ))}
        {ejes.map((e, i) => {
          const r = rotulo(i, n);
          return (
            <g key={e.nombre} textAnchor={r.ancla}>
              <text className="radar-nombre" x={r.x.toFixed(1)} y={r.y.toFixed(1)}>
                {e.nombre}
              </text>
              {e.puntaje === null || e.rango === null ? (
                <text className="radar-sin-medir" x={r.x.toFixed(1)} y={(r.y + 17).toFixed(1)}>
                  sin medir
                </text>
              ) : (
                // Pastilla con el color fijo del rango (AF-04, DES-D4-41): fondo y letra salen de los tokens --rango-*.
                // El `textAnchor` del grupo cambia con el lado, así que el centro de la pastilla se corre con él.
                <g
                  className={`radar-pastilla radar-pastilla-${e.atenuado === true ? "atenuada" : e.rango.toLowerCase()}`}
                >
                  <rect
                    x={(r.x + (r.ancla === "start" ? 14 : r.ancla === "end" ? -14 : 0) - 14).toFixed(1)}
                    y={(r.y + 3).toFixed(1)}
                    width={28}
                    height={24}
                    rx={6}
                  />
                  <text
                    className="radar-rango"
                    x={(r.x + (r.ancla === "start" ? 14 : r.ancla === "end" ? -14 : 0)).toFixed(1)}
                    y={(r.y + 22).toFixed(1)}
                    textAnchor="middle"
                  >
                    {e.rango}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
