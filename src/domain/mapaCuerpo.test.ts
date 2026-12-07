// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
import { describe, expect, it } from "vitest";
import { GRUPOS_CUERPO, nivelesCuerpo } from "./evolucion";

describe("nivelesCuerpo (DES-F10-05)", () => {
  it("TST-F10-026 el grupo con más series va al nivel 3 y los demás en proporción; sin series, 0", () => {
    const n = nivelesCuerpo([
      { grupo: "Pecho", series: 6 },
      { grupo: "Hombros", series: 3 },
      { grupo: "Tríceps", series: 3 },
    ]);
    expect(n.Pecho).toBe(3);
    expect(n.Hombros).toBe(2);
    expect(n.Tríceps).toBe(2);
    expect(n.Espalda).toBe(0);
    expect(Object.keys(n).sort()).toEqual([...GRUPOS_CUERPO].sort());
    expect(Object.values(n).filter((x) => x === 0)).toHaveLength(GRUPOS_CUERPO.length - 3);
  });

  it("TST-F10-026 media serie contra un máximo alto se pinta igual, en el nivel 1", () => {
    const n = nivelesCuerpo([
      { grupo: "Espalda", series: 12 },
      { grupo: "Bíceps", series: 0.5 },
      { grupo: "Core", series: 8 },
    ]);
    expect(n.Espalda).toBe(3);
    expect(n.Bíceps).toBe(1);
    expect(n.Core).toBe(2);
  });

  it("TST-F10-027 Movilidad y los ejercicios propios no se pintan ni mueven la escala", () => {
    const solo = nivelesCuerpo([
      { grupo: "Movilidad", series: 10 },
      { grupo: "Ejercicio propio", series: 5 },
    ]);
    expect(Object.values(solo).every((x) => x === 0)).toBe(true);
    expect("Movilidad" in solo).toBe(false);
    const mezcla = nivelesCuerpo([
      { grupo: "Movilidad", series: 30 },
      { grupo: "Glúteos", series: 2 },
    ]);
    expect(mezcla.Glúteos).toBe(3);
  });

  it("TST-F10-027 sin datos, o con números raros, todo queda en 0 y nunca pasa de 3", () => {
    expect(Object.values(nivelesCuerpo([])).every((x) => x === 0)).toBe(true);
    const raro = nivelesCuerpo([
      { grupo: "Pecho", series: -4 },
      { grupo: "Core", series: 1 },
    ]);
    expect(raro.Pecho).toBe(0);
    expect(raro.Core).toBe(3);
    const noFinito = nivelesCuerpo([
      { grupo: "Pecho", series: Number.NaN },
      { grupo: "Espalda", series: Number.POSITIVE_INFINITY },
      { grupo: "Core", series: 2 },
    ]);
    expect(noFinito.Pecho).toBe(0);
    expect(noFinito.Espalda).toBe(0);
    expect(noFinito.Core).toBe(3);
  });
});
