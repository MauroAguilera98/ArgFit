// REQ-F1-13 · TST-F1-033 · TST-F1-034 · TST-F1-085 · TASK-D4-04 · TASK-D4-54 · DES-D4-04 · DES-D4-37
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CLAVE_TEMA } from "../../ui/tema";
import { SelectorTema } from "./SelectorTema";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-tema");
});
afterEach(cleanup);

/** El único botón de tema: su nombre accesible empieza con "Tema:". */
const botonTema = () => screen.getByRole("button", { name: /^Tema:/ });

/** La región que anuncia el cambio de tema, siempre montada. */
const anuncioTema = (container: HTMLElement) => container.querySelector('[aria-live="polite"]');

describe("botón de tema en el encabezado de Ajustes (REQ-F1-13)", () => {
  it("TST-F1-033 desde Automático, un toque pasa a Claro sin recargar y queda elegido al volver a abrir", () => {
    const { unmount } = render(<SelectorTema />);
    expect(botonTema()).toHaveAccessibleName("Tema: Automático (como el celular). Cambiar a Claro");
    expect(botonTema()).toHaveTextContent("Auto");
    fireEvent.click(botonTema());
    expect(botonTema()).toHaveAccessibleName("Tema: Claro. Cambiar a Oscuro");
    expect(botonTema()).toHaveTextContent("Claro");
    expect(document.documentElement.dataset.tema).toBe("claro");
    expect(localStorage.getItem(CLAVE_TEMA)).toBe("claro");
    unmount();
    render(<SelectorTema />);
    expect(botonTema()).toHaveAccessibleName("Tema: Claro. Cambiar a Oscuro");
    expect(botonTema()).toHaveTextContent("Claro");
  });

  it("TST-F1-034 con un valor guardado inválido arranca en Automático, sin error", () => {
    localStorage.setItem(CLAVE_TEMA, "fucsia");
    render(<SelectorTema />);
    expect(botonTema()).toHaveAccessibleName("Tema: Automático (como el celular). Cambiar a Claro");
    expect(botonTema()).toHaveTextContent("Auto");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(document.documentElement.hasAttribute("data-tema")).toBe(false);
  });

  it("TST-F1-085 desde Claro, dos toques pasan por Oscuro y vuelven a Automático, y cada paso se anuncia", () => {
    localStorage.setItem(CLAVE_TEMA, "claro");
    const { container } = render(<SelectorTema />);
    expect(botonTema()).toHaveAccessibleName("Tema: Claro. Cambiar a Oscuro");
    // Al abrir la región ya existe pero vacía: no se anuncia nada hasta el primer toque.
    expect(anuncioTema(container)).not.toBeNull();
    expect(anuncioTema(container)).toBeEmptyDOMElement();

    fireEvent.click(botonTema());
    expect(botonTema()).toHaveAccessibleName("Tema: Oscuro. Cambiar a Automático (como el celular)");
    expect(botonTema()).toHaveTextContent("Oscuro");
    expect(anuncioTema(container)).toHaveTextContent("Tema oscuro");
    expect(document.documentElement.dataset.tema).toBe("oscuro");
    expect(localStorage.getItem(CLAVE_TEMA)).toBe("oscuro");

    fireEvent.click(botonTema());
    expect(botonTema()).toHaveAccessibleName("Tema: Automático (como el celular). Cambiar a Claro");
    expect(botonTema()).toHaveTextContent("Auto");
    expect(anuncioTema(container)).toHaveTextContent("Tema automático, como el celular");
    expect(document.documentElement.hasAttribute("data-tema")).toBe(false);
    expect(localStorage.getItem(CLAVE_TEMA)).toBeNull();
  });

  it("TST-F1-085 el botón es un botón común, con dibujo oculto al lector y sin estilos en línea", () => {
    const { container } = render(<SelectorTema />);
    expect(botonTema()).toHaveAttribute("type", "button");
    expect(botonTema().getAttribute("style")).toBeNull();
    const dibujo = botonTema().querySelector("svg");
    expect(dibujo).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[style]")).toBeNull();
  });
});
