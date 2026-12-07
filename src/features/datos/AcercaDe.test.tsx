// REQ-F9-08 · REQ-F9-09 · REQ-F2-13 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TST-F2-034 · TASK-F9-01 · TASK-F9-02 · TASK-D4-25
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

  it("TST-F2-034: muestra los créditos de las ilustraciones: autores, licencia, origen y cambios", () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    expect(screen.getByRole("heading", { name: "Créditos de las ilustraciones" })).toBeInTheDocument();
    expect(
      screen.getByText(/Everkinetic: dibujos originales de las poses \(github\.com\/everkinetic\/data\)/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bryl Lim \(Workout Guide\).*github\.com\/bryllim\/workout-guide/)).toBeInTheDocument();
    expect(screen.getByText(/CC BY-SA 4\.0.*creativecommons\.org\/licenses\/by-sa\/4\.0/)).toBeInTheDocument();
    expect(screen.getByText(/Qué cambiamos: /)).toBeInTheDocument();
    // Las direcciones van como texto: la app no suma enlaces a sitios de terceros.
    expect(screen.queryByRole("link", { name: /github|creativecommons/ })).not.toBeInTheDocument();
  });
});
