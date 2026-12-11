// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BarraSemana, discosCargados, lineaBarra } from "./BarraSemana";

afterEach(cleanup);

const discos = () => [...document.querySelectorAll(".barra-semana-disco")];
const cargados = () => [...document.querySelectorAll(".barra-semana-disco.cargado")];

describe("barra de la semana (REQ-F4-17)", () => {
  it("TST-F4-045 con 2 de 4 sesiones muestra el dato, 2 de los 4 discos cargados y el lector lo anuncia", () => {
    render(<BarraSemana hechas={2} planificadas={4} />);
    const barra = screen.getByRole("img", { name: "2 de 4 sesiones de fuerza esta semana" });
    expect(barra.querySelector(".barra-semana-dato")).toHaveTextContent(/^2 de 4$/);
    expect(barra).toHaveTextContent("sesiones de fuerza esta semana");
    expect(discos()).toHaveLength(4);
    expect(cargados()).toHaveLength(2);
    // Un disco a cada lado, como en el gimnasio.
    expect(cargados().map((d) => d.getAttribute("data-lado"))).toEqual(["izq", "der"]);
    expect(barra).toHaveTextContent("Te faltan 2 sesiones para cargar la barra.");
    // Solo la proporción de sesiones: ningún grado ni otra medida corporal.
    expect(document.body.textContent).not.toMatch(/°|kg/);
  });

  it("TST-F4-046 con más hechas que planificadas la barra queda cargada, sin discos de más, y el texto dice el número real", () => {
    render(<BarraSemana hechas={4} planificadas={3} />);
    const barra = screen.getByRole("img", { name: "4 de 3 sesiones de fuerza esta semana" });
    expect(barra.querySelector(".barra-semana-dato")).toHaveTextContent(/^4 de 3$/);
    expect(discos()).toHaveLength(3);
    expect(cargados()).toHaveLength(3);
    expect(barra).toHaveAttribute("data-completa", "true");
    expect(barra).toHaveTextContent("Barra cargada y 1 de yapa.");
  });

  it("TST-F4-046 valores fuera de rango no rompen la barra (borde)", () => {
    for (const [h, p] of [
      [0, 4],
      [3, 0],
      [-1, 4],
      [Number.NaN, 4],
      [2, Number.NaN],
    ] as const) {
      const n = discosCargados(h, p);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(Number.isFinite(p) && p > 0 ? p : 0);
    }
    expect(lineaBarra(0, 4)).toBe("Cada sesión de fuerza carga un disco.");
    expect(lineaBarra(2, 3)).toBe("Te falta 1 sesión para cargar la barra.");
    expect(lineaBarra(3, 3)).toBe("Barra cargada.");
    expect(lineaBarra(1, 0)).toBeNull();
    expect(() => render(<BarraSemana hechas={0} planificadas={0} />)).not.toThrow();
    expect(discos()).toHaveLength(0);
  });
});
