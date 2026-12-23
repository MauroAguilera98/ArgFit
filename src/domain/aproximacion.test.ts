// REQ-F5-23 · TST-F5-061 · TST-F5-063 · TST-F5-064 · TASK-F5-13 · DES-F5-05
import { describe, expect, it } from "vitest";
import {
  APROXIMACION_PRIMERA,
  APROXIMACION_SEGUNDA,
  ejerciciosConAproximacion,
  seriesDeAproximacion,
} from "./aproximacion";

describe("series de aproximación (PAR-75, DES-F5-05)", () => {
  it("TST-F5-061 las constantes son las de PAR-75: 8 reps con el 50 % y 4 reps con el 75 %", () => {
    expect(APROXIMACION_PRIMERA).toEqual({ porcentaje: 50, reps: 8 });
    expect(APROXIMACION_SEGUNDA).toEqual({ porcentaje: 75, reps: 4 });
  });

  it.each([
    // [caso, carga de trabajo, carga mínima, paso, esperado] — todo en centésimas de kg.
    [
      "TST-F5-061 60 kg, mínima 20, paso 2,5",
      6000,
      2000,
      250,
      [
        { reps: 8, carga: 3000 },
        { reps: 4, carga: 4500 },
      ],
    ],
    ["TST-F5-063 22,5 kg, mínima 20: las dos quedan bajo la mínima", 2250, 2000, 250, []],
    ["TST-F5-063 30 kg, mínima 20: queda solo la de 22,5", 3000, 2000, 250, [{ reps: 4, carga: 2250 }]],
    [
      "TST-F5-063 carga mínima 0",
      6000,
      0,
      250,
      [
        { reps: 8, carga: 3000 },
        { reps: 4, carga: 4500 },
      ],
    ],
    [
      "TST-F5-063 paso 1,25 redondea hacia abajo",
      5000,
      0,
      125,
      [
        { reps: 8, carga: 2500 },
        { reps: 4, carga: 3750 },
      ],
    ],
    [
      "TST-F5-063 paso 1,25 con mínima no múltiplo",
      4100,
      1000,
      125,
      [
        { reps: 8, carga: 2000 },
        { reps: 4, carga: 3000 },
      ],
    ],
    ["TST-F5-063 la segunda iguala a la primera y se descarta", 2500, 1000, 1000, [{ reps: 8, carga: 1000 }]],
    [
      "TST-F5-063 500 kg",
      50000,
      2000,
      250,
      [
        { reps: 8, carga: 25000 },
        { reps: 4, carga: 37500 },
      ],
    ],
    ["TST-F5-063 la carga de trabajo igual a la mínima no deja ninguna", 2000, 2000, 250, []],
    ["TST-F5-063 con mínima 0 y paso grande no propone una serie de 0 kg", 250, 0, 250, []],
    ["TST-F5-063 con mínima 0, 6 kg y paso 5 no queda ninguna", 600, 0, 500, []],
    ["TST-F5-063 con mínima 0, 10 kg y paso 5 no hay serie de 0 kg", 1000, 0, 500, [{ reps: 8, carga: 500 }]],
  ])("%s", (_caso, carga, minima, paso, esperado) => {
    const series = seriesDeAproximacion(carga, minima, paso);
    expect(series).toEqual(esperado);
    // Invariantes: cada carga está en la grilla del equipo, entre la mínima y la de trabajo, y sin repetidas.
    for (const s of series) {
      expect(Number.isInteger(s.carga)).toBe(true);
      expect((s.carga - minima) % paso).toBe(0);
      expect(s.carga).toBeGreaterThanOrEqual(minima);
      expect(s.carga).toBeLessThan(carga);
    }
    expect(new Set(series.map((s) => s.carga)).size).toBe(series.length);
  });

  it.each([
    ["carga no entera", 6000.5, 2000, 250],
    ["carga 0", 0, 0, 250],
    ["carga negativa", -6000, 0, 250],
    ["carga infinita", Number.POSITIVE_INFINITY, 0, 250],
    ["carga NaN", Number.NaN, 0, 250],
    ["mínima negativa", 6000, -250, 250],
    ["mínima no entera", 6000, 2000.5, 250],
    ["mínima NaN", 6000, Number.NaN, 250],
    ["paso 0", 6000, 2000, 0],
    ["paso negativo", 6000, 2000, -250],
    ["paso no entero", 6000, 2000, 2.5],
    ["paso infinito", 6000, 2000, Number.POSITIVE_INFINITY],
  ])("TST-F5-063 con %s devuelve la lista vacía", (_caso, carga, minima, paso) => {
    expect(seriesDeAproximacion(carga, minima, paso)).toEqual([]);
  });
});

describe("qué ejercicios llevan series de aproximación (DES-F5-05)", () => {
  it("TST-F5-064 marca solo el primer ejercicio con barra de cada patrón, en el orden de la sesión", () => {
    const filas = [
      { posicion: 0, patron: "empuje", modo: "reps" as const, equipo: "peso corporal" },
      { posicion: 1, patron: "empuje", modo: "kg" as const, equipo: "mancuernas" },
      { posicion: 2, patron: "empuje", modo: "kg" as const, equipo: "barra" },
      { posicion: 3, patron: "rodilla", modo: "kg" as const, equipo: "barra" },
      { posicion: 4, patron: "empuje", modo: "kg" as const, equipo: "barra" },
      { posicion: 5, patron: "core", modo: "segundos" as const, equipo: "peso corporal" },
      { posicion: 6, patron: "tirón", modo: "kg" as const, equipo: "polea" },
    ];
    expect([...ejerciciosConAproximacion(filas)].sort()).toEqual([2, 3]);
  });

  it("TST-F5-064 sin ejercicios con barra no marca ninguno", () => {
    expect(
      ejerciciosConAproximacion([{ posicion: 0, patron: "core", modo: "segundos", equipo: "peso corporal" }]).size,
    ).toBe(0);
    expect(ejerciciosConAproximacion([]).size).toBe(0);
  });
});
