// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · TST-F9-024 · TST-F9-025 · TST-F9-026 · TST-F9-002 · TST-F9-003 · TST-F9-008 · TASK-F9-04
// @vitest-environment jsdom
// Mis datos con tarjetas (DES-D4-17): confirmación "Datos exportados" con el nombre real del archivo, importación fallida
// con "Elegir otro archivo" y "Cancelar", y que exportar, importar y borrar siguen andando igual.
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorImportacion, type ImportacionPreparada } from "../../data/importar";
import css from "../../ui/tema.css?inline";
import { MisDatos, type ServiciosDatos } from "./MisDatos";

afterEach(cleanup);

const NOMBRE = "argfit-datos-e1-2026-12-07.json";

const PREPARADA: ImportacionPreparada = {
  datos: {},
  esquemaArchivo: 1,
  hayEnCurso: false,
  generacionArchivo: 0,
  maxAhoraHechos: 0,
};

const servicios = (o: Partial<ServiciosDatos> = {}): ServiciosDatos => ({
  exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE })),
  preparar: vi.fn(() => PREPARADA),
  importar: vi.fn(async () => {}),
  borrar: vi.fn(async () => {}),
  ...o,
});

const montar = (s: ServiciosDatos) => {
  const alTerminar = vi.fn();
  render(<MisDatos persistencia={true} servicios={s} alTerminar={alTerminar} />);
  return alTerminar;
};

const boton = (nombre: string) => screen.getByRole("button", { name: nombre });

async function exportarConAviso() {
  fireEvent.click(boton("Exportar mis datos"));
  expect(screen.getByRole("alertdialog")).toHaveTextContent(/datos de salud/);
  // `act` asíncrono: espera a que termine la promesa del servicio y React redibuje, antes de afirmar nada.
  await act(async () => {
    fireEvent.click(boton("Exportar"));
  });
}

const entradaArchivo = () => screen.getByLabelText("Importar un archivo de ArgFit") as HTMLInputElement;
const elegir = (texto = "{}") =>
  fireEvent.change(entradaArchivo(), {
    target: { files: [new File([texto], "datos.json", { type: "application/json" })] },
  });

describe("datos exportados (REQ-F9-01, DES-D4-17)", () => {
  it("TST-F9-024 al guardarse el archivo muestra 'Datos exportados' con el nombre real y 'Volver a Mis datos'", async () => {
    const s = servicios();
    montar(s);
    expect(screen.queryByText("Datos exportados")).toBeNull();
    await exportarConAviso();
    const tarjeta = await screen.findByRole("status");
    expect(within(tarjeta).getByRole("heading", { name: "Datos exportados" })).toBeInTheDocument();
    expect(tarjeta).toHaveTextContent(NOMBRE);
    expect(tarjeta.querySelector("svg")).not.toBeNull(); // el tilde
    expect(tarjeta).toHaveFocus(); // el foco pasa a la confirmación, no queda en el body
    expect(tarjeta).toHaveAttribute("tabindex", "-1");
    expect(s.exportar).toHaveBeenCalledTimes(1);
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Volver a Mis datos" }));
    expect(screen.queryByText("Datos exportados")).toBeNull();
    expect(boton("Exportar mis datos")).toHaveFocus();
  });

  it("TST-F9-024 el nombre que se muestra es el que devuelve la exportación, no uno armado por la pantalla", async () => {
    montar(servicios({ exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: "otro-nombre.json" })) }));
    await exportarConAviso();
    expect(await screen.findByRole("status")).toHaveTextContent("otro-nombre.json");
    expect(screen.queryByText(NOMBRE)).toBeNull();
  });

  it("TST-F9-025 si se cancela el guardado no muestra 'Datos exportados' ni un error", async () => {
    const s = servicios({ exportar: vi.fn(async () => ({ estado: "cancelada" as const, nombre: NOMBRE })) });
    montar(s);
    await exportarConAviso();
    expect(s.exportar).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Datos exportados")).toBeNull();
    expect(screen.queryByText(NOMBRE)).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(boton("Exportar mis datos")).toHaveFocus();
  });

  it("TST-F9-025 si el guardado falla no muestra 'Datos exportados' y avisa con la opción de reintentar", async () => {
    const exportar = vi
      .fn<ServiciosDatos["exportar"]>()
      .mockRejectedValueOnce(new Error("falla"))
      .mockResolvedValueOnce({ estado: "hecha", nombre: NOMBRE });
    montar(servicios({ exportar }));
    await exportarConAviso();
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo exportar. Probá de nuevo.");
    expect(screen.queryByText("Datos exportados")).toBeNull();
    // Reintentar: el botón sigue disponible y esta vez sale bien.
    expect(boton("Exportar mis datos")).toBeEnabled();
    await exportarConAviso();
    expect(await screen.findByRole("status")).toHaveTextContent("Datos exportados");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F9-025 una exportación cancelada después de una buena saca la confirmación anterior", async () => {
    const exportar = vi
      .fn<ServiciosDatos["exportar"]>()
      .mockResolvedValueOnce({ estado: "hecha", nombre: NOMBRE })
      .mockResolvedValueOnce({ estado: "cancelada", nombre: NOMBRE });
    montar(servicios({ exportar }));
    await exportarConAviso();
    expect(await screen.findByRole("status")).toHaveTextContent("Datos exportados");
    await exportarConAviso();
    expect(exportar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("Datos exportados")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F9-002 cancelar el aviso de datos de salud no exporta ni muestra la confirmación", () => {
    const s = servicios();
    montar(s);
    fireEvent.click(boton("Exportar mis datos"));
    fireEvent.click(boton("Cancelar"));
    expect(s.exportar).not.toHaveBeenCalled();
    expect(screen.queryByText("Datos exportados")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(boton("Exportar mis datos")).toHaveFocus(); // el foco no se pierde al cerrar el aviso
  });
});

describe("importación fallida (REQ-F9-02, DES-D4-17)", () => {
  const invalido = () =>
    servicios({
      preparar: vi.fn(() => {
        throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
      }),
    });

  it("TST-F9-026 con un archivo inválido muestra el motivo, que no cambiaron sus datos, 'Elegir otro archivo' y 'Cancelar', sin éxito", async () => {
    const s = invalido();
    const alTerminar = montar(s);
    elegir("{roto");
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(/incompleto/);
    expect(alerta).toHaveTextContent("No cambiamos tus datos.");
    expect(boton("Elegir otro archivo")).toBeInTheDocument();
    expect(boton("Cancelar")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("Datos exportados")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reemplazar mis datos" })).toBeNull();
    expect(s.importar).not.toHaveBeenCalled();
    expect(alTerminar).not.toHaveBeenCalled();
  });

  it("TST-F9-026 'Elegir otro archivo' vuelve a abrir el selector y 'Cancelar' limpia el error", async () => {
    montar(invalido());
    elegir("{roto");
    await screen.findByRole("alert");
    const abrir = vi.spyOn(entradaArchivo(), "click");
    fireEvent.click(boton("Elegir otro archivo"));
    expect(abrir).toHaveBeenCalledTimes(1);
    fireEvent.click(boton("Cancelar"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Elegir otro archivo" })).toBeNull();
    expect(entradaArchivo()).toHaveFocus(); // el foco queda en un control que existe, no en el body
  });

  it("TST-F9-026 un archivo inválido después de uno válido cierra la confirmación pendiente y deja solo el error", async () => {
    const preparar = vi
      .fn<ServiciosDatos["preparar"]>()
      .mockImplementationOnce(() => PREPARADA)
      .mockImplementationOnce(() => {
        throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
      });
    const s = servicios({ preparar });
    montar(s);
    elegir("{}");
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    elegir("{roto");
    expect(await screen.findByRole("alert")).toHaveTextContent(/incompleto/);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reemplazar mis datos" })).toBeNull();
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-026 abrir el aviso de exportar con un error de importación abierto saca el error: un solo 'Cancelar'", async () => {
    montar(invalido());
    elegir("{roto");
    await screen.findByRole("alert");
    fireEvent.click(boton("Exportar mis datos"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Elegir otro archivo" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Cancelar" })).toHaveLength(1);
    expect(screen.getByRole("alertdialog")).toHaveTextContent(/datos de salud/);
  });

  it("TST-F9-026 tras el error, elegir un archivo válido vuelve a pedir la confirmación de reemplazar", async () => {
    const preparar = vi
      .fn<ServiciosDatos["preparar"]>()
      .mockImplementationOnce(() => {
        throw new ErrorImportacion("ARGFIT-D2-ESQUEMA-NUEVO");
      })
      .mockImplementationOnce(() => PREPARADA);
    montar(servicios({ preparar }));
    elegir("{}");
    expect(await screen.findByRole("alert")).toHaveTextContent(/versión más nueva/);
    elegir("{}");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(/reemplaza todos tus datos/);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F9-026 un fallo al exportar no ofrece 'Elegir otro archivo'", async () => {
    montar(servicios({ exportar: vi.fn().mockRejectedValue(new Error("falla")) }));
    await exportarConAviso();
    await screen.findByRole("alert");
    expect(screen.queryByRole("button", { name: "Elegir otro archivo" })).toBeNull();
  });
});

describe("exportar, importar y borrar siguen andando con las tarjetas (DES-D4-17)", () => {
  it("TST-F9-003 un archivo válido pide confirmar y al reemplazar importa una vez y la app se recarga", async () => {
    const s = servicios();
    const alTerminar = montar(s);
    elegir("{}");
    const dialogo = await screen.findByRole("alertdialog");
    expect(dialogo).toHaveTextContent("Esto reemplaza todos tus datos");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Reemplazar mis datos" }));
    await vi.waitFor(() => expect(alTerminar).toHaveBeenCalledTimes(1));
    expect(s.importar).toHaveBeenCalledWith(PREPARADA);
  });

  it("TST-F9-008 'Borrar todo' abre el borrado en dos pasos y cancelar no borra nada", () => {
    const s = servicios();
    montar(s);
    const borrar = boton("Borrar todo");
    expect(borrar).toHaveClass("peligro");
    fireEvent.click(borrar);
    expect(screen.getByRole("heading", { name: "Borrar todos mis datos" })).toBeInTheDocument();
    fireEvent.click(boton("Cancelar"));
    expect(s.borrar).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Mis datos" })).toBeInTheDocument();
  });

  it("TST-F9-024 cada sección es una tarjeta, sin estilos en línea, y 'Borrar todo' va en su propia tarjeta", () => {
    const { container } = render(<MisDatos persistencia={true} servicios={servicios()} alTerminar={vi.fn()} />);
    const main = container.querySelector("main");
    expect(main).toHaveClass("mis-datos");
    expect(main?.getAttribute("style")).toBeNull();
    const tarjetas = [...container.querySelectorAll(".tarjeta")];
    const titulos = tarjetas.map((t) => t.querySelector("h2")?.textContent);
    expect(titulos).toEqual(["Exportar", "Importar", "Borrar todo", "Apariencia", "Sobre la app"]);
    for (const b of container.querySelectorAll("button")) expect(b.getAttribute("style")).toBeNull();
    const tarjetaBorrar = tarjetas[2];
    expect(tarjetaBorrar?.querySelectorAll("button")).toHaveLength(1);
    expect(tarjetaBorrar?.querySelector("button")).toHaveClass("peligro");
  });

  it("TST-F9-024 la hoja trae las clases de las tarjetas, la confirmación y el error de importación", () => {
    for (const clase of [
      "mis-datos",
      "mis-datos-tarjeta",
      "mis-datos-acciones",
      "mis-datos-exportado",
      "mis-datos-error",
    ]) {
      expect(css).toMatch(new RegExp(`\\.${clase}[\\s.{>,\\[:]`));
    }
    // Los botones conservan el objetivo táctil de 44 px (REQ-F1-10).
    const regla = /\.mis-datos \.mis-datos-acciones > button\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(regla).toMatch(/min-width:\s*44px/);
    expect(regla).toMatch(/min-height:\s*44px/);
  });
});
