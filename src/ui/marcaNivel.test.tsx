// REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · DES-F2-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MarcaNivel } from "./MarcaNivel";

afterEach(cleanup);

describe("marca de nivel (REQ-F2-03, D76)", () => {
  it("TST-F2-028 una principiante ve 'Intermedio' en amarillo, con el nombre del nivel en texto", () => {
    render(<MarcaNivel experiencia="principiante" nivel="intermedio" />);
    const marca = screen.getByText("Intermedio");
    expect(marca).toHaveClass("marca-nivel", "marca-nivel-amarillo");
    expect(marca).not.toHaveClass("marca-nivel-rojo");
    expect(marca).toBeVisible();
  });

  it("TST-F2-028 la marca se lee 'Nivel: Intermedio': la palabra 'Nivel' está en el texto aunque no se vea", () => {
    render(<MarcaNivel experiencia="principiante" nivel="intermedio" />);
    const marca = screen.getByText("Intermedio");
    expect(marca.textContent).toBe("Nivel: Intermedio");
    expect(marca.querySelector(".solo-lector")).toHaveTextContent("Nivel:");
  });

  it("TST-F2-028 'Avanzado' va en rojo para una principiante y en amarillo para una intermedia", () => {
    const { unmount } = render(<MarcaNivel experiencia="principiante" nivel="avanzado" />);
    expect(screen.getByText("Avanzado")).toHaveClass("marca-nivel", "marca-nivel-rojo");
    unmount();
    render(<MarcaNivel experiencia="intermedio" nivel="avanzado" />);
    expect(screen.getByText("Avanzado")).toHaveClass("marca-nivel", "marca-nivel-amarillo");
  });

  it("TST-F2-029 una intermedia con un ejercicio intermedio o principiante no ve ninguna marca", () => {
    for (const nivel of ["intermedio", "principiante"] as const) {
      const { container, unmount } = render(<MarcaNivel experiencia="intermedio" nivel={nivel} />);
      expect(container.querySelector(".marca-nivel")).toBeNull();
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });
});
