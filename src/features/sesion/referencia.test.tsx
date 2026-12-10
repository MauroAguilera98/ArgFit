// REQ-F3-03 · REQ-F1-10 · TST-F3-040 · TST-F3-041 · TASK-F3-08 · DES-D4-41 · DES-F3-02 · TASK-D4-64
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import { Referencia } from "./Referencia";

afterEach(cleanup);

function textos(id: string) {
  const base = ejercicioPorId(id);
  if (base === undefined) throw new Error(`Sin ficha: ${id}`);
  return conTextos(base);
}

function plegable(container: HTMLElement): HTMLDetailsElement {
  const details = container.querySelector("details");
  if (details === null) throw new Error("Sin plegable");
  return details;
}

describe("Referencia del ejercicio", () => {
  it("TST-F3-040 flexiones y plancha tienen texto de cuándo parar en el catálogo", () => {
    for (const id of ["EJ-029", "EJ-058"]) {
      expect(textos(id).cuandoParar.trim().length).toBeGreaterThan(0);
    }
  });

  it("TST-F3-040 con pararALaVista, Cómo se hace arranca cerrado y Cuándo parar queda fuera del plegable, una sola vez", () => {
    for (const [id, nombre] of [
      ["EJ-058", "Plancha frontal"],
      ["EJ-029", "Flexiones de brazos"],
    ] as const) {
      const { container, unmount } = render(<Referencia id={id} nombre={nombre} pararALaVista />);
      const details = plegable(container);
      expect(details).not.toHaveAttribute("open");
      expect(details.open).toBe(false);
      const parar = textos(id).cuandoParar;
      const nodos = screen.getAllByText(parar);
      expect(nodos).toHaveLength(1);
      expect(details.contains(nodos[0] ?? null)).toBe(false);
      expect(screen.getAllByText("Cuándo parar")).toHaveLength(1);
      unmount();
    }
  });

  it("TST-F3-040 sin pararALaVista (sesión), Cuándo parar queda dentro del plegable cerrado, una sola vez", () => {
    const { container } = render(<Referencia id="EJ-058" nombre="Plancha frontal" />);
    const details = plegable(container);
    expect(details).not.toHaveAttribute("open");
    const nodos = screen.getAllByText(textos("EJ-058").cuandoParar);
    expect(nodos).toHaveLength(1);
    expect(details.contains(nodos[0] ?? null)).toBe(true);
  });

  it("TST-F3-041 con sinParar (marcas de fuerza), Cómo se hace arranca cerrado y no repite Cuándo parar", () => {
    const { container } = render(<Referencia id="EJ-001" nombre="Sentadilla trasera con barra" sinParar />);
    const details = plegable(container);
    expect(details).not.toHaveAttribute("open");
    expect(screen.queryByText(textos("EJ-001").cuandoParar)).toBeNull();
    expect(screen.queryByText("Cuándo parar")).toBeNull();
    // Lo demás de la ficha sigue: los pasos, dentro del plegable.
    const pasos = textos("EJ-001").pasos;
    expect(pasos.length).toBeGreaterThan(0);
    for (const paso of pasos) expect(details.contains(screen.getByText(paso))).toBe(true);
  });

  it("TST-F3-041 el plegable se abre con un toque en Cómo se hace y muestra los pasos", () => {
    const { container } = render(<Referencia id="EJ-058" nombre="Plancha frontal" pararALaVista />);
    const details = plegable(container);
    fireEvent.click(screen.getByText("Cómo se hace"));
    expect(details.open).toBe(true);
    const pasos = textos("EJ-058").pasos;
    expect(pasos.length).toBeGreaterThan(0);
    for (const paso of pasos) {
      const nodo = screen.getByText(paso);
      expect(details.contains(nodo)).toBe(true);
    }
  });

  it("TST-F3-040 un ejercicio sin ficha no dibuja nada", () => {
    const { container } = render(<Referencia id="EJ-PROPIO-X" nombre="Mío" pararALaVista />);
    expect(container).toBeEmptyDOMElement();
  });
});
