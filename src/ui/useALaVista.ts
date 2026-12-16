// REQ-F2-11 · REQ-F10-12 · DES-D4-11 · DES-F10-05 · TASK-D1-09
// `true` desde que un elemento entra (o está por entrar) en la pantalla; una vez que lo estuvo, queda en `true`. Sin el
// observador del navegador, siempre `true`: lo que espera a verse se ve igual.
import { type RefObject, useEffect, useState } from "react";

type Opciones = {
  /** Cuánto antes del borde de la pantalla cuenta como visto (por ejemplo, "300px" para leer antes de llegar). */
  margen?: string;
  /** Qué parte del elemento tiene que verse, de 0 a 1. */
  umbral?: number;
};

export function useALaVista(ref: RefObject<Element | null>, { margen = "0px", umbral = 0 }: Opciones = {}): boolean {
  const [visto, setVisto] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const elemento = ref.current;
    if (visto || elemento === null || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setVisto(true);
          observador.disconnect();
        }
      },
      { rootMargin: margen, threshold: umbral },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [visto, ref, margen, umbral]);
  return visto;
}
