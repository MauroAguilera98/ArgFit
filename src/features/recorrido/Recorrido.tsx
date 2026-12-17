// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-112 · TST-F1-113 · TST-F1-114 · TST-F1-122 · TST-F1-123 · TASK-F1-17 · TASK-F1-19 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23 · DES-F2-10
// Recorrido de bienvenida que señala la pantalla real (ADR 0009, DES-F1-11): una capa sobre toda la app con un hueco
// sobre el elemento del paso y una burbuja con el texto. Hecho a mano, sin dependencias (ADR 0006). Es un diálogo modal:
// el foco queda adentro y no se cierra con Escape ni tocando afuera (DES-D4-23); se sale con "Saltear" o "Listo".
// Un paso de otra pantalla (Mis rutinas, Biblioteca) la abre y espera a que su elemento aparezca (TASK-F1-19).
// En el último paso, "Ver Primeros pasos" cierra igual que "Listo" y abre ese apartado de la guía (DES-F2-10).
import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { useFocoAtrapado } from "../../ui/foco";
import { IconoFlechaDerecha } from "../../ui/Iconos";
import { type Paso, pasosVisibles, rectDeObjetivo } from "./recorrido";

type Rect = { top: number; left: number; width: number; height: number };

/** Cómo termina: "plan" (Saltear o Listo) o "primeros-pasos" (abre ese apartado de la guía). */
export type Final = "plan" | "primeros-pasos";

/** Margen del hueco alrededor del elemento y separación de la burbuja. */
const MARGEN = 6;
const SEPARACION = 12;
/** Lo que queda libre entre la burbuja y el borde de la pantalla, y el alto mínimo de la burbuja. */
const BORDE = 8;
const MINIMO = 120;
/** Lo que se espera a que aparezca el elemento de un paso de otra pantalla; si no aparece, la burbuja va al centro. */
export const ESPERA_OBJETIVO_MS = 3000;
/** La punta de la burbuja no se acerca a sus esquinas redondeadas más que esto. */
const PUNTA_BORDE = 24;

export function Recorrido({ alTerminar }: { alTerminar: (final: Final) => void }) {
  const [ruta, navegar] = useLocation();
  const rutaActual = useRef(ruta);
  rutaActual.current = ruta;
  const [pasos, setPasos] = useState<Paso[] | null>(null);
  const [indice, setIndice] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  /** El id del paso que ya encontró su elemento (o dejó de esperarlo): hasta entonces la burbuja no se ve. */
  const [listo, setListo] = useState<string | null>(null);
  const [alto, setAlto] = useState(() => (typeof window === "undefined" ? 0 : window.innerHeight));
  const [punta, setPunta] = useState<number | null>(null);
  const burbuja = useRef<HTMLElement>(null);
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

  // Los pasos se eligen una vez, con la pantalla ya pintada: los de esta pantalla sin su elemento a la vista se saltean.
  useLayoutEffect(() => {
    setPasos(pasosVisibles(rutaActual.current));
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

  // Al cambiar de paso: si es de otra pantalla, se abre (sin sumar al historial) y se espera su elemento; después, el
  // elemento a la vista y la medida. La burbuja se muestra recién ahí, así no salta de lugar.
  useLayoutEffect(() => {
    if (paso === null) return;
    if (paso.ruta !== undefined && rutaActual.current !== paso.ruta) navegar(paso.ruta, { replace: true });
    const inicio = Date.now();
    let cuadro = 0;
    let cancelado = false;
    const buscar = () => {
      if (cancelado) return;
      const objetivo = paso.objetivo;
      const esta = objetivo === null || rectDeObjetivo(objetivo) !== null;
      if (!esta && Date.now() - inicio < ESPERA_OBJETIVO_MS) {
        cuadro = requestAnimationFrame(buscar);
        return;
      }
      if (objetivo !== null && esta) {
        const el = document.querySelector(`[data-recorrido="${objetivo[0]}"]`);
        el?.scrollIntoView?.({ block: "center", inline: "nearest", behavior: "instant" });
      }
      medir();
      setListo(paso.id);
    };
    buscar();
    return () => {
      cancelado = true;
      cancelAnimationFrame(cuadro);
    };
  }, [paso, medir, navegar]);

  // Con la burbuja a la vista, el foco entra en ella: el lector lee el paso nuevo.
  useLayoutEffect(() => {
    if (paso !== null && listo === paso.id) burbuja.current?.focus();
  }, [listo, paso]);

  // La pantalla se puede mover (giro, teclado, fuentes que cargan): se vuelve a medir.
  useEffect(() => {
    if (paso === null || listo !== paso.id) return;
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => medir());
    observador?.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
      observador?.disconnect();
    };
  }, [paso, listo, medir]);

  const visible = paso !== null && listo === paso.id;
  const hueco =
    !visible || rect === null
      ? null
      : {
          top: rect.top - MARGEN,
          left: rect.left - MARGEN,
          width: rect.width + 2 * MARGEN,
          height: rect.height + 2 * MARGEN,
        };

  // La punta de la burbuja apunta al centro del hueco: se mide la burbuja ya ubicada, en cada pintada.
  useLayoutEffect(() => {
    const caja = burbuja.current?.getBoundingClientRect();
    const x =
      hueco === null || caja === undefined || caja.width <= 0
        ? null
        : Math.round(
            Math.min(Math.max(hueco.left + hueco.width / 2 - caja.left, PUNTA_BORDE), caja.width - PUNTA_BORDE),
          );
    setPunta((previa) => (previa === x ? previa : x));
  });

  if (pasos === null || paso === null) return null;
  const ultimo = indice === pasos.length - 1;
  // La burbuja va del lado del elemento con más lugar y nunca más alta que ese lugar (si no entra, se desplaza adentro).
  let posicion: { top?: number; bottom?: number; maxHeight: number } | undefined;
  let lado: "abajo" | "arriba" | undefined;
  if (hueco !== null) {
    const arriba = hueco.top - SEPARACION - BORDE;
    const abajo = alto - (hueco.top + hueco.height) - SEPARACION - BORDE;
    lado = abajo >= arriba ? "abajo" : "arriba";
    posicion =
      lado === "abajo"
        ? { top: hueco.top + hueco.height + SEPARACION, maxHeight: Math.max(abajo, MINIMO) }
        : { bottom: alto - hueco.top + SEPARACION, maxHeight: Math.max(arriba, MINIMO) };
  }
  const estilo = { ...posicion, ...(punta === null ? {} : { "--punta-x": `${punta}px` }) } as CSSProperties;

  return createPortal(
    <div
      ref={capa}
      className={hueco === null ? "recorrido-fondo recorrido-fondo-oscuro" : "recorrido-fondo"}
      aria-busy={!visible}
    >
      {hueco !== null && <div key={paso.id} className="recorrido-hueco" data-recorrido-hueco={paso.id} style={hueco} />}
      <section
        ref={burbuja}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recorrido-titulo"
        aria-describedby="recorrido-texto"
        className={hueco === null ? "recorrido-burbuja recorrido-burbuja-centro" : "recorrido-burbuja"}
        data-paso={paso.id}
        data-lado={punta === null ? undefined : lado}
        hidden={!visible}
        style={estilo}
      >
        <div className="recorrido-cuerpo">
          {/* El avance se ve como una barra por paso y "N/M"; el lector oye "Paso N de M". */}
          <div className="recorrido-cabeza" aria-hidden="true">
            <div className="recorrido-avance">
              {pasos.map((p, i) => (
                <span key={p.id} data-estado={i < indice ? "hecho" : i === indice ? "actual" : "falta"} />
              ))}
            </div>
            <span key={indice} className="recorrido-numero">
              {indice + 1}/{pasos.length}
            </span>
          </div>
          <p className="solo-lector">
            Paso {indice + 1} de {pasos.length}
          </p>
          <div key={paso.id} className="recorrido-contenido">
            <h2 id="recorrido-titulo">{paso.titulo}</h2>
            <div id="recorrido-texto">
              <p>{paso.texto}</p>
              {paso.lista !== undefined && (
                <ol className="recorrido-lista">
                  {paso.lista.map((linea) => (
                    <li key={linea}>{linea}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
        {/* Los botones quedan siempre a la vista: si el texto no entra, se desplaza solo el cuerpo. */}
        <div className="recorrido-acciones">
          {ultimo && (
            <button type="button" className="recorrido-guia" onClick={() => alTerminar("primeros-pasos")}>
              Ver Primeros pasos
            </button>
          )}
          {!ultimo && (
            <button type="button" className="recorrido-saltear" onClick={() => alTerminar("plan")}>
              Saltear
            </button>
          )}
          {indice > 0 && (
            <button type="button" onClick={() => setIndice(indice - 1)}>
              Atrás
            </button>
          )}
          <button
            type="button"
            className="primario"
            onClick={() => (ultimo ? alTerminar("plan") : setIndice(indice + 1))}
          >
            {ultimo ? "Listo" : "Siguiente"}
            {!ultimo && <IconoFlechaDerecha />}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
