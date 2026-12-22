// REQ-F5-28 · TST-F5-152 · TST-F5-153 · TASK-F5-31
// "Hoy me siento mal": fiebre o malestar como motivo para postergar la sesión. No pregunta qué tiene ni lo guarda: dice qué
// conviene y deja descansar (la sesión recién abierta se descarta, sin series) o seguir.
import { useEffect, useRef } from "react";
import { TEXTO_MALESTAR, TEXTO_MALESTAR_URGENTE } from "../../catalogo/alarma";
import { boton } from "../estilos";

export function Malestar(p: { alDescansar: () => void; alSeguir: () => void }) {
  const marco = useRef<HTMLElement>(null);
  useEffect(() => marco.current?.focus(), []);
  return (
    <section ref={marco} tabIndex={-1} aria-label="Hoy me siento mal" className="aviso aviso-marcado">
      <p>
        <strong>{TEXTO_MALESTAR_URGENTE}</strong>
      </p>
      <p>{TEXTO_MALESTAR}</p>
      <div className="fila-botones">
        <button type="button" style={boton} onClick={p.alDescansar}>
          Descansar hoy
        </button>
        <button type="button" style={boton} onClick={p.alSeguir}>
          Seguir con la sesión
        </button>
      </div>
    </section>
  );
}
