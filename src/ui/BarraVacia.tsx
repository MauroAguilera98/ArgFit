// REQ-F4-17 · REQ-F10-01 · DES-D4-07 · DES-F10-01 · TASK-D1-09
// Pantallas vacías con la barra sin discos (idea original que eligió Mauro): la misma barra de la semana, sin
// ningún disco cargado y con el lugar del primer par marcado, uno a cada lado, y una línea que dice qué la carga. El
// dibujo es decorativo: el texto lo dice todo.

const ANCHO = 320;
const ALTO = 56;
const MEDIO = ALTO / 2;
const TOPE_IZQ = 92;
const TOPE_DER = ANCHO - TOPE_IZQ;

/** Lo que dice la barra vacía cuando todavía no hay ninguna sesión. */
export const TEXTO_BARRA_VACIA = "Tu primera sesión carga el primer par de discos.";

export function BarraVacia({ texto = TEXTO_BARRA_VACIA }: { texto?: string }) {
  return (
    <div className="barra-vacia">
      <svg className="barra-vacia-dibujo" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true" focusable="false">
        <rect className="barra-semana-barra" x={4} y={MEDIO - 3} width={ANCHO - 8} height={6} rx={3} />
        <rect className="barra-semana-tope" x={TOPE_IZQ} y={MEDIO - 12} width={8} height={24} rx={2} />
        <rect className="barra-semana-tope" x={TOPE_DER - 8} y={MEDIO - 12} width={8} height={24} rx={2} />
        <rect
          className="barra-semana-disco barra-vacia-hueco"
          x={TOPE_IZQ - 20}
          y={4}
          width={16}
          height={ALTO - 8}
          rx={4}
        />
        <rect
          className="barra-semana-disco barra-vacia-hueco"
          x={TOPE_DER + 4}
          y={4}
          width={16}
          height={ALTO - 8}
          rx={4}
        />
      </svg>
      <p className="barra-vacia-texto">{texto}</p>
    </div>
  );
}
