// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TASK-D4-13 · DES-D4-07
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BarraSemana, discosCargados, lineaBarra, lineaDiscoNuevo } from "./BarraSemana";
import { barraVista, marcarBarraVista } from "./barraVista";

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

  it("TST-F4-046 solo entra deslizándose el disco que la persona todavía no vio; los ya vistos quedan quietos", () => {
    render(<BarraSemana hechas={3} planificadas={4} animarDesde={2} />);
    expect(cargados()).toHaveLength(3);
    const entran = [...document.querySelectorAll(".barra-semana-disco.cargado.entra")];
    expect(entran).toHaveLength(1);
    expect(entran[0]).toHaveStyle({ animationDelay: "0ms" });
    cleanup();
    // Sin marca (primera vez o sin almacenamiento) entran todos, como antes.
    render(<BarraSemana hechas={2} planificadas={4} />);
    expect(document.querySelectorAll(".barra-semana-disco.entra")).toHaveLength(2);
  });

  it("TST-F4-046 la marca de discos vistos es por semana y un valor roto cuenta como 0 (borde)", () => {
    localStorage.clear();
    expect(barraVista("2026-12-07")).toBe(0);
    marcarBarraVista("2026-12-07", 2);
    expect(barraVista("2026-12-07")).toBe(2);
    // Otra semana empieza de cero.
    expect(barraVista("2026-12-14")).toBe(0);
    marcarBarraVista("2026-12-07", -1);
    expect(barraVista("2026-12-07")).toBe(2);
    localStorage.setItem("argfit.barraVista", "basura");
    expect(barraVista("2026-12-07")).toBe(0);
    localStorage.clear();
  });

  it("TST-F4-046 la línea del disco nuevo del resumen dice cuál fue, sin decir cuánto falta", () => {
    expect(lineaDiscoNuevo(2, 4)).toBe("Cargaste el disco 2 de 4.");
    expect(lineaDiscoNuevo(4, 4)).toBe("Cargaste el disco 4 de 4: barra cargada.");
    expect(lineaDiscoNuevo(5, 4)).toBe("Barra cargada y 1 de yapa.");
    expect(lineaDiscoNuevo(0, 4)).toBeNull();
    expect(lineaDiscoNuevo(2, 0)).toBeNull();
    for (const [h, p] of [
      [1, 3],
      [3, 3],
      [4, 3],
    ] as const) {
      expect(lineaDiscoNuevo(h, p)).not.toMatch(/falt/i);
    }
  });
});
