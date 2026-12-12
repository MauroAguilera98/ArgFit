// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { GRUPOS_CUERPO, nivelesCuerpo, nivelesZonas } from "./evolucion";
import { grupoDeMusculo, grupoDeZona, ZONAS_ESPALDA, zonasDeEjercicio, zonasDeMusculo } from "./gruposMusculares";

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

  it("TST-F10-026 cada ejercicio de fuerza dice qué zonas de la figura trabaja, con la regla de los grupos", () => {
    // Remo con mancuerna: dorsales principal; espalda alta y bíceps acompañan.
    expect(zonasDeEjercicio(ficha("EJ-041"))).toEqual({
      principales: ["Dorsales"],
      secundarias: ["Trapecio medio", "Romboides", "Bíceps"],
    });
    expect(zonasDeEjercicio(ficha("EJ-044"))).toEqual({ principales: ["Dorsales"], secundarias: ["Bíceps"] });
    // Peso muerto: glúteos principal; isquiotibiales, lumbares y el trapecio superior acompañan.
    expect(zonasDeEjercicio(ficha("EJ-015"))).toEqual({
      principales: ["Glúteos"],
      secundarias: ["Isquiotibiales", "Lumbares", "Trapecio superior"],
    });
    expect(zonasDeEjercicio(ficha("EJ-051"))).toEqual({ principales: ["Trapecio superior"], secundarias: [] });
    // El deltoides por cabeza: el press de hombros es del anterior, con el lateral de acompañante; las elevaciones
    // laterales, del lateral.
    expect(zonasDeEjercicio(ficha("EJ-035"))).toEqual({
      principales: ["Hombros anteriores"],
      secundarias: ["Hombros laterales", "Tríceps", "Trapecio superior"],
    });
    expect(zonasDeEjercicio(ficha("EJ-037"))).toEqual({
      principales: ["Hombros laterales"],
      secundarias: ["Trapecio superior"],
    });
    // La apertura invertida en polea: trapecio medio principal; deltoides posterior y romboides acompañan.
    expect(zonasDeEjercicio(ficha("EJ-177"))).toEqual({
      principales: ["Trapecio medio"],
      secundarias: ["Hombros posteriores", "Romboides"],
    });
    expect(zonasDeEjercicio(ficha("EJ-216"))).toEqual({ principales: ["Romboides"], secundarias: ["Trapecio medio"] });
    // Leñador: oblicuos principal, abdominales acompaña; plancha: abdominales, y los hombros acompañan.
    expect(zonasDeEjercicio(ficha("EJ-077"))).toEqual({ principales: ["Oblicuos"], secundarias: ["Abdominales"] });
    // Flexor de cadera: la elevación de rodillas colgado lo suma como secundario; la elevación de rodilla con banda, como
    // principal. Sus estiramientos, como toda movilidad, no suman.
    expect(zonasDeEjercicio(ficha("EJ-076"))).toEqual({
      principales: ["Abdominales"],
      secundarias: ["Flexores de cadera"],
    });
    expect(zonasDeEjercicio(ficha("EJ-220"))).toEqual({ principales: ["Flexores de cadera"], secundarias: [] });
    expect(zonasDeEjercicio(ficha("EJ-087"))).toEqual({ principales: [], secundarias: [] });
    expect(zonasDeEjercicio(ficha("EJ-058"))).toEqual({
      principales: ["Abdominales"],
      secundarias: ["Hombros anteriores"],
    });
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

  it("TST-F10-026 los músculos propios que se separaron tienen al menos 4 ejercicios de fuerza que los trabajan como principal", () => {
    const separados = [
      "Trapecio superior",
      "Trapecio medio",
      "Romboides",
      "Infraespinoso y redondos",
      "Hombros anteriores",
      "Hombros laterales",
      "Hombros posteriores",
      "Tibial",
    ] as const;
    for (const zona of separados) {
      const propios = BIBLIOTECA.filter((e) => e.tipo === "fuerza" && zonasDeEjercicio(e).principales.includes(zona));
      expect(propios.length, zona).toBeGreaterThanOrEqual(4);
    }
  });

  it("TST-F10-026 cada músculo de fuerza del catálogo tiene su zona en la figura, del mismo grupo", () => {
    const musculos = new Set(BIBLIOTECA.filter((e) => e.tipo === "fuerza").flatMap((e) => e.musculos));
    for (const m of musculos) {
      if (grupoDeMusculo(m) === "Movilidad") continue;
      expect(zonasDeMusculo(m).length, m).toBeGreaterThan(0);
      for (const z of zonasDeMusculo(m)) expect(grupoDeZona(z), m).toBe(grupoDeMusculo(m));
    }
  });

  it("TST-F10-026 el músculo principal va de 2 a 3, el que solo acompaña en 1, y el antebrazo o el serrato con el suyo", () => {
    const grupos = [
      { grupo: "Espalda", series: 7 },
      { grupo: "Bíceps", series: 3 },
    ];
    const n = nivelesZonas(grupos, [
      { grupo: "Dorsales", series: 6, principal: 6 },
      { grupo: "Bíceps", series: 3, principal: 0 },
      { grupo: "Trapecio superior", series: 1, principal: 1 },
    ]);
    const pintadas = Object.entries(n).filter(([, nivel]) => nivel > 0);
    expect(Object.fromEntries(pintadas)).toEqual({
      "Trapecio superior": 2,
      Dorsales: 3,
      Serrato: 1,
      Bíceps: 1,
      Antebrazo: 1,
    });
    // Sin el detalle por zona, cada zona toma el nivel de su grupo; las que acompañan, hasta 1.
    const sinDetalle = Object.entries(nivelesZonas(grupos)).filter(([, nivel]) => nivel > 0);
    expect(Object.fromEntries(sinDetalle)).toEqual({
      "Trapecio superior": 3,
      "Trapecio medio": 3,
      Romboides: 3,
      "Infraespinoso y redondos": 3,
      Dorsales: 3,
      Serrato: 1,
      Lumbares: 3,
      Bíceps: 2,
      Antebrazo: 1,
    });
    expect(nivelesZonas([...grupos, { grupo: "Core", series: 3.5 }]).Oblicuos).toBe(2);
    expect(nivelesZonas([], [{ grupo: "Dorsales", series: Number.NaN, principal: 1 }]).Dorsales).toBe(0);
    expect(nivelesZonas([], [{ grupo: "Dorsales", series: Number.NaN, principal: 1 }]).Serrato).toBe(0);
  });
});
