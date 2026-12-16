// REQ-F1-21 · TST-F1-086 · TST-F1-087 · TASK-D4-56 · DES-D4-39 · REQ-F1-24 · TASK-F1-18
// @vitest-environment jsdom
// La app completa sobre una base real: una pantalla que falla muestra el aviso con la barra a la vista, y otra pestaña lo saca.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./rutasBiblioteca", () => ({
  BibliotecaRuta: () => {
    throw new TypeError("Failed to fetch dynamically imported module: /assets/rutasBiblioteca.js");
  },
  FichaRuta: () => null,
}));

import { AVISO_VERSION } from "../catalogo/aviso";
import { crearDb, leerGeneracion, NOMBRE_BASE } from "../data/db";
import { aceptarAviso, guardarAptitud, guardarMayorDeEdad, leerEstadoInicio, responderPerfil } from "../data/inicio";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import { Rutas } from "./rutas";

let silencio: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  silencio = vi.spyOn(console, "error").mockImplementation(() => {});
  window.history.pushState(null, "", "/");
});
afterEach(async () => {
  cleanup();
  silencio.mockRestore();
  indexedDB.deleteDatabase(NOMBRE_BASE);
});

async function sembrar() {
  const db = crearDb(NOMBRE_BASE);
  await db.open();
  const g = await leerGeneracion(db);
  await aceptarAviso(db, g, AVISO_VERSION, 1);
  await guardarMayorDeEdad(db, g, 30, 1);
  // TASK-F1-18: una respuesta de hoy (reloj fijo); la del instante 1 (1970) ya venció y el inicio pediría el cuestionario.
  await guardarAptitud(db, g, [false, false, false, false, false, false, false], Date.now(), "a");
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
  const antes = await leerEstadoInicio(db);
  db.close();
  return antes;
}

async function leerDespues() {
  const db = crearDb(NOMBRE_BASE);
  await db.open();
  const estado = await leerEstadoInicio(db);
  db.close();
  return estado;
}

describe("una pantalla que falla dentro de la app completa", () => {
  it("TST-F1-086 y TST-F1-087 se ve el aviso con la barra a la vista; otra pestaña lo saca y los datos no cambian", async () => {
    const antes = await sembrar();
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Tu plan" })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("link", { name: "Biblioteca" })[0] as HTMLElement);
    expect(await screen.findByRole("heading", { name: "Algo falló" })).toBeInTheDocument();
    expect(
      screen.getByText("No se pudo cargar esta parte de la app. Revisá la conexión y recargá."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Recargar" })).toBeInTheDocument();
    const barra = screen.getByRole("navigation", { name: "Principal" });
    expect(barra).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("link", { name: /Tu plan|Plan/ }).at(-1) as HTMLElement);
    expect(await screen.findByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Algo falló" })).toBeNull();

    expect(await leerDespues()).toEqual(antes);
  });
});
