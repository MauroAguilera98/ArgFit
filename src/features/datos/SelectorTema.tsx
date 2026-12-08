// REQ-F1-13 · TST-F1-033 · TST-F1-034 · TST-F1-085 · TASK-D4-04 · TASK-D4-54 · DES-D4-04 · DES-D4-37
// Botón de tema en el encabezado de Ajustes (DES-D4-37): un solo botón en píldora que muestra el tema elegido con su
// dibujo y su nombre corto, y con cada toque pasa al siguiente (Automático, Claro, Oscuro). Aplica y guarda como siempre.
import { type ReactNode, useState } from "react";
import { aplicarTema, guardarTema, leerTema, type Tema } from "../../ui/tema";

/** Lo que dice el botón, lo que lee el lector al cambiar y el nombre largo para el nombre accesible. */
const TEXTOS: Record<Tema, { corto: string; largo: string; anuncio: string }> = {
  auto: { corto: "Auto", largo: "Automático (como el celular)", anuncio: "Tema automático, como el celular" },
  claro: { corto: "Claro", largo: "Claro", anuncio: "Tema claro" },
  oscuro: { corto: "Oscuro", largo: "Oscuro", anuncio: "Tema oscuro" },
};

/** El ciclo de cada toque: Automático, Claro, Oscuro y otra vez Automático. */
const SIGUIENTE: Record<Tema, Tema> = { auto: "claro", claro: "oscuro", oscuro: "auto" };

/** Dibujos propios sobre una grilla de 24, con el trazo de los íconos de la barra (`Navegacion.tsx`). */
const DIBUJOS: Record<Tema, ReactNode> = {
  // Sol: círculo con ocho rayos.
  claro: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" />
    </>
  ),
  // Luna: medialuna que mira hacia arriba a la derecha.
  oscuro: <path d="M11.8 4A8.5 8.5 0 1 0 19.85 14.07A6.5 6.5 0 0 1 11.8 4z" />,
  // Mitad y mitad: la izquierda es sol (borde y rayos) y la derecha, noche (medio disco lleno).
  auto: (
    <>
      <circle cx="12" cy="12" r="5.5" />
      <path d="M12 6.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" />
      <path d="M12 2.2v1.8M12 20v1.8M2.2 12H4M4.9 4.9l1.3 1.3M4.9 19.1l1.3-1.3" />
    </>
  ),
};

export function SelectorTema() {
  const [tema, setTema] = useState<Tema>(() => leerTema());
  /** Lo que anuncia la región de estado: vacío al abrir (no se anuncia nada), y el tema nuevo después de cada toque. */
  const [anuncio, setAnuncio] = useState("");
  function cambiar() {
    const siguiente = SIGUIENTE[tema];
    setTema(siguiente);
    guardarTema(siguiente);
    aplicarTema(siguiente);
    setAnuncio(TEXTOS[siguiente].anuncio);
  }
  return (
    <>
      <button
        type="button"
        className="boton-tema"
        aria-label={`Tema: ${TEXTOS[tema].largo}. Cambiar a ${TEXTOS[SIGUIENTE[tema]].largo}`}
        onClick={cambiar}
      >
        <svg
          className="boton-tema-icono"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {DIBUJOS[tema]}
        </svg>
        <span>{TEXTOS[tema].corto}</span>
      </button>
      {/* La región aparece con el primer cambio: así el lector no anuncia nada al abrir Ajustes. */}
      {anuncio !== "" && (
        <p role="status" className="solo-lector">
          {anuncio}
        </p>
      )}
    </>
  );
}
