// REQ-F8-02 · REQ-F8-09 · TST-F8-005 · TST-F8-022 · TST-F8-023 · TASK-F8-03 · TASK-D4-73
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Misiones, type MisionVista } from "./Misiones";

afterEach(cleanup);

const INICIALES: MisionVista[] = [
  { id: "M01", cumplida: true },
  { id: "M10", cumplida: false },
  { id: "M12", cumplida: false },
];

/** Lo que hace la ruta: guarda la misión y vuelve a pasar la lista con la cumplida marcada. */
function Pantalla({ alMarcar }: { alMarcar: (id: string) => Promise<unknown> }) {
  const [misiones, setMisiones] = useState(INICIALES);
  return (
    <Misiones
      misiones={misiones}
      zona={null}
      alMarcar={async (id) => {
        const ok = await alMarcar(id);
        if (ok === false) return ok;
        setMisiones((ms) => ms.map((m) => (m.id === id ? { ...m, cumplida: true } : m)));
        return ok;
      }}
    />
  );
}

const encabezado = () => screen.getByRole("button", { name: /Misiones de hoy/ });

describe("misiones de hoy plegables (REQ-F8-09)", () => {
  it("TST-F8-022 tres misiones con una cumplida: el panel entra cerrado con '1 de 3' y al marcar 'Hecha' el título pasa a '2 de 3'", async () => {
    const marcar = vi.fn(async (_id: string) => undefined);
    render(<Pantalla alMarcar={marcar} />);
    expect(encabezado()).toHaveTextContent("Misiones de hoy · 1 de 3");
    expect(encabezado()).toHaveAttribute("aria-expanded", "false");
    const region = document.getElementById(encabezado().getAttribute("aria-controls") ?? "");
    expect(region).toHaveAttribute("hidden");
    expect(screen.queryByRole("button", { name: /Marcar como hecha/ })).toBeNull();

    fireEvent.click(encabezado());
    expect(encabezado()).toHaveAttribute("aria-expanded", "true");
    expect(region).not.toHaveAttribute("hidden");
    const filas = screen.getAllByRole("listitem");
    expect(filas).toHaveLength(3);
    expect(filas[0]).toHaveTextContent("cumplida");
    expect(filas[1]).toHaveTextContent("pendiente");
    expect(filas[2]).toHaveTextContent("pendiente");

    fireEvent.click(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ }));
    await waitFor(() => expect(encabezado()).toHaveTextContent("Misiones de hoy · 2 de 3"));
    expect(marcar).toHaveBeenCalledExactlyOnceWith("M10");
  });

  it("TST-F8-022 mientras se guarda, 'Hecha' sigue a la vista, apagado y con el motivo al lado, y un segundo toque no marca otra vez (PV-16)", async () => {
    let soltar: () => void = () => undefined;
    const marcar = vi.fn((_id: string) => new Promise<void>((ok) => (soltar = ok)));
    render(<Pantalla alMarcar={marcar} />);
    fireEvent.click(encabezado());
    const hecha = screen.getByRole("button", { name: /Marcar como hecha: Caminá/ });
    expect(hecha).not.toHaveAttribute("aria-disabled");
    fireEvent.click(hecha);
    fireEvent.click(hecha);
    expect(marcar).toHaveBeenCalledTimes(1);
    expect(hecha).toHaveAttribute("aria-disabled", "true");
    expect(hecha).toHaveClass("boton-apagado");
    expect(hecha).toHaveAccessibleDescription("Guardando la misión…");
    soltar();
    // La misión queda cumplida: el botón y su motivo desaparecen juntos.
    await waitFor(() => expect(hecha).not.toBeInTheDocument());
    expect(screen.queryByText("Guardando la misión…")).toBeNull();
  });

  it("TST-F8-023 cerrar y volver a abrir el panel no cambia ninguna misión, no marca ni suma XP, y el estado se anuncia", () => {
    const marcar = vi.fn(async (_id: string) => undefined);
    render(<Pantalla alMarcar={marcar} />);
    const estados = () => screen.getAllByRole("listitem", { hidden: true }).map((li) => li.textContent);
    const antes = estados();
    for (const esperado of ["true", "false", "true"]) {
      fireEvent.click(encabezado());
      expect(encabezado()).toHaveAttribute("aria-expanded", esperado);
    }
    expect(estados()).toEqual(antes);
    expect(marcar).not.toHaveBeenCalled();
    expect(encabezado()).toHaveTextContent("1 de 3");
    expect(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ })).toBeInTheDocument();
    // Solo la cumplida de entrada habla de XP.
    expect(screen.getAllByText(/\+20 XP/, { selector: "strong" })).toHaveLength(1);
    // El lector de pantalla lo anuncia: el botón lleva el estado y apunta a su región.
    expect(encabezado()).toHaveAttribute("aria-controls");
  });
});

describe("misión que no se pudo marcar (REQ-F8-02)", () => {
  it("TST-F8-005 si la marca se rechaza, se ve un aviso y el botón vuelve a estar disponible", async () => {
    const marcar = vi.fn(async (_id: string) => false);
    render(<Pantalla alMarcar={marcar} />);
    fireEvent.click(encabezado());
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/ya no está disponible/);
    expect(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ })).toBeEnabled();
    expect(encabezado()).toHaveTextContent("1 de 3");
  });

  it("TST-F8-005 si guardar la marca falla, se ve el aviso genérico de guardado", async () => {
    const marcar = vi.fn(async (_id: string) => {
      throw new Error("falla");
    });
    render(<Pantalla alMarcar={marcar} />);
    fireEvent.click(encabezado());
    fireEvent.click(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(encabezado()).toHaveTextContent("1 de 3");
  });
});
