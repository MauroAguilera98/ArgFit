// REQ-F11-01 · REQ-F11-02 · REQ-F11-03 · REQ-F11-04 · TST-F11-001 · TST-F11-002 · TST-F11-003 · TST-F11-004 · TST-F11-005 · TST-F11-006 · TST-F11-007 · TST-F11-008 · TASK-F11-01
import { describe, expect, it } from "vitest";
import { ZONAS_MOVILIDAD } from "./atributos";

const MEDICIONES_MOVILIDAD = ZONAS_MOVILIDAD.flatMap((z) => [`${z}_izquierdo`, `${z}_derecho`]);

import { filasDeLogros, type HechosLogros, LOGROS, logros, logrosSinAvisar } from "./logros";
import { sumarDias } from "./tiempo";
import type { Plan, Serie, Sesion, TestFisico } from "./tipos";

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const AHORA = local(2027, 3, 1);
const plan: Plan = { id: "p", desde: local(2026, 1, 1), versionRutinaId: "v", diasSemana: [1], movimientos: [] };

const sesion = (id: string, dia: string, o: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: local(2026, 1, 1),
  fin: local(2026, 1, 1) + 1,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serie = (sesionId: string, dia: string, o: Partial<Serie> = {}): Serie => ({
  id: `${sesionId}:0:EJ-001:1`,
  sesionId,
  ejercicioId: "EJ-001",
  diaLogico: dia,
  carga: 5000,
  cargaIngresada: 50,
  unidad: "kg",
  reps: 5,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 1,
  ...o,
});
/** n lunes seguidos desde el 4 de enero de 2027 hacia atrás... de 2026-12-07 en adelante, una sesión por semana. */
const semanasConSesion = (n: number): HechosLogros => {
  const dias = Array.from({ length: n }, (_v, i) => sumarDias("2026-10-05", 7 * i));
  return {
    sesiones: dias.map((d, i) => sesion(`s${i}`, d)),
    series: dias.map((d, i) => serie(`s${i}`, d)),
    misiones: [],
    planes: [plan],
    pausas: [],
    maxAhora: 0,
    tests: [],
    puntajes: [],
  };
};
const test = (id: string, fecha: number, cadera: number): TestFisico => ({
  id,
  tipo: "movilidad",
  fecha,
  valores: Object.fromEntries(MEDICIONES_MOVILIDAD.map((k) => [k, k.startsWith("cadera") ? cadera : 2])),
  completo: true,
  pesoCorporal: null,
});
const ids = (h: HechosLogros) => logros(h, AHORA).map((l) => l.id);

describe("ganar un logro (REQ-F11-01)", () => {
  it("TST-F11-001 la décima sesión da '10 sesiones' con la fecha de esa sesión", () => {
    expect(ids(semanasConSesion(9))).not.toContain("sesiones-10");
    const l = logros(semanasConSesion(10), AHORA).find((x) => x.id === "sesiones-10");
    expect(l?.fecha).toBe(sumarDias("2026-10-05", 63));
  });

  it("TST-F11-002 la undécima no otorga otra vez '10 sesiones' y los avisados no se repiten", () => {
    const ganados = logros(semanasConSesion(11), AHORA);
    expect(ganados.filter((l) => l.id === "sesiones-10")).toHaveLength(1);
    expect(logrosSinAvisar(ganados, ["sesiones-1", "sesiones-10"]).includes("sesiones-10")).toBe(false);
  });

  it("TST-F11-001 primer test, mejora de movilidad y nivel salen de sus hechos", () => {
    const h = {
      ...semanasConSesion(1),
      tests: [test("a", local(2026, 11, 1), 1), test("b", local(2026, 12, 1), 3)],
    };
    expect(ids(h)).toEqual(expect.arrayContaining(["test-1", "movilidad-mejora"]));
    expect(ids({ ...h, tests: [test("a", local(2026, 11, 1), 3), test("b", local(2026, 12, 1), 3)] })).not.toContain(
      "movilidad-mejora",
    );
  });
});

describe("recalcular y faltar (REQ-F11-02)", () => {
  it("TST-F11-003 recalcular desde cero da los mismos logros con las mismas fechas, en cualquier orden de carga", () => {
    const h = semanasConSesion(30);
    const al_reves: HechosLogros = { ...h, sesiones: [...h.sesiones].reverse(), series: [...h.series].reverse() };
    expect(logros(al_reves, AHORA)).toEqual(logros(h, AHORA));
    expect(logros(h, AHORA)).toEqual(logros(h, AHORA));
  });

  it("TST-F11-004 la racha de 4 semanas sigue ganada cuando la racha se corta", () => {
    const h = semanasConSesion(4);
    expect(ids(h)).toContain("racha-4");
    // Meses sin entrenar después: la racha actual es 0 y el logro sigue.
    expect(logros(h, local(2027, 9, 1)).map((l) => l.id)).toContain("racha-4");
  });

  it("TST-F11-004 borrar el registro que lo daba sí lo quita", () => {
    const h = semanasConSesion(4);
    const sin = { ...h, sesiones: h.sesiones.slice(1), series: h.series.slice(1) };
    expect(ids(sin)).not.toContain("racha-4");
  });
});

describe("logros sin riesgo (REQ-F11-03)", () => {
  it("TST-F11-005 ninguna condición lee carga, dolor ni sesiones de más", () => {
    const lecturas = new Set(LOGROS.map((l) => l.lee));
    for (const l of lecturas) expect(l).not.toMatch(/carga|dolor|extra/);
    const h = semanasConSesion(12);
    const pesadas: HechosLogros = { ...h, series: h.series.map((s) => ({ ...s, carga: s.carga * 3 })) };
    expect(logros(pesadas, AHORA)).toEqual(logros(h, AHORA));
  });

  it("TST-F11-006 dos sesiones el mismo día cuentan como una sola para '10 sesiones'", () => {
    const h = semanasConSesion(9);
    const extra = {
      ...h,
      sesiones: [...h.sesiones, sesion("x", "2026-10-05")],
      series: [...h.series, serie("x", "2026-10-05")],
    };
    expect(ids(extra)).not.toContain("sesiones-10");
  });
});

describe("ver logros (REQ-F11-04)", () => {
  it("TST-F11-007 los ganados llevan fecha y los que faltan, su condición con el avance", () => {
    const filas = filasDeLogros(semanasConSesion(3), AHORA);
    expect(filas.filter((f) => f.fecha !== null).map((f) => f.id)).toContain("sesiones-1");
    const diez = filas.find((f) => f.id === "sesiones-10");
    expect(diez?.fecha).toBeNull();
    expect(diez?.progreso).toEqual({ actual: 3, meta: 10 });
    expect(diez?.condicion.length).toBeGreaterThan(0);
  });

  it("TST-F11-008 sin ningún logro se ve la lista completa con condiciones y sin ganados", () => {
    const vacio: HechosLogros = { ...semanasConSesion(0), sesiones: [], series: [] };
    const filas = filasDeLogros(vacio, AHORA);
    expect(filas.length).toBeGreaterThanOrEqual(LOGROS.length);
    expect(filas.every((f) => f.fecha === null && f.condicion.length > 0)).toBe(true);
  });
});
