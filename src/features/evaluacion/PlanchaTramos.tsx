// REQ-F3-03 · TST-F3-007 · DES-F3-02 · TASK-D1-09
// Los tramos de la plancha (idea original que eligió Mauro): dentro del cronómetro, debajo del número, seis tramos de 10 s. Cada 10 s se enciende
// uno; al completar el minuto, la fila hace un pulso y vuelve a empezar. Solo dibujo: el tiempo lo dice el cronómetro. No
// muestra ninguna marca anterior (D134).

/** Segundos de cada tramo y tramos por vuelta (un minuto). */
export const SEGUNDOS_TRAMO = 10;
export const TRAMOS = 6;

/** Tramos encendidos y minutos completos para `segundos` corridos. */
export function tramosDe(segundos: number): { encendidos: number; minutos: number } {
  const s = Math.max(0, Math.floor(Number.isFinite(segundos) ? segundos : 0));
  const vuelta = SEGUNDOS_TRAMO * TRAMOS;
  return { encendidos: Math.floor((s % vuelta) / SEGUNDOS_TRAMO), minutos: Math.floor(s / vuelta) };
}

export function PlanchaTramos({ segundos }: { segundos: number }) {
  const { encendidos, minutos } = tramosDe(segundos);
  return (
    // La fila se vuelve a montar con cada minuto: así el pulso de la vuelta corre una vez por minuto.
    <span key={minutos} className="plancha-tramos" aria-hidden="true" data-vuelta={minutos > 0 || undefined}>
      {Array.from({ length: TRAMOS }, (_v, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: tramos fijos, en orden.
          key={i}
          className={i < encendidos ? "plancha-tramo encendido" : "plancha-tramo"}
        />
      ))}
    </span>
  );
}
