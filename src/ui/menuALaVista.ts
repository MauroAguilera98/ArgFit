// REQ-F4-25 · TST-F4-129 · TST-F4-130 · TST-F4-131 · TASK-F4-28 · DES-D4-18
// Menú flotante siempre a la vista (DES-D4-18): la cuenta es una función pura; un hook la aplica midiendo el DOM.
import { type RefObject, useLayoutEffect, useState } from "react";

/** Separación entre el botón y el menú (la misma que usa `.menu-acciones`). */
export const SEPARACION_MENU = 4;
/** Aire entre el menú y las barras fijas. */
export const AIRE_MENU = 8;
/** Alto mínimo con tope: al menos una opción se ve. */
export const PISO_ALTO_MENU = 44;

export type UbicacionMenu = { lado: "abajo" | "arriba"; altoMaximo: number | null };

export type MedidasMenu = {
  botonArriba: number;
  botonAbajo: number;
  altoMenu: number;
  /** Borde de abajo de la última barra fija de arriba (0 si no hay). */
  limiteArriba: number;
  /** Borde de arriba de la barra de pestañas si está abajo; si no, el alto de la ventana. */
  limiteAbajo: number;
};

/** Elige hacia dónde abrir el menú: abajo si entra, si no arriba si entra, si no donde hay más lugar con tope. */
export function ubicarMenu(m: MedidasMenu): UbicacionMenu {
  const lugarAbajo = m.limiteAbajo - AIRE_MENU - (m.botonAbajo + SEPARACION_MENU);
  const lugarArriba = m.botonArriba - SEPARACION_MENU - (m.limiteArriba + AIRE_MENU);
  if (m.altoMenu <= lugarAbajo) return { lado: "abajo", altoMaximo: null };
  if (m.altoMenu <= lugarArriba) return { lado: "arriba", altoMaximo: null };
  const lado = lugarArriba > lugarAbajo ? "arriba" : "abajo";
  return { lado, altoMaximo: Math.max(PISO_ALTO_MENU, lado === "arriba" ? lugarArriba : lugarAbajo) };
}

/** Mide las barras fijas en el DOM: `[limiteArriba, limiteAbajo]`. */
export function medirLimites(): [number, number] {
  // Arriba: el borde de abajo más bajo entre el encabezado y la barra de secciones (ambos `position: sticky`).
  let arriba = 0;
  for (const sel of [".encabezado", ".secciones"]) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el !== null) arriba = Math.max(arriba, el.getBoundingClientRect().bottom);
  }
  // Abajo: la barra de pestañas cuenta solo si está abajo (su borde de arriba pasa de la mitad de la ventana). En
  // escritorio es una columna lateral que empieza en 0 y no tapa nada: el límite es el borde de la ventana.
  let abajo = window.innerHeight;
  const nav = document.querySelector<HTMLElement>(".nav-inferior");
  if (nav !== null) {
    const top = nav.getBoundingClientRect().top;
    if (top > window.innerHeight / 2) abajo = Math.min(abajo, top);
  }
  return [arriba, abajo];
}

/**
 * Ubica el menú abierto antes de pintar (sin parpadeo): mide su alto natural, sin el tope puesto, y lo vuelve a calcular
 * si cambia el tamaño de la ventana. Al deslizar la página no recalcula (DES-D4-18).
 */
export function useMenuALaVista(
  menuRef: RefObject<HTMLElement | null>,
  boton: HTMLElement | null | undefined,
  abierto: boolean,
): UbicacionMenu {
  const [ubicacion, setUbicacion] = useState<UbicacionMenu>({ lado: "abajo", altoMaximo: null });
  useLayoutEffect(() => {
    if (!abierto || boton === null || boton === undefined) {
      setUbicacion({ lado: "abajo", altoMaximo: null });
      return;
    }
    const calcular = () => {
      const menu = menuRef.current;
      if (menu === null) return;
      // Alto natural: se saca el tope un instante para medir lo que ocupa el menú entero.
      const tope = menu.style.maxHeight;
      menu.style.maxHeight = "none";
      const altoMenu = menu.scrollHeight + (menu.offsetHeight - menu.clientHeight);
      menu.style.maxHeight = tope;
      const caja = boton.getBoundingClientRect();
      const [limiteArriba, limiteAbajo] = medirLimites();
      const nueva = ubicarMenu({ botonArriba: caja.top, botonAbajo: caja.bottom, altoMenu, limiteArriba, limiteAbajo });
      setUbicacion((previa) => (previa.lado === nueva.lado && previa.altoMaximo === nueva.altoMaximo ? previa : nueva));
    };
    calcular();
    window.addEventListener("resize", calcular);
    return () => window.removeEventListener("resize", calcular);
  }, [menuRef, boton, abierto]);
  return ubicacion;
}
