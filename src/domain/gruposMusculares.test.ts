// REQ-F4-21 · REQ-F10-09 · TST-F4-058 · TST-F10-017 · TASK-F4-09
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { GRUPOS, grupoDeMusculo, gruposDeEjercicio, gruposDeId, musculoConocido } from "./gruposMusculares";

describe("grupos musculares de la biblioteca (DES-F4-07)", () => {
  it("TST-F4-058 cada músculo de toda la biblioteca tiene su grupo en la tabla fija, sin caer al valor por defecto", () => {
    const musculos = new Set(BIBLIOTECA.flatMap((e) => e.musculos));
    expect(musculos.size).toBeGreaterThan(0);
    for (const m of musculos) {
      expect(musculoConocido(m), `sin grupo: ${m}`).toBe(true);
      expect(GRUPOS).toContain(grupoDeMusculo(m));
    }
  });

  it("TST-F4-058 el grupo principal es el del primer músculo de la ficha y los demás son secundarios sin repetir", () => {
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza")) {
      const g = gruposDeEjercicio(e);
      expect(g.principal).toBe(grupoDeMusculo(e.musculos[0] ?? ""));
      expect(g.secundarios).not.toContain(g.principal);
      expect(new Set(g.secundarios).size).toBe(g.secundarios.length);
      expect(g.principal).not.toBe("Movilidad");
    }
  });

  it("TST-F4-058 los ejercicios de movilidad y de postura van a Movilidad, sin secundarios", () => {
    const noFuerza = BIBLIOTECA.filter((e) => e.tipo !== "fuerza");
    expect(noFuerza.length).toBeGreaterThan(0);
    for (const e of noFuerza) expect(gruposDeEjercicio(e)).toEqual({ principal: "Movilidad", secundarios: [] });
  });

  it("TST-F4-058 el press de banca es Pecho con Tríceps y Hombros de secundarios; un id propio no tiene grupos", () => {
    const banca = BIBLIOTECA.find((e) => e.nombre === "Press banca con barra");
    expect(banca).toBeDefined();
    if (banca === undefined) return;
    expect(gruposDeId(banca.id)).toEqual({ principal: "Pecho", secundarios: ["Tríceps", "Hombros"] });
    expect(gruposDeId("propio-1")).toBeNull();
  });

  it("TST-F10-017 un músculo desconocido cae en Movilidad y la búsqueda ignora mayúsculas y tildes", () => {
    expect(musculoConocido("músculo inventado")).toBe(false);
    expect(grupoDeMusculo("músculo inventado")).toBe("Movilidad");
    expect(grupoDeMusculo("PECHO")).toBe("Pecho");
    expect(grupoDeMusculo("biceps")).toBe("Bíceps");
  });
});
