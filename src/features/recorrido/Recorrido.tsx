// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-112 · TST-F1-113 · TST-F1-114 · TASK-F1-17 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23 · DES-F2-10
// Recorrido de bienvenida que señala la pantalla real (ADR 0009, DES-F1-11): una capa sobre toda la app con un hueco
// sobre el elemento del paso y una burbuja con el texto. Hecho a mano, sin dependencias (ADR 0006). Es un diálogo modal:
// el foco queda adentro y no se cierra con Escape ni tocando afuera (DES-D4-23); se sale con "Saltear" o "Listo".
// En el último paso, "Ver Primeros pasos" cierra igual que "Listo" y abre ese apartado de la guía (DES-F2-10).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { useFocoAtrapado } from "../../ui/foco";
import { type Paso, pasosVisibles, RUTA_PRIMEROS_PASOS, rectDeObjetivo } from "./recorrido";

type Rect = { top: number; left: number; width: number; height: number };

/** Margen del hueco alrededor del elemento y separación de la burbuja. */
const MARGEN = 6;
const SEPARACION = 12;
/** Lo que queda libre entre la burbuja y el borde de la pantalla, y el alto mínimo de la burbuja. */
const BORDE = 8;
const MINIMO = 120;

export function Recorrido({ alTerminar }: { alTerminar: () => void }) {
  const [pasos, setPasos] = useState<Paso[] | null>(null);
  const [indice, setIndice] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [alto, setAlto] = useState(() => (typeof window === "undefined" ? 0 : window.innerHeight));
  const burbuja = useRef<HTMLElement>(null);
  const [, navegar] = useLocation();
  useFocoAtrapado(burbuja, pasos !== null);

  // Un toque en la capa, fuera de la burbuja, no hace nada y tampoco le saca el foco a la burbuja.
  const capa = useCallback((fondo: HTMLDivElement | null) => {
    if (fondo === null) return;
    const alApretar = (e: MouseEvent) => {
      if (!(e.target instanceof Node && burbuja.current?.contains(e.target))) e.preventDefault();
    };
    fondo.addEventListener("mousedown", alApretar);
    return () => fondo.removeEventListener("mousedown", alApretar);
  }, []);

  // Los pasos se eligen una vez, con la pantalla ya pintada: los que no tienen su elemento a la vista se saltean.
  useLayoutEffect(() => {
    setPasos(pasosVisibles());
  }, []);

  const paso = pasos?.[indice] ?? null;

  const medir = useCallback(() => {
    setAlto(window.innerHeight);
    if (paso === null || paso.objetivo === null) {
      setRect(null);
      return;
    }
    setRect(rectDeObjetivo(paso.objetivo));
  }, [paso]);

  // Al cambiar de paso: el elemento a la vista, la medida y el foco en la burbuja, así el lector lee el paso nuevo.
  useLayoutEffect(() => {
    if (paso === null) return;
    if (paso.objetivo !== null) {
      const el = document.querySelector(`[data-recorrido="${paso.objetivo[0]}"]`);
      el?.scrollIntoView?.({ block: "center", inline: "nearest", behavior: "instant" });
    }
    medir();
    burbuja.current?.focus();
  }, [paso, medir]);

  // La pantalla se puede mover (giro, teclado, fuentes que cargan): se vuelve a medir.
  useEffect(() => {
    if (paso === null) return;
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => medir());
    observador?.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
      observador?.disconnect();
    };
  }, [paso, medir]);

  if (pasos === null || paso === null) return null;
  const ultimo = indice === pasos.length - 1;
  const hueco =
    rect === null
      ? null
      : {
          top: rect.top - MARGEN,
          left: rect.left - MARGEN,
          width: rect.width + 2 * MARGEN,
          height: rect.height + 2 * MARGEN,
        };
  // La burbuja va del lado del elemento con más lugar y nunca más alta que ese lugar (si no entra, se desplaza adentro).
  let posicion: { top?: number; bottom?: number; maxHeight: number } | undefined;
  if (hueco !== null) {
    const arriba = hueco.top - SEPARACION - BORDE;
    const abajo = alto - (hueco.top + hueco.height) - SEPARACION - BORDE;
    posicion =
      abajo >= arriba
        ? { top: hueco.top + hueco.height + SEPARACION, maxHeight: Math.max(abajo, MINIMO) }
        : { bottom: alto - hueco.top + SEPARACION, maxHeight: Math.max(arriba, MINIMO) };
  }

  return createPortal(
    <div ref={capa} className={hueco === null ? "recorrido-fondo recorrido-fondo-oscuro" : "recorrido-fondo"}>
      {hueco !== null && <div className="recorrido-hueco" data-recorrido-hueco={paso.id} style={hueco} />}
      <section
        ref={burbuja}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recorrido-titulo"
        aria-describedby="recorrido-texto"
        className={hueco === null ? "recorrido-burbuja recorrido-burbuja-centro" : "recorrido-burbuja"}
        data-paso={paso.id}
        style={posicion}
      >
        <p className="recorrido-cuenta">
          Paso {indice + 1} de {pasos.length}
        </p>
        <h2 id="recorrido-titulo">{paso.titulo}</h2>
        <p id="recorrido-texto">{paso.texto}</p>
        <div className="recorrido-acciones">
          {!ultimo && (
            <button type="button" className="recorrido-saltear" onClick={alTerminar}>
              Saltear
            </button>
          )}
          {indice > 0 && (
            <button type="button" onClick={() => setIndice(indice - 1)}>
              Atrás
            </button>
          )}
          {ultimo && (
            <button
              type="button"
              onClick={() => {
                alTerminar();
                navegar(RUTA_PRIMEROS_PASOS);
              }}
            >
              Ver Primeros pasos
            </button>
          )}
          <button type="button" className="primario" onClick={() => (ultimo ? alTerminar() : setIndice(indice + 1))}>
            {ultimo ? "Listo" : "Siguiente"}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
