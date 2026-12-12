// REQ-F2-19 · TST-F2-065 · TST-F2-067 · TASK-F2-18 · DES-F2-08
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { imagenDeMaquina, MAQUINAS } from "../../catalogo/maquinas";
import { Biblioteca } from "./Biblioteca";
import { reiniciarBusquedaBiblioteca } from "./busquedaBiblioteca";
import GuiaMaquinas from "./GuiaMaquinas";

afterEach(() => {
  cleanup();
  reiniciarBusquedaBiblioteca();
});

/** Las tarjetas de la guía, una por máquina, en orden. */
function tarjetas(): HTMLElement[] {
  const lista = screen.getByRole("list", { name: "Máquinas del gimnasio" });
  return within(lista)
    .getAllByRole("listitem")
    .filter((li) => li.parentElement === lista);
}

function tarjeta(todas: HTMLElement[], i: number): HTMLElement {
  const t = todas[i];
  if (t === undefined) throw new Error(`falta la tarjeta ${i}`);
  return t;
}

const perfil = { lugar: "gimnasio", equipo: [] as string[], zonasSensibles: [] as string[] };

describe("guía de máquinas (REQ-F2-19, DES-F2-08)", () => {
  it("TST-F2-065 a la derecha del título de la Biblioteca hay un botón con nombre que lleva a la guía", () => {
    render(<Biblioteca perfil={perfil} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const titulo = screen.getByRole("heading", { level: 1, name: "Biblioteca" });
    const boton = screen.getByRole("link", { name: "Guía de máquinas" });
    expect(boton).toHaveAttribute("href", "/biblioteca/maquinas");
    // Mismo encabezado, después del título: queda a su derecha.
    expect(boton.parentElement).toBe(titulo.parentElement);
    expect(titulo.compareDocumentPosition(boton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(boton.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("TST-F2-065 cada máquina muestra su nombre, el equipo con que se la filtra y, plegados, sus ejercicios", () => {
    render(<GuiaMaquinas />);
    expect(screen.getByRole("heading", { level: 1, name: "Guía de máquinas" })).toBeInTheDocument();
    const todas = tarjetas();
    expect(todas).toHaveLength(MAQUINAS.length);
    for (const [i, m] of MAQUINAS.entries()) {
      const t = tarjeta(todas, i);
      expect(within(t).getByRole("heading", { level: 2 })).toHaveTextContent(m.nombre);
      const filtro = m.equipo.charAt(0).toUpperCase() + m.equipo.slice(1);
      expect(t).toHaveTextContent(`Equipo: ${filtro}`);
      const plegable = t.querySelector("details");
      expect(plegable).not.toBeNull();
      expect(plegable).not.toHaveAttribute("open");
      expect(within(t).getByText(`Ejercicios (${m.ejercicios.length})`)).toBeInTheDocument();
      for (const id of m.ejercicios) {
        const nombre = BIBLIOTECA.find((e) => e.id === id)?.nombre ?? "";
        expect(t).toHaveTextContent(nombre);
      }
    }
  });

  it("TST-F2-067 sin imagen (o si no carga) queda la inicial en el lugar de la imagen, como en la Biblioteca", () => {
    render(<GuiaMaquinas />);
    const todas = tarjetas();
    for (const [i, m] of MAQUINAS.entries()) {
      const recuadro = tarjeta(todas, i).querySelector(".tarjeta-imagen");
      expect(recuadro).toHaveAttribute("aria-hidden", "true");
      const img = recuadro?.querySelector("img");
      if (imagenDeMaquina(m.id) === undefined) {
        expect(img).toBeNull();
        expect(recuadro).toHaveTextContent(m.nombre.charAt(0));
      } else {
        expect(img).toHaveAttribute("alt", "");
        if (img) fireEvent.error(img);
        expect(recuadro?.querySelector("img")).toBeNull();
        expect(recuadro).toHaveTextContent(m.nombre.charAt(0));
      }
    }
  });
});
