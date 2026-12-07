// REQ-F5-16 · TST-F5-042 · TST-F5-043 · TASK-F5-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { useFocoAtrapado } from "./foco";

afterEach(cleanup);

/** Un botón afuera que abre un diálogo con tres controles (uno deshabilitado) y un botón para cerrarlo. */
function Prueba() {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useFocoAtrapado(ref, abierto);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>
        Abrir
      </button>
      <input aria-label="Afuera" />
      {abierto && (
        <div ref={ref} role="dialog" aria-label="Diálogo" tabIndex={-1}>
          <button type="button">Primero</button>
          <button type="button" disabled>
            Deshabilitado
          </button>
          <input aria-label="Medio" />
          <button type="button" onClick={() => setAbierto(false)}>
            Cerrar
          </button>
        </div>
      )}
    </>
  );
}

/** Un diálogo con la trampa siempre activa dentro de una sección que se puede ocultar, y un control escondido adentro. */
function Oculta({ seccionOculta }: { seccionOculta: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocoAtrapado(ref, true);
  return (
    <section hidden={seccionOculta}>
      <div ref={ref} role="dialog" aria-label="Diálogo" tabIndex={-1}>
        <button type="button">Uno</button>
        <button type="button" hidden>
          Escondido
        </button>
        <button type="button">Dos</button>
      </div>
    </section>
  );
}

const tab = (shift = false) =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey: shift });
const enfocado = () => document.activeElement;

describe("foco atrapado en un diálogo (REQ-F5-16)", () => {
  it("TST-F5-042 con Tab y Mayús + Tab el foco recorre solo los controles habilitados del diálogo, en círculo", () => {
    render(<Prueba />);
    const abrir = screen.getByRole("button", { name: "Abrir" });
    abrir.focus();
    fireEvent.click(abrir);
    const dialogo = screen.getByRole("dialog");
    dialogo.focus();
    // Desde el contenedor: Tab al primero y Mayús + Tab al último.
    tab();
    expect(enfocado()).toBe(screen.getByRole("button", { name: "Primero" }));
    dialogo.focus();
    tab(true);
    expect(enfocado()).toBe(screen.getByRole("button", { name: "Cerrar" }));
    // Una vuelta completa hacia adelante y otra hacia atrás: nunca sale del diálogo ni pasa por el deshabilitado.
    const visitados: (Element | null)[] = [];
    for (let i = 0; i < 6; i++) {
      tab();
      visitados.push(enfocado());
    }
    for (let i = 0; i < 6; i++) {
      tab(true);
      visitados.push(enfocado());
    }
    for (const v of visitados) expect(dialogo.contains(v)).toBe(true);
    expect(visitados).not.toContain(screen.getByRole("button", { name: "Deshabilitado" }));
    expect(visitados.slice(0, 3)).toEqual([
      screen.getByRole("button", { name: "Primero" }),
      screen.getByLabelText("Medio"),
      screen.getByRole("button", { name: "Cerrar" }),
    ]);
  });

  it("TST-F5-042 si el foco quedó afuera, Tab lo vuelve a meter en el diálogo", () => {
    render(<Prueba />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    screen.getByLabelText("Afuera").focus();
    tab();
    expect(enfocado()).toBe(screen.getByRole("button", { name: "Primero" }));
  });

  it("TST-F5-043 al cerrarse devuelve el foco al control que estaba enfocado al abrirlo; sin abrir no atrapa nada", () => {
    render(<Prueba />);
    const abrir = screen.getByRole("button", { name: "Abrir" });
    abrir.focus();
    // Cerrado: Tab no se intercepta.
    expect(fireEvent.keyDown(abrir, { key: "Tab" })).toBe(true);
    fireEvent.click(abrir);
    screen.getByRole("dialog").focus();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(enfocado()).toBe(abrir);
  });

  it("TST-F5-042 un diálogo que quedó oculto no atrapa el Tab y un control oculto adentro se saltea", () => {
    const { rerender } = render(<Oculta seccionOculta={false} />);
    screen.getByRole("button", { name: "Uno" }).focus();
    tab();
    // El escondido no entra en la vuelta.
    expect(screen.getByRole("button", { name: "Dos" })).toHaveFocus();
    rerender(<Oculta seccionOculta={true} />);
    // Con la sección oculta la trampa no cancela el Tab: el teclado sigue andando en el resto de la pantalla.
    expect(tab()).toBe(true);
  });
});
