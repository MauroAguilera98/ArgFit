// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { fraccionSemana, Goniometro } from "./Goniometro";

afterEach(cleanup);

describe("goniómetro de la semana (REQ-F4-17)", () => {
  it("TST-F4-045 con 2 de 4 sesiones muestra el dato, el medidor a la mitad y el lector lo anuncia", () => {
    render(<Goniometro hechas={2} planificadas={4} />);
    expect(screen.getByRole("img", { name: "2 de 4 sesiones de fuerza esta semana" })).toBeInTheDocument();
    expect(screen.getByText("2 de 4")).toBeInTheDocument();
    expect(fraccionSemana(2, 4)).toBe(0.5);
    // Los grados son solo dibujo: no aparece ningún "°" en el texto.
    expect(document.body.textContent).not.toMatch(/°/);
  });

  it("TST-F4-046 con más hechas que planificadas el medidor queda lleno y el texto dice el número real", () => {
    render(<Goniometro hechas={4} planificadas={3} />);
    expect(screen.getByRole("img", { name: "4 de 3 sesiones de fuerza esta semana" })).toBeInTheDocument();
    expect(fraccionSemana(4, 3)).toBe(1);
  });

  it("TST-F4-046 valores fuera de rango no rompen el medidor (borde)", () => {
    for (const [h, p] of [
      [0, 4],
      [3, 0],
      [-1, 4],
      [Number.NaN, 4],
    ] as const) {
      const f = fraccionSemana(h, p);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThanOrEqual(1);
    }
    expect(() => render(<Goniometro hechas={0} planificadas={0} />)).not.toThrow();
  });
});
