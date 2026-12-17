// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-113 · TST-F1-122 · TASK-F1-17 · TASK-F1-19 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23
// El recorrido de bienvenida mientras está abierto, en toda la app (TASK-F1-19): así sigue al pasar a Mis rutinas o a la
// Biblioteca. Al cerrarse marca visto, olvida el pedido de Ajustes y vuelve a Tu plan con el foco en su título; con
// "Ver Primeros pasos", abre ese apartado de la guía, con Tu plan detrás para "Volver" (DES-F2-10).
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useLocation } from "wouter";
import { oculto } from "../../ui/foco";
import { cerrarRecorrido, recorridoAbierto, suscribirRecorrido } from "./abierto";
import { type Final, Recorrido } from "./Recorrido";
import { marcarRecorridoVisto, olvidarPedidoDeRecorrido, RUTA_PLAN, RUTA_PRIMEROS_PASOS } from "./recorrido";

/** Lo que se espera a que el título de Tu plan aparezca al volver de otra pantalla. */
const ESPERA_TITULO_MS = 2000;

export function RecorridoAbierto() {
  const abierto = useSyncExternalStore(suscribirRecorrido, recorridoAbierto, () => false);
  const [ruta, navegar] = useLocation();
  const enfocarTitulo = useRef(false);

  // Después de cerrar (y de que el diálogo devuelva el foco), el foco va al título de Tu plan cuando está.
  useEffect(() => {
    if (abierto || !enfocarTitulo.current) return;
    enfocarTitulo.current = false;
    const inicio = Date.now();
    let cuadro = 0;
    const buscar = () => {
      // El de una pantalla que quedó oculta (mientras baja la nueva) no cuenta.
      const titulo = Array.from(document.querySelectorAll<HTMLElement>("main h1")).find((h) => !oculto(h)) ?? null;
      if (titulo === null) {
        if (Date.now() - inicio < ESPERA_TITULO_MS) cuadro = requestAnimationFrame(buscar);
        return;
      }
      if (!titulo.hasAttribute("tabindex")) titulo.setAttribute("tabindex", "-1");
      titulo.focus();
    };
    buscar();
    return () => cancelAnimationFrame(cuadro);
  }, [abierto]);

  if (!abierto) return null;
  const terminar = (final: Final) => {
    marcarRecorridoVisto();
    olvidarPedidoDeRecorrido();
    cerrarRecorrido();
    // Los pasos cambian de pantalla sin sumar al historial: al cerrar se vuelve a Tu plan en el mismo lugar.
    if (ruta !== RUTA_PLAN) navegar(RUTA_PLAN, { replace: true });
    if (final === "primeros-pasos") navegar(RUTA_PRIMEROS_PASOS);
    else enfocarTitulo.current = true;
  };
  return <Recorrido alTerminar={terminar} />;
}

export default RecorridoAbierto;
