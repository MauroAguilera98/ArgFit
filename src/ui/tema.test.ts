// REQ-F1-13 · TST-F1-033 · TST-F1-034 · TASK-D4-04 · DES-D4-04
// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { aplicarTema, CLAVE_TEMA, guardarTema, leerTema, TEMAS } from "./tema";

function almacenEnMemoria() {
  const datos = new Map<string, string>();
  return {
    datos,
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
    removeItem: (k: string) => void datos.delete(k),
  };
}

beforeEach(() => {
  document.documentElement.removeAttribute("data-tema");
  document.head.innerHTML =
    '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f6f5f2" />' +
    '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#15171c" />';
});

describe("tema (REQ-F1-13)", () => {
  it("TST-F1-033 elegir Claro lo aplica al instante y se recuerda al volver a abrir", () => {
    const almacen = almacenEnMemoria();
    expect(leerTema(almacen)).toBe("auto");
    guardarTema("claro", almacen);
    aplicarTema("claro");
    expect(document.documentElement.dataset.tema).toBe("claro");
    // "Volver a abrir": se lee de nuevo del almacén.
    expect(leerTema(almacen)).toBe("claro");
    for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      expect(m.content).toBe("#f6f5f2");
    }
  });

  it("TST-F1-033 cada tema vuelve igual de lo que se guardó, y Automático saca el atributo y no deja nada guardado", () => {
    const almacen = almacenEnMemoria();
    for (const t of TEMAS) {
      guardarTema(t, almacen);
      expect(leerTema(almacen)).toBe(t);
    }
    guardarTema("auto", almacen);
    aplicarTema("oscuro");
    aplicarTema("auto");
    expect(document.documentElement.hasAttribute("data-tema")).toBe(false);
    expect(almacen.datos.has(CLAVE_TEMA)).toBe(false);
    const [claro, oscuro] = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    expect(claro?.content).toBe("#f6f5f2");
    expect(oscuro?.content).toBe("#15171c");
  });

  it("TST-F1-034 un valor guardado que no es un tema da Automático, sin error", () => {
    for (const raro of ["azul", "", "CLARO", '{"tema":"oscuro"}', "auto "]) {
      const almacen = almacenEnMemoria();
      almacen.datos.set(CLAVE_TEMA, raro);
      expect(leerTema(almacen)).toBe("auto");
      // Lo que hace main.tsx al arrancar: con un valor raro, `<html>` queda sin tema forzado.
      document.documentElement.setAttribute("data-tema", "oscuro");
      aplicarTema(leerTema(almacen));
      expect(document.documentElement.hasAttribute("data-tema")).toBe(false);
    }
  });

  it("TST-F1-034 un almacén que tira error o que no existe da Automático y guardar no rompe", () => {
    const roto = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("lleno");
      },
      removeItem: () => {
        throw new Error("bloqueado");
      },
    };
    expect(leerTema(roto)).toBe("auto");
    expect(leerTema(null)).toBe("auto");
    expect(() => guardarTema("oscuro", roto)).not.toThrow();
    expect(() => guardarTema("oscuro", null)).not.toThrow();
  });

  it("TST-F1-034 guardar un valor que no es un tema no escribe nada", () => {
    const almacen = almacenEnMemoria();
    guardarTema("violeta" as never, almacen);
    expect(almacen.datos.size).toBe(0);
  });
});
