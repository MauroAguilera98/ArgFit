// REQ-F9-08 · REQ-F9-09 · REQ-F2-13 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TST-F2-034 · REQ-F9-12 · TST-F9-031 · TST-F9-032 · TASK-F9-07 · TASK-F9-01 · TASK-F9-02 · TASK-D4-25
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FUENTES, LIMITES } from "../../catalogo/fundamentos";
import { AcercaDe, MENSAJE_ERROR_FUNDAMENTOS } from "./AcercaDe";
import { NOMBRE_ARCHIVO_FUNDAMENTOS } from "./fundamentosArchivo";

const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

describe("Fuentes y límites, y el resumen de fundamentos (REQ-F9-12, D111)", () => {
  it("TST-F9-031 el desplegable empieza cerrado y al abrirlo muestra todas las fuentes y los límites, sin enlaces", async () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    const resumen = screen.getByText("Fuentes y límites");
    const desplegable = resumen.closest("details");
    expect(desplegable).not.toBeNull();
    expect(desplegable).not.toHaveAttribute("open");
    fireEvent.click(resumen);
    expect(desplegable).toHaveAttribute("open");
    const items = within(desplegable as HTMLElement).getAllByRole("listitem");
    expect(items).toHaveLength(FUENTES.length + LIMITES.length);
    for (const f of FUENTES)
      expect(within(desplegable as HTMLElement).getAllByText(new RegExp(escapar(f.cita))).length).toBeGreaterThan(0);
    expect(within(desplegable as HTMLElement).queryAllByRole("link")).toHaveLength(0);
    expect(desplegable).toHaveTextContent(/no es una indicación médica/i);
  });

  it("TST-F9-032 el botón descarga el archivo de fundamentos en el dispositivo y lo anuncia", async () => {
    const crear = vi.fn(() => "blob:fundamentos");
    const soltar = vi.fn();
    Object.assign(URL, { createObjectURL: crear, revokeObjectURL: soltar });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    fireEvent.click(screen.getByRole("button", { name: "Descargar el resumen de fundamentos" }));
    expect(await screen.findByText("Archivo descargado.")).toBeInTheDocument();
    expect(crear).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    const enlace = click.mock.contexts[0] as HTMLAnchorElement;
    expect(enlace.download).toBe(NOMBRE_ARCHIVO_FUNDAMENTOS);
    click.mockRestore();
  });

  it("TST-F9-032 si no se puede armar el archivo avisa con un error y el botón vuelve a quedar disponible", async () => {
    Object.assign(URL, {
      createObjectURL: () => {
        throw new Error("sin memoria");
      },
      revokeObjectURL: () => {},
    });
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    const boton = screen.getByRole("button", { name: "Descargar el resumen de fundamentos" });
    fireEvent.click(boton);
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_FUNDAMENTOS);
    expect(boton).toBeEnabled();
    expect(screen.queryByText("Archivo descargado.")).not.toBeInTheDocument();
  });
});
