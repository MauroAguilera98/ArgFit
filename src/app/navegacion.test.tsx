// REQ-F1-10 · TST-F1-027 · TASK-D4-02 · DES-D4-03
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { NavegacionInferior, PESTANAS, Pie, pestanaActiva } from "./Navegacion";

afterEach(cleanup);

describe("navegación inferior (DES-D4-03)", () => {
  it("TST-F1-027 la ficha de un ejercicio marca Biblioteca, y una ruta sin pestaña no marca ninguna", () => {
    expect(pestanaActiva("/")).toBe("/");
    expect(pestanaActiva("/biblioteca/EJ-001")).toBe("/biblioteca");
    expect(pestanaActiva("/mis-datos")).toBe("/mis-datos");
    expect(pestanaActiva("/evolucion")).toBe("/evolucion");
    expect(pestanaActiva("/bibliotecaria")).toBeNull();
  });

  it("TST-F1-027 las 5 pestañas son links con nombre y solo la activa tiene aria-current", () => {
    const { hook } = memoryLocation({ path: "/personaje" });
    render(
      <Router hook={hook}>
        <NavegacionInferior />
        <Pie />
      </Router>,
    );
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(PESTANAS.length);
    expect(links.filter((l) => l.getAttribute("aria-current") === "page").map((l) => l.textContent)).toEqual([
      "Personaje",
    ]);
    // Un solo link "Mis datos" en toda la página (los e2e lo buscan por nombre).
    expect(screen.getAllByRole("link", { name: "Mis datos" })).toHaveLength(1);
    // Evolución es pestaña (D60): ya no se repite en el pie, que conserva el resto.
    expect(screen.getAllByRole("link", { name: "Evolución" })).toHaveLength(1);
    expect(within(screen.getByRole("navigation", { name: "Más" })).getByRole("link", { name: "Logros" })).toBeVisible();
  });
});
