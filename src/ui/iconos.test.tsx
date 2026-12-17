// REQ-F4-06 · REQ-F4-21 · TST-F4-064 · TST-F4-068 · TASK-F4-11 · TST-F4-070 · TST-F4-076 · TASK-F4-12 · TASK-D4-73
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  IconoAtencion,
  IconoCerrar,
  IconoChevronAbajo,
  IconoFiltro,
  IconoFlechaAbajo,
  IconoFlechaArriba,
  IconoFlechaDerecha,
  IconoFlechaIzquierda,
  IconoPersona,
  IconoPlanilla,
  IconoPulso,
  IconoTacho,
  IconoTilde,
} from "./Iconos";

afterEach(cleanup);

describe("íconos de acciones (DES-D4-13)", () => {
  it("TST-F4-064 TST-F4-076 los diez íconos se dibujan, son aria-hidden y no reciben foco", () => {
    for (const Icono of [
      IconoFlechaArriba,
      IconoFlechaAbajo,
      IconoTacho,
      IconoAtencion,
      IconoTilde,
      IconoFlechaDerecha,
      IconoChevronAbajo,
      IconoPersona,
      IconoPlanilla,
      IconoPulso,
      IconoCerrar,
      IconoFlechaIzquierda,
      IconoFiltro,
    ]) {
      const { container, unmount } = render(<Icono />);
      const svg = container.querySelector("svg");
      expect(svg).not.toBeNull();
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("focusable", "false");
      expect(svg?.querySelectorAll("path, line").length).toBeGreaterThan(0);
      unmount();
    }
  });
});
