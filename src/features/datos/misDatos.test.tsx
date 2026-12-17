// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · TST-F9-024 · TST-F9-025 · TST-F9-026 · TST-F9-002 · TST-F9-003 · TST-F9-008 · TASK-F9-04 · TST-F9-027 · TST-F9-028 · TASK-F9-05 · DES-D4-20 · REQ-F9-13 · TST-F9-034 · TST-F9-035 · TST-F9-036 · TASK-F9-08 · TASK-D4-53 · DES-D4-36 · TASK-D4-54 · REQ-F1-13 · TST-F1-085 · DES-D4-37 · TASK-D4-60 · TST-F9-007 · TASK-D4-62 · TST-F1-041 · TASK-D4-74 · TASK-D4-79
// @vitest-environment jsdom
// Mis datos con tarjetas (DES-D4-17): confirmación "Datos exportados" con el nombre real del archivo, importación fallida
// con "Elegir otro archivo" y "Cancelar", vista previa del archivo válido antes de confirmar (DES-D4-20), y que exportar,
// importar y borrar siguen andando igual.
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorImportacion, type ImportacionPreparada } from "../../data/importar";
import css from "../../ui/tema.css?inline";
import { MisDatos, type ServiciosDatos } from "./MisDatos";

afterEach(cleanup);

const NOMBRE = "argfit-datos-e1-2026-12-07.json";
const PLANILLA = "argfit-planilla-2026-12-07.csv";

const PREPARADA: ImportacionPreparada = {
  datos: {},
  esquemaArchivo: 1,
  hayEnCurso: false,
  generacionArchivo: 0,
  maxAhoraHechos: 0,
};

const servicios = (o: Partial<ServiciosDatos> = {}): ServiciosDatos => ({
  exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE })),
  exportarPlanilla: vi.fn(async () => ({ estado: "hecha" as const, nombre: PLANILLA })),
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
const elegir = (texto = "{}", nombre = "datos.json") =>
  fireEvent.change(entradaArchivo(), {
    target: { files: [new File([texto], nombre, { type: "application/json" })] },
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
    expect(within(tarjeta).getByText(NOMBRE).tagName).toBe("STRONG");
    expect(within(tarjeta).getByText(NOMBRE)).toHaveClass("mis-datos-archivo"); // parte el nombre largo en 360 px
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

  it("TST-F9-002 el aviso de datos de salud pone 'Cancelar' primero y con el foco al abrir", () => {
    const s = servicios();
    montar(s);
    fireEvent.click(boton("Exportar mis datos"));
    const aviso = screen.getByRole("alertdialog", { name: "El archivo tiene datos de salud" });
    const botones = within(aviso).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Cancelar", "Exportar"]);
    expect(botones[0]).toHaveFocus();
    expect(botones[1]?.parentElement).toBe(botones[0]?.parentElement);
    expect(s.exportar).not.toHaveBeenCalled();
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
    // DES-D4-36: "Mis datos" es un h2 de grupo y sus tarjetas llevan h3. DES-D4-37: la tarjeta "Apariencia" se fue.
    // DES-D4-37: el encabezado de "Sobre la app" suma la versión al lado, en chico; el título sigue siendo el mismo.
    const titulos = tarjetas.map(
      (t) =>
        t.querySelector("h2, h3")?.querySelector(".acerca-titulo > span")?.textContent ??
        t.querySelector("h2, h3")?.textContent ??
        t.getAttribute("aria-label"),
    );
    // DES-D4-54: la tarjeta de borrar no repite "Borrar todo" en un título encima del botón; se nombra con aria-label.
    expect(titulos).toEqual(["Exportar", "Importar", "Borrar todo", "Sobre la app"]);
    expect(screen.queryByRole("heading", { name: "Borrar todo" })).toBeNull();
    expect(screen.getByRole("region", { name: "Borrar todo" })).toContainElement(boton("Borrar todo"));
    // DES-D4-37: el botón de tema vive en el encabezado, a la derecha del h1 "Ajustes".
    const encabezado = container.querySelector(".ajustes-encabezado");
    expect(encabezado?.querySelector("h1")).toHaveTextContent("Ajustes");
    expect(encabezado?.querySelector("button")).toHaveAccessibleName(/^Tema: /);
    expect(screen.queryByRole("heading", { name: "Apariencia" })).toBeNull();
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

describe("vista previa de la importación (REQ-F9-02, DES-D4-20)", () => {
  const filas = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `f${i}` }));
  // Un dato de salud en el archivo: la vista previa no lo lee ni lo muestra.
  const VALOR_SALUD = "valor-de-salud-que-no-se-muestra";
  const conDatos = (datos: ImportacionPreparada["datos"]): ImportacionPreparada => ({ ...PREPARADA, datos });

  it("TST-F9-027 un archivo válido muestra 'Archivo ArgFit válido', el nombre y cuántas rutinas, sesiones y series trae, sin importar", async () => {
    const preparada = conDatos({
      rutinas: filas(2),
      sesiones: filas(5),
      series: filas(40),
      perfil: [{ id: "perfil", lesiones: VALOR_SALUD }],
    });
    const s = servicios({ preparar: vi.fn(() => preparada) });
    const alTerminar = montar(s);
    expect(screen.queryByText("Archivo ArgFit válido")).toBeNull();
    elegir("{}", "argfit-datos-e3-2026-12-01.json");
    const vista = await screen.findByRole("status");
    const dialogo = screen.getByRole("alertdialog");
    expect(within(vista).getByRole("heading", { name: "Archivo ArgFit válido" })).toBeInTheDocument();
    expect(vista).toHaveTextContent("argfit-datos-e3-2026-12-01.json");
    expect(vista.querySelector("svg")).not.toBeNull(); // el tilde
    const lista = vista.querySelector("dl");
    expect([...(lista?.querySelectorAll("dt") ?? [])].map((dt) => dt.textContent)).toEqual([
      "Rutinas",
      "Sesiones",
      "Series",
    ]);
    expect([...(lista?.querySelectorAll("dd") ?? [])].map((dd) => dd.textContent)).toEqual([
      "2 rutinas",
      "5 sesiones",
      "40 series",
    ]);
    expect(screen.queryByText(new RegExp(VALOR_SALUD))).toBeNull();
    // El bloque va antes de la confirmación, dentro de la tarjeta Importar.
    expect(vista.compareDocumentPosition(dialogo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(vista.closest(".tarjeta")?.querySelector("h3")).toHaveTextContent("Importar");
    expect(within(dialogo).getByRole("button", { name: "Reemplazar mis datos" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
    expect(s.importar).not.toHaveBeenCalled();
    expect(alTerminar).not.toHaveBeenCalled();
  });

  it("TST-F9-027 cuenta en singular con una fila y 0 con las tablas que el archivo no trae", async () => {
    montar(servicios({ preparar: vi.fn(() => conDatos({ rutinas: filas(1), sesiones: filas(1) })) }));
    elegir();
    const dd = [...((await screen.findByRole("status")).querySelectorAll("dd") ?? [])].map((d) => d.textContent);
    expect(dd).toEqual(["1 rutina", "1 sesión", "0 series"]);
  });

  it("TST-F9-027 'Cancelar' cierra la vista previa y la confirmación juntas y el foco vuelve al selector de archivo", async () => {
    const s = servicios({ preparar: vi.fn(() => conDatos({ rutinas: filas(2) })) });
    montar(s);
    elegir();
    const dialogo = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("Archivo ArgFit válido")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(entradaArchivo()).toHaveFocus();
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-028 un archivo inválido no muestra la vista previa: sí el motivo, 'No cambiamos tus datos' y 'Elegir otro archivo'", async () => {
    const s = servicios({
      preparar: vi.fn(() => {
        throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
      }),
    });
    montar(s);
    elegir("{roto", "roto.json");
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(/incompleto/);
    expect(alerta).toHaveTextContent("No cambiamos tus datos.");
    expect(boton("Elegir otro archivo")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("Archivo ArgFit válido")).toBeNull();
    expect(screen.queryByText("roto.json")).toBeNull();
    expect(document.querySelector(".mis-datos-vista-previa, dl")).toBeNull();
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-028 un archivo inválido después de uno válido saca la vista previa del anterior", async () => {
    const preparar = vi
      .fn<ServiciosDatos["preparar"]>()
      .mockImplementationOnce(() => conDatos({ rutinas: filas(2) }))
      .mockImplementationOnce(() => {
        throw new ErrorImportacion("ARGFIT-D2-ESQUEMA-NUEVO");
      });
    montar(servicios({ preparar }));
    elegir("{}", "bueno.json");
    expect(await screen.findByRole("status")).toHaveTextContent("bueno.json");
    elegir("{}", "nuevo.json");
    expect(await screen.findByRole("alert")).toHaveTextContent(/versión más nueva/);
    expect(screen.queryByText("Archivo ArgFit válido")).toBeNull();
    expect(screen.queryByText("bueno.json")).toBeNull();
    expect(boton("Elegir otro archivo")).toBeInTheDocument();
  });

  it("TST-F9-027 al aparecer la vista previa el foco va a ella", async () => {
    montar(servicios({ preparar: vi.fn(() => conDatos({ rutinas: filas(2) })) }));
    elegir();
    const vista = await screen.findByRole("status");
    expect(vista).toHaveAttribute("tabindex", "-1");
    await vi.waitFor(() => expect(vista).toHaveFocus());
    // DES-D4-20: la vista previa conserva el foco; en la confirmación, "Cancelar" va primero (DES-D4-50).
    const dialogo = screen.getByRole("alertdialog");
    expect(
      within(dialogo)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Cancelar", "Reemplazar mis datos"]);
    expect(vista).toHaveFocus();
  });

  it("TST-F9-027 'Reemplazar mis datos' importa la misma preparación cuyas cantidades se mostraron", async () => {
    const preparada = conDatos({ rutinas: filas(3), sesiones: filas(7), series: filas(12) });
    const s = servicios({ preparar: vi.fn(() => preparada) });
    const alTerminar = montar(s);
    elegir();
    const vista = await screen.findByRole("status");
    const mostradas = [...vista.querySelectorAll("dd")].map((d) => Number.parseInt(d.textContent ?? "", 10));
    await act(async () => {
      fireEvent.click(boton("Reemplazar mis datos"));
    });
    expect(s.importar).toHaveBeenCalledTimes(1);
    const recibida = vi.mocked(s.importar).mock.calls[0]?.[0];
    expect(recibida).toBe(preparada); // la misma referencia, no una copia ni otra lectura
    expect([recibida?.datos.rutinas?.length, recibida?.datos.sesiones?.length, recibida?.datos.series?.length]).toEqual(
      mostradas,
    );
    expect(alTerminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-027 con la hoja puesta, la vista previa es una tarjeta con tilde y los botones miden al menos 44 px", async () => {
    // Se mide el estilo calculado de los elementos de verdad, no la presencia del selector en el texto de la hoja.
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.append(hoja);
    try {
      montar(servicios({ preparar: vi.fn(() => conDatos({ rutinas: filas(2) })) }));
      elegir();
      const vista = await screen.findByRole("status");
      const estilo = getComputedStyle(vista);
      expect(estilo.display).toBe("flex");
      expect(estilo.borderLeftWidth).toBe("4px");
      const tilde = vista.querySelector(".mis-datos-tilde");
      expect(tilde).not.toBeNull();
      if (tilde !== null) {
        expect(Number.parseFloat(getComputedStyle(tilde).width)).toBeGreaterThanOrEqual(24);
        expect(getComputedStyle(tilde).flexShrink).toBe("0");
      }
      const lista = vista.querySelector("dl");
      expect(lista).not.toBeNull();
      if (lista !== null) expect(getComputedStyle(lista).display).toBe("grid");
      for (const b of within(screen.getByRole("alertdialog")).getAllByRole("button")) {
        expect(Number.parseFloat(getComputedStyle(b).minHeight)).toBeGreaterThanOrEqual(44);
        expect(Number.parseFloat(getComputedStyle(b).minWidth)).toBeGreaterThanOrEqual(44);
      }
    } finally {
      hoja.remove();
    }
  });
});

describe("lecturas superpuestas e importación en curso (REQ-F9-02, DES-D4-20)", () => {
  /** Un archivo cuya lectura termina cuando el test lo decide: simula uno grande y lento. */
  const archivoLento = (nombre: string, tamano = 9 * 1024 * 1024) => {
    let terminar: (texto: string) => void = () => {};
    const archivo = new File(["{}"], nombre, { type: "application/json" });
    Object.defineProperty(archivo, "size", { value: tamano });
    Object.defineProperty(archivo, "text", {
      value: () =>
        new Promise<string>((ok) => {
          terminar = ok;
        }),
    });
    return { archivo, terminar: (texto: string) => terminar(texto) };
  };
  const elegirArchivo = (archivo: File) => fireEvent.change(entradaArchivo(), { target: { files: [archivo] } });
  const filas = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `f${i}` }));
  const preparada = (n: number): ImportacionPreparada => ({ ...PREPARADA, datos: { rutinas: filas(n) } });
  /** "valido-N" prepara N rutinas; cualquier otro texto es un archivo roto. */
  const preparar = vi.fn<ServiciosDatos["preparar"]>((texto) => {
    const m = /^valido-(\d+)$/.exec(texto);
    if (m === null) throw new ErrorImportacion("ARGFIT-D2-ARCHIVO");
    return preparada(Number(m[1]));
  });
  afterEach(() => preparar.mockClear());

  it("TST-F9-028 un válido grande y lento seguido de uno inválido deja solo el error del último", async () => {
    const s = servicios({ preparar });
    montar(s);
    const a = archivoLento("a-grande.json");
    elegirArchivo(a.archivo);
    elegir("roto", "b-roto.json");
    expect(await screen.findByRole("alert")).toHaveTextContent(/incompleto/);
    await act(async () => a.terminar("valido-4"));
    expect(screen.getByRole("alert")).toHaveTextContent(/incompleto/);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("a-grande.json")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reemplazar mis datos" })).toBeNull();
    expect(preparar).not.toHaveBeenCalledWith("valido-4"); // la lectura vieja ni se prepara
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-028 un inválido lento seguido de uno válido deja la vista previa del último y reemplaza con él", async () => {
    const s = servicios({ preparar });
    montar(s);
    const a = archivoLento("a-roto.json", 100);
    elegirArchivo(a.archivo);
    elegir("valido-2", "b-bueno.json");
    const vista = await screen.findByRole("status");
    expect(vista).toHaveTextContent("b-bueno.json");
    await act(async () => a.terminar("roto"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("b-bueno.json");
    expect(screen.getByRole("status")).toHaveTextContent("2 rutinas");
    await act(async () => {
      fireEvent.click(boton("Reemplazar mis datos"));
    });
    expect(s.importar).toHaveBeenCalledTimes(1);
    expect(vi.mocked(s.importar).mock.calls[0]?.[0].datos.rutinas).toHaveLength(2);
  });

  it("TST-F9-028 mientras se lee otro archivo no queda la vista previa ni la confirmación del anterior", async () => {
    const s = servicios({ preparar });
    montar(s);
    elegir("valido-2", "a-bueno.json");
    expect(await screen.findByRole("status")).toHaveTextContent("a-bueno.json");
    const b = archivoLento("b-lento.json");
    elegirArchivo(b.archivo);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("a-bueno.json")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reemplazar mis datos" })).toBeNull();
    await act(async () => b.terminar("valido-5"));
    const vista = screen.getByRole("status");
    expect(vista).toHaveTextContent("b-lento.json");
    expect(vista).toHaveTextContent("5 rutinas");
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-003 el selector se dibuja como el botón 'Elegir archivo' y el input sigue enfocable con su nombre accesible", () => {
    // TASK-D4-60 (DES-D4-43): sin el "Choose File / No file chosen" del navegador; el input queda oculto a la vista, no al teclado.
    montar(servicios());
    const entrada = entradaArchivo();
    const boton = screen.getByText("Elegir archivo");
    expect(boton).toBeVisible();
    expect(entrada).toHaveAccessibleName("Importar un archivo de ArgFit");
    expect(entrada).toHaveClass("solo-lector");
    expect(entrada).not.toHaveAttribute("hidden");
    expect(entrada).not.toHaveAttribute("tabindex", "-1");
    expect(entrada.closest("label")).toContainElement(boton);
    expect(boton.previousElementSibling).toBe(entrada);
    // El botón dibujado es el secundario de la app (44 px, variables del tema, sin colores fijos) y muestra el foco y lo apagado.
    const regla = css.match(/\.mis-datos-selector-boton\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(regla).toMatch(/min-height:\s*44px/);
    expect(regla).toMatch(/var\(--borde\)/);
    expect(regla).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
    expect(css).toMatch(/input:focus-visible \+ \.mis-datos-selector-boton\s*\{[^}]*outline:/);
    expect(css).toMatch(/input:disabled \+ \.mis-datos-selector-boton\s*\{[^}]*opacity:/);
  });

  it("TST-F9-003 con la importación en curso 'Cancelar' y el selector quedan deshabilitados y no cambian nada", async () => {
    const importar = vi.fn<ServiciosDatos["importar"]>(() => new Promise<void>(() => {})); // nunca termina
    const s = servicios({ preparar, importar });
    const alTerminar = montar(s);
    elegir("valido-3", "bueno.json");
    const dialogo = await screen.findByRole("alertdialog");
    const cancelar = within(dialogo).getByRole("button", { name: "Cancelar" });
    expect(cancelar).toBeEnabled();
    expect(entradaArchivo()).toBeEnabled();
    await act(async () => {
      fireEvent.click(within(dialogo).getByRole("button", { name: "Reemplazar mis datos" }));
    });
    expect(importar).toHaveBeenCalledTimes(1);
    expect(cancelar).toBeDisabled();
    expect(entradaArchivo()).toBeDisabled();
    fireEvent.click(cancelar);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument(); // no parece cancelado mientras se reemplaza
    expect(screen.getByRole("status")).toHaveTextContent("bueno.json");
    // Aunque llegue un cambio al selector, no se lee ni se prepara otro archivo.
    preparar.mockClear();
    elegir("valido-1", "otro.json");
    await act(async () => {});
    expect(preparar).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("bueno.json");
    expect(importar).toHaveBeenCalledTimes(1);
    expect(alTerminar).not.toHaveBeenCalled();
  });

  it("TST-F9-003 si la importación falla, 'Cancelar' y el selector vuelven a estar disponibles", async () => {
    const s = servicios({ preparar, importar: vi.fn(async () => Promise.reject(new Error("falla"))) });
    montar(s);
    elegir("valido-1");
    await screen.findByRole("alertdialog");
    await act(async () => {
      fireEvent.click(boton("Reemplazar mis datos"));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("No cambiamos tus datos.");
    expect(boton("Cancelar")).toBeEnabled();
    expect(entradaArchivo()).toBeEnabled();
  });
});

describe("exportar a planilla (REQ-F9-13, DES-D2-09)", () => {
  const ventana = () => screen.getByRole("dialog", { name: "Exportar a planilla" });
  const abrir = () => fireEvent.click(boton("Exportar a planilla"));
  const exportarDesdeVentana = async () => {
    await act(async () => {
      fireEvent.click(within(ventana()).getByRole("button", { name: "Exportar" }));
    });
  };

  it("TST-F9-034 la ventana pide el rango (vacío = todo) y el dolor apagado, avisa de los datos de salud y entrega", async () => {
    const s = servicios();
    montar(s);
    abrir();
    const v = ventana();
    expect(v).toHaveTextContent(/datos de salud/);
    const desde = within(v).getByLabelText("Desde") as HTMLInputElement;
    const hasta = within(v).getByLabelText("Hasta") as HTMLInputElement;
    expect(desde.value).toBe("");
    expect(hasta.value).toBe("");
    expect(within(v).getByRole("checkbox", { name: "Sumar el dolor que marqué" })).not.toBeChecked();
    expect(s.exportarPlanilla).not.toHaveBeenCalled();
    await exportarDesdeVentana();
    expect(s.exportarPlanilla).toHaveBeenCalledWith({ desde: null, hasta: null, conDolor: false });
    expect(s.exportar).not.toHaveBeenCalled(); // es aparte del respaldo
    expect(screen.queryByRole("dialog")).toBeNull();
    const tarjeta = await screen.findByRole("status");
    expect(tarjeta).toHaveTextContent(PLANILLA);
    expect(tarjeta).toHaveFocus();
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Volver a Mis datos" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(boton("Exportar a planilla")).toHaveFocus();
  });

  it("TST-F9-036 el rango y el dolor elegidos llegan a la exportación", async () => {
    const s = servicios();
    montar(s);
    abrir();
    const v = ventana();
    fireEvent.change(within(v).getByLabelText("Desde"), { target: { value: "2026-11-01" } });
    fireEvent.change(within(v).getByLabelText("Hasta"), { target: { value: "2026-11-30" } });
    fireEvent.click(within(v).getByRole("checkbox", { name: "Sumar el dolor que marqué" }));
    await exportarDesdeVentana();
    expect(s.exportarPlanilla).toHaveBeenCalledWith({ desde: "2026-11-01", hasta: "2026-11-30", conDolor: true });
  });

  it("TST-F9-035 'Cancelar' en el aviso no genera ningún archivo", () => {
    const s = servicios();
    montar(s);
    abrir();
    fireEvent.click(within(ventana()).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(s.exportarPlanilla).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
    expect(boton("Exportar a planilla")).toHaveFocus();
  });

  it("TST-F9-035 mientras se entrega, 'Cancelar' no se puede tocar y al terminar confirma una sola vez", async () => {
    let terminar: (r: { estado: "hecha"; nombre: string }) => void = () => undefined;
    const exportarPlanilla = vi.fn(
      () =>
        new Promise<{ estado: "hecha"; nombre: string }>((ok) => {
          terminar = ok;
        }),
    );
    montar(servicios({ exportarPlanilla }));
    abrir();
    const cancelar = within(ventana()).getByRole("button", { name: "Cancelar" });
    expect(cancelar).toBeEnabled();
    act(() => {
      fireEvent.click(within(ventana()).getByRole("button", { name: "Exportar" }));
    });
    expect(cancelar).toBeDisabled();
    fireEvent.click(cancelar);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await act(async () => {
      terminar({ estado: "hecha", nombre: PLANILLA });
    });
    expect(await screen.findByRole("status")).toHaveTextContent(PLANILLA);
    expect(exportarPlanilla).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-035 con un rango sin series dice que no hay series y no confirma ningún archivo", async () => {
    const s = servicios({ exportarPlanilla: vi.fn(async () => ({ estado: "vacia" as const, nombre: null })) });
    montar(s);
    abrir();
    await exportarDesdeVentana();
    expect(within(ventana()).getByRole("alert")).toHaveTextContent(/no hay series/i);
    expect(screen.queryByText(PLANILLA)).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("TST-F9-035 si falla lo dice y deja reintentar; si se cancela el guardado no confirma", async () => {
    const exportarPlanilla = vi
      .fn<NonNullable<ServiciosDatos["exportarPlanilla"]>>()
      .mockRejectedValueOnce(new Error("falla"))
      .mockResolvedValueOnce({ estado: "cancelada", nombre: PLANILLA })
      .mockResolvedValueOnce({ estado: "hecha", nombre: PLANILLA });
    montar(servicios({ exportarPlanilla }));
    abrir();
    await exportarDesdeVentana();
    expect(within(ventana()).getByRole("alert")).toHaveTextContent("No se pudo exportar. Probá de nuevo.");
    await exportarDesdeVentana();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    abrir();
    await exportarDesdeVentana();
    expect(await screen.findByRole("status")).toHaveTextContent(PLANILLA);
    expect(exportarPlanilla).toHaveBeenCalledTimes(3);
  });
});

describe("borrar todo dentro de la tarjeta roja (REQ-F9-03, DES-D4-44, TASK-D4-62)", () => {
  it("TST-F9-007 los dos pasos van en la tarjeta roja, con 'Seguir' destructivo, y siguen pidiendo lo mismo para borrar", async () => {
    const s = servicios();
    const alTerminar = montar(s);
    fireEvent.click(boton("Borrar todo"));

    // Paso 1: mismo título y mismo texto, ahora dentro de la tarjeta de la zona de peligro.
    const paso1 = screen.getByRole("region", { name: "Borrar todos mis datos" });
    expect(paso1).toHaveClass("tarjeta", "mis-datos-peligro");
    expect(paso1).toHaveTextContent("No se puede deshacer.");
    expect(paso1.querySelector("details")).toBeNull();
    expect(paso1.closest("details")).toBeNull();
    const fila1 = within(paso1)
      .getAllByRole("button")
      .filter((b) => b.closest(".fila-botones") !== null);
    // Mismo orden: "Seguir" y después "Cancelar".
    expect(fila1.map((b) => b.textContent)).toEqual(["Seguir", "Cancelar"]);
    expect(boton("Seguir")).toHaveClass("peligro");
    expect(boton("Cancelar")).not.toHaveClass("peligro");
    expect(boton("Cancelar")).not.toHaveClass("primario");
    expect(boton("Exportar antes de borrar")).toBeInTheDocument();
    expect(s.borrar).not.toHaveBeenCalled();
    fireEvent.click(boton("Seguir"));

    // Paso 2: la misma palabra; con otra, "Borrar todo" sigue apagado y no se borra nada.
    const paso2 = screen.getByRole("region", { name: "Escribí BORRAR para confirmar" });
    expect(paso2).toHaveClass("tarjeta", "mis-datos-peligro");
    expect(paso2.closest("details")).toBeNull();
    const campo = within(paso2).getByLabelText("Palabra de confirmación");
    expect(campo).toHaveClass("borrar-palabra");
    expect(css).toMatch(/\.borrar-palabra\s*\{[^}]*width:\s*100%/);
    const fila2 = within(paso2).getAllByRole("button");
    expect(fila2.map((b) => b.textContent)).toEqual(["Borrar todo", "Cancelar"]);
    expect(fila2[0]?.closest(".fila-botones")).toBe(fila2[1]?.closest(".fila-botones"));
    expect(boton("Borrar todo")).toHaveClass("peligro");
    // TASK-D4-74 · DES-D4-50 (PV-16): apagado a la vista con `aria-disabled` y el motivo al lado; el clic no borra.
    const apagado = () => {
      const b = boton("Borrar todo");
      expect(b).toBeDisabled();
      expect(b).toHaveAttribute("aria-disabled", "true");
      expect(b).toHaveClass("boton-apagado");
      const motivo = document.getElementById(b.getAttribute("aria-describedby") ?? "");
      expect(motivo?.textContent?.trim().length).toBeGreaterThan(0);
      fireEvent.click(b);
      expect(s.borrar).not.toHaveBeenCalled();
    };
    apagado();
    fireEvent.change(campo, { target: { value: "borrar" } });
    apagado();
    fireEvent.change(campo, { target: { value: "BORRA" } });
    apagado();
    expect(s.borrar).not.toHaveBeenCalled();
    fireEvent.change(campo, { target: { value: "BORRAR" } });
    expect(boton("Borrar todo")).not.toHaveAttribute("aria-disabled");
    expect(boton("Borrar todo")).toBeEnabled();
    await act(async () => {
      fireEvent.click(boton("Borrar todo"));
    });
    expect(s.borrar).toHaveBeenCalledTimes(1);
    expect(alTerminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-041 TST-F9-007 cada paso de Borrar todo es una pantalla con su h1 dentro de main, y al pasar al 2 el foco va al título", () => {
    const s = servicios();
    montar(s);
    fireEvent.click(boton("Borrar todo"));
    const titulo1 = screen.getByRole("heading", { level: 1, name: "Borrar todos mis datos" });
    expect(titulo1.closest("main")).not.toBeNull();
    // AnuncioDeRuta busca "main h1": hay uno solo a la vista.
    expect(document.querySelectorAll("main h1")).toHaveLength(1);
    fireEvent.click(boton("Seguir"));
    const titulo2 = screen.getByRole("heading", { level: 1, name: "Escribí BORRAR para confirmar" });
    expect(titulo2.closest("main")).not.toBeNull();
    expect(document.querySelectorAll("main h1")).toHaveLength(1);
    expect(titulo2).toHaveFocus();
    expect(titulo2).toHaveAttribute("tabindex", "-1");
    expect(s.borrar).not.toHaveBeenCalled();
  });

  it("TST-F9-007 si el borrado falla, el aviso queda atado al campo de la palabra y se puede reintentar", async () => {
    const borrar = vi.fn<ServiciosDatos["borrar"]>().mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce();
    const alTerminar = montar(servicios({ borrar }));
    fireEvent.click(boton("Borrar todo"));
    fireEvent.click(boton("Seguir"));
    const campo = screen.getByLabelText("Palabra de confirmación");
    expect(campo).not.toHaveAttribute("aria-invalid");
    fireEvent.change(campo, { target: { value: "BORRAR" } });
    await act(async () => {
      fireEvent.click(boton("Borrar todo"));
    });
    const alerta = screen.getByRole("alert");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect((campo.getAttribute("aria-describedby") ?? "").split(" ")).toContain(alerta.id);
    expect(alTerminar).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(boton("Borrar todo"));
    });
    expect(borrar).toHaveBeenCalledTimes(2);
    expect(alTerminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-008 'Cancelar' del paso 2 vuelve a Ajustes sin borrar", () => {
    const s = servicios();
    montar(s);
    fireEvent.click(boton("Borrar todo"));
    fireEvent.click(boton("Seguir"));
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    fireEvent.click(boton("Cancelar"));
    expect(s.borrar).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Mis datos" })).toBeInTheDocument();
  });
});
