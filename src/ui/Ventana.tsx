// REQ-F5-09 · REQ-F4-23 · TST-F5-048 · TST-F4-084 · TASK-F5-08 · DES-D4-23
// Ventana emergente modal (DES-D4-23): fondo oscurecido sobre la pantalla y una tarjeta centrada con foco adentro.
// No se cierra con Escape ni con el fondo: se sale por los botones que trae adentro.
import { type ReactNode, useEffect, useRef } from "react";
import { useFocoAtrapado } from "./foco";

export function Ventana({ idTitulo, children }: { idTitulo: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useFocoAtrapado(ref, true);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="ventana-fondo">
      <section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={idTitulo} className="ventana">
        {children}
      </section>
    </div>
  );
}
