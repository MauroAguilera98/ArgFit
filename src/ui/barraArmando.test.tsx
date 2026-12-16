// REQ-F1-05 · TST-F1-046 · DES-F1-02 · TASK-D1-09
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BarraArmando, discosArmando } from "./BarraArmando";
import css from "./tema.css?raw";

afterEach(cleanup);

const cargados = (c: HTMLElement) => c.querySelectorAll(".barra-semana-disco.cargado");
const huecos = (c: HTMLElement) => c.querySelectorAll(".barra-semana-disco:not(.cargado)");

describe("la barra que se arma en el cuestionario (DES-F1-02, ideas originales)", () => {
  it("TST-F1-046 un par de discos por pregunta, del más alto junto al tope al más bajo en la punta, sin salirse de la barra", () => {
    const lista = discosArmando(11);
    expect(lista).toHaveLength(22);
    const izquierda = lista.filter((d) => d.lado === "izq");
    for (let i = 1; i < izquierda.length; i++) {
      expect(izquierda[i]?.alto).toBeLessThan(izquierda[i - 1]?.alto ?? 0);
      expect(izquierda[i]?.x).toBeLessThan(izquierda[i - 1]?.x ?? 0);
    }
    expect(Math.min(...lista.map((d) => d.x))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...lista.map((d) => d.x + d.ancho))).toBeLessThanOrEqual(320);
    expect(discosArmando(0)).toEqual([]);
    expect(discosArmando(Number.NaN)).toEqual([]);
  });

  it("TST-F1-046 muestra los pares cargados, marca el lugar del siguiente y solo el par nuevo entra deslizándose", () => {
    const { container, rerender } = render(<BarraArmando cargados={1} total={4} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(cargados(container)).toHaveLength(2);
    expect(huecos(container)).toHaveLength(2);
    expect(container.querySelectorAll(".entra")).toHaveLength(2);
    rerender(<BarraArmando cargados={2} total={4} />);
    expect(cargados(container)).toHaveLength(4);
    expect([...container.querySelectorAll(".entra")].map((d) => d.getAttribute("data-par"))).toEqual(["1", "1"]);
    // Al volver con "Atrás" no entra nada de nuevo.
    rerender(<BarraArmando cargados={1} total={4} />);
    expect(container.querySelectorAll(".entra")).toHaveLength(0);
  });

  it("TST-F1-046 con la última pregunta la barra queda cargada y hace una repetición, solo con transform y con movimiento permitido", () => {
    const { container } = render(<BarraArmando cargados={4} total={4} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-completa", "true");
    expect(cargados(container)).toHaveLength(8);
    expect(huecos(container)).toHaveLength(0);
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.barra-armando-dibujo\[data-completa="true"\] \.barra-armando-carga \{\s*animation: barra-armando-repeticion/,
    );
    const pasos = /@keyframes barra-armando-repeticion \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    expect(pasos).toMatch(/translateY\(-8px\)/);
    expect(pasos).not.toMatch(/top|height|margin/);
  });
});
