// REQ-F3-09 · TST-F3-034 · TST-F3-035 · TASK-D4-57 · TASK-D4-58
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PUNTOS_RANGO, Rango } from "./Rango";

afterEach(cleanup);

describe("insignia de rango (DES-D4-40)", () => {
  it("TST-F3-034 la insignia normal dice 'Rango C' con la clase del rango", () => {
    render(<Rango rango="C" />);
    const el = screen.getByText("Rango C");
    expect(el).toHaveClass("rango", "rango-c");
  });

  it("TST-F3-034 la compacta muestra la letra y le dice 'rango C' al lector de pantalla", () => {
    const { container } = render(<Rango rango="C" compacta />);
    expect(container).toHaveTextContent("rango C");
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent("C");
    expect(container.querySelector(".solo-lector")).toHaveTextContent("rango C");
  });

  it("TST-F3-034 la versión en frase deja el texto 'rango C' en minúscula con la clase del rango", () => {
    const { container } = render(
      <p>
        66 de 100, <Rango rango="B" enFrase />
      </p>,
    );
    expect(container).toHaveTextContent("66 de 100, rango B");
    expect(screen.getByText("rango B")).toHaveClass("rango", "rango-b");
  });

  it("TST-F3-035 los puntos de cada rango son los de PAR-21", () => {
    expect(PUNTOS_RANGO).toEqual({
      E: "0 a 19",
      D: "20 a 39",
      C: "40 a 59",
      B: "60 a 74",
      A: "75 a 89",
      S: "90 a 100",
    });
  });
});
