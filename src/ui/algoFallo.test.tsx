// REQ-F1-21 · TST-F1-086 · TST-F1-087 · TST-F1-088 · TASK-D4-56 · DES-D4-39
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { lazy, Suspense } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VERSION_APP } from "../config/version";
import { esFalloDeCarga } from "./AlgoFallo";
import { LimiteDeError } from "./LimiteDeError";
import css from "./tema.css?raw";

let silencio: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  silencio = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  silencio.mockRestore();
});

function Roto({ mensaje = "se rompió" }: { mensaje?: string }): never {
  throw new Error(mensaje);
}

const estado: { roto: boolean; error: Error } = { roto: true, error: new Error("x") };
function Hijo() {
  return estado.roto ? <Roto /> : <p>pantalla sana</p>;
}
function TiraElError(): never {
  throw estado.error;
}

describe("el aviso Algo falló", () => {
  it("TST-F1-086 un hijo que falla muestra el aviso con el foco en el título, lo guardado y Recargar", () => {
    const alRecargar = vi.fn();
    render(
      <LimiteDeError alRecargar={alRecargar}>
        <Roto />
      </LimiteDeError>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    const titulo = screen.getByRole("heading", { level: 1, name: "Algo falló" });
    expect(titulo).toHaveFocus();
    expect(screen.getByText("La app tuvo un problema al mostrar esta pantalla.")).toBeInTheDocument();
    expect(screen.getByText("Lo que ya registraste sigue guardado en este dispositivo.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Recargar" }));
    expect(alRecargar).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-086 con barra aparece Ir al plan con una carga completa; sin barra no", () => {
    const { unmount } = render(
      <LimiteDeError conBarra>
        <Roto />
      </LimiteDeError>,
    );
    expect(screen.getByRole("link", { name: "Ir al plan" })).toHaveAttribute("href", "/");
    unmount();
    render(
      <LimiteDeError>
        <Roto />
      </LimiteDeError>,
    );
    expect(screen.queryByRole("link", { name: "Ir al plan" })).toBeNull();
  });

  it("TST-F1-087 al cambiar la clave de reinicio con un hijo sano se ve el hijo; con la misma clave sigue el aviso", () => {
    estado.roto = true;
    const { rerender } = render(
      <LimiteDeError claveDeReinicio="/a">
        <Hijo />
      </LimiteDeError>,
    );
    estado.roto = false;
    rerender(
      <LimiteDeError claveDeReinicio="/a">
        <Hijo />
      </LimiteDeError>,
    );
    expect(screen.getByRole("heading", { name: "Algo falló" })).toBeInTheDocument();
    rerender(
      <LimiteDeError claveDeReinicio="/b">
        <Hijo />
      </LimiteDeError>,
    );
    expect(screen.getByText("pantalla sana")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-088 reconoce los mensajes de import fallido de los tres navegadores y nada más", () => {
    for (const m of [
      "Failed to fetch dynamically imported module: https://x/a.js",
      "error loading dynamically imported module: https://x/a.js",
      "Importing a module script failed.",
      "Unable to preload CSS for /assets/a.css",
    ])
      expect(esFalloDeCarga(new TypeError(m))).toBe(true);
    expect(esFalloDeCarga(new TypeError("x is not a function"))).toBe(false);
    expect(esFalloDeCarga("Failed to fetch dynamically imported module")).toBe(false);
    expect(esFalloDeCarga(null)).toBe(false);
  });

  it("TST-F1-088 un lazy cuyo import rechaza muestra el texto de la parte que no cargó", async () => {
    const Perezoso = lazy(() => Promise.reject(new TypeError("Failed to fetch dynamically imported module: /a.js")));
    render(
      <LimiteDeError conBarra>
        <Suspense fallback={<p>cargando</p>}>
          <Perezoso />
        </Suspense>
      </LimiteDeError>,
    );
    expect(
      await screen.findByText("No se pudo cargar esta parte de la app. Revisá la conexión y recargá."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Algo falló" })).toHaveFocus();
  });

  it("TST-F1-086 el detalle para reportar está cerrado, con versión y nombre: mensaje, sin stack", () => {
    const error = new RangeError("valor raro");
    error.stack = "RangeError: valor raro\n    at secreto (/ruta/interna.ts:1:1)";
    estado.error = error;
    const { container } = render(
      <LimiteDeError>
        <TiraElError />
      </LimiteDeError>,
    );
    const detalle = container.querySelector("details");
    expect(detalle).not.toBeNull();
    expect(detalle).not.toHaveAttribute("open");
    expect(screen.getByText("Detalle para reportar")).toBeInTheDocument();
    expect(detalle?.textContent).toContain(`Versión ${VERSION_APP}`);
    expect(detalle?.textContent).toContain("RangeError: valor raro");
    expect(detalle?.textContent).not.toContain("interna.ts");
  });

  it("TST-F1-086 la pesa caída solo se anima con movimiento permitido y sin colores fijos", () => {
    const desde = css.indexOf("/* DES-D4-39");
    expect(desde).toBeGreaterThan(-1);
    const bloque = css.slice(desde);
    const fuera = bloque.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*$/, "");
    expect(fuera).not.toMatch(/animation|@keyframes/);
    expect(bloque).toMatch(/@media \(prefers-reduced-motion: no-preference\)[\s\S]*algo-fallo-pesa/);
    expect(bloque).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
  });
});
