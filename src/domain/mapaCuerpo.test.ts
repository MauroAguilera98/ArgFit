// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { GRUPOS_CUERPO, nivelesCuerpo, nivelesZonas } from "./evolucion";
import { ZONAS_ESPALDA, zonasDeEjercicio } from "./gruposMusculares";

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

describe("la espalda y el core divididos en zonas (DES-F10-05, pedidos de Mauro)", () => {
  const ficha = (id: string) => {
    const e = BIBLIOTECA.find((x) => x.id === id);
    if (e === undefined) throw new Error(id);
    return e;
  };

  it("TST-F10-026 cada ejercicio de fuerza dice qué zonas de la espalda trabaja, con la regla de los grupos", () => {
    // Remo con mancuerna: dorsales principal, espalda alta acompaña.
    expect(zonasDeEjercicio(ficha("EJ-041"))).toEqual({
      principales: ["Dorsales"],
      secundarias: ["Espalda alta"],
    });
    expect(zonasDeEjercicio(ficha("EJ-044"))).toEqual({ principales: ["Dorsales"], secundarias: [] });
    expect(zonasDeEjercicio(ficha("EJ-015"))).toEqual({ principales: [], secundarias: ["Lumbares"] });
    expect(zonasDeEjercicio(ficha("EJ-051"))).toEqual({ principales: ["Trapecio"], secundarias: [] });
    // Leñador: oblicuos principal, abdominales acompaña; plancha: abdominales.
    expect(zonasDeEjercicio(ficha("EJ-077"))).toEqual({ principales: ["Oblicuos"], secundarias: ["Abdominales"] });
    expect(zonasDeEjercicio(ficha("EJ-058"))).toEqual({ principales: ["Abdominales"], secundarias: [] });
    // Sin precisar, la espalda entera; movilidad y postura no suman.
    expect(zonasDeEjercicio({ tipo: "fuerza", musculos: ["espalda"] }).principales).toEqual([...ZONAS_ESPALDA]);
    expect(zonasDeEjercicio({ tipo: "postura", musculos: ["espalda alta"] })).toEqual({
      principales: [],
      secundarias: [],
    });
  });

  it("TST-F10-026 ningún ejercicio de fuerza del catálogo con espalda queda sin zona precisa", () => {
    const sinPrecisar = BIBLIOTECA.filter((e) => e.tipo === "fuerza" && e.musculos.includes("espalda"));
    expect(sinPrecisar.map((e) => e.id)).toEqual([]);
  });

  it("TST-F10-026 el nivel de cada zona usa la escala de los grupos y, sin detalle, la de su grupo", () => {
    const grupos = [
      { grupo: "Espalda", series: 6 },
      { grupo: "Bíceps", series: 3 },
    ];
    const n = nivelesZonas(grupos, [
      { grupo: "Dorsales", series: 6 },
      { grupo: "Espalda alta", series: 2 },
    ]);
    expect(n).toEqual({ Trapecio: 0, "Espalda alta": 1, Dorsales: 3, Lumbares: 0, Abdominales: 0, Oblicuos: 0 });
    expect(nivelesZonas(grupos)).toEqual({
      Trapecio: 3,
      "Espalda alta": 3,
      Dorsales: 3,
      Lumbares: 3,
      Abdominales: 0,
      Oblicuos: 0,
    });
    expect(nivelesZonas([...grupos, { grupo: "Core", series: 3 }]).Oblicuos).toBe(2);
    expect(nivelesZonas([], [{ grupo: "Dorsales", series: Number.NaN }]).Dorsales).toBe(0);
  });
});
