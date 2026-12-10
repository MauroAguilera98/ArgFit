// REQ-F7-15 · TST-F7-044 · TST-F7-045 · TASK-D4-41 · DES-D4-29 · TASK-D4-73
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type EjeRadar, fraccionRadar, puntosRadar, Radar } from "./Radar";

afterEach(cleanup);

const CENTRO: [number, number] = [170, 140];
const distancia = ([x, y]: [number, number]) => Math.hypot(x - CENTRO[0], y - CENTRO[1]);

const ejes = (puntajes: (number | null)[], rangos: (string | null)[]): EjeRadar[] =>
  ["Fuerza", "Movilidad", "Postura", "Resistencia", "Disciplina"].map((nombre, i) => ({
    nombre,
    puntaje: puntajes[i] ?? null,
    rango: rangos[i] ?? null,
  }));

describe("radar de atributos (REQ-F7-15)", () => {
  it("TST-F7-044 cada marca queda a la fracción de su puntaje y el dibujo nombra puntaje y rango de los 5", () => {
    const puntajes = [60, 40, 75, 25, 90];
    const borde = distancia(puntosRadar([100, 100, 100, 100, 100])[0] as [number, number]);
    const puntos = puntosRadar(puntajes);
    puntajes.forEach((p, i) => {
      expect(distancia(puntos[i] as [number, number]) / borde).toBeCloseTo(p / 100, 5);
    });
    // El primer eje apunta hacia arriba: misma x que el centro y menor y.
    expect(puntos[0]?.[0]).toBeCloseTo(CENTRO[0], 5);
    expect(puntos[0]?.[1]).toBeLessThan(CENTRO[1]);

    const { container } = render(<Radar ejes={ejes(puntajes, ["C", "D", "B", "E", "A"])} />);
    expect(
      screen.getByRole("img", {
        name: "Tus atributos: Fuerza 60 de 100, rango C; Movilidad 40 de 100, rango D; Postura 75 de 100, rango B; Resistencia 25 de 100, rango E; Disciplina 90 de 100, rango A",
      }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll(".radar-eje")).toHaveLength(5);
    expect(container.querySelectorAll(".radar-punto")).toHaveLength(5);
    expect([...container.querySelectorAll(".radar-nombre")].map((t) => t.textContent)).toEqual([
      "Fuerza",
      "Movilidad",
      "Postura",
      "Resistencia",
      "Disciplina",
    ]);
    expect([...container.querySelectorAll(".radar-rango")].map((t) => t.textContent)).toEqual([
      "C",
      "D",
      "B",
      "E",
      "A",
    ]);
  });

  it("TST-F7-044 la letra de cada rango va en una pastilla con el color fijo de su rango (AF-04)", () => {
    const { container } = render(<Radar ejes={ejes([60, 40, 75, 25, 90], ["C", "D", "B", "E", "A"])} />);
    const pastillas = [...container.querySelectorAll(".radar-pastilla")];
    expect(pastillas.map((g) => g.getAttribute("class"))).toEqual([
      "radar-pastilla radar-pastilla-c",
      "radar-pastilla radar-pastilla-d",
      "radar-pastilla radar-pastilla-b",
      "radar-pastilla radar-pastilla-e",
      "radar-pastilla radar-pastilla-a",
    ]);
    for (const g of pastillas) {
      expect(g.querySelector("rect")).not.toBeNull();
      expect(g.querySelector("text.radar-rango")).not.toBeNull();
    }
  });

  it("TST-F7-045 sin medir, las 5 marcas quedan en el centro y cada eje dice 'sin medir'", () => {
    const { container } = render(<Radar ejes={ejes([null, null, null, null, null], [])} />);
    for (const punto of container.querySelectorAll(".radar-punto")) {
      expect(Number(punto.getAttribute("cx"))).toBeCloseTo(CENTRO[0], 1);
      expect(Number(punto.getAttribute("cy"))).toBeCloseTo(CENTRO[1], 1);
    }
    expect(container.querySelectorAll(".radar-sin-medir")).toHaveLength(5);
    expect(container.querySelectorAll(".radar-rango")).toHaveLength(0);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Tus atributos: Fuerza sin medir; Movilidad sin medir; Postura sin medir; Resistencia sin medir; Disciplina sin medir",
    );
  });

  it("TST-F7-045 un puntaje fuera de 0 a 100 se dibuja como 0 o como 100 (borde)", () => {
    expect(fraccionRadar(-5)).toBe(0);
    expect(fraccionRadar(0)).toBe(0);
    expect(fraccionRadar(140)).toBe(1);
    expect(fraccionRadar(Number.NaN)).toBe(0);
    expect(fraccionRadar(Number.POSITIVE_INFINITY)).toBe(0);
    expect(fraccionRadar(null)).toBe(0);
    expect(fraccionRadar(50)).toBe(0.5);
  });
});
