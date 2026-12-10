// REQ-F4-22 · TST-F4-142 · TASK-F4-32 · REQ-F2-04 · TASK-F2-17
// REQ-F4-34 · TST-F4-121 · TST-F4-123 · TASK-F4-27 · REQ-F4-33 · TST-F4-117 · TST-F4-119 · TASK-F4-26 · REQ-F5-16 · TST-F5-042 · TASK-F5-06 · DES-D1-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { gruposDeEjercicio } from "../../domain/gruposMusculares";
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
    expect(screen.getByLabelText("Buscar ejercicio")).toHaveFocus();
    // Más vueltas que controles tiene el panel, en los dos sentidos.
    const total = panel.querySelectorAll("button, input, select, summary").length;
    for (const shiftKey of [false, true]) {
      for (let i = 0; i < total + 3; i++) {
        fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey });
        expect(panel.contains(document.activeElement)).toBe(true);
      }
    }
    // REQ-F4-34: cada resultado suma un control (el nombre que despliega la imagen), así que el recorrido son más de 600
    // teclas; en la CI no entra en los 5 s por defecto.
  }, 30_000);

  it("TST-F5-042 Escape cierra el panel y el foco vuelve al botón que lo abrió", () => {
    const boton = abrir();
    fireEvent.keyDown(screen.getByLabelText("Buscar ejercicio"), { key: "Escape" });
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
    expect(screen.getByLabelText("Buscar ejercicio")).toHaveFocus();
    // Nadie cancela el Tab: el navegador puede llevar el foco al resto del creador.
    expect(fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey: true })).toBe(true);
  });
});

describe("panel filtrado por lugar y equipo (REQ-F4-33)", () => {
  const abrirCon = (lugar: "gimnasio" | "casa", equipo: string[]) =>
    render(
      <PanelEjercicios
        nombreDia="Pierna"
        gruposIniciales={[]}
        propios={[
          {
            id: "propio-1",
            nombre: "Mi ejercicio propio",
            tipo: "fuerza",
            patron: "core",
            equipo: "barra",
            modo: "reps",
            paso: 500,
            zonasCargaAlta: ["ninguna"],
          },
        ]}
        perfil={{ lugar, equipo, zonasSensibles: ["ninguna"] }}
        confirmaciones={[]}
        bloqueados={[]}
        idsDelDia={["EJ-001"]}
        alQuitar={() => undefined}
        alAnadir={() => true}
        alCerrar={() => undefined}
      />,
    );

  it("TST-F4-117 en casa sin equipo la lista, la cuenta y la línea del filtro salen de lo que se puede hacer; 'Ya elegidos' no se filtra y el propio queda", () => {
    abrirCon("casa", []);
    expect(screen.getByText("Ejercicios para hacer en casa sin equipo.")).toBeInTheDocument();
    const posibles = BIBLIOTECA.filter((e) => e.equipo === "peso corporal" && e.id !== "EJ-065").length;
    expect(screen.getByText(`${posibles + 1} ejercicios`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Añadir Mi ejercicio propio" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Añadir Press militar de pie con barra" })).toBeNull();
    // "Ya elegidos" muestra EJ-001 (de barra) aunque no se pueda hacer acá.
    expect(screen.getByText("Ya elegidos (1)")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: `Quitar ${BIBLIOTECA.find((e) => e.id === "EJ-001")?.nombre}` }),
    ).toBeInTheDocument();
  });

  it("TST-F4-119 en el gimnasio la línea del filtro lo dice y están todos los de la biblioteca", () => {
    abrirCon("gimnasio", []);
    expect(screen.getByText("Ejercicios para hacer en el gimnasio.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Añadir Press militar de pie con barra" })).toBeInTheDocument();
  });

  it("TST-F4-121 cada nombre es un botón cerrado que abre y cierra su ilustración sin añadir el ejercicio", async () => {
    abrirCon("gimnasio", []);
    const nombre = screen.getByRole("button", { name: /^Press militar de pie con barra$/ });
    expect(nombre).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: /^Ilustración de/ })).toBeNull();
    fireEvent.click(nombre);
    expect(nombre).toHaveAttribute("aria-expanded", "true");
    expect(
      await screen.findByRole("region", { name: "Ilustración de Press militar de pie con barra" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Añadir Press militar de pie con barra" })).toBeEnabled();
    fireEvent.click(nombre);
    expect(screen.queryByRole("region", { name: /^Ilustración de/ })).toBeNull();
  });

  it("TST-F4-142 en 'Añadir ejercicios', 'polea' trae también los de equipo polea, con los del nombre primero, y respeta el grupo elegido", () => {
    abrirCon("gimnasio", []);
    const nombresVisibles = () =>
      screen
        .getAllByRole("button", { name: /^Añadir / })
        .map((b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").replace(/^Añadir /, ""));
    const ficha = (n: string) => BIBLIOTECA.find((e) => e.nombre === n);
    const dicePolea = (n: string) => n.toLowerCase().includes("polea");
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "polea" } });
    const nombres = nombresVisibles();
    expect(nombres.some((n) => !dicePolea(n) && ficha(n)?.equipo === "polea")).toBe(true);
    const ultimoConNombre = nombres.map(dicePolea).lastIndexOf(true);
    const primeroSinNombre = nombres.findIndex((n) => !dicePolea(n));
    expect(ultimoConNombre).toBeLessThan(primeroSinNombre);
    // Con un grupo elegido, todos son de ese grupo y sigue habiendo alguno de polea.
    const grupo = gruposDeEjercicio(
      BIBLIOTECA.find((e) => e.equipo === "polea" && !dicePolea(e.nombre)) as (typeof BIBLIOTECA)[number],
    ).principal;
    fireEvent.click(screen.getByRole("button", { name: grupo }));
    const filtrados = nombresVisibles();
    expect(filtrados.length).toBeGreaterThan(0);
    for (const n of filtrados) {
      const f = ficha(n);
      expect(f && gruposDeEjercicio(f).principal).toBe(grupo);
    }
    expect(filtrados.some((n) => ficha(n)?.equipo === "polea")).toBe(true);
  });

  it("TST-F4-123 el ejercicio propio queda con su nombre como texto, sin botón de imagen", () => {
    abrirCon("gimnasio", []);
    expect(screen.queryByRole("button", { name: /^Mi ejercicio propio$/ })).toBeNull();
    expect(screen.getByText("Mi ejercicio propio", { selector: "strong" })).toBeInTheDocument();
  });
});
