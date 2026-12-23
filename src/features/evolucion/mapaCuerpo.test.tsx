// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GRUPOS_CUERPO } from "../../domain/evolucion";
import { ACOMPANA, grupoDeZona, ZONAS_CUERPO } from "../../domain/gruposMusculares";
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
    // El deltoides va en anterior y lateral de frente, y lateral y posterior de espaldas: sin el detalle por zona, las
    // cuatro van iguales.
    expect(zonas(container, "Hombros").map((z) => z.getAttribute("data-nivel"))).toEqual(["2", "2", "2", "2"]);
    expect(zonas(container, "Tríceps").map((z) => z.getAttribute("data-nivel"))).toEqual(["2"]);
    const resto = [...container.querySelectorAll(".mapa-cuerpo-zona")].filter(
      (z) => !["Pecho", "Hombros", "Tríceps"].includes(z.getAttribute("data-grupo") ?? ""),
    );
    expect(resto.length).toBeGreaterThan(0);
    expect(resto.every((z) => z.getAttribute("data-nivel") === "0")).toBe(true);
  });

  it("TST-F10-026 el lector de pantalla oye las series de cada grupo pintado, y la figura no lleva otro texto", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    const figura = screen.getByRole("img");
    expect(figura).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Pecho 6 series, Hombros 3 series, Tríceps 3 series",
    );
    // Pedido de Mauro: sin la explicación de los tonos; sin elegir músculos, sin leyenda.
    expect(container.querySelector("figcaption")).toBeNull();
    expect(textoMapaCuerpo([{ grupo: "Hombros", series: 4.5 }])).toBe("Hombros 4,5 series");
  });

  it("TST-F10-026 cada grupo y cada músculo del cuerpo tienen al menos una zona dibujada y cada nivel tiene su tono", () => {
    for (const g of GRUPOS_CUERPO) expect(ZONAS.some((z) => grupoDeZona(z.zona) === g)).toBe(true);
    for (const zona of ZONAS_CUERPO) expect(ZONAS.some((z) => z.zona === zona)).toBe(true);
    const opacidad = (n: number) =>
      Number(
        new RegExp(`\\.mapa-cuerpo-zona\\[data-nivel="${n}"\\]\\s*\\{[^}]*fill-opacity:\\s*([\\d.]+)`).exec(css)?.[1],
      );
    expect(opacidad(1)).toBeGreaterThan(0);
    expect(opacidad(2)).toBeGreaterThan(opacidad(1));
    expect(opacidad(3)).toBeGreaterThan(opacidad(2));
  });

  it("TST-F10-027 con series solo de movilidad o de un ejercicio propio la figura va igual, toda sin pintar", () => {
    const { container } = render(
      <MapaCuerpo
        grupos={[
          { grupo: "Movilidad", series: 8 },
          { grupo: "Ejercicio propio", series: 3 },
        ]}
      />,
    );
    // Pedido de Mauro (2026-12-12): la figura va siempre, para ubicar cada músculo aunque no tenga series.
    expect(screen.getByRole("img")).toHaveAccessibleName("Figura del cuerpo, todavía sin series");
    const todas = [...container.querySelectorAll(".mapa-cuerpo-zona")];
    expect(todas.length).toBeGreaterThan(0);
    expect(todas.every((z) => z.getAttribute("data-nivel") === "0")).toBe(true);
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
    expect(zonas(container, "Hombros").map((z) => z.getAttribute("data-orden"))).toEqual(["1", "1", "1", "1"]);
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
    { grupo: "Espalda", series: 7.5 },
    { grupo: "Bíceps", series: 3 },
  ];
  const nivelZona = (c: HTMLElement, zona: string) =>
    c.querySelector(`.mapa-cuerpo-zona[data-zona="${zona}"]`)?.getAttribute("data-nivel");
  const delGrupo = (grupo: string) => ZONAS.filter((z) => grupoDeZona(z.zona) === grupo).map((z) => z.zona);

  it("TST-F10-026 la espalda tiene trapecio superior, trapecio medio, romboides, infraespinoso y redondos, dorsales y lumbares, y cada una se pinta con sus series", () => {
    // De frente se ven el trapecio superior, entre el cuello y el hombro, y el serrato, que se pinta con los dorsales.
    expect(delGrupo("Espalda")).toEqual([
      "Trapecio superior",
      "Serrato",
      "Trapecio superior",
      "Trapecio medio",
      "Romboides",
      "Infraespinoso y redondos",
      "Dorsales",
      "Lumbares",
    ]);
    // Trapecio superior, trapecio medio y romboides se marcan cada uno por separado (pedido de Mauro), aparte del
    // infraespinoso y los redondos, sobre el omóplato.
    const trazos = (zona: string) => ZONAS.filter((z) => z.zona === zona).map((z) => z.d.split("M").length - 1);
    expect(trazos("Trapecio superior")).toEqual([4, 2]);
    expect(trazos("Trapecio medio")).toEqual([4]);
    expect(trazos("Romboides")).toEqual([2]);
    expect(trazos("Infraespinoso y redondos")).toEqual([8]);
    const { container } = render(
      <MapaCuerpo
        grupos={REMO}
        zonas={[
          { grupo: "Dorsales", series: 6, principal: 6 },
          { grupo: "Bíceps", series: 3, principal: 0 },
          { grupo: "Trapecio medio", series: 1.5, principal: 0 },
          { grupo: "Romboides", series: 1.5, principal: 0 },
        ]}
      />,
    );
    expect(nivelZona(container, "Dorsales")).toBe("3");
    expect(nivelZona(container, "Trapecio medio")).toBe("1");
    expect(nivelZona(container, "Romboides")).toBe("1");
    expect(nivelZona(container, "Infraespinoso y redondos")).toBe("0");
    expect(nivelZona(container, "Serrato")).toBe("1");
    expect(nivelZona(container, "Trapecio superior")).toBe("0");
    expect(nivelZona(container, "Lumbares")).toBe("0");
    // Las zonas sin series no esperan turno de llenado.
    expect(container.querySelector('.mapa-cuerpo-zona[data-zona="Lumbares"]')?.getAttribute("data-orden")).toBeNull();
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Espalda 7,5 series (Dorsales 6, Trapecio medio 1,5, Romboides 1,5), Bíceps 3 series",
    );
  });

  it("TST-F10-026 el músculo principal va más oscuro que los que lo acompañan, aunque tenga menos series", () => {
    const { container } = render(
      <MapaCuerpo
        grupos={[
          { grupo: "Pecho", series: 6 },
          { grupo: "Espalda", series: 5 },
          { grupo: "Tríceps", series: 3 },
          { grupo: "Hombros", series: 3 },
          { grupo: "Bíceps", series: 2 },
        ]}
        zonas={[
          { grupo: "Pecho", series: 6, principal: 6 },
          { grupo: "Trapecio medio", series: 5, principal: 0 },
          { grupo: "Tríceps", series: 3, principal: 0 },
          { grupo: "Hombros anteriores", series: 3, principal: 0 },
          { grupo: "Bíceps", series: 2, principal: 1 },
        ]}
      />,
    );
    expect(nivelZona(container, "Pecho")).toBe("3");
    expect(nivelZona(container, "Bíceps")).toBe("2");
    for (const zona of ["Trapecio medio", "Tríceps", "Hombros anteriores"])
      expect(nivelZona(container, zona)).toBe("1");
    // El antebrazo se pinta con el bíceps, siempre más claro.
    const dato = (z: Element) => `${z.getAttribute("data-zona")} ${z.getAttribute("data-nivel")}`;
    expect(zonas(container, "Bíceps").map(dato)).toEqual(["Bíceps 2"]);
    expect(zonas(container, "Antebrazos").map(dato)).toEqual(["Antebrazo 1", "Antebrazo 1"]);
  });

  it("TST-F10-026 sin el detalle por zona, cada zona toma el nivel de su grupo y la que acompaña va más clara", () => {
    const { container } = render(<MapaCuerpo grupos={REMO} />);
    const niveles = zonas(container, "Espalda").map((z) => z.getAttribute("data-nivel"));
    expect(niveles).toEqual(["3", "1", "3", "3", "3", "3", "3", "3"]);
  });

  it("TST-F10-026 el core tiene abdominales y oblicuos, y cada uno se pinta con sus series", () => {
    // Los oblicuos se ven de frente y, al costado de la cintura, de espaldas; el flexor de cadera, junto a la ingle.
    expect(delGrupo("Core")).toEqual(["Abdominales", "Oblicuos", "Flexores de cadera", "Oblicuos"]);
    const { container } = render(
      <MapaCuerpo
        grupos={[{ grupo: "Core", series: 4.5 }]}
        zonas={[
          { grupo: "Oblicuos", series: 3, principal: 3 },
          { grupo: "Abdominales", series: 1.5, principal: 0 },
        ]}
      />,
    );
    expect(nivelZona(container, "Oblicuos")).toBe("3");
    expect(nivelZona(container, "Abdominales")).toBe("1");
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Figura del cuerpo con lo trabajado: Core 4,5 series (Oblicuos 3, Abdominales 1,5)",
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
    expect(trazos.length).toBe(ZONAS.length + 2);
    for (const d of trazos) {
      expect(d).toMatch(/^M/);
      expect(d).not.toMatch(/NaN|Infinity|undefined/);
    }
    // Como en la biblioteca, los aductores suman a glúteos y el serrato a la espalda: cada uno es su zona, de frente y de
    // espaldas cuando se ve de los dos lados. El antebrazo y el tibial son grupos aparte (D156), y el tibial no se pinta con
    // la pantorrilla (pedido de Mauro).
    const veces = (zona: string) => ZONAS.filter((z) => z.zona === zona).length;
    expect([veces("Antebrazo"), veces("Aductores"), veces("Tibial"), veces("Serrato")]).toEqual([2, 2, 1, 1]);
    expect(zonas(container, "Glúteos")).toHaveLength(3);
    for (const [grupo, n] of [
      ["Bíceps", 1],
      ["Antebrazos", 2],
      ["Pantorrillas", 2],
      ["Tibiales", 1],
    ] as const)
      expect(zonas(container, grupo), grupo).toHaveLength(n);
    expect(ACOMPANA.Tibial).toBeUndefined();
    expect(zonas(container, "Cuádriceps")).toHaveLength(2);
  });

  it("TST-F10-026 los músculos sin series quedan sin color y no hay ningún músculo dibujado que nunca se pinte", () => {
    const { container } = render(<MapaCuerpo grupos={BANCA} />);
    // El flexor de cadera era solo un trazo; desde que tiene sus 4 ejercicios de fuerza es una zona más (pedido de Mauro).
    expect(container.querySelectorAll(".mapa-cuerpo-detalle")).toHaveLength(0);
    expect(zonas(container, "Core").some((z) => z.getAttribute("data-zona") === "Flexores de cadera")).toBe(true);
    const regla = (selector: string) => new RegExp(`${selector}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    expect(regla("\\.mapa-cuerpo-zona")).toMatch(/fill-opacity: 0;/);
  });
});
