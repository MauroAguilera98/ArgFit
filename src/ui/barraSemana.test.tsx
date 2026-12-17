// REQ-F4-17 · TST-F4-045 · TST-F4-046 · TST-F4-148 · TASK-D4-13 · DES-D4-07
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BarraSemana, discosCargados, lineaBarra, lineaDiscoNuevo, retrasoFestejo } from "./BarraSemana";
import { barraVista, marcarBarraVista } from "./barraVista";

afterEach(cleanup);

const discos = () => [...document.querySelectorAll(".barra-semana-disco")];
const cargados = () => [...document.querySelectorAll(".barra-semana-disco.cargado")];

describe("barra de la semana (REQ-F4-17)", () => {
  it("TST-F4-045 con 2 de 4 sesiones muestra el dato, 2 de los 4 pares cargados y el lector lo anuncia", () => {
    render(<BarraSemana hechas={2} planificadas={4} />);
    const barra = screen.getByRole("img", { name: "2 de 4 sesiones de fuerza esta semana" });
    expect(barra.querySelector(".barra-semana-dato")).toHaveTextContent(/^2 de 4$/);
    expect(barra).toHaveTextContent("sesiones de fuerza esta semana");
    // Un par por sesión planificada: un disco de cada lado, así la barra nunca queda despareja.
    expect(discos()).toHaveLength(8);
    expect(cargados()).toHaveLength(4);
    expect(cargados().map((d) => d.getAttribute("data-lado"))).toEqual(["izq", "der", "izq", "der"]);
    // A mitad de semana no hay línea de cuánto falta (pedido de Mauro): el dato de arriba ya lo dice.
    expect(barra.querySelector(".barra-semana-linea")).toBeNull();
    expect(barra).not.toHaveTextContent(/faltan?/i);
    // Solo la proporción de sesiones: ningún grado ni otra medida corporal.
    expect(document.body.textContent).not.toMatch(/°|kg/);
  });

  it("TST-F4-046 con más hechas que planificadas la barra queda cargada, sin discos de más, y el texto dice el número real", () => {
    render(<BarraSemana hechas={4} planificadas={3} />);
    const barra = screen.getByRole("img", { name: "4 de 3 sesiones de fuerza esta semana" });
    expect(barra.querySelector(".barra-semana-dato")).toHaveTextContent(/^4 de 3$/);
    expect(discos()).toHaveLength(6);
    expect(cargados()).toHaveLength(6);
    expect(barra).toHaveAttribute("data-completa", "true");
    expect(barra).toHaveTextContent("Barra cargada y 1 de yapa.");
  });

  it("TST-F4-046 valores fuera de rango no rompen la barra (borde)", () => {
    for (const [h, p] of [
      [0, 4],
      [3, 0],
      [-1, 4],
      [Number.NaN, 4],
      [2, Number.NaN],
    ] as const) {
      const n = discosCargados(h, p);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(Number.isFinite(p) && p > 0 ? p : 0);
    }
    // Sin "Cada sesión de fuerza carga un disco de cada lado" (DES-D4-54, pedido de Mauro del 2026-12-17).
    expect(lineaBarra(0, 4)).toBeNull();
    expect(lineaBarra(2, 3)).toBeNull();
    expect(lineaBarra(3, 3)).toBe("Barra cargada.");
    expect(lineaBarra(1, 0)).toBeNull();
    expect(() => render(<BarraSemana hechas={0} planificadas={0} />)).not.toThrow();
    expect(discos()).toHaveLength(0);
  });

  it("TST-F4-046 solo entra deslizándose el par que la persona todavía no vio; los ya vistos quedan quietos", () => {
    render(<BarraSemana hechas={3} planificadas={4} animarDesde={2} />);
    expect(cargados()).toHaveLength(6);
    // Entra el par de la tercera sesión: un disco de cada lado a la vez.
    const entran = [...document.querySelectorAll(".barra-semana-disco.cargado.entra")];
    expect(entran.map((d) => d.getAttribute("data-lado"))).toEqual(["izq", "der"]);
    cleanup();
    // Sin marca (primera vez o sin almacenamiento) entran todos, como antes.
    render(<BarraSemana hechas={2} planificadas={4} />);
    expect(document.querySelectorAll(".barra-semana-disco.entra")).toHaveLength(4);
  });

  it("TST-F4-046 la marca de discos vistos es por semana y un valor roto cuenta como 0 (borde)", () => {
    localStorage.clear();
    expect(barraVista("2026-12-07")).toBe(0);
    marcarBarraVista("2026-12-07", 2);
    expect(barraVista("2026-12-07")).toBe(2);
    // Otra semana empieza de cero.
    expect(barraVista("2026-12-14")).toBe(0);
    marcarBarraVista("2026-12-07", -1);
    expect(barraVista("2026-12-07")).toBe(2);
    localStorage.setItem("argfit.barraVista", "basura");
    expect(barraVista("2026-12-07")).toBe(0);
    localStorage.clear();
  });

  it("TST-F4-046 la línea del disco nuevo del resumen dice cuál fue, sin decir cuánto falta", () => {
    expect(lineaDiscoNuevo(2, 4)).toBe("Cargaste el par 2 de 4.");
    expect(lineaDiscoNuevo(4, 4)).toBe("Cargaste el par 4 de 4: barra cargada.");
    expect(lineaDiscoNuevo(5, 4)).toBe("Barra cargada y 1 de yapa.");
    expect(lineaDiscoNuevo(0, 4)).toBeNull();
    expect(lineaDiscoNuevo(2, 0)).toBeNull();
    for (const [h, p] of [
      [1, 3],
      [3, 3],
      [4, 3],
    ] as const) {
      expect(lineaDiscoNuevo(h, p)).not.toMatch(/falt/i);
    }
  });

  it("TST-F4-045 con 6 sesiones los 12 discos entran en la barra, parejos a los dos lados (borde)", () => {
    render(<BarraSemana hechas={6} planificadas={6} />);
    const todos = discos();
    expect(todos).toHaveLength(12);
    const medida = (d: Element, attr: string) => Number(d.getAttribute(attr));
    for (const d of todos) {
      expect(medida(d, "x")).toBeGreaterThanOrEqual(4);
      expect(medida(d, "x") + medida(d, "width")).toBeLessThanOrEqual(316);
    }
    const izq = todos.filter((d) => d.getAttribute("data-lado") === "izq");
    const der = todos.filter((d) => d.getAttribute("data-lado") === "der");
    expect(izq).toHaveLength(6);
    expect(der).toHaveLength(6);
  });

  it("TST-F4-148 el par que completa la semana festeja una sola vez y deja el sello Semana completa", () => {
    // La cuarta sesión de cuatro, recién hecha: entra su par y festeja.
    render(<BarraSemana hechas={4} planificadas={4} animarDesde={3} />);
    const svg = document.querySelector(".barra-semana-svg");
    expect(svg).toHaveAttribute("data-festejo", "true");
    expect(document.querySelector(".barra-semana-sello")).toHaveTextContent("Semana completa");
    expect(document.querySelector(".barra-semana-sello.festeja")).not.toBeNull();
    // Chispas de tres colores, la ola de color sobre los 8 discos cargados y la onda del sello.
    expect(document.querySelectorAll(".barra-semana-chispa")).toHaveLength(20);
    expect(document.querySelectorAll(".barra-semana-chispa.verde")).not.toHaveLength(0);
    expect(document.querySelectorAll(".barra-semana-brillo")).toHaveLength(8);
    expect(document.querySelector(".barra-semana-onda")).not.toBeNull();
    expect(document.querySelector(".barra-semana-numero.festeja")).not.toBeNull();
    // El festejo arranca cuando el último par terminó de entrar.
    expect(document.querySelector<SVGElement>(".barra-semana-carga")?.style.animationDelay).toBe("420ms");
    cleanup();
    // Ya visto: el sello queda, quieto, y no hay festejo.
    render(<BarraSemana hechas={4} planificadas={4} animarDesde={4} />);
    expect(document.querySelector(".barra-semana-svg")).toHaveAttribute("data-festejo", "false");
    expect(document.querySelector(".barra-semana-sello")).not.toBeNull();
    expect(document.querySelector(".barra-semana-sello.festeja")).toBeNull();
    expect(document.querySelectorAll(".barra-semana-chispa")).toHaveLength(0);
    expect(document.querySelectorAll(".barra-semana-brillo")).toHaveLength(0);
    expect(document.querySelector(".barra-semana-onda")).toBeNull();
    expect(document.querySelector(".barra-semana-numero.festeja")).toBeNull();
    cleanup();
    // Sin la semana completa no hay sello.
    render(<BarraSemana hechas={3} planificadas={4} animarDesde={2} />);
    expect(document.querySelector(".barra-semana-sello")).toBeNull();
    expect(document.querySelector(".barra-semana-svg")).toHaveAttribute("data-festejo", "false");
  });

  it("TST-F4-148 el festejo solo sale con el par que carga la barra (borde)", () => {
    expect(retrasoFestejo(4, 4, 3)).toBe(420);
    // Todos los pares entran de golpe: festeja cuando termina de entrar el último.
    expect(retrasoFestejo(4, 4, 0)).toBe(690);
    expect(retrasoFestejo(4, 3, 0)).toBeNull();
    expect(retrasoFestejo(4, 4, 4)).toBeNull();
    expect(retrasoFestejo(0, 0, 0)).toBeNull();
    expect(retrasoFestejo(Number.NaN, 4, 0)).toBeNull();
    // Una sesión de yapa no vuelve a festejar.
    render(<BarraSemana hechas={5} planificadas={4} animarDesde={4} />);
    expect(document.querySelector(".barra-semana-svg")).toHaveAttribute("data-festejo", "false");
    expect(document.querySelector(".barra-semana-sello")).not.toBeNull();
  });
});
