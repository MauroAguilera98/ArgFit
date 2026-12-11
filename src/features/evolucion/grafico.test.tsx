// REQ-F10-05 · TST-F10-009 · TASK-F10-11 · DES-F10-02 · TASK-D4-61 · TASK-D4-73
// REQ-F10-13 · TST-F10-028 · TST-F10-029 · TASK-F10-07
// REQ-F10-01 · REQ-F10-02 · REQ-F10-04 · REQ-F10-05 · REQ-F10-06 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-007 · TST-F10-009 · TST-F10-010 · TST-F10-011 · TST-F10-012 · TASK-F10-01 · TASK-F10-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MEDICIONES_MOVILIDAD } from "../../data/tests";
import { sumarDias } from "../../domain/tiempo";
import type { PuntajeMedido, TestFisico } from "../../domain/tipos";
import { agruparPorSemana, Grafico, MAX_PUNTOS, type PuntoGrafico } from "../../ui/Grafico";
import css from "../../ui/tema.css?raw";
import { Evolucion } from "./Evolucion";

afterEach(cleanup);

const puntos = (n: number): PuntoGrafico[] =>
  Array.from({ length: n }, (_v, i) => {
    const fecha = sumarDias("2026-01-01", i);
    return { fecha, valor: 40 + (i % 30), etiqueta: `${fecha}: ${40 + (i % 30)}` };
  });
const props = (p: PuntoGrafico[], tipo: "linea" | "barras" = "linea") => ({
  titulo: "Fuerza",
  tipo,
  puntos: p,
  lineas: [{ valor: 60, nombre: "B" }],
  resumen: "Fuerza: de 40 a 57 en 3 meses, rango C",
  columnaValor: "Puntaje",
});

describe("gráfico con formato de valor (REQ-F10-05, DES-F10-02)", () => {
  const dos: PuntoGrafico[] = [
    { fecha: "2026-01-01", valor: 7916, etiqueta: "a" },
    { fecha: "2026-01-08", valor: 10250, etiqueta: "b" },
  ];
  const fmt = (v: number) => `${String(v / 100).replace(".", ",")} kg`;
  const base = { titulo: "Carga", tipo: "linea" as const, resumen: "r", columnaValor: "1RM (kg)", formato: fmt };

  it("TST-F10-009 con formato el eje muestra el texto formateado y no el valor crudo", () => {
    const { container } = render(<Grafico {...base} puntos={dos} />);
    const textos = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(textos).toContain("102,5 kg");
    expect(textos).toContain("0 kg");
    expect(textos).not.toContain("10250");
  });

  it("TST-F10-009 con formato la tabla muestra el valor formateado", () => {
    render(<Grafico {...base} puntos={dos} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    const tabla = screen.getByRole("table");
    expect(within(tabla).getByText("79,16 kg")).toBeInTheDocument();
    expect(within(tabla).queryByText("7916")).toBeNull();
  });

  it("TST-F10-009 con formato y un solo dato el aviso dice el valor formateado", () => {
    render(<Grafico {...base} puntos={dos.slice(0, 1)} />);
    const aviso = screen.getByRole("note");
    expect(aviso).toHaveTextContent("79,16 kg");
    expect(aviso).not.toHaveTextContent("7916");
  });

  it("TST-F10-009 sin formato el eje y la tabla siguen con el valor numérico", () => {
    const { container } = render(<Grafico {...base} formato={undefined} puntos={dos} />);
    const textos = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(textos).toContain("10250");
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    expect(within(screen.getByRole("table")).getByText("7916")).toBeInTheDocument();
  });
});

describe("leyenda a la vista del gráfico (PV-30, PV-31, DES-D4-50)", () => {
  it("TST-F10-005 la línea explica solo el punto destacado y la tabla escribe la fecha legible", () => {
    const { container } = render(<Grafico {...props(puntos(3))} />);
    const leyenda = container.querySelector("figure .grafico-leyenda");
    expect(leyenda).toHaveTextContent("Punto destacado: el más alto.");
    expect(leyenda).not.toHaveTextContent("pausa");
    expect(leyenda).not.toHaveTextContent("cumplida");
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    expect(container.querySelector(".grafico-leyenda")).toBeNull();
  });

  it("TST-F10-005 las barras explican la destacada, la 'P' de la pausa y la barra llena solo si el gráfico las tiene", () => {
    const barras = (marcas: ("cumplida" | "pausa" | null)[]): PuntoGrafico[] =>
      marcas.map((marca, i) => ({ fecha: sumarDias("2026-01-05", 7 * i), valor: 10 * (i + 1), etiqueta: "s", marca }));
    const { container, rerender } = render(<Grafico {...props(barras([null, "pausa", "cumplida"]), "barras")} />);
    const leyenda = container.querySelector(".grafico-leyenda");
    expect(leyenda).toHaveTextContent("Barra destacada: la más alta.");
    expect(leyenda).toHaveTextContent("P Semana en pausa.");
    expect(leyenda).toHaveTextContent("Barra llena: semana cumplida.");
    rerender(<Grafico {...props(barras([null, null]), "barras")} />);
    expect(container.querySelector(".grafico-leyenda")).not.toHaveTextContent("pausa");
    expect(container.querySelector(".grafico-leyenda")).not.toHaveTextContent("cumplida");
  });

  it("TST-F10-005 con un solo dato el aviso escribe la fecha como '1 ene 2026' y no hay leyenda", () => {
    const { container } = render(<Grafico {...props(puntos(1))} />);
    expect(screen.getByRole("note")).toHaveTextContent("(Puntaje, 1 ene 2026)");
    expect(container.querySelector(".grafico-leyenda")).toBeNull();
  });
});

describe("gráfico accesible (REQ-F10-05)", () => {
  it("TST-F10-009 con un solo dato dice el valor y que faltan datos, sin dibujar un punto suelto", () => {
    const { container } = render(<Grafico {...props(puntos(1))} />);
    expect(screen.getByRole("note")).toHaveTextContent(/un solo dato: 40.*al menos 2/i);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("TST-F10-009 con 2 o más datos el eje muestra el máximo, el mínimo y las fechas de los extremos", () => {
    const { container } = render(<Grafico {...props(puntos(3))} />);
    const textos = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(textos).toEqual(expect.arrayContaining(["60", "0", "1 ene", "3 ene"]));
  });

  it("TST-F10-009 se puede recorrer como tabla con fecha y puntaje de cada punto", () => {
    render(<Grafico {...props(puntos(4))} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/rango C/);
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    const tabla = screen.getByRole("table");
    expect(
      within(tabla)
        .getAllByRole("columnheader")
        .map((c) => c.textContent),
    ).toEqual(["Fecha", "Puntaje", "Estado"]);
    expect(within(tabla).getAllByRole("row")).toHaveLength(5);
    expect(within(tabla).getByText("1 ene 2026")).toBeInTheDocument();
  });

  it("TST-F10-009 la tabla marca con texto el valor más alto y el eje usa fechas cortas", () => {
    const { container } = render(<Grafico {...props(puntos(4))} />);
    const eje = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(eje).not.toContain("2026-01-01");
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    const filas = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    const conMarca = filas.filter((f) => f.textContent?.includes("más alto"));
    expect(conMarca).toHaveLength(1);
    expect(conMarca[0]).toHaveTextContent("4 ene 2026");
    expect(conMarca[0]).toHaveTextContent("43");
  });

  it("TST-F10-009 las barras en pausa se distinguen con texto además del patrón", () => {
    const p: PuntoGrafico[] = [
      { fecha: "2026-11-02", valor: 120, etiqueta: "", marca: "cumplida" },
      { fecha: "2026-11-09", valor: 0, etiqueta: "", marca: "pausa" },
    ];
    render(<Grafico {...props(p, "barras")} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    expect(screen.getByText("pausa")).toBeInTheDocument();
    expect(screen.getByText("cumplida")).toBeInTheDocument();
  });

  it("TST-F10-009 el valor más alto se destaca una sola vez y la línea y las barras no usan currentColor para el dato (TASK-D4-61)", () => {
    const { container, unmount } = render(<Grafico {...props(puntos(5))} />);
    expect(container.querySelectorAll(".grafico-maximo")).toHaveLength(1);
    expect(container.querySelector("polyline")).toHaveClass("grafico-trazo");
    expect(container.querySelector("polyline")?.getAttribute("stroke")).not.toBe("currentColor");
    unmount();
    const barras = render(<Grafico {...props(puntos(4))} tipo="barras" />);
    expect(barras.container.querySelectorAll("rect.grafico-maximo")).toHaveLength(1);
  });

  it("TST-F10-010 el SVG usa viewBox y ancho 100 % (no hay ancho fijo que desborde en 360 px)", () => {
    render(<Grafico {...props(puntos(365))} />);
    const svg = screen.getByRole("img");
    expect(svg).toHaveAttribute("viewBox");
    expect(svg).toHaveAttribute("width", "100%");
    expect(svg.style.minWidth).toBe("");
  });
});

describe("el gráfico que se dibuja (DES-F10-02, ideas originales)", () => {
  it("TST-F10-009 cada punto lleva cuándo aparece, de 0 a 1 de izquierda a derecha, y el más alto queda con un sello", () => {
    const valores = [40, 55, 48, 62, 50];
    const p = valores.map((valor, i) => ({ fecha: sumarDias("2026-01-01", i), valor, etiqueta: String(valor) }));
    const { container } = render(<Grafico {...props(p)} />);
    const circulos = [...container.querySelectorAll(".grafico-dibujo circle[data-t]")];
    expect(circulos.map((c) => c.getAttribute("data-t"))).toEqual(["0", "0.25", "0.5", "0.75", "1"]);
    expect(circulos[3]).toHaveClass("grafico-maximo");
    const sello = container.querySelector(".grafico-sello");
    expect(sello).toHaveAttribute("cx", circulos[3]?.getAttribute("cx"));
    expect(sello).toHaveAttribute("cy", circulos[3]?.getAttribute("cy"));
    expect(container.querySelector(".grafico-dibujo polyline")).toHaveClass("grafico-linea");
  });

  it("TST-F10-009 las barras no se dibujan así y la animación es solo transform y opacity, con movimiento permitido", () => {
    const { container } = render(<Grafico {...props(puntos(4), "barras")} />);
    expect(container.querySelector(".grafico-dibujo")).toBeNull();
    expect(container.querySelector(".grafico-sello")).toBeNull();
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.grafico-dibujo \.grafico-linea \{[^}]*animation: grafico-despliega/,
    );
    for (const nombre of ["grafico-despliega", "grafico-punto", "grafico-sella"]) {
      const pasos = new RegExp(`@keyframes ${nombre} \\{([\\s\\S]*?)\\n\\}`).exec(css)?.[1] ?? "";
      expect(pasos).toMatch(/transform/);
      expect(pasos).not.toMatch(/width|height|top|left|stroke/);
    }
  });
});

describe("gráfico con mucho historial (REQ-F10-06)", () => {
  it("TST-F10-011 con más de 200 puntos agrupa por semana y dibuja a lo sumo 200", () => {
    const muchos = puntos(400);
    const agrupados = agruparPorSemana(muchos);
    expect(agrupados.length).toBeLessThanOrEqual(MAX_PUNTOS);
    expect(agrupados.length).toBeLessThan(muchos.length);
    expect(agruparPorSemana(puntos(50))).toHaveLength(50);
    const t0 = performance.now();
    render(<Grafico {...props(muchos)} />);
    expect(performance.now() - t0).toBeLessThan(1000);
    expect(document.querySelectorAll("circle").length).toBeLessThanOrEqual(MAX_PUNTOS);
  });

  it("TST-F10-012 el gráfico no pide nada de la red", () => {
    const antes = typeof fetch;
    render(<Grafico {...props(puntos(5))} />);
    expect(typeof fetch).toBe(antes);
    expect(document.querySelector("img[src], script[src], link[href]")).toBeNull();
  });
});

describe("pantalla de evolución (REQ-F10-01)", () => {
  const local = (y: number, m: number, d: number) => new Date(y, m - 1, d, 10).getTime();
  const base = {
    puntajes: [] as PuntajeMedido[],
    tests: [] as TestFisico[],
    series: [],
    hechos: { sesiones: [], series: [], misiones: [], planes: [], pausas: [], maxAhora: 0 },
    propios: [],
    unidad: "kg" as const,
    ahora: local(2026, 12, 2),
  };
  const fila = (dia: string, p: number): PuntajeMedido => ({
    id: `movilidad:${dia}`,
    atributo: "movilidad",
    diaLogico: dia,
    fecha: 1,
    puntaje: p,
    datos: {},
  });
  const mov = (id: string, fecha: number, cadera: number): TestFisico => ({
    id,
    tipo: "movilidad",
    fecha,
    valores: Object.fromEntries(MEDICIONES_MOVILIDAD.map((k) => [k, k.startsWith("cadera") ? cadera : 2])),
    completo: true,
    pesoCorporal: null,
  });

  it("TST-F10-001 4 tests de movilidad se ven como 4 puntos con su tabla de fechas", () => {
    const puntajes = [fila("2026-09-02", 45), fila("2026-10-02", 50), fila("2026-11-02", 55), fila("2026-12-01", 61)];
    render(<Evolucion datos={{ ...base, puntajes }} />);
    fireEvent.click(screen.getByRole("button", { name: /^Movilidad/ }));
    const seccion = screen.getByRole("region", { name: "Movilidad" });
    expect(seccion.querySelectorAll("circle")).toHaveLength(4);
    fireEvent.click(within(seccion).getByRole("button", { name: "Ver como tabla" }));
    expect(within(seccion).getAllByRole("row")).toHaveLength(5);
  });

  it("TST-F10-002 sin ningún test de postura dice 'todavía no hay medidas' con acceso al chequeo, sin gráfico", () => {
    render(<Evolucion datos={base} />);
    fireEvent.click(screen.getByRole("button", { name: /^Postura/ }));
    const seccion = screen.getByRole("region", { name: "Postura" });
    expect(seccion).toHaveTextContent("Todavía no hay medidas");
    expect(within(seccion).getByRole("link")).toHaveAttribute("href", "/evaluacion/postura");
    expect(seccion.querySelector("svg")).toBeNull();
  });

  it("TST-F10-028 los atributos arrancan cerrados con su último puntaje en el encabezado y se abren y cierran con un toque", () => {
    const puntajes = [fila("2026-11-02", 55), fila("2026-12-01", 61)];
    render(<Evolucion datos={{ ...base, puntajes }} />);
    const encabezados = ["Fuerza", "Movilidad", "Postura", "Resistencia", "Disciplina"].map((n) =>
      screen.getByRole("button", { name: new RegExp(`^${n} `) }),
    );
    for (const b of encabezados) expect(b).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "Movilidad" })).toBeNull();
    expect(document.querySelector("svg circle")).toBeNull();
    const movilidad = screen.getByRole("button", { name: /^Movilidad/ });
    expect(movilidad).toHaveAccessibleName(/^Movilidad · 61 · rango [EDCBAS]$/);
    fireEvent.click(movilidad);
    expect(movilidad).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Movilidad" }).querySelectorAll("circle")).toHaveLength(2);
    fireEvent.click(movilidad);
    expect(movilidad).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "Movilidad" })).toBeNull();
  });

  it("TST-F10-029 sin medidas el encabezado dice 'sin medidas' y abrir un atributo no abre los otros", () => {
    render(<Evolucion datos={base} />);
    const fuerza = screen.getByRole("button", { name: /^Fuerza/ });
    expect(fuerza).toHaveAccessibleName("Fuerza · sin medidas");
    fireEvent.click(fuerza);
    const seccion = screen.getByRole("region", { name: "Fuerza" });
    expect(seccion).toHaveTextContent("Todavía no hay medidas de fuerza");
    expect(within(seccion).getByRole("link")).toHaveAttribute("href", "/evaluacion/fuerza");
    for (const n of ["Movilidad", "Postura", "Resistencia", "Disciplina"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${n} `) })).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("region", { name: n })).toBeNull();
    }
  });

  it("TST-F10-003 al tocar un mes se ven las zonas con su diferencia contra el mes anterior", () => {
    const tests = [mov("d", local(2026, 12, 10), 2), mov("e", local(2027, 1, 10), 3)];
    render(<Evolucion datos={{ ...base, tests, ahora: local(2027, 1, 20) }} />);
    fireEvent.click(screen.getByRole("button", { name: "Test por mes" }));
    fireEvent.click(screen.getByRole("button", { name: /ene 2027/ }));
    const fila = screen.getByRole("row", { name: /cadera/ });
    expect(fila).toHaveTextContent("+25");
  });

  it("TST-F10-007 la XP por semana se dibuja con barras y se puede leer como tabla", () => {
    render(<Evolucion datos={base} />);
    fireEvent.click(screen.getByRole("button", { name: "XP por semana" }));
    expect(screen.getByRole("img", { name: /XP por semana/ })).toBeInTheDocument();
  });
});
