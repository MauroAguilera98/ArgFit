// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GRUPOS_CUERPO } from "../../domain/evolucion";
import css from "../../ui/tema.css?raw";
import { MapaCuerpo, textoMapaCuerpo, ZONAS } from "./MapaCuerpo";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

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

/** Un IntersectionObserver de mentira: la prueba decide cuándo la figura entra en pantalla. */
function observadorFalso() {
  const avisos: { umbral: number | number[] | undefined; entra: () => void }[] = [];
  class Falso {
    constructor(
      private readonly alCambiar: IntersectionObserverCallback,
      private readonly opciones?: IntersectionObserverInit,
    ) {}
    observe(elemento: Element) {
      avisos.push({
        umbral: this.opciones?.threshold,
        entra: () =>
          this.alCambiar([{ isIntersecting: true, target: elemento } as IntersectionObserverEntry], this as never),
      });
    }
    disconnect() {}
    unobserve() {}
  }
  vi.stubGlobal("IntersectionObserver", Falso);
  return avisos;
}

describe("el mapa del cuerpo que se llena (DES-F10-05, ideas originales)", () => {
  it("TST-F10-026 cada zona pintada lleva su turno de llenado, de más a menos series, y las sin pintar no llevan ninguno", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    expect(zonas(container, "Pecho").map((z) => z.getAttribute("data-orden"))).toEqual(["0"]);
    expect(zonas(container, "Hombros").map((z) => z.getAttribute("data-orden"))).toEqual(["1", "1"]);
    expect(zonas(container, "Tríceps").map((z) => z.getAttribute("data-orden"))).toEqual(["2"]);
    expect(zonas(container, "Cuádriceps").map((z) => z.getAttribute("data-orden"))).toEqual([null, null]);
  });

  it("TST-F10-026 la figura se llena recién cuando entra en pantalla", () => {
    const avisos = observadorFalso();
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    const figura = container.querySelector(".mapa-cuerpo");
    expect(figura).not.toHaveAttribute("data-visto");
    expect(avisos).toHaveLength(1);
    expect(avisos[0]?.umbral).toBeGreaterThan(0);
    act(() => avisos[0]?.entra());
    expect(figura).toHaveAttribute("data-visto");
  });

  it("TST-F10-026 sin el observador del navegador, la figura se da por vista", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    expect(container.querySelector(".mapa-cuerpo")).toHaveAttribute("data-visto");
  });

  it("TST-F10-026 el llenado es de abajo hacia arriba, solo con transform, solo a la vista y con movimiento permitido", () => {
    const bloque =
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.mapa-cuerpo-zona\[data-orden\] \{([^}]*)\}/.exec(css);
    expect(bloque?.[1]).toMatch(/transform-origin: 50% 100%/);
    expect(bloque?.[1]).toMatch(/transform: scaleY\(0\)/);
    expect(bloque?.[1]).not.toMatch(/animation/);
    const visto = /\.mapa-cuerpo\[data-visto\] \.mapa-cuerpo-zona\[data-orden\] \{([^}]*)\}/.exec(css);
    expect(visto?.[1]).toMatch(/animation: mapa-cuerpo-llena/);
    // El escalonado va con la misma especificidad, para que la animación no lo pise.
    expect(css).toMatch(/\.mapa-cuerpo\[data-visto\] \.mapa-cuerpo-zona\[data-orden="1"\] \{\s*animation-delay: 90ms;/);
    const pasos = /@keyframes mapa-cuerpo-llena \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    expect(pasos).toMatch(/scaleY\(0\)/);
    expect(pasos).not.toMatch(/height|width|top|fill-opacity/);
  });
});

describe("la espalda y el core divididos en zonas (DES-F10-05, pedidos de Mauro)", () => {
  const REMO = [
    { grupo: "Espalda", series: 6 },
    { grupo: "Bíceps", series: 3 },
  ];
  const nivelZona = (c: HTMLElement, zona: string) =>
    c.querySelector(`.mapa-cuerpo-zona[data-zona="${zona}"]`)?.getAttribute("data-nivel");

  it("TST-F10-026 la espalda tiene trapecio, espalda alta, dorsales y lumbares, y cada una se pinta con sus series", () => {
    // De frente se ven el trapecio, entre el cuello y el hombro, y el serrato, que suma a dorsales.
    expect(ZONAS.filter((z) => z.grupo === "Espalda").map((z) => z.zona)).toEqual([
      "Trapecio",
      "Dorsales",
      "Trapecio",
      "Espalda alta",
      "Dorsales",
      "Lumbares",
    ]);
    const { container } = render(
      <MapaCuerpo
        grupos={REMO}
        zonas={[
          { grupo: "Dorsales", series: 6 },
          { grupo: "Espalda alta", series: 3 },
        ]}
      />,
    );
    expect(nivelZona(container, "Dorsales")).toBe("3");
    expect(nivelZona(container, "Espalda alta")).toBe("2");
    expect(nivelZona(container, "Trapecio")).toBe("0");
    expect(nivelZona(container, "Lumbares")).toBe("0");
    // Las zonas sin series no esperan turno de llenado.
    expect(container.querySelector('.mapa-cuerpo-zona[data-zona="Lumbares"]')?.getAttribute("data-orden")).toBeNull();
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Espalda 6 series (Dorsales 6, Espalda alta 3), Bíceps 3 series",
    );
  });

  it("TST-F10-026 sin el detalle por zona, la espalda entera toma el nivel del grupo", () => {
    const { container } = render(<MapaCuerpo grupos={REMO} />);
    expect(zonas(container, "Espalda").map((z) => z.getAttribute("data-nivel"))).toEqual(Array(6).fill("3"));
  });

  it("TST-F10-026 el core tiene abdominales y oblicuos, y cada uno se pinta con sus series", () => {
    // Los oblicuos se ven de frente y, al costado de la cintura, de espaldas.
    expect(ZONAS.filter((z) => z.grupo === "Core").map((z) => z.zona)).toEqual(["Abdominales", "Oblicuos", "Oblicuos"]);
    const { container } = render(
      <MapaCuerpo
        grupos={[{ grupo: "Core", series: 3 }]}
        zonas={[
          { grupo: "Oblicuos", series: 3 },
          { grupo: "Abdominales", series: 1.5 },
        ]}
      />,
    );
    expect(nivelZona(container, "Oblicuos")).toBe("3");
    expect(nivelZona(container, "Abdominales")).toBe("2");
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Core 3 series (Oblicuos 3, Abdominales 1,5)",
    );
  });
});

describe("la silueta (DES-F10-05, pedido de Mauro)", () => {
  it("TST-F10-026 cada figura es un solo contorno, sin piezas sueltas ni cabeza aparte", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    const siluetas = [...container.querySelectorAll(".mapa-cuerpo-silueta")];
    expect(siluetas).toHaveLength(2);
    for (const s of siluetas) {
      expect(s.tagName.toLowerCase()).toBe("path");
      expect(s.getAttribute("d")?.match(/M/g)).toHaveLength(1);
    }
    expect(container.querySelector("circle")).toBeNull();
  });

  it("TST-F10-026 la silueta y los músculos calcados de las referencias dan trazos válidos en las dos figuras", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    const trazos = [...container.querySelectorAll("path")].map((p) => p.getAttribute("d") ?? "");
    expect(trazos.length).toBe(ZONAS.length + 3);
    for (const d of trazos) {
      expect(d).toMatch(/^M/);
      expect(d).not.toMatch(/NaN|Infinity|undefined/);
    }
    // Como en la biblioteca, el antebrazo suma a bíceps, los aductores a glúteos y el tibial a pantorrillas: se pintan
    // con su grupo, de frente y de espaldas.
    for (const grupo of ["Bíceps", "Glúteos", "Cuádriceps", "Pantorrillas"]) {
      expect(zonas(container, grupo)).toHaveLength(2);
    }
  });

  it("TST-F10-026 los músculos sin series quedan sin color y las líneas de detalle nunca se pintan", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    const detalle = [...container.querySelectorAll(".mapa-cuerpo-detalle")];
    expect(detalle).toHaveLength(1);
    expect(detalle[0]?.getAttribute("d")).not.toMatch(/NaN|Infinity/);
    expect(detalle[0]).not.toHaveAttribute("data-grupo");
    const regla = (selector: string) => new RegExp(`${selector}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    expect(regla("\\.mapa-cuerpo-zona")).toMatch(/fill-opacity: 0;/);
    expect(regla("\\.mapa-cuerpo-detalle")).toMatch(/fill: none;/);
  });
});
