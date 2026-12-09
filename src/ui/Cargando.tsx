// REQ-F1-10 · TST-F1-027 · TST-F1-028 · TASK-D4-55 · DES-D4-38
import { Emblema } from "./Emblema";

/** Mientras se baja una pantalla (la primera vez): el emblema con la pesa que sube y baja y un aro que gira, nunca la pantalla en blanco.
 *  El movimiento vive en tema.css y solo con movimiento permitido; el dibujo va oculto para los lectores y el aviso es el texto. */
export function Cargando() {
  return (
    <main className="cargando">
      <div className="cargando-contenido" role="status">
        <span className="cargando-dibujo" aria-hidden="true">
          <svg className="cargando-aro" viewBox="0 0 88 88" width="88" height="88" aria-hidden="true" focusable="false">
            <circle className="cargando-pista" cx="44" cy="44" r="41" fill="none" strokeWidth="2.5" />
            <circle
              className="cargando-arco"
              cx="44"
              cy="44"
              r="41"
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="64 194"
            />
          </svg>
          <Emblema tamano={64} clasePesa="cargando-pesa" />
        </span>
        <span className="cargando-texto">Cargando…</span>
      </div>
    </main>
  );
}
