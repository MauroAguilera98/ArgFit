// REQ-F1-01 · REQ-F1-06 · TST-F1-036 · TASK-D1-05 · REQ-F1-03 · TST-F1-104 · TASK-F1-15
// @vitest-environment jsdom
// La app completa sobre una base real (fake-indexeddb): quien ya terminó el inicio no baja el chunk de `Inicio` (PAR-62).
// Se observa la carga con un `vi.mock` del módulo que cuenta cuántas veces se evaluó.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const evaluado = vi.hoisted(() => ({ veces: 0 }));
vi.mock("../features/inicio/Inicio", async (importarOriginal) => {
  evaluado.veces++;
  return importarOriginal<typeof import("../features/inicio/Inicio")>();
});

import { AVISO_VERSION } from "../catalogo/aviso";
import { crearDb, leerGeneracion, NOMBRE_BASE } from "../data/db";
import { aceptarAviso, guardarAptitud, guardarEdad, leerEstadoInicio, responderPerfil } from "../data/inicio";
import { ultimaAptitud } from "../domain/aptitud";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import { Rutas } from "./rutas";

beforeEach(() => {
  evaluado.veces = 0;
  vi.resetModules();
});
afterEach(async () => {
  cleanup();
  indexedDB.deleteDatabase(NOMBRE_BASE);
});

async function sembrar(completo: boolean, comoHombre = false) {
  const db = crearDb(NOMBRE_BASE);
  await db.open();
  const g = await leerGeneracion(db);
  if (completo) {
    await aceptarAviso(db, g, AVISO_VERSION, 1);
    await guardarEdad(db, g, 30, 1);
    await guardarAptitud(db, g, [false, false, false, false, false, false, false], 1, "a", comoHombre);
    const r = [
      { campo: "objetivo", valor: "fuerza" },
      { campo: "experiencia", valor: "intermedio" },
      { campo: "lugar", valor: "gimnasio" },
      { campo: "dias", valor: 3 },
      { campo: "horario", valor: "" },
      { campo: "minutos", valor: 45 },
      { campo: "sentado", valor: false },
      { campo: "zonas", valor: [ZONA_NINGUNA] },
      { campo: "condiciones", valor: [ZONA_NINGUNA] },
      { campo: "sexo", valor: comoHombre ? "hombre" : "" },
      { campo: "unidades", valor: "kg" },
    ] as const;
    for (const x of r) await responderPerfil(db, g, x as never);
  }
  db.close();
}

describe("el inicio en la app completa (PAR-62)", () => {
  it("TST-F1-036 con el inicio completo se ve el plan y nunca se evalúa el módulo de Inicio", async () => {
    await sembrar(true);
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(evaluado.veces).toBe(0);
  });

  it("TST-F1-036 con el inicio incompleto se ve el aviso", async () => {
    await sembrar(false);
    render(<Rutas />);
    expect(await screen.findByRole("button", { name: /acepto/i })).toBeInTheDocument();
  });
});

describe("cambiar el sexo en Mi perfil con la app completa (TASK-F1-15, escenario C)", () => {
  const MAX_AHORA = Date.now() + 86_400_000;
  async function sembrarHombre() {
    await sembrar(true, true);
    // Un hecho registrado con el reloj adelantado: la fila nueva de aptitud tiene que usar la hora efectiva.
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    await db.meta.put({ clave: "maxAhora", valor: MAX_AHORA });
    db.close();
  }
  const leer = async () => {
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    const e = await leerEstadoInicio(db);
    db.close();
    return e;
  };

  it("TST-F1-104 de 'Hombre' a 'Mujer' en Mi perfil: el inicio toma la pantalla con el cuestionario de 7, sigue tras recargar y al responder vuelve a Mi perfil sin aviso", async () => {
    await sembrarHombre();
    window.history.pushState({}, "", "/perfil");
    const { unmount } = render(<Rutas />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar sexo" }));
    fireEvent.click(screen.getByRole("radio", { name: "Mujer" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    // El cerrojo de Protegida monta Inicio: el cuestionario normal, con la pregunta de embarazo (Mi perfil no se ve).
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cambiar sexo" })).toBeNull();
    expect(screen.getAllByRole("group")).toHaveLength(7);
    expect(screen.getByText(/embarazada/)).toBeInTheDocument();
    // Recargar: sale de lo guardado, así que vuelve a pedirlo (Mi perfil no lo abriría solo: es el inicio).
    unmount();
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.getAllByRole("group")).toHaveLength(7);
    for (const g of screen.getAllByRole("group")) fireEvent.click(g.querySelectorAll("input")[1] as Element);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    // Vuelve a donde estaba (Mi perfil), sin el aviso de la pregunta pendiente.
    expect(await screen.findByRole("button", { name: "Cambiar sexo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Responder el cuestionario de aptitud" })).toBeNull();
    const e = await leer();
    expect(e.aptitudes).toHaveLength(2);
    const ultima = ultimaAptitud(e.aptitudes);
    expect(ultima?.id).not.toBe("a");
    expect(ultima).not.toHaveProperty("sinEmbarazo");
    // Guardada con la hora efectiva (no antes del hecho registrado).
    expect(ultima?.fecha).toBeGreaterThanOrEqual(MAX_AHORA);
  });

  it("TST-F1-104 de 'Mujer' a 'Hombre' en Mi perfil no pide nada", async () => {
    await sembrar(true);
    window.history.pushState({}, "", "/perfil");
    render(<Rutas />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar sexo" }));
    fireEvent.click(screen.getByRole("radio", { name: "Hombre" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(async () => expect((await leer()).perfil?.sexo).toBe("hombre"));
    expect(await screen.findByText(/Listo: guardado/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
  });
});
