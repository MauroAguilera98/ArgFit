// REQ-F1-10 · TST-F1-027 · TASK-D4-02 · TASK-D4-05 · TASK-D4-55 · DES-D4-05
// Emblema de ArgFit: escudo con una pesa. El mismo dibujo va como ícono de la app (EMBLEMA_SVG, en vite.config.ts).

/** Dibujo del emblema en un cuadro de 64 × 64, sin colores fijos: usa el color actual y el acento. `clasePesa` (opcional) solo agrega una clase al grupo de la pesa, para animarla (DES-D4-38). */
export function Emblema({ tamano = 28, clasePesa }: { tamano?: number; clasePesa?: string }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M32 4 L56 12 V30 C56 45 46 55 32 60 C18 55 8 45 8 30 V12 Z"
        fill="var(--primario)"
        stroke="var(--texto)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g fill="var(--sobre-primario)" className={clasePesa}>
        <rect x="18" y="29" width="28" height="6" rx="2" />
        <rect x="16" y="21" width="6" height="22" rx="2" />
        <rect x="42" y="21" width="6" height="22" rx="2" />
        <rect x="11" y="25" width="4" height="14" rx="1.5" />
        <rect x="49" y="25" width="4" height="14" rx="1.5" />
      </g>
    </svg>
  );
}
