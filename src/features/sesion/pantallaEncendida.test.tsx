// REQ-F5-12 · TST-F5-097 · DES-F5-02 · TASK-F5-21
// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePantallaEncendida } from "./pantallaEncendida";

type Candado = { released: boolean; release: () => Promise<void> };

let visible = true;
function ponerVisible(si: boolean) {
  visible = si;
  document.dispatchEvent(new Event("visibilitychange"));
}

/** Un `navigator.wakeLock` de mentira: cada pedido devuelve un candado que se puede soltar (o un rechazo). */
function wakeLockFalso(rechazar = false) {
  const candados: Candado[] = [];
  const request = vi.fn(async (_tipo: string) => {
    if (rechazar) throw new DOMException("No se permite", "NotAllowedError");
    const c: Candado = {
      released: false,
      release: vi.fn(async () => {
        c.released = true;
      }),
    };
    candados.push(c);
    return c;
  });
  Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request } });
  return { request, candados };
}

/** Deja correr las promesas del pedido. */
const esperar = () => act(async () => {});

beforeEach(() => {
  visible = true;
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => (visible ? "visible" : "hidden"),
  });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, "wakeLock");
});

describe("pantalla encendida durante la sesión (REQ-F5-12)", () => {
  it("TST-F5-097 pide la pantalla encendida al abrir, la vuelve a pedir al volver a la app y la suelta al salir", async () => {
    const { request, candados } = wakeLockFalso();
    const { rerender } = renderHook(({ activa }) => usePantallaEncendida(activa), { initialProps: { activa: true } });
    await esperar();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith("screen");
    // El navegador la suelta solo al pasar a otra app; al volver se pide de nuevo.
    ponerVisible(false);
    const primero = candados[0] as Candado;
    primero.released = true;
    await esperar();
    expect(request).toHaveBeenCalledTimes(1);
    ponerVisible(true);
    await esperar();
    expect(request).toHaveBeenCalledTimes(2);
    // Volver a la vista con el candado todavía tomado no pide otro.
    ponerVisible(true);
    await esperar();
    expect(request).toHaveBeenCalledTimes(2);
    // Terminar la sesión (o salir de su pantalla) la suelta.
    rerender({ activa: false });
    await esperar();
    expect((candados[1] as Candado).release).toHaveBeenCalledTimes(1);
    ponerVisible(false);
    ponerVisible(true);
    await esperar();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("TST-F5-097 con la app oculta al abrir no la pide hasta que vuelve a la vista", async () => {
    const { request } = wakeLockFalso();
    visible = false;
    renderHook(() => usePantallaEncendida(true));
    await esperar();
    expect(request).not.toHaveBeenCalled();
    ponerVisible(true);
    await esperar();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-097 al desmontar antes de que llegue el candado, lo suelta apenas llega", async () => {
    const { request, candados } = wakeLockFalso();
    const { unmount } = renderHook(() => usePantallaEncendida(true));
    unmount();
    await esperar();
    expect(request).toHaveBeenCalledTimes(1);
    expect((candados[0] as Candado).release).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-097 sin la función en el navegador, o si la rechaza, no pasa nada y no hay error", async () => {
    expect("wakeLock" in navigator).toBe(false);
    const sin = renderHook(() => usePantallaEncendida(true));
    await esperar();
    sin.unmount();
    const { request } = wakeLockFalso(true);
    const conRechazo = renderHook(() => usePantallaEncendida(true));
    await esperar();
    expect(request).toHaveBeenCalledTimes(1);
    expect(() => conRechazo.unmount()).not.toThrow();
  });
});
