// REQ-F2-04 · TST-F2-048 · TASK-F2-15
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { normalizar } from "./buscar";
import { MUSCULOS_SIN_PARTE, PARTE_POR_MUSCULO, PARTES, partesDeEjercicio } from "./partesDelCuerpo";

describe("partes del cuerpo (DES-F2-03)", () => {
  it("TST-F2-048 todo músculo y toda zona de movilidad del catálogo está en la tabla o en la lista sin parte", () => {
    const conocidos = new Set([...PARTE_POR_MUSCULO.keys(), ...MUSCULOS_SIN_PARTE.map(normalizar)]);
    const claves = BIBLIOTECA.flatMap((e) => (e.tipo === "movilidad" ? [...e.musculos, e.patron] : e.musculos));
    const faltan = [...new Set(claves.map(normalizar))].filter((c) => !conocidos.has(c));
    expect(faltan).toEqual([]);
  });

  it("TST-F2-048 son 16 partes y cada una tiene al menos un ejercicio", () => {
    expect(PARTES).toHaveLength(16);
    const usadas = new Set(BIBLIOTECA.flatMap(partesDeEjercicio));
    expect(PARTES.filter((p) => !usadas.has(p))).toEqual([]);
  });

  it("TST-F2-048 un ejercicio junta las partes de sus músculos sin repetir, y la movilidad suma la de su zona", () => {
    const fuerza = partesDeEjercicio({ tipo: "fuerza", patron: "empuje", musculos: ["pecho", "pectoral", "tríceps"] });
    expect(fuerza).toEqual(["pecho", "tríceps"]);
    const movilidad = partesDeEjercicio({ tipo: "movilidad", patron: "hombros", musculos: ["Dorsales"] });
    expect(movilidad.sort()).toEqual(["espalda", "hombros"]);
    expect(partesDeEjercicio({ tipo: "fuerza", patron: "core", musculos: ["corazón y pulmón"] })).toEqual([]);
  });
});
