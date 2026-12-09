// REQ-F1-01 · REQ-F1-06 · TST-F1-036 · TASK-D1-05
// @vitest-environment jsdom
// La app completa sobre una base real (fake-indexeddb): quien ya terminó el inicio no baja el chunk de `Inicio` (PAR-62).
// Se observa la carga con un `vi.mock` del módulo que cuenta cuántas veces se evaluó.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const evaluado = vi.hoisted(() => ({ veces: 0 }));
vi.mock("../features/inicio/Inicio", async (importarOriginal) => {
  evaluado.veces++;
  return importarOriginal<typeof import("../features/inicio/Inicio")>();
});

import { AVISO_VERSION } from "../catalogo/aviso";
import { crearDb, leerGeneracion, NOMBRE_BASE } from "../data/db";
import { aceptarAviso, guardarAptitud, guardarEdad, responderPerfil } from "../data/inicio";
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

async function sembrar(completo: boolean) {
  const db = crearDb(NOMBRE_BASE);
  await db.open();
  const g = await leerGeneracion(db);
  if (completo) {
    await aceptarAviso(db, g, AVISO_VERSION, 1);
    await guardarEdad(db, g, 30, 1);
    await guardarAptitud(db, g, [false, false, false, false, false, false, false], 1, "a");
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
      { campo: "sexo", valor: "" },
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
