// REQ-F5-20 · TST-F5-051 · TST-F5-052 · TASK-D1-04
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// `virtual:pwa-register` solo existe en el build.
vi.mock("virtual:pwa-register", () => ({ registerSW: () => vi.fn() }));

import { buscarVersionNueva } from "./sw-registro";

const volverALaApp = () => {
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
};

describe("buscar una versión nueva (REQ-F5-20, D87)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("TST-F5-051 al volver a la app pide buscar la versión nueva, y también cada 30 minutos y al recuperar la conexión", () => {
    const update = vi.fn().mockResolvedValue(undefined);
    let t = 1_000_000;
    buscarVersionNueva({ update }, () => t);
    volverALaApp();
    expect(update).toHaveBeenCalledTimes(1);
    t += 61_000;
    window.dispatchEvent(new Event("online"));
    expect(update).toHaveBeenCalledTimes(2);
    t += 31 * 60_000;
    vi.advanceTimersByTime(30 * 60_000);
    expect(update).toHaveBeenCalledTimes(3);
  });

  it("TST-F5-052 sin conexión o con una búsqueda de hace menos de un minuto no busca de nuevo", () => {
    const update = vi.fn().mockResolvedValue(undefined);
    let t = 1_000_000;
    buscarVersionNueva({ update }, () => t);
    volverALaApp();
    t += 30_000;
    volverALaApp();
    expect(update).toHaveBeenCalledTimes(1);
    t += 61_000;
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    volverALaApp();
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-052 si la búsqueda falla no rompe nada", async () => {
    const update = vi.fn().mockRejectedValue(new Error("sin red"));
    buscarVersionNueva({ update }, () => 5_000_000);
    expect(() => volverALaApp()).not.toThrow();
    await Promise.resolve();
  });
});
