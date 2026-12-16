// REQ-F2-19 · REQ-F2-21 · TST-F2-065 · TST-F2-067 · TST-F2-069 · TASK-F2-18 · TASK-F2-19 · TASK-F2-20 · TASK-F2-23 · DES-F2-08
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BARRAS, imagenDeMaquina, MAQUINAS } from "../../catalogo/maquinas";
import { Biblioteca } from "./Biblioteca";
import { reiniciarBusquedaBiblioteca } from "./busquedaBiblioteca";
import GuiaMaquinas from "./GuiaMaquinas";

afterEach(() => {
  cleanup();
  reiniciarBusquedaBiblioteca();
});

/** Las tarjetas de la guía, una por máquina, en orden. */
function tarjetas(nombre = "Máquinas del gimnasio"): HTMLElement[] {
  const lista = screen.getByRole("list", { name: nombre });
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
  it("TST-F2-065 a la derecha del título de la Biblioteca hay un botón con nombre que lleva a la guía para empezar", () => {
    render(<Biblioteca perfil={perfil} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const titulo = screen.getByRole("heading", { level: 1, name: "Biblioteca" });
    const boton = screen.getByRole("link", { name: "Guía para empezar" });
    // El libro abre el índice de la guía, que tiene las máquinas primero (REQ-F2-21).
    expect(boton).toHaveAttribute("href", "/biblioteca/guia");
    // Mismo encabezado, después del título: queda a su derecha.
    expect(boton.parentElement).toBe(titulo.parentElement);
    expect(titulo.compareDocumentPosition(boton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(boton.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("TST-F2-065 cada máquina muestra su nombre y el equipo con que se la filtra, sin lista de ejercicios", () => {
    render(<GuiaMaquinas />);
    expect(screen.getByRole("heading", { level: 1, name: "Guía de máquinas" })).toBeInTheDocument();
    const todas = tarjetas();
    expect(todas).toHaveLength(MAQUINAS.length);
    for (const [i, m] of MAQUINAS.entries()) {
      const t = tarjeta(todas, i);
      expect(within(t).getByRole("heading", { level: 3 })).toHaveTextContent(m.nombre);
      const filtro = m.equipo.charAt(0).toUpperCase() + m.equipo.slice(1);
      expect(t).toHaveTextContent(`Equipo: ${filtro}`);
      if (m.tambien !== undefined) expect(t).toHaveTextContent(`También: ${m.tambien}`);
      // Solo para reconocerla: ni plegables ni nombres de ejercicios (pedido de Mauro).
      expect(t.querySelector("details")).toBeNull();
      expect(t).not.toHaveTextContent(/Ejercicios \(/);
    }
  });

  it("TST-F2-069 debajo de las máquinas, cada barra muestra su nombre, cuánto pesa, cómo reconocerla y el filtro Equipo", () => {
    render(<GuiaMaquinas />);
    const secciones = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(secciones).toEqual(["Máquinas", "Barras"]);
    expect(screen.getByText(/El peso de la barra se suma al de los discos/)).toHaveTextContent(/Preferencias/);
    const todas = tarjetas("Barras del gimnasio");
    expect(todas).toHaveLength(BARRAS.length);
    expect(BARRAS.map((b) => b.nombre)).toEqual(
      expect.arrayContaining(["Barra olímpica", "Barra olímpica de mujeres", "Barra Z", "Barra hexagonal"]),
    );
    for (const [i, b] of BARRAS.entries()) {
      const t = tarjeta(todas, i);
      expect(within(t).getByRole("heading", { level: 3 })).toHaveTextContent(b.nombre);
      expect(t).toHaveTextContent(`Pesa: ${b.peso}`);
      expect(t).toHaveTextContent(b.comoReconocerla);
      expect(t).toHaveTextContent("Equipo: Barra");
      if (b.tambien !== undefined) expect(t).toHaveTextContent(`También: ${b.tambien}`);
      const recuadro = t.querySelector(".tarjeta-imagen");
      if (imagenDeMaquina(b.id) === undefined) expect(recuadro).toHaveTextContent(b.nombre.charAt(0));
    }
    expect(within(tarjeta(todas, 0)).getByText("Pesa: 20 kg")).toBeInTheDocument();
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
