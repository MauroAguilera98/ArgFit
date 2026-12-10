// REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · TST-F9-007 · TST-F9-008 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TASK-D2-05
// @vitest-environment jsdom
// Pantallas de borrar todo, almacenamiento persistente y recordatorio de exportar. Las reglas de cada una se prueban
// en `data/borrar.test.ts`; acá solo lo que muestra y pide la pantalla (DES-D1-02).
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { prepararImportacion } from "../../data/importar";
import { BorrarTodo } from "./BorrarTodo";
import { AvisoPersistencia, MisDatos, RecordatorioExportar } from "./MisDatos";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("pantalla de borrar todo (REQ-F9-03)", () => {
  const montar = (alBorrar = vi.fn().mockResolvedValue(undefined), alExportar?: () => void) => {
    const alCancelar = vi.fn();
    render(createElement(BorrarTodo, { alBorrar, alCancelar, alExportar }));
    return { alBorrar, alCancelar };
  };
  const seguir = () => fireEvent.click(screen.getByRole("button", { name: "Seguir" }));

  it("TST-F9-008 con otra palabra ('borra') el botón no se habilita y no se borra nada", () => {
    const { alBorrar } = montar();
    seguir();
    const campo = screen.getByLabelText("Palabra de confirmación");
    for (const palabra of ["borra", "BORRA", "borrar", "BORRAR ", ""]) {
      fireEvent.change(campo, { target: { value: palabra } });
      expect(screen.getByRole("button", { name: "Borrar todo" })).toBeDisabled();
    }
    fireEvent.click(screen.getByRole("button", { name: "Borrar todo" }));
    expect(alBorrar).not.toHaveBeenCalled();
  });

  it("TST-F9-008 cancelar en cualquiera de los dos pasos no borra nada", () => {
    const { alBorrar, alCancelar } = montar();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(alCancelar).toHaveBeenCalledTimes(2);
    expect(alBorrar).not.toHaveBeenCalled();
  });

  it("TST-F9-007 escribiendo BORRAR se borra una sola vez aunque se toque varias veces, y antes se ofrece exportar", async () => {
    const alExportar = vi.fn();
    const { alBorrar } = montar(vi.fn().mockResolvedValue(undefined), alExportar);
    fireEvent.click(screen.getByRole("button", { name: "Exportar antes de borrar" }));
    expect(alExportar).toHaveBeenCalledTimes(1);
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    const boton = screen.getByRole("button", { name: "Borrar todo" });
    expect(boton).toBeEnabled();
    for (let i = 0; i < 3; i++) fireEvent.click(boton);
    await vi.waitFor(() => expect(alBorrar).toHaveBeenCalledTimes(1));
  });

  it("TST-F9-007 si el borrado falla lo dice sin detalles", async () => {
    montar(vi.fn().mockRejectedValue(new Error("detalle interno")));
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    fireEvent.click(screen.getByRole("button", { name: "Borrar todo" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).not.toContain("detalle interno");
  });
});

describe("almacenamiento persistente en pantalla (DES-D2-06)", () => {
  const servicios = () => ({
    exportar: vi.fn().mockResolvedValue("hecha" as const),
    preparar: prepararImportacion,
    importar: vi.fn().mockResolvedValue(undefined),
    borrar: vi.fn().mockResolvedValue(undefined),
  });

  it("TST-F9-009 'Mis datos' dice que los datos están protegidos cuando el navegador lo garantiza", () => {
    render(createElement(MisDatos, { persistencia: true, servicios: servicios(), alTerminar: vi.fn() }));
    expect(screen.getByText("Tus datos están protegidos en este dispositivo.")).toBeInTheDocument();
  });

  it("TST-F9-010 'Mis datos' lo sigue mostrando, con acceso a exportar, cuando no lo garantiza", () => {
    render(createElement(MisDatos, { persistencia: false, servicios: servicios(), alTerminar: vi.fn() }));
    expect(screen.getByRole("status")).toHaveTextContent(/puede borrar los datos/);
    expect(screen.queryByText(/protegidos en este dispositivo/)).toBeNull();
    expect(screen.getByRole("button", { name: "Exportar mis datos" })).toBeInTheDocument();
  });

  it("TST-F9-010 el aviso del inicio trae el acceso a exportar y se cierra con 'Entendido'", () => {
    const alExportar = vi.fn();
    const alEntendido = vi.fn();
    render(createElement(AvisoPersistencia, { alExportar, alEntendido }));
    fireEvent.click(screen.getByRole("button", { name: "Exportar mis datos" }));
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect([alExportar, alEntendido].map((f) => f.mock.calls.length)).toEqual([1, 1]);
  });
});

describe("recordatorio de exportar en pantalla (REQ-F9-05)", () => {
  it("TST-F9-011 el recordatorio se descarta con 1 toque y ofrece exportar ahora", () => {
    const alExportar = vi.fn();
    const alDescartar = vi.fn();
    render(createElement(RecordatorioExportar, { alExportar, alDescartar }));
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(alDescartar).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Exportar ahora" }));
    expect(alExportar).toHaveBeenCalledTimes(1);
  });
});
