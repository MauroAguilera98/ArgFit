// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GRUPOS_CUERPO } from "../../domain/evolucion";
import css from "../../ui/tema.css?raw";
import { MapaCuerpo, textoMapaCuerpo, ZONAS } from "./MapaCuerpo";

afterEach(cleanup);

const BANCA = [
  { grupo: "Pecho", series: 6 },
  { grupo: "Hombros", series: 3 },
  { grupo: "Tríceps", series: 3 },
];
const zonas = (c: HTMLElement, grupo: string) => [...c.querySelectorAll(`.mapa-cuerpo-zona[data-grupo="${grupo}"]`)];

describe("MapaCuerpo (REQ-F10-12, DES-F10-05)", () => {
  it("TST-F10-026 Pecho va en el tono más intenso, Hombros y Tríceps en uno intermedio y el resto sin pintar", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    expect(zonas(container, "Pecho").map((z) => z.getAttribute("data-nivel"))).toEqual(["3"]);
    // Hombros se ve de frente y de espaldas: las dos zonas llevan el mismo nivel.
    expect(zonas(container, "Hombros").map((z) => z.getAttribute("data-nivel"))).toEqual(["2", "2"]);
    expect(zonas(container, "Tríceps").map((z) => z.getAttribute("data-nivel"))).toEqual(["2"]);
    const resto = [...container.querySelectorAll(".mapa-cuerpo-zona")].filter(
      (z) => !["Pecho", "Hombros", "Tríceps"].includes(z.getAttribute("data-grupo") ?? ""),
    );
    expect(resto.length).toBeGreaterThan(0);
    expect(resto.every((z) => z.getAttribute("data-nivel") === "0")).toBe(true);
  });

  it("TST-F10-026 el lector de pantalla oye las series de cada grupo pintado y hay una leyenda en texto", () => {
    render(<MapaCuerpo grupos={BANCA} />);
    const figura = screen.getByRole("img");
    expect(figura).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Pecho 6 series, Hombros 3 series, Tríceps 3 series",
    );
    expect(screen.getByText(/Más intenso: más series en el período/)).toBeInTheDocument();
    expect(textoMapaCuerpo([{ grupo: "Hombros", series: 4.5 }])).toBe("Hombros 4,5 series");
  });

  it("TST-F10-026 cada grupo del cuerpo tiene al menos una zona dibujada y cada nivel tiene su tono en el tema", () => {
    for (const g of GRUPOS_CUERPO) expect(ZONAS.some((z) => z.grupo === g)).toBe(true);
    const opacidad = (n: number) =>
      Number(
        new RegExp(`\\.mapa-cuerpo-zona\\[data-nivel="${n}"\\]\\s*\\{[^}]*fill-opacity:\\s*([\\d.]+)`).exec(css)?.[1],
      );
    expect(opacidad(1)).toBeGreaterThan(0);
    expect(opacidad(2)).toBeGreaterThan(opacidad(1));
    expect(opacidad(3)).toBeGreaterThan(opacidad(2));
  });

  it("TST-F10-027 con series solo de movilidad o de un ejercicio propio no hay figura", () => {
    const { container } = render(
      <MapaCuerpo
        grupos={[
          { grupo: "Movilidad", series: 8 },
          { grupo: "Ejercicio propio", series: 3 },
        ]}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(textoMapaCuerpo([{ grupo: "Movilidad", series: 8 }])).toBe("");
  });

  it("TST-F10-027 la figura no dice qué entrenar, ni 'descansado', 'recuperado' o 'te falta', y no nombra lo que no se pinta", () => {
    const { container } = render(<MapaCuerpo grupos={[...BANCA, { grupo: "Movilidad", series: 9 }]} />);
    const texto = `${container.textContent ?? ""} ${screen.getByRole("img").getAttribute("aria-label") ?? ""}`;
    expect(texto).not.toMatch(/descansad|recuperad|te falta|falta|conviene|deberías|recomend|objetivo|ideal|efectiva/i);
    expect(texto).not.toMatch(/Movilidad/);
    expect(zonas(container, "Movilidad")).toHaveLength(0);
  });
});

describe("el mapa del cuerpo que se llena (DES-F10-05, ideas originales)", () => {
  it("TST-F10-026 cada zona pintada lleva su turno de llenado, de más a menos series, y las sin pintar no llevan ninguno", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    expect(zonas(container, "Pecho").map((z) => z.getAttribute("data-orden"))).toEqual(["0"]);
    expect(zonas(container, "Hombros").map((z) => z.getAttribute("data-orden"))).toEqual(["1", "1"]);
    expect(zonas(container, "Tríceps").map((z) => z.getAttribute("data-orden"))).toEqual(["2"]);
    expect(zonas(container, "Cuádriceps").map((z) => z.getAttribute("data-orden"))).toEqual([null]);
  });

  it("TST-F10-026 el llenado es de abajo hacia arriba, solo con transform y solo con movimiento permitido", () => {
    const bloque = /@media \(prefers-reduced-motion: no-preference\) \{\s*\.mapa-cuerpo-zona\[data-orden\] \{([^}]*)\}/.exec(
      css,
    );
    expect(bloque?.[1]).toMatch(/transform-origin: 50% 100%/);
    expect(bloque?.[1]).toMatch(/animation: mapa-cuerpo-llena/);
    const pasos = /@keyframes mapa-cuerpo-llena \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    expect(pasos).toMatch(/scaleY\(0\)/);
    expect(pasos).not.toMatch(/height|width|top|fill-opacity/);
  });

  it("TST-F10-026 con un texto propio, el dibujo queda oculto para el lector de pantalla y se lee ese texto", () => {
    const { container } = render(
      <MapaCuerpo grupos={BANCA} etiqueta="Lo que trabaja la banca" leyenda="Otra leyenda" />,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Lo que trabaja la banca")).toHaveClass("solo-lector");
    expect(screen.getByText("Otra leyenda")).toBeInTheDocument();
  });
});
