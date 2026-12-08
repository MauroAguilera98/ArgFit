// REQ-F5-12 · TST-F5-065 · TASK-F5-14 · TASK-F5-16
// @vitest-environment jsdom
// El aviso real del fin del descanso: sonido con el audio reanudado, vibración donde existe y preferencia que no rompe
// nada si el almacén falla.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Osc = { start: ReturnType<typeof vi.fn> };
let osciladores: Osc[];
let reanudar = vi.fn<(...a: unknown[]) => void>();

class AudioFalso {
  state = "suspended";
  currentTime = 0;
  destination = {};
  resume = (...a: unknown[]) => {
    reanudar(...a);
    return Promise.resolve();
  };
  createOscillator() {
    const o = { type: "", frequency: { value: 0 }, connect: (n: unknown) => n, start: vi.fn(), stop: vi.fn() };
    osciladores.push(o);
    return o;
  }
  createGain() {
    const nodo = {
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: (n: unknown) => n,
    };
    return nodo;
  }
}

const cargar = async () => {
  vi.resetModules();
  return import("./avisoDescanso");
};

beforeEach(() => {
  osciladores = [];
  reanudar = vi.fn<(...a: unknown[]) => void>();
  vi.stubGlobal("AudioContext", AudioFalso);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("aviso del fin del descanso (REQ-F5-12)", () => {
  it("TST-F5-065 donde hay vibración, vibra y no suena", async () => {
    const vibrar = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrar, configurable: true });
    const m = await cargar();
    m.avisarFinDescanso();
    expect(vibrar).toHaveBeenCalledTimes(1);
    expect(osciladores).toHaveLength(0);
  });

  it("TST-F5-065 si la vibración no se acepta (devuelve false), suenan los dos pitidos", async () => {
    const vibrar = vi.fn(() => false);
    Object.defineProperty(navigator, "vibrate", { value: vibrar, configurable: true });
    const m = await cargar();
    m.avisarFinDescanso();
    expect(vibrar).toHaveBeenCalledTimes(1);
    expect(osciladores).toHaveLength(2);
  });

  it("TST-F5-065 sin vibración suenan dos pitidos y el audio suspendido se reanuda al sonar", async () => {
    const m = await cargar();
    m.prepararSonido();
    m.avisarFinDescanso();
    expect(osciladores).toHaveLength(2);
    expect(osciladores.every((o) => o.start.mock.calls.length === 1)).toBe(true);
    // Suspendido (pantalla bloqueada): se intenta reanudar también al sonar, no solo al preparar.
    expect(reanudar.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it("TST-F5-065 sin vibración (Safari en iPhone) o con una vibración que falla, suena", async () => {
    const m = await cargar();
    expect(m.puedeVibrar()).toBe(false);
    m.avisarFinDescanso();
    expect(osciladores).toHaveLength(2);
    Object.defineProperty(navigator, "vibrate", {
      value: () => {
        throw new Error("no");
      },
      configurable: true,
    });
    m.avisarFinDescanso();
    expect(osciladores).toHaveLength(4);
  });

  it("TST-F5-065 la preferencia se guarda y, si el almacén falla, no se rompe nada", async () => {
    const m = await cargar();
    expect(m.leerAvisoDescanso()).toBe(false);
    m.guardarAvisoDescanso(true);
    expect(m.leerAvisoDescanso()).toBe(true);
    m.guardarAvisoDescanso(false);
    expect(m.leerAvisoDescanso()).toBe(false);
    const leer = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("privado");
    });
    const escribir = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("lleno");
    });
    expect(m.leerAvisoDescanso()).toBe(false);
    expect(() => m.guardarAvisoDescanso(true)).not.toThrow();
    leer.mockRestore();
    escribir.mockRestore();
  });
});
