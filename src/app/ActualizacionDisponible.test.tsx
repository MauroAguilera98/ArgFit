// REQ-F5-06 · TST-F5-012 · TASK-D1-02 · TASK-D4-23
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActualizacionDisponible } from "./ActualizacionDisponible";

// `virtual:pwa-register` es del plugin y solo existe en el build: se reemplaza por un doble que registra lo que se le pide.
const doble = vi.hoisted(() => ({
  opciones: undefined as { onNeedRefresh?: () => void } | undefined,
  actualizar: vi.fn(),
}));
vi.mock("virtual:pwa-register", () => ({
  registerSW: (opciones: { onNeedRefresh?: () => void }) => {
    doble.opciones = opciones;
    return doble.actualizar;
  },
}));

afterEach(() => {
  cleanup();
  doble.actualizar.mockReset();
  doble.opciones = undefined;
});

describe("actualización en modo prompt (DES-D1-04)", () => {
  it("TST-F5-012 sin versión nueva no muestra nada", () => {
    const { container } = render(
      <ActualizacionDisponible hayVersionNueva={false} sesionEnCurso={false} aplicar={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("TST-F5-012 con una sesión en curso no aparece el botón de actualizar: avisa que espera a que termine", () => {
    const aplicar = vi.fn();
    render(<ActualizacionDisponible hayVersionNueva sesionEnCurso aplicar={aplicar} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(/versión nueva/i);
    expect(screen.getByRole("status")).toHaveTextContent(/termines la sesión/i);
    expect(aplicar).not.toHaveBeenCalled();
  });

  it("TST-F5-012 sin sesión en curso aparece el botón y al tocarlo se aplica una sola vez", () => {
    const aplicar = vi.fn();
    render(<ActualizacionDisponible hayVersionNueva sesionEnCurso={false} aplicar={aplicar} />);
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(aplicar).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-012 al terminar la sesión el botón aparece sin recargar la pantalla", () => {
    const aplicar = vi.fn();
    const { rerender } = render(<ActualizacionDisponible hayVersionNueva sesionEnCurso aplicar={aplicar} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ActualizacionDisponible hayVersionNueva sesionEnCurso={false} aplicar={aplicar} />);
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeVisible();
  });

  it("TST-F5-012 el registro avisa la versión nueva y, al aplicarla, le pide al service worker que se active (SKIP_WAITING)", async () => {
    // `updateSW(true)` del plugin manda `{ type: "SKIP_WAITING" }` al worker que espera (workbox-window, messageSkipWaiting)
    // y recarga cuando toma el control; que el sw.js generado responde a ese mensaje lo comprueba e2e/sin-conexion.spec.ts.
    const { registrarServiceWorker } = await import("./sw-registro");
    const alHaberVersionNueva = vi.fn();
    const aplicar = registrarServiceWorker(alHaberVersionNueva);
    expect(alHaberVersionNueva).not.toHaveBeenCalled();
    doble.opciones?.onNeedRefresh?.();
    expect(alHaberVersionNueva).toHaveBeenCalledTimes(1);
    expect(doble.actualizar).not.toHaveBeenCalled(); // avisar no activa nada solo
    await aplicar();
    expect(doble.actualizar).toHaveBeenCalledWith(true);
  });

  it("TST-F5-012 el aviso de versión nueva es un recuadro flotante con la acción principal", () => {
    render(<ActualizacionDisponible hayVersionNueva sesionEnCurso={false} aplicar={vi.fn()} />);
    const aviso = screen.getByRole("status");
    expect(aviso).toHaveClass("aviso-version");
    expect(within(aviso).getByRole("button", { name: "Actualizar" })).toHaveClass("primario");
  });
});
