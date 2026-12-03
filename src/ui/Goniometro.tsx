// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// Goniómetro de la semana (DES-D4-07, D59): semicírculo que se llena con las sesiones de fuerza hechas sobre las
// planificadas. Los grados son solo dibujo: el dato que se lee y se anuncia es "N de M sesiones".

/** Fracción del semicírculo que se llena: de 0 a 1, aunque haya más hechas que planificadas (TST-F4-046). */
export function fraccionSemana(hechas: number, planificadas: number): number {
  if (!Number.isFinite(hechas) || !Number.isFinite(planificadas) || planificadas <= 0 || hechas <= 0) return 0;
  return Math.min(1, hechas / planificadas);
}

const R = 80;
const CX = 100;
const CY = 100;

/** Punto del arco para una fracción (0 = izquierda, 1 = derecha), por arriba del centro. */
function punto(f: number): [number, number] {
  const a = Math.PI * (1 - f);
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)];
}

const arco = (f: number) => {
  const [x, y] = punto(f);
  return `M${CX - R} ${CY} A${R} ${R} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
};

export function Goniometro({ hechas, planificadas }: { hechas: number; planificadas: number }) {
  const f = fraccionSemana(hechas, planificadas);
  const texto = `${hechas} de ${planificadas} sesiones de fuerza esta semana`;
  const marcas = Array.from({ length: Math.max(planificadas, 1) + 1 }, (_, i) => i / Math.max(planificadas, 1));
  return (
    <figure className="goniometro tarjeta" role="img" aria-label={texto}>
      <p className="goniometro-rotulo" aria-hidden="true">
        Tu semana
      </p>
      <svg viewBox="0 0 200 112" aria-hidden="true" focusable="false">
        <path d={arco(1)} fill="none" stroke="var(--superficie-2)" strokeWidth={14} strokeLinecap="round" />
        {f > 0 && <path d={arco(f)} fill="none" stroke="var(--acento)" strokeWidth={14} strokeLinecap="round" />}
        {marcas.map((m) => {
          const [x1, y1] = punto(m);
          const a = Math.PI * (1 - m);
          const x2 = CX + (R - 16) * Math.cos(a);
          const y2 = CY - (R - 16) * Math.sin(a);
          return (
            <path
              key={m}
              d={`M${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)}`}
              stroke="var(--borde)"
              strokeWidth={2}
            />
          );
        })}
        <circle
          cx={punto(f)[0]}
          cy={punto(f)[1]}
          r={9}
          fill="var(--primario)"
          stroke="var(--sobre-primario)"
          strokeWidth={2}
        />
      </svg>
      <p className="goniometro-dato" aria-hidden="true">
        <span className="goniometro-numero">
          {hechas} de {planificadas}
        </span>
        <span>sesiones de fuerza</span>
      </p>
    </figure>
  );
}
