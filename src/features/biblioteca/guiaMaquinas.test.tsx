// REQ-F2-19 · REQ-F2-21 · TST-F2-065 · TST-F2-067 · TST-F2-069 · TASK-F2-18 · TASK-F2-19 · TASK-F2-20 · TASK-F2-23 · TASK-F2-26 · DES-F2-08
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
function tarjetas(nombre: string): HTMLElement[] {
  const lista = screen.getByRole("list", { name: nombre });
  return within(lista)
    .getAllByRole("listitem")
    .filter((li) => li.parentElement === lista);
}

/** Las tarjetas de máquinas y de poleas, en el orden de MAQUINAS (cada grupo con su filtro Equipo). */
function tarjetasDeMaquinas(): HTMLElement[] {
  const todas = [...tarjetas("Máquinas del gimnasio"), ...tarjetas("Poleas del gimnasio")];
  return MAQUINAS.map((m) => {
    const t = todas.find((x) => within(x).queryByRole("heading", { level: 3, name: m.nombre }) !== null);
    if (t === undefined) throw new Error(`falta la tarjeta de ${m.nombre}`);
    return t;
  });
}

/** El encabezado del grupo con ese título: el h2 y la píldora del filtro Equipo. */
function encabezado(titulo: string): HTMLElement {
  const h2 = screen.getByRole("heading", { level: 2, name: titulo });
  const caja = h2.closest(".guia-grupo-encabezado");
  if (!(caja instanceof HTMLElement)) throw new Error(`falta el encabezado de ${titulo}`);
  return caja;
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

  it("TST-F2-065 las máquinas van en grupos por el filtro Equipo, dicho una vez en el encabezado, sin lista de ejercicios", () => {
    render(<GuiaMaquinas />);
    expect(screen.getByRole("heading", { level: 1, name: "Guía de máquinas" })).toBeInTheDocument();
    expect(tarjetas("Máquinas del gimnasio")).toHaveLength(MAQUINAS.filter((m) => m.equipo === "máquina").length);
    expect(tarjetas("Poleas del gimnasio")).toHaveLength(MAQUINAS.filter((m) => m.equipo === "polea").length);
    // El filtro va una vez por grupo, en una píldora con el embudo al lado del título (Mauro: "Sacarla").
    for (const [titulo, filtro] of [
      ["Máquinas", "Máquina"],
      ["Poleas", "Polea"],
      ["Barras", "Barra"],
    ] as const) {
      const pildora = encabezado(titulo).querySelector(".chip");
      expect(pildora).toHaveTextContent(`Equipo: ${filtro}`);
      expect(pildora?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
    expect(screen.getAllByText(/Equipo:/)).toHaveLength(3);
    const todas = tarjetasDeMaquinas();
    for (const [i, m] of MAQUINAS.entries()) {
      const t = tarjeta(todas, i);
      expect(within(t).getByRole("heading", { level: 3 })).toHaveTextContent(m.nombre);
      // Cada tarjeta está en el grupo de su equipo y no repite el filtro.
      expect(t.closest("ul")).toHaveAccessibleName(
        m.equipo === "polea" ? "Poleas del gimnasio" : "Máquinas del gimnasio",
      );
      expect(t).not.toHaveTextContent(/Equipo:/);
      if (m.tambien !== undefined) expect(t).toHaveTextContent(`También: ${m.tambien}`);
      // Solo para reconocerla: ni plegables ni nombres de ejercicios (pedido de Mauro).
      expect(t.querySelector("details")).toBeNull();
      expect(t).not.toHaveTextContent(/Ejercicios \(/);
    }
  });

  it("TST-F2-069 debajo de las máquinas, cada barra muestra su nombre, cuánto pesa, cómo reconocerla y el filtro Equipo", () => {
    render(<GuiaMaquinas />);
    const secciones = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(secciones).toEqual(["Máquinas", "Poleas", "Barras"]);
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
      expect(t).not.toHaveTextContent(/Equipo:/);
      if (b.tambien !== undefined) expect(t).toHaveTextContent(`También: ${b.tambien}`);
      const recuadro = t.querySelector(".tarjeta-imagen");
      if (imagenDeMaquina(b.id) === undefined) expect(recuadro).toHaveTextContent(b.nombre.charAt(0));
    }
    expect(within(tarjeta(todas, 0)).getByText("Pesa: 20 kg")).toBeInTheDocument();
  });

  it("TST-F2-067 sin imagen (o si no carga) queda la inicial en el lugar de la imagen, como en la Biblioteca", () => {
    render(<GuiaMaquinas />);
    const todas = tarjetasDeMaquinas();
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
