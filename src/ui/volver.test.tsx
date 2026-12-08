// REQ-F1-10 · TST-F1-076 · TASK-D4-48
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { reiniciarNavegacion, useRegistrarNavegacion, Volver } from "./Volver";

afterEach(() => {
  cleanup();
  reiniciarNavegacion();
  vi.restoreAllMocks();
});

function Pantalla({ alternativa }: { alternativa: string }) {
  useRegistrarNavegacion();
  return <Volver alternativa={alternativa} />;
}

describe("flecha de volver en las subpantallas (REQ-F1-10, DES-D4-34)", () => {
  it("TST-F1-076 entrando directo por la dirección, '← Volver' lleva a la pantalla de arriba", () => {
    const { hook, history } = memoryLocation({ path: "/biblioteca/EJ-001", record: true });
    const atras = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    render(
      <Router hook={hook}>
        <Pantalla alternativa="/biblioteca" />
      </Router>,
    );
    const volver = screen.getByRole("link", { name: "Volver" });
    expect(volver).toHaveAttribute("href", "/biblioteca");
    expect(volver.textContent).toContain("←");
    fireEvent.click(volver);
    expect(atras).not.toHaveBeenCalled();
    expect(history.at(-1)).toBe("/biblioteca");
  });

  it("TST-F1-076 después de navegar dentro de la app, '← Volver' vuelve a la pantalla anterior", () => {
    const { hook, navigate } = memoryLocation({ path: "/biblioteca", record: true });
    const atras = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    render(
      <Router hook={hook}>
        <Pantalla alternativa="/biblioteca" />
      </Router>,
    );
    act(() => navigate("/biblioteca/EJ-001"));
    fireEvent.click(screen.getByRole("link", { name: "Volver" }));
    expect(atras).toHaveBeenCalledTimes(1);
  });
});
