// REQ-F9-06 · TST-F9-014 · TASK-D2-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../data/migraciones", async (importarOriginal) => ({
  ...(await importarOriginal<typeof import("../data/migraciones")>()),
  abrirConRespaldo: vi.fn(),
}));

import { abrirConRespaldo } from "../data/migraciones";
import { Rutas } from "./rutas";

afterEach(cleanup);

describe("apertura de la base que falla de golpe (REQ-F9-06)", () => {
  it("TST-F9-014 si abrir la base rechaza, se ve el aviso de que no se pudieron abrir los datos, no una pantalla en blanco", async () => {
    vi.mocked(abrirConRespaldo).mockRejectedValue(new Error("falla"));
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "No se pudieron abrir tus datos" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos abrir los datos de ArgFit en este dispositivo.");
  });
});
