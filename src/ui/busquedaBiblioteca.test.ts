// REQ-F2-17 · TST-F2-050 · TST-F2-051 · TASK-F2-16 · DES-F2-07
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  borrarBusqueda,
  escribirBusqueda,
  leerBusqueda,
  reiniciarBusquedaBiblioteca,
  suscribirBusqueda,
} from "./busquedaBiblioteca";

beforeEach(reiniciarBusquedaBiblioteca);
afterEach(() => {
  reiniciarBusquedaBiblioteca();
  vi.restoreAllMocks();
});

describe("búsqueda de la Biblioteca en memoria (DES-F2-07)", () => {
  it("TST-F2-050 arranca sin texto ni filtros y guarda lo que se escribe, campo por campo", () => {
    expect(leerBusqueda()).toEqual({ texto: "", filtros: {}, masFiltros: false });
    escribirBusqueda({ texto: "press" });
    escribirBusqueda({ filtros: { tipo: "fuerza", parte: "hombros" }, masFiltros: true });
    expect(leerBusqueda()).toEqual({ texto: "press", filtros: { tipo: "fuerza", parte: "hombros" }, masFiltros: true });
  });

  it("TST-F2-051 borrar deja todo vacío y vuelve a la misma búsqueda vacía de siempre", () => {
    const vacia = leerBusqueda();
    escribirBusqueda({ texto: "press", filtros: { tipo: "movilidad" }, masFiltros: true });
    borrarBusqueda();
    expect(leerBusqueda()).toEqual({ texto: "", filtros: {}, masFiltros: false });
    expect(leerBusqueda()).toBe(vacia);
  });

  it("TST-F2-051 quien se suscribe se entera de cada cambio y del borrado, y deja de enterarse al darse de baja", () => {
    const oyente = vi.fn();
    const baja = suscribirBusqueda(oyente);
    escribirBusqueda({ texto: "a" });
    expect(oyente).toHaveBeenCalledTimes(1);
    borrarBusqueda();
    expect(oyente).toHaveBeenCalledTimes(2);
    // Borrar lo que ya está vacío no avisa de nada.
    borrarBusqueda();
    expect(oyente).toHaveBeenCalledTimes(2);
    baja();
    escribirBusqueda({ texto: "b" });
    expect(oyente).toHaveBeenCalledTimes(2);
  });

  it("TST-F2-050 no escribe en ningún almacenamiento del navegador", () => {
    const guardar = vi.spyOn(Storage.prototype, "setItem");
    escribirBusqueda({ texto: "press", filtros: { tipo: "fuerza" }, masFiltros: true });
    borrarBusqueda();
    expect(guardar).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
