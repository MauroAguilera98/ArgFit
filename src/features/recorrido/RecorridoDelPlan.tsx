// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-114 · TASK-F1-17 · DES-F1-11
// Cuándo se abre el recorrido en Tu plan (DES-F1-11): una sola decisión por visita a la pantalla, cuando ya hay plan vigente
// y se sabe cuántas sesiones hay. Al terminar (Saltear o Listo) queda la marca de visto y el foco vuelve al título del Plan.
import { useEffect, useRef, useState } from "react";
import { Recorrido } from "./Recorrido";
import {
  debeMostrarRecorrido,
  marcarRecorridoVisto,
  olvidarPedidoDeRecorrido,
  recorridoPedido,
  recorridoVisto,
} from "./recorrido";

export function RecorridoDelPlan({ hayPlan, sesiones }: { hayPlan: boolean; sesiones: number | null }) {
  const [abierto, setAbierto] = useState(false);
  const decidido = useRef(false);
  const cerrado = useRef(false);

  useEffect(() => {
    // Sin plan todavía (la persona está eligiendo uno) se espera: al elegirlo, esta misma pantalla decide.
    if (decidido.current || !hayPlan || sesiones === null) return;
    decidido.current = true;
    if (debeMostrarRecorrido({ hayPlan, sesiones, visto: recorridoVisto(), pedido: recorridoPedido() }))
      setAbierto(true);
  }, [hayPlan, sesiones]);

  useEffect(() => {
    if (abierto || !cerrado.current) return;
    cerrado.current = false;
    const titulo = document.querySelector<HTMLElement>("main h1");
    if (titulo === null) return;
    if (!titulo.hasAttribute("tabindex")) titulo.setAttribute("tabindex", "-1");
    titulo.focus();
  }, [abierto]);

  if (!abierto) return null;
  return (
    <Recorrido
      alTerminar={() => {
        marcarRecorridoVisto();
        olvidarPedidoDeRecorrido();
        cerrado.current = true;
        setAbierto(false);
      }}
    />
  );
}
