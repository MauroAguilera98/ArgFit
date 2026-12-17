// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-114 · TASK-F1-17 · TASK-F1-19 · DES-F1-11
// Cuándo se abre el recorrido en Tu plan (DES-F1-11): una sola decisión por visita a la pantalla, cuando ya hay plan vigente
// y se sabe cuántas sesiones hay. Lo muestra `RecorridoAbierto`, que vive en toda la app (TASK-F1-19).
import { useEffect, useRef } from "react";
import { abrirRecorrido } from "./abierto";
import { debeMostrarRecorrido, recorridoPedido, recorridoVisto } from "./recorrido";

export function RecorridoDelPlan({ hayPlan, sesiones }: { hayPlan: boolean; sesiones: number | null }) {
  const decidido = useRef(false);

  useEffect(() => {
    // Sin plan todavía (la persona está eligiendo uno) se espera: al elegirlo, esta misma pantalla decide.
    if (decidido.current || !hayPlan || sesiones === null) return;
    decidido.current = true;
    if (debeMostrarRecorrido({ hayPlan, sesiones, visto: recorridoVisto(), pedido: recorridoPedido() }))
      abrirRecorrido();
  }, [hayPlan, sesiones]);

  return null;
}
