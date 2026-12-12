// REQ-F5-12 · TST-F5-097 · DES-F5-02 · TASK-F5-21
// Pantalla encendida durante la sesión (DES-F5-02): con la sesión de fuerza o de movilidad abierta y la pestaña a la vista,
// se le pide al navegador que la pantalla no se apague. El navegador lo suelta solo al ocultarse la pestaña, así que se
// vuelve a pedir en cada vuelta a la vista. Sin la función o con un rechazo no pasa nada: no hay aviso ni error.
import { useEffect } from "react";

type Candado = { readonly released: boolean; release: () => Promise<void> };
type PedidoPantalla = { request: (tipo: "screen") => Promise<Candado> };

export function usePantallaEncendida(activa: boolean): void {
  useEffect(() => {
    if (!activa) return;
    const wakeLock = (navigator as { wakeLock?: PedidoPantalla }).wakeLock;
    if (wakeLock === undefined || typeof wakeLock.request !== "function") return;
    let vivo = true;
    let candado: Candado | null = null;
    let pidiendo = false;
    const soltar = (c: Candado) => {
      c.release().catch(() => {});
    };
    const pedir = () => {
      if (!vivo || pidiendo || document.visibilityState !== "visible") return;
      if (candado !== null && !candado.released) return;
      pidiendo = true;
      let pedido: Promise<Candado>;
      try {
        pedido = wakeLock.request("screen");
      } catch {
        pidiendo = false;
        return;
      }
      pedido.then(
        (c) => {
          pidiendo = false;
          // Se salió de la sesión mientras llegaba: se suelta enseguida.
          if (!vivo) soltar(c);
          else candado = c;
        },
        () => {
          pidiendo = false;
        },
      );
    };
    pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", pedir);
      if (candado !== null && !candado.released) soltar(candado);
      candado = null;
    };
  }, [activa]);
}
