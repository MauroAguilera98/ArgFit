// REQ-F9-08 · REQ-F9-09 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TASK-F9-01 · TASK-F9-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AcercaDe } from "./AcercaDe";

afterEach(cleanup);

describe("Sobre la app (REQ-F9-08, REQ-F9-09)", () => {
  it("TST-F9-018: muestra la versión del build", () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    expect(screen.getByText("Versión prueba-v3")).toBeInTheDocument();
  });

  it("TST-F9-020: abre exactamente el formulario configurado, en otra pestaña y sin enviar el origen", () => {
    render(<AcercaDe version="prueba-v3" urlReporte="https://forms.gle/abc" />);
    const enlace = screen.getByRole("link", { name: "Reportar un problema" });
    expect(enlace).toHaveAttribute("href", "https://forms.gle/abc");
    expect(enlace).toHaveAttribute("target", "_blank");
    expect(enlace.getAttribute("rel")?.split(" ")).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
  });

  it("TST-F9-021: sin formulario no aparece la opción", () => {
    render(<AcercaDe version="desarrollo" urlReporte={null} />);
    expect(screen.queryByRole("link", { name: "Reportar un problema" })).not.toBeInTheDocument();
    expect(screen.getByText("Versión desarrollo")).toBeInTheDocument();
  });
});
