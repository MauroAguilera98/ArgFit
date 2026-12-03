// REQ-F1-13 · TST-F1-033 · TST-F1-034 · TASK-D4-04 · DES-D4-04
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CLAVE_TEMA } from "../../ui/tema";
import { SelectorTema } from "./SelectorTema";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-tema");
});
afterEach(cleanup);

describe("selector de tema en Mis datos (REQ-F1-13)", () => {
  it("TST-F1-033 elegir Claro cambia el tema sin recargar y queda elegido al volver a abrir", () => {
    const { unmount } = render(<SelectorTema />);
    expect((screen.getByLabelText(/Automático/) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByLabelText("Claro"));
    expect(document.documentElement.dataset.tema).toBe("claro");
    expect(localStorage.getItem(CLAVE_TEMA)).toBe("claro");
    unmount();
    render(<SelectorTema />);
    expect((screen.getByLabelText("Claro") as HTMLInputElement).checked).toBe(true);
  });

  it("TST-F1-034 con un valor guardado inválido arranca en Automático, sin error", () => {
    localStorage.setItem(CLAVE_TEMA, "fucsia");
    render(<SelectorTema />);
    expect((screen.getByLabelText(/Automático/) as HTMLInputElement).checked).toBe(true);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });
});
