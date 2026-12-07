// REQ-F1-07 · TST-F1-021 · TASK-F1-03
// @vitest-environment jsdom
// La conexión de Mi perfil con los datos (glue): los servicios reales de la pantalla, sin mocks, sobre una base aislada.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { aceptarAviso, guardarEdad, leerEstadoInicio, responderPerfil } from "../data/inicio";
import { PerfilRuta } from "./rutasEvaluacion";

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("Mi perfil conectado a los datos (REQ-F1-07)", () => {
  it("TST-F1-021 cambiar lumbar por hombro y confirmar deja guardada hombro, no 'ninguna'", async () => {
    const { db, generacion } = base;
    await aceptarAviso(db, generacion, "1", 1);
    await guardarEdad(db, generacion, 30, 2);
    await responderPerfil(db, generacion, { campo: "zonas", valor: ["lumbar"] });
    render(<PerfilRuta base={base} estado={await leerEstadoInicio(db)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar zonas sensibles" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Hombro" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(async () => expect((await db.perfil.get("yo"))?.zonasSensibles).toEqual(["hombro"]));
    expect((await db.confirmaciones.toArray()).map((c) => c.zona)).toEqual(["lumbar"]);
  });
});
