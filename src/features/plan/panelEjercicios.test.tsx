// REQ-F5-16 · TST-F5-042 · TASK-F5-06 · DES-D1-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PanelEjercicios } from "./PanelEjercicios";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const perfil = { lugar: "gimnasio" as const, equipo: [], zonasSensibles: ["ninguna"] };

/** El panel abierto desde un botón de la pantalla, como en el creador. */
function Pantalla() {
  const [abierto, setAbierto] = useState(false);
  return (
    <main>
      <button type="button" onClick={() => setAbierto(true)}>
        Añadir ejercicios
      </button>
      <input aria-label="Nombre del día" />
      {abierto && (
        <PanelEjercicios
          nombreDia="Pierna"
          gruposIniciales={[]}
          propios={[]}
          perfil={perfil}
          confirmaciones={[]}
          bloqueados={[]}
          idsDelDia={[]}
          alQuitar={() => undefined}
          alAnadir={() => true}
          alCerrar={() => setAbierto(false)}
        />
      )}
    </main>
  );
}

const abrir = () => {
  render(<Pantalla />);
  const boton = screen.getByRole("button", { name: "Añadir ejercicios" });
  boton.focus();
  fireEvent.click(boton);
  return boton;
};

describe("panel de ejercicios modal (REQ-F5-16, DES-D1-06)", () => {
  it("TST-F5-042 el panel es modal, abre con el foco en el buscador y Tab y Mayús + Tab no sacan el foco del panel", () => {
    abrir();
    const panel = screen.getByRole("dialog");
    expect(panel).toHaveAttribute("aria-modal", "true");
    expect(screen.getByLabelText("Buscar por nombre")).toHaveFocus();
    // Más vueltas que controles tiene el panel, en los dos sentidos.
    const total = panel.querySelectorAll("button, input, select, summary").length;
    for (const shiftKey of [false, true]) {
      for (let i = 0; i < total + 3; i++) {
        fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey });
        expect(panel.contains(document.activeElement)).toBe(true);
      }
    }
  });

  it("TST-F5-042 Escape cierra el panel y el foco vuelve al botón que lo abrió", () => {
    const boton = abrir();
    fireEvent.keyDown(screen.getByLabelText("Buscar por nombre"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(boton).toHaveFocus();
  });

  it("TST-F5-042 en una pantalla de 960 px o más el panel es una columna: no es modal y Tab sale del panel", () => {
    vi.stubGlobal("matchMedia", (consulta: string) => ({
      matches: consulta === "(min-width: 960px)",
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    abrir();
    const panel = screen.getByRole("dialog");
    expect(panel).not.toHaveAttribute("aria-modal");
    expect(screen.getByLabelText("Buscar por nombre")).toHaveFocus();
    // Nadie cancela el Tab: el navegador puede llevar el foco al resto del creador.
    expect(fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey: true })).toBe(true);
  });
});
