// REQ-F11-05 · TST-F11-010 · TST-F11-011 · TASK-D4-43 · DES-D4-31 · TASK-D4-51 · TASK-D4-73 · TASK-D4-79
// REQ-F11-04 · REQ-F7-11 · TST-F11-007 · TST-F11-008 · TST-F11-009 · TST-F7-029 · TASK-F7-03 · TASK-D4-22 · TASK-F11-01 · DES-D4-15
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { FilaLogro } from "../../domain/logros";
import type { DiaLogico } from "../../domain/tipos";
import css from "../../ui/tema.css?raw";
import { fraccionAvance, masCercana } from "../personaje/Insignias";
import { Logros } from "./Logros";

afterEach(cleanup);

const ganado = (n: number): FilaLogro => ({
  id: `G${n}`,
  titulo: `Logro ganado ${n}`,
  condicion: `condición ${n}`,
  fecha: `2026-12-0${n}` as DiaLogico,
  progreso: null,
});
const pendiente = (n: number, progreso: FilaLogro["progreso"] = null): FilaLogro => ({
  id: `P${n}`,
  titulo: `Logro pendiente ${n}`,
  condicion: `Terminá la condición ${n}`,
  fecha: null,
  progreso,
});

const seccionInsignias = () => screen.getByRole("heading", { name: "Insignias" }).closest("section") as HTMLElement;
const boton = (titulo: string) => within(seccionInsignias()).getByRole("button", { name: new RegExp(titulo) });

describe("pantalla de logros (REQ-F11-04)", () => {
  it("TST-F11-007 con 3 ganados ve los 3 con su fecha y el resto como insignias pendientes, sin lista 'Para ganar'", () => {
    render(<Logros filas={[ganado(1), ganado(2), ganado(3), pendiente(1), pendiente(2)]} />);
    const ganados = screen.getByRole("heading", { name: "Ganados" }).closest("section") as HTMLElement;
    const items = within(ganados).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    // Del más nuevo al más viejo, con la fecha escrita para la persona; el lector oye "ganado el".
    expect(items.map((li) => li.textContent)).toEqual([
      "Logro ganado 3, ganado el 3 dic 2026",
      "Logro ganado 2, ganado el 2 dic 2026",
      "Logro ganado 1, ganado el 1 dic 2026",
    ]);
    const sec = seccionInsignias();
    expect(sec).toHaveTextContent("3 de 5 ganadas");
    expect(within(sec).getAllByRole("listitem")).toHaveLength(5);
    expect(boton("Logro ganado 1")).toHaveTextContent("ganada");
    expect(boton("Logro pendiente 1")).toHaveTextContent("pendiente");
    expect(screen.queryByRole("heading", { name: "Para ganar" })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Para ganar/);
    expect(document.body.textContent).not.toMatch(/Pendiente: /);
  });

  it("TST-F11-008 sin ningún logro todas son pendientes y al tocar una se ve su condición, sin mensajes de culpa", () => {
    render(<Logros filas={[pendiente(1), pendiente(2, { actual: 1, meta: 10 })]} />);
    expect(screen.getByText(/Todavía no ganaste logros/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Ganados/ })).toBeNull();
    expect(seccionInsignias()).toHaveTextContent("0 de 2 ganadas");
    const botones = within(seccionInsignias()).getAllByRole("button");
    expect(botones).toHaveLength(2);
    for (const b of botones) expect(b).toHaveTextContent("pendiente");
    fireEvent.click(boton("Logro pendiente 1"));
    expect(seccionInsignias()).toHaveTextContent("Pendiente: Terminá la condición 1");
    expect(screen.queryByRole("heading", { name: "Para ganar" })).toBeNull();
    expect(document.body.textContent).not.toMatch(/fallaste|perdiste|culpa|te falta/i);
  });

  it("TST-F11-007 los ganados y los pendientes se distinguen por texto, no solo por el ícono", () => {
    render(<Logros filas={[ganado(1), pendiente(1, { actual: 1, meta: 10 })]} />);
    const items = within(seccionInsignias()).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Logro ganado 1, ganada");
    expect(items[1]).toHaveTextContent("Logro pendiente 1, pendiente");
  });

  it("TST-F11-007 una insignia ganada, al tocarla, muestra su título y 'Ganada el {fecha}' sin condición pendiente", () => {
    render(<Logros filas={[ganado(2), pendiente(1)]} />);
    fireEvent.click(boton("Logro ganado 2"));
    const panel = document.getElementById(boton("Logro ganado 2").getAttribute("aria-controls") ?? "") as HTMLElement;
    expect(panel).toHaveTextContent("Logro ganado 2");
    expect(panel).toHaveTextContent("Ganada el 2 dic 2026.");
    expect(panel).not.toHaveTextContent("Pendiente:");
  });
});

describe("insignia pendiente con detalle (REQ-F11-04)", () => {
  it("TST-F11-009 con avance de 3 de 7, al tocarla ve la condición y 'llevás 3 de 7' en un panel aria-live", () => {
    render(<Logros filas={[pendiente(1, { actual: 3, meta: 7 }), pendiente(2)]} />);
    const b = boton("Logro pendiente 1");
    expect(b).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(b.getAttribute("aria-controls") ?? "") as HTMLElement;
    expect(panel).toHaveAttribute("aria-live", "polite");
    expect(panel).toHaveTextContent("Logro pendiente 1");
    expect(panel).toHaveTextContent("Pendiente: Terminá la condición 1");
    expect(panel).toHaveTextContent("llevás 3 de 7");
    // Se abre debajo de la cuadrícula, no dentro de una insignia.
    expect(panel.closest("li")).toBeNull();
    expect(boton("Logro pendiente 2")).toHaveAttribute("aria-expanded", "false");
  });

  it("TST-F11-009 una pendiente sin avance muestra solo la condición, sin 'llevás'", () => {
    render(<Logros filas={[pendiente(1)]} />);
    fireEvent.click(boton("Logro pendiente 1"));
    expect(seccionInsignias()).toHaveTextContent("Pendiente: Terminá la condición 1");
    expect(seccionInsignias()).not.toHaveTextContent(/llevás/);
  });

  it("TST-F11-009 se cierra tocando la insignia de nuevo y con 'Cerrar', y el foco vuelve a la insignia", () => {
    render(<Logros filas={[pendiente(1, { actual: 3, meta: 7 })]} />);
    const b = boton("Logro pendiente 1");
    fireEvent.click(b);
    expect(seccionInsignias()).toHaveTextContent("llevás 3 de 7");
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "false");
    expect(seccionInsignias()).not.toHaveTextContent("llevás 3 de 7");

    fireEvent.click(b);
    fireEvent.click(within(seccionInsignias()).getByRole("button", { name: "Cerrar" }));
    expect(b).toHaveAttribute("aria-expanded", "false");
    expect(seccionInsignias()).not.toHaveTextContent("llevás 3 de 7");
    expect(within(seccionInsignias()).queryByRole("button", { name: "Cerrar" })).toBeNull();
    expect(b).toHaveFocus();
  });

  it("TST-F11-009 con el teclado: las insignias y 'Cerrar' son botones nativos de 44 px o más (se activan con Enter y Espacio)", () => {
    render(<Logros filas={[pendiente(1, { actual: 3, meta: 7 })]} />);
    const b = boton("Logro pendiente 1");
    expect(b.tagName).toBe("BUTTON");
    expect(b).toHaveAttribute("type", "button");
    fireEvent.click(b);
    expect(within(seccionInsignias()).getByRole("button", { name: "Cerrar" }).tagName).toBe("BUTTON");
    expect(css.match(/\.insignia button\.insignia-boton\s*\{([^}]*)\}/)?.[1]).toMatch(/min-height:\s*44px/);
    expect(css.match(/^button\s*\{([^}]*)\}/m)?.[1]).toMatch(/min-height:\s*44px/);
  });

  it("TST-F11-009 abrir otra insignia reemplaza el panel: nunca hay dos abiertos", () => {
    render(<Logros filas={[pendiente(1, { actual: 3, meta: 7 }), pendiente(2)]} />);
    fireEvent.click(boton("Logro pendiente 1"));
    fireEvent.click(boton("Logro pendiente 2"));
    expect(boton("Logro pendiente 1")).toHaveAttribute("aria-expanded", "false");
    expect(boton("Logro pendiente 2")).toHaveAttribute("aria-expanded", "true");
    expect(within(seccionInsignias()).getAllByRole("button", { name: "Cerrar" })).toHaveLength(1);
  });
});

describe("avance a la vista (REQ-F11-05)", () => {
  it("TST-F11-010 cada pendiente por conteo muestra su anillo y 'N/M', y arriba se destaca la de mayor avance", () => {
    const filas = [
      ganado(1),
      pendiente(1, { actual: 4, meta: 12 }),
      pendiente(2, { actual: 7, meta: 10 }),
      pendiente(3),
    ];
    render(<Logros filas={filas} />);
    const sec = seccionInsignias();
    const b1 = boton("Logro pendiente 1");
    const b2 = boton("Logro pendiente 2");
    expect(b1.querySelector(".anillo-avance")?.getAttribute("data-fraccion")).toBe("0.33");
    expect(b2.querySelector(".anillo-avance")?.getAttribute("data-fraccion")).toBe("0.70");
    expect(within(b1).getByText("4/12")).toBeInTheDocument();
    expect(within(b2).getByText("7/10")).toBeInTheDocument();
    // El arco mide la fracción de la circunferencia.
    const arco = b2.querySelector(".anillo-arco")?.getAttribute("stroke-dasharray")?.split(" ").map(Number) ?? [];
    expect((arco[0] ?? 0) / (arco[1] ?? 1)).toBeCloseTo(0.7, 2);
    // El lector de pantalla oye el avance en el nombre de la insignia.
    expect(b2).toHaveAccessibleName(/Logro pendiente 2.*pendiente, 7 de 10/);
    expect(b1).toHaveAccessibleName(/Logro pendiente 1.*pendiente, 4 de 12/);
    const cercana = sec.querySelector(".insignia-cercana") as HTMLElement;
    expect(cercana).toHaveTextContent("La más cercana");
    expect(cercana).toHaveTextContent("Logro pendiente 2");
    expect(cercana).toHaveTextContent("Con 3 más la ganás.");
    expect(cercana.querySelector(".anillo-texto")?.textContent).toBe("7/10");
    expect(sec.querySelectorAll(".insignia-cercana")).toHaveLength(1);
    expect(masCercana(filas)?.id).toBe("P2");
    // En empate, la primera de la lista.
    expect(masCercana([pendiente(5, { actual: 1, meta: 2 }), pendiente(6, { actual: 2, meta: 4 })])?.id).toBe("P5");
  });

  it("TST-F11-010 cuando falta una sola, dice 'Con 1 más la ganás', sin 'te falta'", () => {
    render(<Logros filas={[pendiente(1, { actual: 9, meta: 10 })]} />);
    expect(seccionInsignias().querySelector(".insignia-cercana")).toHaveTextContent("Con 1 más la ganás.");
  });

  it("TST-F11-011 sin pendientes por conteo no se destaca ninguna y el candado sigue; un avance raro no rompe el anillo", () => {
    render(<Logros filas={[ganado(1), pendiente(1), pendiente(2)]} />);
    const sec = seccionInsignias();
    expect(sec.querySelector(".insignia-cercana")).toBeNull();
    expect(sec.querySelectorAll(".anillo-avance")).toHaveLength(0);
    expect(boton("Logro pendiente 1")).toHaveAccessibleName(/pendiente$/);
    expect(masCercana([ganado(1), ganado(2)])).toBeNull();
    expect(masCercana([])).toBeNull();
    expect(fraccionAvance(null)).toBe(0);
    expect(fraccionAvance({ actual: 3, meta: 0 })).toBe(0);
    expect(fraccionAvance({ actual: -2, meta: 5 })).toBe(0);
    expect(fraccionAvance({ actual: 12, meta: 10 })).toBe(1);
    expect(fraccionAvance({ actual: Number.NaN, meta: 10 })).toBe(0);
    cleanup();
    render(<Logros filas={[pendiente(1, { actual: 12, meta: 10 }), pendiente(2, { actual: 0, meta: 5 })]} />);
    expect(boton("Logro pendiente 1").querySelector(".anillo-avance")?.getAttribute("data-fraccion")).toBe("1.00");
    expect(boton("Logro pendiente 2").querySelector(".anillo-arco")).toBeNull();
    expect(seccionInsignias().querySelector(".insignia-cercana")).toHaveTextContent("Ya casi es tuya.");
  });
});
