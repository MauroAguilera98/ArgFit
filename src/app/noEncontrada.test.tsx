// REQ-F1-15 · REQ-F1-10 · TST-F1-041 · TASK-D4-60 · DES-D4-43
// @vitest-environment jsdom
// Pantalla de dirección desconocida: mismo contenedor y márgenes que las demás pantallas, con su título, una línea y la salida.
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { pantalla } from "../features/estilos";
import { NoEncontrada } from "./NoEncontrada";

afterEach(cleanup);

describe("pantalla que no existe (REQ-F1-15, DES-D4-43)", () => {
  it("TST-F1-041 usa el contenedor y los márgenes de las demás pantallas, con el título, la línea y 'Volver al inicio'", () => {
    render(
      <Router hook={memoryLocation({ path: "/esta-direccion-no-existe" }).hook}>
        <NoEncontrada />
      </Router>,
    );
    const principal = screen.getByRole("main");
    expect(principal).toHaveStyle({ padding: "16px", maxWidth: "640px", margin: "0 auto" });
    expect(principal).toHaveStyle({ fontSize: `${pantalla.fontSize}px` });
    expect(screen.getByRole("heading", { level: 1, name: "No encontramos esa pantalla" })).toBeInTheDocument();
    expect(
      screen.getByText("Puede que la dirección esté mal escrita o que la pantalla ya no exista."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });
});
