// REQ-F4-21 · REQ-F4-22 · REQ-F10-09 · TST-F4-058 · TST-F4-066 · TST-F10-017 · TASK-F4-09 · TASK-F4-11 · REQ-F2-01 · TST-F2-099 · TST-F4-177 · TASK-F2-33
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import {
  GRUPOS,
  grupoDeMusculo,
  gruposDeEjercicio,
  gruposDeId,
  musculoConocido,
  parteDelCuerpo,
} from "./gruposMusculares";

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

  it("TST-F4-177 el tibial y los antebrazos tienen su grupo: no suman a pantorrillas ni a bíceps", () => {
    expect(gruposDeId("EJ-169")).toEqual({ principal: "Tibiales", secundarios: [] });
    expect(gruposDeId("EJ-078")).toEqual({ principal: "Antebrazos", secundarios: ["Core", "Espalda"] });
    expect(gruposDeId("EJ-191")).toEqual({ principal: "Antebrazos", secundarios: ["Bíceps"] });
    expect(gruposDeId("EJ-012")?.principal).toBe("Pantorrillas");
  });

  it("TST-F2-099 los presses de pecho y las flexiones trabajan el hombro anterior, y el remo con barra no trabaja los isquiotibiales", () => {
    const musculos = (id: string) => BIBLIOTECA.find((e) => e.id === id)?.musculos ?? [];
    for (const id of ["EJ-025", "EJ-026", "EJ-028", "EJ-029", "EJ-030", "EJ-031", "EJ-038"]) {
      expect(musculos(id)[0], id).toBe("pecho");
      expect(musculos(id), id).toContain("hombros anteriores");
    }
    expect(musculos("EJ-039")).toEqual(["dorsales", "espalda alta", "bíceps"]);
  });

  it("TST-F10-017 un músculo desconocido cae en Movilidad y la búsqueda ignora mayúsculas y tildes", () => {
    expect(musculoConocido("músculo inventado")).toBe(false);
    expect(grupoDeMusculo("músculo inventado")).toBe("Movilidad");
    expect(grupoDeMusculo("PECHO")).toBe("Pecho");
    expect(grupoDeMusculo("biceps")).toBe("Bíceps");
  });
});

describe("parte del cuerpo de movilidad y postura (DES-F4-07)", () => {
  it("TST-F4-066 ningún ejercicio de movilidad o de postura de la biblioteca queda sin parte del cuerpo y empieza con mayúscula", () => {
    const noFuerza = BIBLIOTECA.filter((e) => e.tipo !== "fuerza");
    expect(noFuerza.some((e) => e.tipo === "movilidad")).toBe(true);
    expect(noFuerza.some((e) => e.tipo === "postura")).toBe(true);
    for (const e of noFuerza) {
      const parte = parteDelCuerpo(e);
      expect(parte, `sin parte: ${e.id}`).not.toBeNull();
      expect(parte?.trim().length ?? 0, `vacía: ${e.id}`).toBeGreaterThan(0);
      expect(parte?.charAt(0)).toBe(parte?.charAt(0).toUpperCase());
    }
  });

  it("TST-F4-066 movilidad usa su zona, postura su primer músculo y fuerza no tiene parte del cuerpo", () => {
    const base = { patron: "cadera", musculos: ["espalda alta", "hombros"] };
    expect(parteDelCuerpo({ ...base, tipo: "movilidad" })).toBe("Cadera");
    expect(parteDelCuerpo({ ...base, tipo: "postura" })).toBe("Espalda alta");
    expect(parteDelCuerpo({ ...base, tipo: "fuerza" })).toBeNull();
  });
});
