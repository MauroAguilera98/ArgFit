// REQ-F1-10 · TST-F1-071 · TASK-D4-47
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { MisDatosRuta } from "./rutasDatos";

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("Mis datos sin salidas repetidas al pie (REQ-F1-10)", () => {
  it("TST-F1-071 Mis datos no termina con 'Volver al inicio': la barra de pestañas ya lleva al plan", async () => {
    render(<MisDatosRuta base={base} />);
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Volver al inicio" })).toBeNull();
  });
});
