// REQ-F5-22 · REQ-F3-04 · TST-F5-092 · TST-F5-093 · TST-F3-048 · TASK-D3-15 · DES-D4-53
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EtiquetaPeso, TEXTO_PESO, tipoPesoDe } from "./EtiquetaPeso";
import css from "./tema.css?raw";

afterEach(cleanup);

/** El cuerpo de la primera regla cuyo selector es exactamente `selector` (sin comentarios). */
const regla = (selector: string): string => {
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of limpio.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if ((m[1] ?? "").split(",").some((s) => s.trim() === selector)) return m[2] ?? "";
  }
  return "";
};

describe("etiqueta de qué peso se anota (DES-D4-53)", () => {
  it("TST-F5-092 barra dice 'Total con barra' y una sola mancuerna 'Una mancuerna', con ícono decorativo", () => {
    expect(TEXTO_PESO.barra).toBe("Total con barra");
    expect(TEXTO_PESO["una-mancuerna"]).toBe("Una mancuerna");
    for (const tipo of ["barra", "una-mancuerna", "por-mancuerna"] as const) {
      const { container } = render(<EtiquetaPeso tipo={tipo} id={`e-${tipo}`} />);
      const el = screen.getByText(TEXTO_PESO[tipo]);
      expect(el).toHaveClass("etiqueta-peso");
      expect(el).toHaveAttribute("id", `e-${tipo}`);
      // Ícono SVG propio, decorativo: el lector de pantalla oye solo el texto.
      const svg = container.querySelector("svg");
      expect(svg).not.toBeNull();
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(el).toHaveTextContent(new RegExp(`^${TEXTO_PESO[tipo].replace(/[()]/g, "\\$&")}$`));
      cleanup();
    }
    expect(TEXTO_PESO["por-mancuerna"]).toMatch(/por mancuerna/i);
  });

  it("TST-F5-092 con un texto propio (marcas de fuerza, ficha) cambia el texto y no el ícono", () => {
    const { container } = render(<EtiquetaPeso tipo="barra" texto="La barra sola" />);
    expect(screen.getByText("La barra sola")).toHaveClass("etiqueta-peso");
    expect(container.querySelector("svg")).toHaveAttribute("data-icono", "barra");
    cleanup();
    const lastre = render(<EtiquetaPeso tipo="lastre" texto="Solo lo que te colgás." />);
    expect(lastre.container.querySelector("svg")).toHaveAttribute("data-icono", "lastre");
  });

  it("TST-F5-092 la píldora usa los tokens del tema y letra de 14 px o más; la centrada va al medio", () => {
    const cuerpo = regla(".etiqueta-peso");
    expect(cuerpo).toMatch(/background:\s*var\(--superficie-2\)/);
    expect(cuerpo).toMatch(/border:\s*1px solid var\(--borde\)/);
    expect(cuerpo).toMatch(/color:\s*var\(--texto\)/);
    const tam = cuerpo.match(/font-size:\s*([\d.]+)(rem|px)/);
    expect(tam).not.toBeNull();
    const px = tam?.[2] === "rem" ? Number(tam?.[1]) * 16 : Number(tam?.[1]);
    expect(px).toBeGreaterThanOrEqual(14);
    // Sin colores literales (PV-02).
    expect(cuerpo).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(regla(".etiqueta-peso-centrada")).toMatch(/margin-inline:\s*auto/);
    render(<EtiquetaPeso tipo="barra" centrada />);
    expect(screen.getByText(TEXTO_PESO.barra)).toHaveClass("etiqueta-peso-centrada");
  });

  it("TST-F5-092 a qué ejercicios les toca: barra, dos mancuernas y una mancuerna, con carga en kg", () => {
    const de = (equipo: string, o: { modo?: "kg" | "reps" | "segundos"; dos?: boolean; propio?: boolean } = {}) =>
      tipoPesoDe({ equipo, modo: o.modo ?? "kg", porMancuerna: o.dos ?? false, deBiblioteca: o.propio !== true });
    expect(de("barra")).toBe("barra");
    expect(de("mancuernas", { dos: true })).toBe("por-mancuerna");
    expect(de("mancuernas")).toBe("una-mancuerna");
  });

  it("TST-F5-093 máquina, polea, peso corporal, barra de dominadas, bandas, sin kg o un ejercicio propio: sin etiqueta", () => {
    const de = (equipo: string, o: { modo?: "kg" | "reps" | "segundos"; propio?: boolean } = {}) =>
      tipoPesoDe({ equipo, modo: o.modo ?? "kg", porMancuerna: false, deBiblioteca: o.propio !== true });
    for (const equipo of ["máquina", "polea", "peso corporal", "barra de dominadas", "bandas"]) {
      expect(de(equipo), equipo).toBeNull();
    }
    expect(de("barra", { modo: "reps" })).toBeNull();
    expect(de("mancuernas", { modo: "segundos" })).toBeNull();
    // [SUPUESTO] Un ejercicio propio no la lleva: no se sabe si es con una o dos mancuernas (D133).
    expect(de("barra", { propio: true })).toBeNull();
    expect(de("mancuernas", { propio: true })).toBeNull();
  });
});
