// REQ-F2-18 · TST-F2-055 · TST-F2-056 · TASK-D4-59 · DES-D4-42 · REQ-F9-08 · REQ-F9-09 · REQ-F2-13 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TST-F2-034 · REQ-F9-12 · TST-F9-031 · TST-F9-032 · TASK-F9-07 · TASK-F9-01 · TASK-F9-02 · TASK-D4-25 · TASK-D4-54
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FUENTES, LIMITES } from "../../catalogo/fundamentos";
import { AcercaDe, MENSAJE_ERROR_FUNDAMENTOS } from "./AcercaDe";
import { NOMBRE_ARCHIVO_FUNDAMENTOS } from "./fundamentosArchivo";

/** DES-D4-37: "Sobre la app" arranca plegado; el panel se abre con el botón de su encabezado. */
const abrirPanel = () => {
  const encabezado = screen.getByRole("button", { name: /^Sobre la app/ });
  fireEvent.click(encabezado);
  return encabezado;
};

const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

afterEach(cleanup);

describe("Sobre la app (REQ-F9-08, REQ-F9-09)", () => {
  it("TST-F9-018: muestra la versión del build", () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    expect(screen.getByText("Versión prueba-v3")).toBeInTheDocument();
    // DES-D4-37: el panel empieza cerrado y la versión se ve igual, en el encabezado y una sola vez.
    expect(screen.getByRole("heading", { name: /^Sobre la app/ })).toBeInTheDocument();
    const encabezado = screen.getByRole("button", { name: /^Sobre la app/ });
    expect(encabezado).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Versión prueba-v3")).toBeVisible();
    abrirPanel();
    expect(encabezado).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByText("Versión prueba-v3")).toHaveLength(1);
  });

  it("TST-F9-020: abre exactamente el formulario configurado, en otra pestaña y sin enviar el origen", () => {
    const { container } = render(<AcercaDe version="prueba-v3" urlReporte="https://forms.gle/abc" />);
    abrirPanel();
    // Hay dos enlaces al mismo formulario (REQ-F2-18 suma el del aviso de los créditos): acá, el de los accesos.
    const accesos = container.querySelector<HTMLElement>(".acerca-accesos") as HTMLElement;
    const enlace = within(accesos).getByRole("link", { name: "Reportar un problema" });
    expect(enlace).toHaveAttribute("href", "https://forms.gle/abc");
    expect(enlace).toHaveAttribute("target", "_blank");
    expect(enlace.getAttribute("rel")?.split(" ")).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
  });

  it("TST-F9-021: sin formulario no aparece la opción", () => {
    render(<AcercaDe version="desarrollo" urlReporte={null} />);
    abrirPanel();
    expect(screen.queryByRole("link", { name: "Reportar un problema" })).not.toBeInTheDocument();
    expect(screen.getByText("Versión desarrollo")).toBeInTheDocument();
  });

  it("TST-F2-034: muestra los créditos de las ilustraciones: autores, licencia, origen y cambios", () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    abrirPanel();
    expect(screen.getByRole("heading", { name: "Créditos de las ilustraciones" })).toBeInTheDocument();
    // DES-D4-37: los créditos empiezan plegados y a un toque quedan a la vista.
    const creditos = screen.getByRole("heading", { name: "Créditos de las ilustraciones" }).closest("details");
    expect(creditos).not.toBeNull();
    expect(creditos).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Créditos de las ilustraciones"));
    expect(creditos).toHaveAttribute("open");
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

describe("Sobre la app: ilustraciones nuevas (REQ-F2-18, DES-D4-42)", () => {
  const GENERADOR =
    "Las ilustraciones que se descargan se hicieron con un generador de imágenes y cada una se revisó contra los pasos de su ficha.";
  const AVISO = "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos.";

  it("TST-F2-055 en los créditos dice que se hicieron con un generador de imágenes, que cada una se revisó y que pueden tener errores", () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    abrirPanel();
    const creditos = screen.getByRole("heading", { name: "Créditos de las ilustraciones" }).closest("details");
    fireEvent.click(screen.getByText("Créditos de las ilustraciones"));
    const generador = within(creditos as HTMLElement).getByText(GENERADOR);
    // El aviso va justo después, y los créditos de fuente abierta siguen.
    expect(generador.nextElementSibling?.textContent).toBe(AVISO);
    expect(within(creditos as HTMLElement).getByText(/Qué cambiamos: /)).toBeInTheDocument();
    expect(within(creditos as HTMLElement).queryByRole("link")).toBeNull();
  });

  it("TST-F2-056 con formulario el aviso de los créditos lleva el enlace a 'Reportar un problema' y sin formulario no lo nombra", () => {
    render(<AcercaDe version="prueba-v3" urlReporte="https://forms.gle/abc" />);
    abrirPanel();
    const creditos = screen.getByRole("heading", { name: "Créditos de las ilustraciones" }).closest("details");
    const enlace = within(creditos as HTMLElement).getByRole("link", { name: "Reportar un problema" });
    expect(enlace).toHaveAttribute("href", "https://forms.gle/abc");
    expect(enlace).toHaveAttribute("target", "_blank");
    cleanup();
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    abrirPanel();
    expect(screen.queryByText(/avisanos con/)).toBeNull();
  });
});

describe("Fuentes y límites, y el resumen de fundamentos (REQ-F9-12, D111)", () => {
  it("TST-F9-031 el desplegable empieza cerrado y al abrirlo muestra todas las fuentes y los límites, sin enlaces", async () => {
    render(<AcercaDe version="prueba-v3" urlReporte={null} />);
    abrirPanel();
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
    abrirPanel();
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
    abrirPanel();
    const boton = screen.getByRole("button", { name: "Descargar el resumen de fundamentos" });
    fireEvent.click(boton);
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_FUNDAMENTOS);
    expect(boton).toBeEnabled();
    expect(screen.queryByText("Archivo descargado.")).not.toBeInTheDocument();
  });
});
