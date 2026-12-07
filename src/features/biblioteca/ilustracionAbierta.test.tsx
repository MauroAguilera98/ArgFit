// REQ-F2-13 · TST-F2-032 · TST-F2-033 · TASK-D4-25 · DES-D4-26
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import css from "../../ui/tema.css?raw";
import { IlustracionAbierta } from "./IlustracionAbierta";
import IlustracionFicha from "./IlustracionFicha";
import IlustracionTarjeta from "./IlustracionTarjeta";

afterEach(cleanup);

const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";

describe("ilustración de fuente abierta en la ficha (REQ-F2-13)", () => {
  it("TST-F2-032 el press banca muestra la ilustración abierta con inicio y final, su texto alternativo y el crédito", () => {
    render(<IlustracionFicha id="EJ-025" nombre="Press banca con barra" />);
    const img = screen.getByRole("img", { name: "Press banca con barra: posición de inicio y posición final" });
    const quieta = within(img).getByTestId("ilustracion-quieta");
    expect(within(quieta).getByText("Inicio")).toBeInTheDocument();
    expect(within(quieta).getByText("Final")).toBeInTheDocument();
    const dibujos = [...quieta.querySelectorAll<HTMLElement>(".abierta-dibujo")];
    expect(dibujos).toHaveLength(2);
    expect(dibujos[0]?.style.maskImage).toContain("EJ-025-inicio.svg");
    expect(dibujos[1]?.style.maskImage).toContain("EJ-025-final.svg");
    for (const d of dibujos) expect(d).toHaveAttribute("aria-hidden", "true");
    // El crédito va afuera de la imagen, para que el lector de pantalla también lo lea.
    const credito = screen.getByText(CREDITO);
    expect(img.contains(credito)).toBe(false);
  });

  it("TST-F2-032 las dos posiciones se alternan con el mismo fundido que las propias y quedan quietas con reducir movimiento", () => {
    const abierta = ilustracionAbiertaDe("EJ-025");
    if (abierta === undefined) throw new Error("falta EJ-025");
    const { container } = render(<IlustracionAbierta nombre="Press banca con barra" abierta={abierta} />);
    const animada = container.querySelector(".ilustracion-animada");
    expect(animada?.querySelector(".fig-a")).not.toBeNull();
    expect(animada?.querySelector(".fig-b")).not.toBeNull();
    // La silueta toma el color del texto del tema, claro u oscuro.
    expect(css).toMatch(/\.abierta-dibujo\s*\{[^}]*background:\s*var\(--texto\)/);
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.ilustracion-animada\s*\{[^}]*display:\s*none/,
    );
  });

  it("TST-F2-032 un ejercicio que se sostiene quieto muestra una sola posición", () => {
    render(<IlustracionFicha id="EJ-058" nombre="Plancha frontal" />);
    const img = screen.getByRole("img", { name: "Plancha frontal: posición a sostener" });
    expect(img.querySelectorAll(".abierta-dibujo")).toHaveLength(1);
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
  });

  it("TST-F2-033 un ejercicio sin ilustración abierta sigue mostrando la propia, sin el crédito (negativo)", () => {
    // El remo con mancuerna a una mano tiene ilustración propia y no es de los básicos.
    render(<IlustracionFicha id="EJ-041" nombre="Remo con mancuerna a una mano apoyado en banco" />);
    const img = screen.getByRole("img", { name: /Remo con mancuerna a una mano/ });
    expect(img.querySelectorAll("svg").length).toBeGreaterThan(0);
    expect(screen.queryByText(CREDITO)).toBeNull();
    expect(document.querySelector(".abierta-dibujo")).toBeNull();
  });

  it("TST-F2-032 la tarjeta de la Biblioteca usa la ilustración abierta como imagen decorativa, sin crédito", () => {
    const { container } = render(<IlustracionTarjeta id="EJ-025" nombre="Press banca con barra" tipo="fuerza" />);
    expect(container.querySelector(".tarjeta-imagen")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll(".abierta-dibujo")).toHaveLength(1);
    expect(screen.queryByText(CREDITO)).toBeNull();
  });
});
