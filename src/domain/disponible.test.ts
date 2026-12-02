// REQ-F2-02 · REQ-F2-03 · TST-F2-003 · TST-F2-004 · TASK-F2-02
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { alternativaPara, disponible } from "./disponible";
import type { Ejercicio, Perfil } from "./tipos";

type P = Pick<Perfil, "lugar" | "equipo">;
const casaMancuernasBandas: P = { lugar: "casa", equipo: ["mancuernas", "bandas"] };
const EQUIPO_CASA = new Set(["mancuernas", "bandas", "peso corporal"]);

const ej = (id: string): Ejercicio => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("disponible (DES-F2-02)", () => {
  it("TST-F2-003 en casa con mancuernas y bandas, las alternativas del patrón tirón usan mancuernas, bandas o peso corporal", () => {
    const tirones = BIBLIOTECA.filter((e) => e.patron === "tirón" && disponible(e, casaMancuernasBandas));
    expect(tirones.length).toBeGreaterThan(0);
    for (const e of tirones) expect(EQUIPO_CASA.has(e.equipo)).toBe(true);
    // Las alternativas que propone la app para un tirón de gimnasio también lo cumplen.
    const alt = alternativaPara(ej("EJ-039"), ["lumbar"], casaMancuernasBandas, []);
    expect(alt).not.toBeNull();
    expect(alt === null || EQUIPO_CASA.has(alt.equipo)).toBe(true);
  });

  it("TST-F2-004 en casa con mancuernas y bandas no aparece barra, máquina, polea ni barra de dominadas", () => {
    const disponibles = BIBLIOTECA.filter((e) => disponible(e, casaMancuernasBandas));
    expect(disponibles.length).toBeGreaterThan(0);
    for (const e of disponibles) {
      expect(["barra", "máquina", "polea", "barra de dominadas"]).not.toContain(e.equipo);
      expect(e.lugar).toBe("gimnasio y casa");
    }
  });

  it("TST-F2-004 el peso corporal está siempre disponible, en casa sin equipo y en el gimnasio", () => {
    for (const lugar of ["casa", "gimnasio"]) {
      expect(disponible({ lugar: "gimnasio y casa", equipo: "peso corporal" }, { lugar, equipo: [] })).toBe(true);
    }
  });

  it("TST-F2-003 un ejercicio de gimnasio no está disponible en casa aunque el equipo coincida; el de la barra de dominadas sí con ella", () => {
    expect(disponible({ lugar: "gimnasio", equipo: "mancuernas" }, { lugar: "casa", equipo: ["mancuernas"] })).toBe(
      false,
    );
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(true);
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["bandas"] })).toBe(false);
  });

  it("TST-F2-004 la alternativa respeta el equipo de casa y no propone un bloqueado ni uno de carga alta para la zona", () => {
    const base = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, []);
    expect(base).not.toBeNull();
    const otra = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, base === null ? [] : [base.id]);
    expect(otra?.id).not.toBe(base?.id);
    for (const a of [base, otra]) {
      expect(a?.cargaAltaPara ?? []).not.toContain("hombro");
      expect(a === null || disponible(a, casaMancuernasBandas)).toBe(true);
    }
  });
});
