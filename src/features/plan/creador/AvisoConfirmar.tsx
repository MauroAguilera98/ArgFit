// REQ-F4-23 · TST-F4-151 · TASK-D4-78 · TASK-D4-73
// Confirmación dentro de la tarjeta del creador (AF-06, DES-D4-50), sacada de `RutinaPropia.tsx` sin cambios.
import { type ReactNode, useEffect, useRef } from "react";

/** "Cancelar" va primero y recibe el foco al abrir; los dos botones van en una fila común. */
export function AvisoConfirmar({
  etiqueta,
  claseConfirmar,
  textoConfirmar,
  alConfirmar,
  alCancelar,
  children,
}: {
  etiqueta: string;
  claseConfirmar: "primario" | "peligro";
  textoConfirmar: string;
  alConfirmar: () => void;
  alCancelar: () => void;
  children: ReactNode;
}) {
  const cancelar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelar.current?.focus();
  }, []);
  return (
    <div role="alertdialog" aria-label={etiqueta} className="creador-aviso">
      {children}
      <div className="fila-botones">
        <button type="button" ref={cancelar} onClick={alCancelar}>
          Cancelar
        </button>
        <button type="button" className={claseConfirmar} onClick={alConfirmar}>
          {textoConfirmar}
        </button>
      </div>
    </div>
  );
}
