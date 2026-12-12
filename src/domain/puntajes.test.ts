// REQ-F7-06 · REQ-F7-08 · REQ-F7-09 · REQ-F7-05 · TST-F7-015 · TST-F7-020 · TST-F7-025 · TST-F7-013 · TASK-D3-02
// TST-F7-048 · TST-F7-050 · TST-F7-051 · TASK-F7-05
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { rangoMostrado } from "./atributos";
import { cerrarSemanas, type HechosPuntajes, reconstruirPuntajes, reescribirDesde } from "./puntajes";
import { inicioDeDia } from "./semana";
import { diaLogico, sumarDias } from "./tiempo";
import type { Plan, PuntajeMedido, Serie, Sesion, TestFisico } from "./tipos";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime();
const AHORA = local(2026, 12, 2);

const serie = (id: string, ejercicioId: string, dia: string, cargaKg: number, reps: number): Serie => ({
  id: `${id}:0:${ejercicioId}:1`,
  sesionId: id,
  ejercicioId,
  diaLogico: dia,
  carga: cargaKg * 100,
  cargaIngresada: cargaKg,
  unidad: "kg",
  reps,
  segundos: null,
  // Sin RIR anotado (cuenta 0, PAR-24, TASK-F7-06): los 1RM de estos ejemplos son los de una serie al fallo.
  rir: null,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: inicioDeDia(dia) + 5 * 3_600_000,
});
const sesion = (id: string, dia: string): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: inicioDeDia(dia) + 4 * 3_600_000,
  fin: inicioDeDia(dia) + 6 * 3_600_000,
  creadaEn: inicioDeDia(dia) + 4 * 3_600_000,
  estado: "completa",
  versionRutinaId: "v1",
  diaDeRutina: 0,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});
const test = (
  id: string,
  tipo: string,
  dia: string,
  valores: Record<string, number>,
  parcial: Partial<TestFisico> = {},
): TestFisico => ({
  id,
  tipo,
  fecha: inicioDeDia(dia) + 3_600_000,
  valores,
  completo: true,
  pesoCorporal: null,
  ...parcial,
});
const plan: Plan = { id: "p", desde: local(2026, 1, 1), versionRutinaId: "v1", diasSemana: [1, 3, 5], movimientos: [] };
const zonas = (suma: number) => {
  // Reparte `suma` (0 a 20) entre las 5 zonas de 0 a 4.
  const v = [0, 0, 0, 0, 0];
  for (let i = 0; i < suma; i++) v[i % 5] = (v[i % 5] ?? 0) + 1;
  return { hombros: v[0] ?? 0, toracica: v[1] ?? 0, cadera: v[2] ?? 0, isquiotibiales: v[3] ?? 0, tobillos: v[4] ?? 0 };
};
const vacio: HechosPuntajes = {
  perfil: { sexo: "hombre" },
  tests: [],
  series: [],
  sesiones: [],
  planes: [plan],
  pausas: [],
  inicio: null,
};

describe("puntajes medidos por día (DES-D3-02)", () => {
  it("TST-F7-025 hay una fila por día con test, con el puntaje de ese día (el máximo si hay varios)", () => {
    const h: HechosPuntajes = {
      ...vacio,
      tests: [
        test("t1", "movilidad", "2026-10-05", zonas(8)),
        test("t2a", "movilidad", "2026-11-02", zonas(12)),
        test("t2b", "movilidad", "2026-11-02", zonas(9)),
      ],
    };
    const filas = reconstruirPuntajes("movilidad", "2026-01-01", h, AHORA);
    expect(filas.map((f) => [f.id, f.puntaje])).toEqual([
      ["movilidad:2026-10-05", 40],
      ["movilidad:2026-11-02", 60],
    ]);
  });

  it("TST-F7-025 corregir un 85 tipeado en vez de 60 corrige el rango (el rango mejor sale de las filas)", () => {
    const mal = [test("t1", "movilidad", "2026-11-02", zonas(17))];
    const bien = [test("t1", "movilidad", "2026-11-02", zonas(12))];
    const antes = reconstruirPuntajes("movilidad", "2026-11-02", { ...vacio, tests: mal }, AHORA);
    expect(rangoMostrado(antes, AHORA).valor.rango).toBe("A");
    const { poner, borrar } = reescribirDesde("movilidad", "2026-11-02", { ...vacio, tests: bien }, antes, AHORA);
    expect(borrar).toEqual([]);
    expect(rangoMostrado(poner, AHORA).valor.rango).toBe("B");
  });

  it("TST-F7-025 borrar el único test de un día borra su fila", () => {
    const t = test("t1", "movilidad", "2026-11-02", zonas(12));
    const existentes = reconstruirPuntajes("movilidad", "2026-01-01", { ...vacio, tests: [t] }, AHORA);
    const r = reescribirDesde("movilidad", "2026-11-02", vacio, existentes, AHORA);
    expect(r.poner).toEqual([]);
    expect(r.borrar).toEqual(["movilidad:2026-11-02"]);
  });

  it("TST-F7-025 solo se reescribe desde el día tocado: las filas anteriores no se tocan aunque cambie el perfil", () => {
    const h: HechosPuntajes = {
      ...vacio,
      tests: [test("peso", "movilidad", "2026-10-01", {}, { completo: false, pesoCorporal: 75 })],
      sesiones: [sesion("s1", "2026-10-05"), sesion("s2", "2026-11-02")],
      series: [serie("s1", "sentadilla", "2026-10-05", 80, 8), serie("s2", "press-banca", "2026-11-02", 60, 8)],
    };
    const existentes = reconstruirPuntajes("fuerza", "2026-01-01", h, AHORA);
    expect(existentes.map((f) => f.puntaje)).toEqual([54, 55]);
    const mujer = { ...h, perfil: { sexo: "mujer" } };
    const { poner } = reescribirDesde("fuerza", "2026-11-02", mujer, existentes, AHORA);
    expect(poner.every((f) => f.diaLogico >= "2026-11-02")).toBe(true);
    expect(existentes[0]?.puntaje).toBe(54); // la fila vieja no baja ni sube: es un hecho de ese día
  });

  it("TST-F7-015 borrar una serie vieja reescribe la fila de ese día y todas las posteriores (ventana de 8 semanas)", () => {
    const base: HechosPuntajes = {
      ...vacio,
      tests: [test("peso", "movilidad", "2026-10-01", {}, { completo: false, pesoCorporal: 75 })],
      sesiones: [sesion("s1", "2026-10-05"), sesion("s2", "2026-11-02")],
      series: [serie("s1", "sentadilla", "2026-10-05", 80, 8), serie("s2", "press-banca", "2026-11-02", 60, 8)],
    };
    const existentes = reconstruirPuntajes("fuerza", "2026-01-01", base, AHORA);
    const sinS1: HechosPuntajes = {
      ...base,
      sesiones: [sesion("s2", "2026-11-02")],
      series: base.series.filter((s) => s.sesionId === "s2"),
    };
    const r = reescribirDesde("fuerza", "2026-10-05", sinS1, existentes, AHORA);
    expect(r.borrar).toEqual(["fuerza:2026-10-05"]);
    expect(r.poner.map((f) => [f.id, f.puntaje])).toEqual([["fuerza:2026-11-02", 57]]);
  });

  it("TST-F7-048 las series de una sesión guardadas con el código (EJ-001, y EJ-044 con carga 0) escriben la fila de Fuerza de su día", () => {
    const h: HechosPuntajes = {
      ...vacio,
      tests: [test("peso", "movilidad", "2026-10-01", {}, { completo: false, pesoCorporal: 75 })],
      sesiones: [sesion("s1", "2026-10-05"), sesion("s2", "2026-11-02")],
      series: [serie("s1", "EJ-001", "2026-10-05", 80, 8), serie("s2", "EJ-044", "2026-11-02", 0, 8)],
    };
    const filas = reconstruirPuntajes("fuerza", "2026-01-01", h, AHORA);
    // 2026-10-05: sentadilla 54; 2026-11-02: sentadilla 54,04 y dominadas 70,37 → 62.
    expect(filas.map((f) => [f.id, f.puntaje])).toEqual([
      ["fuerza:2026-10-05", 54],
      ["fuerza:2026-11-02", 62],
    ]);
  });

  it("TST-F7-051 una sesión con solo ejercicios que no son base (EJ-003) no escribe fila de Fuerza", () => {
    const h: HechosPuntajes = {
      ...vacio,
      tests: [test("peso", "movilidad", "2026-10-01", {}, { completo: false, pesoCorporal: 75 })],
      sesiones: [sesion("s1", "2026-10-05")],
      series: [serie("s1", "EJ-003", "2026-10-05", 30, 8)],
    };
    expect(reconstruirPuntajes("fuerza", "2026-01-01", h, AHORA)).toEqual([]);
  });

  it("TST-F7-015 Fuerza sin peso corporal no genera filas", () => {
    const h: HechosPuntajes = {
      ...vacio,
      sesiones: [sesion("s1", "2026-10-05")],
      series: [serie("s1", "sentadilla", "2026-10-05", 80, 8)],
    };
    expect(reconstruirPuntajes("fuerza", "2026-01-01", h, AHORA)).toEqual([]);
  });

  it("TST-F7-015 no hay filas de días que todavía no pasaron (hora efectiva)", () => {
    const t = test("t1", "movilidad", "2026-12-20", zonas(12));
    expect(reconstruirPuntajes("movilidad", "2026-01-01", { ...vacio, tests: [t] }, AHORA)).toEqual([]);
  });
});

describe("cierre de semanas de Disciplina (PAR-29)", () => {
  function conSesiones(porSemana: Record<string, number>) {
    const sesiones: Sesion[] = [];
    const series: Serie[] = [];
    for (const [lunes, n] of Object.entries(porSemana)) {
      for (let k = 0; k < n; k++) {
        const dia = sumarDias(lunes, k);
        const id = `s-${lunes}-${k}`;
        sesiones.push(sesion(id, dia));
        series.push(serie(id, "sentadilla", dia, 80, 8));
      }
    }
    return { sesiones, series };
  }
  const inicio = inicioDeDia("2026-11-02");
  const hechosDe = (porSemana: Record<string, number>): HechosPuntajes => ({
    ...vacio,
    ...conSesiones(porSemana),
    inicio,
  });

  it("TST-F7-020 agrega una fila por semana cerrada con id disciplina:<lunes que la cierra> y el puntaje de ese cierre", () => {
    const h = hechosDe({ "2026-11-02": 3, "2026-11-09": 3, "2026-11-16": 2, "2026-11-23": 1 });
    const filas = cerrarSemanas(AHORA, h, []);
    expect(filas.map((f) => [f.id, f.puntaje])).toEqual([
      ["disciplina:2026-11-09", 100],
      ["disciplina:2026-11-16", 100],
      ["disciplina:2026-11-23", 88],
      ["disciplina:2026-11-30", 75],
    ]);
  });

  it("TST-F7-020 cerrar semanas es idempotente: con las filas ya guardadas no agrega nada", () => {
    const h = hechosDe({ "2026-11-02": 3, "2026-11-09": 3 });
    const filas = cerrarSemanas(AHORA, h, []);
    expect(cerrarSemanas(AHORA, h, filas)).toEqual([]);
    // Y agrega solo la que falta.
    expect(cerrarSemanas(AHORA, h, filas.slice(0, 2)).map((f) => f.id)).toEqual(filas.slice(2).map((f) => f.id));
  });

  it("TST-F7-020 una semana que todavía no cerró no tiene fila, y la semana del alta a mitad no cuenta", () => {
    const h = { ...hechosDe({ "2026-11-02": 3 }), inicio: local(2026, 11, 4) }; // alta un miércoles
    // El 29/11 a las 23:00 todavía no cerró la semana del 23/11 (cierra el 30/11 a las 04:00).
    expect(cerrarSemanas(local(2026, 11, 29, 23), h, []).map((f) => f.id)).toEqual([
      "disciplina:2026-11-16",
      "disciplina:2026-11-23",
    ]);
    // La semana del alta (2/11, cierra el 9/11) no tiene fila.
    expect(cerrarSemanas(local(2026, 11, 30, 5), h, []).map((f) => f.id)).not.toContain("disciplina:2026-11-09");
    expect(cerrarSemanas(local(2026, 11, 30, 5), h, []).map((f) => f.id)).toContain("disciplina:2026-11-30");
  });

  it("TST-F7-020 editar una sesión reescribe las filas de esa semana y las siguientes, y deja las anteriores", () => {
    const antes = hechosDe({ "2026-11-02": 3, "2026-11-09": 3, "2026-11-16": 1, "2026-11-23": 1 });
    const existentes = cerrarSemanas(AHORA, antes, []);
    const despues = hechosDe({ "2026-11-02": 3, "2026-11-09": 3, "2026-11-16": 3, "2026-11-23": 1 });
    const r = reescribirDesde("disciplina", "2026-11-23", despues, existentes, AHORA);
    expect(r.poner.map((f) => [f.id, f.puntaje])).toEqual([
      ["disciplina:2026-11-23", 100],
      ["disciplina:2026-11-30", 83],
    ]);
    expect(r.borrar).toEqual([]);
  });

  it("TST-F7-013 cargar las sesiones, los tests y las series en otro orden da las mismas filas", () => {
    const sem = fc.constantFrom("2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23");
    const spec = fc.record({
      sesiones: fc.array(
        fc.record({
          semana: sem,
          k: fc.nat(6),
          reps: fc.integer({ min: 1, max: 12 }),
          carga: fc.integer({ min: 20, max: 200 }),
        }),
        { maxLength: 14 },
      ),
      tests: fc.array(fc.record({ semana: sem, k: fc.nat(6), suma: fc.nat(20) }), { maxLength: 5 }),
      semilla: fc.nat(1000),
    });
    const hash = (id: string, k: number) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0) + k) % 1_000_003, 7);
    const barajar = <T extends { id: string }>(xs: readonly T[], k: number) =>
      [...xs].sort((a, b) => hash(a.id, k) - hash(b.id, k));
    const filasDe = (h: HechosPuntajes): PuntajeMedido[] =>
      (["fuerza", "movilidad", "disciplina"] as const).flatMap((a) =>
        a === "disciplina" ? cerrarSemanas(AHORA, h, []) : reconstruirPuntajes(a, "2026-01-01", h, AHORA),
      );
    fc.assert(
      fc.property(spec, (g) => {
        const sesiones: Sesion[] = [];
        const series: Serie[] = [];
        g.sesiones.forEach((x, i) => {
          const dia = sumarDias(x.semana, x.k);
          sesiones.push(sesion(`s${i}`, dia));
          series.push(serie(`s${i}`, i % 2 === 0 ? "sentadilla" : "press-banca", dia, x.carga, x.reps));
        });
        const tests = g.tests.map((t, i) => test(`t${i}`, "movilidad", sumarDias(t.semana, t.k), zonas(t.suma)));
        tests.push(test("peso", "fuerza", "2026-10-01", {}, { pesoCorporal: 75, completo: false }));
        const h: HechosPuntajes = { ...vacio, sesiones, series, tests, inicio: inicioDeDia("2026-10-26") };
        const otro: HechosPuntajes = {
          ...h,
          sesiones: barajar(sesiones, g.semilla),
          series: barajar(series, g.semilla + 1),
          tests: barajar(tests, g.semilla + 2),
        };
        expect(filasDe(otro)).toEqual(filasDe(h));
        expect(filasDe(h)).toEqual(filasDe(h));
        for (const f of filasDe(h)) {
          expect(f.puntaje).toBeGreaterThanOrEqual(0);
          expect(f.puntaje).toBeLessThanOrEqual(100);
          expect(f.diaLogico <= diaLogico(AHORA)).toBe(true);
        }
      }),
      { numRuns: 300, seed: 20261202 },
    );
  });
});
