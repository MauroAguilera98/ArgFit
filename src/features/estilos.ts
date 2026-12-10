// REQ-F1-10 · REQ-F2-01 · TST-F1-017 · TASK-F2-02 · TASK-D4-52
// Estilos compartidos de las pantallas: objetivos táctiles de 44 px como mínimo y 16 px de margen (REQ-F1-10).
import type { CSSProperties } from "react";

export const boton: CSSProperties = {
  minHeight: 44,
  minWidth: 44,
  padding: "8px 16px",
  fontSize: 16,
  cursor: "pointer",
};

/** DES-D4-35: "−" y "+" de un campo con número, cuadrados de 44 px con el signo grande; iguales en la ficha y la serie. */
export const botonPaso: CSSProperties = {
  flex: "none",
  minHeight: 44,
  minWidth: 44,
  width: 44,
  padding: 0,
  fontSize: 24,
  fontWeight: 700,
  lineHeight: 1,
  cursor: "pointer",
};

export const campo: CSSProperties = { minHeight: 44, fontSize: 16, padding: "8px 12px", boxSizing: "border-box" };

/** `campo` para un `select`: reserva 36 px a la derecha para la flecha del tema (TASK-D4-61, `select` de tema.css). */
export const campoSelect: CSSProperties = { ...campo, padding: "8px 36px 8px 12px" };

export const pantalla: CSSProperties = { padding: 16, maxWidth: 640, margin: "0 auto", fontSize: 16, lineHeight: 1.4 };

export const lista: CSSProperties = { listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 };
