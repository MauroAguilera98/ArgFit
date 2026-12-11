// REQ-F9-11 · TST-F9-029 · TST-F9-030 · TASK-F9-06 · DES-D3-01 · TASK-D4-74
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RelojMal } from "./RelojMal";

afterEach(cleanup);

describe("Mi reloj estaba mal en Mis datos (REQ-F9-11)", () => {
  it("TST-F9-029 corrige solo después de confirmar, y avisa que no se borró nada", async () => {
    const alCorregir = vi.fn(async () => undefined);
    const { rerender } = render(<RelojMal adelantado alCorregir={alCorregir} />);
    fireEvent.click(screen.getByRole("button", { name: "Mi reloj estaba mal" }));
    expect(alCorregir).not.toHaveBeenCalled();
    const dialogo = screen.getByRole("alertdialog");
    // TASK-D4-74 · DES-D4-50 (AF-06): "Cancelar" primero y con el foco al abrir.
    const botones = within(dialogo).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Cancelar", "Sí, corregir"]);
    expect(botones[0]).toHaveFocus();
    expect(botones[1]?.parentElement).toBe(botones[0]?.parentElement);
    expect(dialogo).toHaveTextContent(/No se borra/);
    // Avisa antes de confirmar que los puntos y la racha pueden bajar un tiempo (D93).
    expect(dialogo).toHaveTextContent(/pueden bajar/);
    fireEvent.click(screen.getByRole("button", { name: "Sí, corregir" }));
    expect(await screen.findByRole("status")).toHaveTextContent(/No se borró/);
    expect(alCorregir).toHaveBeenCalledTimes(1);
    // Ya corregido, la app deja de verlo adelantado: el resultado sigue a la vista y no se ofrece corregir de nuevo.
    rerender(<RelojMal adelantado={false} alCorregir={alCorregir} />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("TST-F9-030 sin el reloj adelantado no se ofrece nada", () => {
    const { container } = render(<RelojMal adelantado={false} alCorregir={async () => undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("TST-F9-030 cancelar la confirmación no corrige nada y vuelve a la oferta", () => {
    const alCorregir = vi.fn(async () => undefined);
    render(<RelojMal adelantado alCorregir={alCorregir} />);
    fireEvent.click(screen.getByRole("button", { name: "Mi reloj estaba mal" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(alCorregir).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mi reloj estaba mal" })).toBeInTheDocument();
  });

  it("TST-F9-030 un doble toque corrige una sola vez, y si falla avisa sin detalle y deja reintentar", async () => {
    let fallar = true;
    const alCorregir = vi.fn(async () => {
      if (fallar) throw new Error("dato privado");
    });
    render(<RelojMal adelantado alCorregir={alCorregir} />);
    fireEvent.click(screen.getByRole("button", { name: "Mi reloj estaba mal" }));
    const si = screen.getByRole("button", { name: "Sí, corregir" });
    fireEvent.click(si);
    fireEvent.click(si);
    const alerta = await screen.findByRole("alert");
    expect(alCorregir).toHaveBeenCalledTimes(1);
    expect(alerta).not.toHaveTextContent(/dato privado/);
    // Cancelar y volver a abrir no muestra el error viejo.
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Mi reloj estaba mal" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fallar = false;
    fireEvent.click(screen.getByRole("button", { name: "Sí, corregir" }));
    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(alCorregir).toHaveBeenCalledTimes(2);
  });
});
