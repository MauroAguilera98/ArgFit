// REQ-F10-03 · REQ-F7-06 · TST-F10-038 · TASK-F7-06 · DES-D4-10 · DES-D4-21
import { describe, expect, it } from "vitest";
import { ejerciciosConMarca, mejorUnoRm, seriesConMarca } from "./marcaNueva";
import type { Serie } from "./tipos";

let n = 0;
const serie = (o: Partial<Serie> = {}): Serie => {
  n++;
  return {
    id: `s${n}`,
    sesionId: "vieja",
    ejercicioId: "EJ-025",
    diaLogico: "2026-12-01",
    carga: 6000,
    cargaIngresada: 60,
    unidad: "kg",
    reps: 8,
    segundos: null,
    // Sin RIR anotado (cuenta 0, PAR-24, TASK-F7-06): los 1RM de estos ejemplos son los de una serie al fallo.
    rir: null,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: n,
    ...o,
  };
};

describe("marca nueva (DES-D4-10, DES-D4-21)", () => {
  it("el mejor 1RM previo deja afuera la sesión en curso, el calentamiento y las series que no cuentan", () => {
    const series = [
      serie({ carga: 6000, reps: 8 }), // 1RM 76 kg
      serie({ carga: 10000, reps: 8, calentamiento: true }),
      serie({ carga: 10000, reps: 12 }), // más de 10 reps: no se estima
      serie({ carga: 9000, reps: 8, sesionId: "hoy" }),
      serie({ carga: 9000, reps: 8, ejercicioId: "EJ-001" }),
    ];
    expect(mejorUnoRm(series, "EJ-025", "hoy")).toBe(7600);
    expect(mejorUnoRm(series, "EJ-025")).toBe(11400);
    expect(mejorUnoRm(series, "EJ-099")).toBeNull();
  });

  it("cada marca sube la vara; sin marca previa no hay ninguna", () => {
    const a = serie({ sesionId: "hoy", carga: 6500 }); // 82,33 kg
    const b = serie({ sesionId: "hoy", carga: 6500 }); // igual: no
    const c = serie({ sesionId: "hoy", carga: 7000 }); // 88,66 kg
    expect([...seriesConMarca([c, b, a], 7600)]).toEqual([a.id, c.id]);
    expect(seriesConMarca([a, b, c], null).size).toBe(0);
    expect(seriesConMarca([a], 9000).size).toBe(0);
  });

  it("lista los ejercicios de la sesión con al menos una marca, en el orden en que se hicieron", () => {
    const series = [
      serie({ ejercicioId: "EJ-025", carga: 6000 }),
      serie({ ejercicioId: "EJ-001", carga: 8000 }),
      serie({ ejercicioId: "EJ-002", carga: 4000 }),
      serie({ sesionId: "hoy", ejercicioId: "EJ-001", carga: 9000 }),
      serie({ sesionId: "hoy", ejercicioId: "EJ-025", carga: 5000 }),
      serie({ sesionId: "hoy", ejercicioId: "EJ-025", carga: 6250 }),
      serie({ sesionId: "hoy", ejercicioId: "EJ-003", carga: 9000 }), // primera vez: no es marca
    ];
    expect(ejerciciosConMarca(series, "hoy")).toEqual(["EJ-001", "EJ-025"]);
  });
});
