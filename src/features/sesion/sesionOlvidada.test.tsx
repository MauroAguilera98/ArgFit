// REQ-F5-14 · TST-F5-029 · TST-F5-030 · TASK-D2-03 · DES-F5-03
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SesionOlvidada } from "./SesionOlvidada";

afterEach(() => {
  cleanup();
});

describe("pantalla de la sesión olvidada (DES-F5-03)", () => {
  it("TST-F5-030 una fecha fuera del rango muestra el rango válido y no carga nada", async () => {
    const alCargar = vi.fn().mockResolvedValue(undefined);
    render(createElement(SesionOlvidada, { hoy: "2026-12-03", alCargar }));
    fireEvent.change(screen.getByLabelText("Fecha de la sesión"), { target: { value: "2026-12-05" } });
    fireEvent.click(screen.getByRole("button", { name: "Cargar sesión" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).toContain("2026-11-26");
    expect(aviso.textContent).toContain("2026-12-03");
    expect(alCargar).not.toHaveBeenCalled();
  });

  it("TST-F5-029 una fecha válida con duración carga la sesión una sola vez aunque se toque varias veces", async () => {
    const alCargar = vi.fn().mockResolvedValue(undefined);
    render(createElement(SesionOlvidada, { hoy: "2026-12-03", alCargar }));
    fireEvent.change(screen.getByLabelText("Fecha de la sesión"), { target: { value: "2026-11-30" } });
    fireEvent.change(screen.getByLabelText(/Duración/), { target: { value: "50" } });
    const boton = screen.getByRole("button", { name: "Cargar sesión" });
    for (let i = 0; i < 3; i++) fireEvent.click(boton);
    await vi.waitFor(() => expect(alCargar).toHaveBeenCalledTimes(1));
    expect(alCargar).toHaveBeenCalledWith({ fecha: "2026-11-30", duracionMin: 50 });
  });
});
