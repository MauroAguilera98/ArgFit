// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { constancia } from "../../domain/evolucion";
import type { Sesion } from "../../domain/tipos";
import { Constancia } from "./Constancia";

afterEach(cleanup);

const VIERNES = new Date(2026, 11, 4, 12).getTime();
const sesion = (id: string, dia: string, tipo: Sesion["tipo"] = "fuerza"): Sesion => ({
  id,
  tipo,
  diaLogico: dia,
  inicio: 1,
  fin: 2,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});

describe("mapa de constancia (REQ-F10-11, DES-F10-04)", () => {
  it("TST-F10-024 12 columnas por 7 filas, los días pintados por tipo, hoy marcado y el total en texto", () => {
    const datos = constancia(
      [
        sesion("a", "2026-11-30"),
        sesion("b", "2026-12-02"),
        sesion("c", "2026-12-04"),
        sesion("m", "2026-11-24", "movilidad"),
      ],
      VIERNES,
    );
    const { container } = render(<Constancia datos={datos} />);
    const dias = [...container.querySelectorAll(".constancia-dia")];
    expect(dias).toHaveLength(84);
    expect(new Set(dias.map((d) => d.getAttribute("x"))).size).toBe(12);
    expect(new Set(dias.map((d) => d.getAttribute("y"))).size).toBe(7);
    const tipoDe = (dia: string) => container.querySelector(`[data-dia="${dia}"]`)?.getAttribute("data-tipo");
    expect(tipoDe("2026-11-30")).toBe("fuerza");
    expect(tipoDe("2026-11-24")).toBe("movilidad");
    expect(tipoDe("2026-12-01")).toBe("vacio");
    expect(dias.filter((d) => d.getAttribute("data-tipo") === "fuerza")).toHaveLength(3);
    expect(dias.filter((d) => d.getAttribute("data-hoy") === "si").map((d) => d.getAttribute("data-dia"))).toEqual([
      "2026-12-04",
    ]);
    expect(screen.getByRole("heading", { name: "Tu constancia" })).toBeInTheDocument();
    expect(container.querySelector(".constancia-total")).toHaveTextContent(
      "4 días entrenados en las últimas 12 semanas",
    );
    expect(
      screen.getByRole("img", { name: "Mapa de constancia: 4 días entrenados en las últimas 12 semanas" }),
    ).toBeInTheDocument();
    // El lector de pantalla oye cada semana con sesiones, y la leyenda dice qué es cada color.
    expect(screen.getByText("Semana del 30 nov: 3 días de fuerza")).toBeInTheDocument();
    expect(screen.getByText("Semana del 23 nov: 1 día de movilidad")).toBeInTheDocument();
    expect(container.querySelector(".constancia-leyenda")).toHaveTextContent("fuerzamovilidad o posturahoy");
  });

  it("TST-F10-025 los días que no llegaron van como futuro y con un solo día lo dice en singular", () => {
    const { container } = render(<Constancia datos={constancia([sesion("a", "2026-12-02")], VIERNES)} />);
    const futuros = [...container.querySelectorAll('[data-tipo="futuro"]')].map((d) => d.getAttribute("data-dia"));
    expect(futuros).toEqual(["2026-12-05", "2026-12-06"]);
    expect(container.querySelector(".constancia-total")).toHaveTextContent("1 día entrenado en las últimas 12 semanas");
  });
});
