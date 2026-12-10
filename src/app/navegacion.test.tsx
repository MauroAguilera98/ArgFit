// REQ-F2-17 · TST-F2-051 · TASK-F2-16 · DES-F2-07
// REQ-F1-10 · TST-F1-040 · TASK-D4-46 · TASK-D4-53 · DES-D4-36 · TASK-D4-54
// REQ-F4-19 · TST-F4-055 · TASK-F4-10
// REQ-F1-10 · TST-F1-027 · TST-F1-040 · TASK-D4-02 · TASK-D4-23 · TASK-F7-03 · DES-D4-03 · DES-D4-15
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { Biblioteca } from "../features/biblioteca/Biblioteca";
import { escribirBusqueda, leerBusqueda, reiniciarBusquedaBiblioteca } from "../features/biblioteca/busquedaBiblioteca";
import css from "../ui/tema.css?raw";
import { Encabezado, NavegacionInferior, PESTANAS, pestanaActiva } from "./Navegacion";
import { SeccionesPerfil, SeccionesPlan } from "./SubNavegacion";

// La búsqueda de la Biblioteca es estado de módulo (DES-F2-07): se reinicia para que un test no herede la del anterior.
afterEach(() => {
  cleanup();
  reiniciarBusquedaBiblioteca();
});

describe("navegación inferior (DES-D4-03)", () => {
  it("TST-F1-027 la ficha de un ejercicio marca Biblioteca, y una ruta sin pestaña no marca ninguna", () => {
    expect(pestanaActiva("/")).toBe("/");
    expect(pestanaActiva("/biblioteca/EJ-001")).toBe("/biblioteca");
    expect(pestanaActiva("/mis-datos")).toBe("/mis-datos");
    // DES-D4-36: /movilidad ya no es una sección de Mi perfil (redirige al plan).
    expect(pestanaActiva("/movilidad")).toBeNull();
    // D63: Logros y Preferencias son de Mi perfil; Pausas y descarga es del Plan.
    expect(pestanaActiva("/logros")).toBe("/personaje");
    expect(pestanaActiva("/perfil")).toBe("/personaje");
    expect(pestanaActiva("/semana")).toBe("/");
    expect(pestanaActiva("/evolucion")).toBe("/evolucion");
    expect(pestanaActiva("/bibliotecaria")).toBeNull();
  });

  it("TST-F1-027 las 5 pestañas son links con nombre y solo la activa tiene aria-current; no hay pie", () => {
    const { hook } = memoryLocation({ path: "/personaje" });
    render(
      <Router hook={hook}>
        <NavegacionInferior />
      </Router>,
    );
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(PESTANAS.length);
    expect(links.filter((l) => l.getAttribute("aria-current") === "page").map((l) => l.textContent)).toEqual([
      "Mi perfil",
    ]);
    // Un solo link "Ajustes" (antes "Mis datos", DES-D4-36) y ninguno de "Personaje" ni "Más": sin destinos repetidos (D63).
    expect(screen.getAllByRole("link", { name: "Ajustes" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Ajustes" })).toHaveAttribute("href", "/mis-datos");
    expect(screen.queryByRole("link", { name: "Mis datos" })).toBeNull();
    // DES-D4-37: el ícono de Ajustes es una tuerca (contorno y círculo al centro), no el cilindro de antes.
    const iconoAjustes = screen.getByRole("link", { name: "Ajustes" }).querySelector("svg");
    expect(iconoAjustes?.getAttribute("aria-hidden")).toBe("true");
    expect(iconoAjustes?.querySelector("circle")).not.toBeNull();
    expect(iconoAjustes?.querySelector("ellipse")).toBeNull();
    expect(screen.getAllByRole("link", { name: "Evolución" })).toHaveLength(1);
    expect(screen.queryByRole("navigation", { name: "Más" })).toBeNull();
  });

  it("TST-F1-027 la barra de Mi perfil marca la sección actual y la del plan trae Pausas y descarga", () => {
    const perfil = memoryLocation({ path: "/logros" });
    render(
      <Router hook={perfil.hook}>
        <SeccionesPerfil />
      </Router>,
    );
    const barra = screen.getByRole("navigation", { name: "Secciones de Mi perfil" });
    const marcados = within(barra)
      .getAllByRole("link")
      .filter((l) => l.getAttribute("aria-current") === "page");
    expect(marcados.map((l) => l.textContent)).toEqual(["Logros"]);
    expect(
      within(barra)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Personaje", "Logros", "Preferencias"]);
    cleanup();
    const plan = memoryLocation({ path: "/semana" });
    render(
      <Router hook={plan.hook}>
        <SeccionesPlan />
      </Router>,
    );
    const barraPlan = screen.getByRole("navigation", { name: "Secciones del plan" });
    expect(within(barraPlan).getByRole("link", { name: "Pausas y descarga" })).toHaveAttribute("aria-current", "page");
    expect(within(barraPlan).getByRole("link", { name: "Plan" })).not.toHaveAttribute("aria-current");
  });

  it("TST-F1-040 las dos barras de secciones: botones centrados, 8 px entre ellos, sin partir palabras, 44 px y las 3 secciones en una fila", () => {
    const barra = css.match(/\.secciones\s*\{([^}]*)\}/)?.[1] ?? "";
    const link = css.match(/\.secciones a\s*\{([^}]*)\}/)?.[1] ?? "";
    // DES-D4-33: grilla de columnas parejas con la separación común del tema (8 px); las 3 secciones van en una fila (DES-D4-36).
    expect(barra).toMatch(/display:\s*grid/);
    expect(barra).toMatch(/grid-auto-columns:\s*minmax\(max-content,\s*1fr\)/);
    expect(barra).toMatch(/gap:\s*var\(--espacio-botones\)/);
    expect(css).toMatch(/--espacio-botones:\s*8px/);
    // Ya no hay barras de 4: sin la grilla de 2 × 2, las 3 secciones quedan en una fila.
    expect(css).not.toMatch(/\.secciones:has\(> a:nth-child\(4\)\)/);
    expect(barra).toMatch(/grid-auto-flow:\s*column/);
    expect(link).not.toMatch(/overflow-wrap:\s*anywhere/);
    expect(link).not.toMatch(/min-width:\s*0/);
    expect(link).toMatch(/justify-content:\s*center/);
    expect(link).toMatch(/text-align:\s*center/);
    expect(link).toMatch(/min-height:\s*44px/);
    // Las dos barras usan la misma clase, así que pasa lo mismo en Mi perfil y en Plan.
    for (const [Barra, etiqueta, nombres] of [
      [SeccionesPerfil, "Secciones de Mi perfil", ["Personaje", "Logros", "Preferencias"]],
      [SeccionesPlan, "Secciones del plan", ["Plan", "Pausas y descarga", "Mis rutinas"]],
    ] as const) {
      const { hook } = memoryLocation({ path: "/" });
      render(
        <Router hook={hook}>
          <Barra />
        </Router>,
      );
      const nav = screen.getByRole("navigation", { name: etiqueta });
      expect(nav).toHaveClass("secciones");
      expect(
        within(nav)
          .getAllByRole("link")
          .map((l) => l.textContent),
      ).toEqual(nombres);
      cleanup();
    }
  });

  it("TST-F1-027 tocar el emblema o el nombre lleva al plan", () => {
    const { hook } = memoryLocation({ path: "/biblioteca" });
    render(
      <Router hook={hook}>
        <Encabezado />
      </Router>,
    );
    expect(screen.getByRole("link", { name: "ArgFit, ir al plan" })).toHaveAttribute("href", "/");
  });

  it("TST-F4-055 la barra del plan trae Mis rutinas y la marca en su ruta; en el plan no está marcada", () => {
    const enRutinas = memoryLocation({ path: "/plan/rutinas" });
    render(
      <Router hook={enRutinas.hook}>
        <SeccionesPlan />
      </Router>,
    );
    const barra = screen.getByRole("navigation", { name: "Secciones del plan" });
    const enlaces = within(barra).getAllByRole("link");
    expect(enlaces.map((l) => l.textContent)).toEqual(["Plan", "Pausas y descarga", "Mis rutinas"]);
    expect(within(barra).getByRole("link", { name: "Mis rutinas" })).toHaveAttribute("href", "/plan/rutinas");
    expect(enlaces.filter((l) => l.getAttribute("aria-current") === "page").map((l) => l.textContent)).toEqual([
      "Mis rutinas",
    ]);
    cleanup();
    render(
      <Router hook={memoryLocation({ path: "/" }).hook}>
        <SeccionesPlan />
      </Router>,
    );
    expect(screen.getByRole("link", { name: "Mis rutinas" })).not.toHaveAttribute("aria-current");
  });

  it("TST-F4-055 la pestaña Plan queda marcada en Mis rutinas y en el creador, sin marcar otra", () => {
    for (const ruta of ["/plan/rutinas", "/plan/rutina"]) {
      expect(pestanaActiva(ruta)).toBe("/");
      render(
        <Router hook={memoryLocation({ path: ruta }).hook}>
          <NavegacionInferior />
        </Router>,
      );
      const marcados = within(screen.getByRole("navigation", { name: "Principal" }))
        .getAllByRole("link")
        .filter((l) => l.getAttribute("aria-current") === "page");
      expect(marcados).toHaveLength(1);
      expect(marcados[0]).toHaveAttribute("href", "/");
      cleanup();
    }
  });
});

describe("la barra principal borra la búsqueda de la Biblioteca (REQ-F2-17, DES-F2-07)", () => {
  const filtrada = () => escribirBusqueda({ texto: "press", filtros: { tipo: "fuerza" }, masFiltros: true });

  it("TST-F2-051 tocar cualquiera de las 5 pestañas, la de la Biblioteca incluida, borra texto, filtros y panel", () => {
    for (const pestana of PESTANAS) {
      filtrada();
      render(
        <Router hook={memoryLocation({ path: "/biblioteca" }).hook}>
          <NavegacionInferior />
        </Router>,
      );
      fireEvent.click(
        within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", { name: pestana.nombre }),
      );
      expect(leerBusqueda(), pestana.nombre).toEqual({ texto: "", filtros: {}, masFiltros: false });
      cleanup();
    }
  });

  it("TST-F2-051 tocar el emblema o el nombre del encabezado no borra la búsqueda", () => {
    filtrada();
    render(
      <Router hook={memoryLocation({ path: "/biblioteca" }).hook}>
        <Encabezado />
      </Router>,
    );
    fireEvent.click(screen.getByRole("link", { name: "ArgFit, ir al plan" }));
    expect(leerBusqueda()).toEqual({ texto: "press", filtros: { tipo: "fuerza" }, masFiltros: true });
  });

  it("TST-F2-051 con la Biblioteca filtrada a la vista, tocar su propia pestaña la deja sin filtros en el momento", () => {
    render(
      <Router hook={memoryLocation({ path: "/biblioteca" }).hook}>
        <Biblioteca
          perfil={{ lugar: "gimnasio", equipo: [], zonasSensibles: [] }}
          bloqueados={[]}
          alCrearPropio={vi.fn()}
        />
        <NavegacionInferior />
      </Router>,
    );
    const cuenta = () => screen.getByRole("status").textContent;
    const total = cuenta();
    fireEvent.click(screen.getByRole("radio", { name: /Movilidad/ }));
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "cadera" } });
    expect(cuenta()).not.toBe(total);
    act(() => {
      fireEvent.click(
        within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", { name: "Biblioteca" }),
      );
    });
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
    expect(screen.getByRole("radio", { name: /Todos/ })).toBeChecked();
    expect(cuenta()).toBe(total);
  });
});
