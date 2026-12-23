// REQ-F6-14 · TST-F6-194 · TASK-D3-30
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { PARTIDA, partidaDeCarga } from "../catalogo/partida";
import { estandarDeCarga } from "../domain/atributos";
import { cargaInicial } from "../domain/progresion/inicial";
import type { ContextoCarga } from "../domain/tipos";
import { ejercicioCarga } from "./ajustes";

const contexto = (p: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: {},
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: { repsMin: 6, repsMax: 10, creadaEn: 0 },
  ...p,
});

describe("la primera carga de máquinas, poleas y mancuernas (REQ-F6-14, PAR-59, D157)", () => {
  const primera = (id: string, c: Partial<ContextoCarga> = {}) => {
    const ficha = ejercicioPorId(id);
    if (ficha === undefined) throw new Error(`falta ${id}`);
    return cargaInicial(ejercicioCarga(ficha, null, estandarDeCarga(id)), contexto(c));
  };

  it("TST-F6-194 un hombre intermedio de 75 kg arranca con jalón 27,5, goblet 14 y press con mancuernas 12; avanzado, 37,5, 20 y 18", () => {
    const tresEj = ["EJ-047", "EJ-003", "EJ-026"];
    expect(tresEj.map((id) => (primera(id).carga ?? 0) / 100)).toEqual([27.5, 14, 12]);
    expect(tresEj.map((id) => (primera(id, { experiencia: "avanzado" }).carga ?? 0) / 100)).toEqual([37.5, 20, 18]);
    expect(primera("EJ-047").explicacion).toBe(
      "27,5 kg: primera vez en este ejercicio, sale de tu nivel y tu peso corporal (75 kg). Ajustala para terminar todas las series con RIR 3 o más.",
    );
  });

  it("TST-F6-194 principiante, modo prudente, zona declarada, sin peso corporal o un ejercicio sin punto de partida: la carga mínima", () => {
    for (const c of [{ experiencia: "principiante" }, { modoPrudente: true }, { pesoCorporal: null }])
      expect(primera("EJ-047", c).carga).toBe(250);
    expect(primera("EJ-007", { zonasDeclaradas: ["rodilla"] }).carga).toBe(200);
    expect(partidaDeCarga("EJ-208")).toBeNull();
    expect(primera("EJ-208").carga).toBe(250);
  });

  it("TST-F6-194 ningún ejercicio de la tabla tiene ya un estándar, todos llevan kg y ninguno arranca por encima de su ejercicio base", () => {
    for (const [id, fraccion] of Object.entries(PARTIDA)) {
      expect(typeof ejercicioPorId(id)?.paso, id).toBe("number");
      expect(estandarDeCarga(id), id).toBeNull();
      const patron = ejercicioPorId(id)?.patron;
      // Sentadilla y prensa 5, peso muerto 3, banca 1,75 y remo 1,5 × peso corporal son los estándares de PAR-25.
      const maximo =
        patron === "piernas" ? 5000 : patron === "bisagra de cadera" ? 3000 : patron === "empuje" ? 1750 : 1500;
      expect(fraccion, id).toBeLessThanOrEqual(maximo);
    }
  });
});
