// REQ-F10-01 · REQ-F10-02 · REQ-F10-03 · REQ-F10-04 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-004 · TST-F10-005 · TST-F10-006 · TST-F10-007 · TST-F10-008 · TASK-F10-01
import { describe, expect, it } from "vitest";
import { ZONAS_MOVILIDAD } from "./atributos";

const MEDICIONES_MOVILIDAD = ZONAS_MOVILIDAD.flatMap((z) => [`${z}_izquierdo`, `${z}_derecho`]);

import { LINEAS_RANGO, NOTA_1RM, serieAtributo, serieEjercicio, testsPorMes, xpPorSemana } from "./evolucion";
import { sumarDias } from "./tiempo";
import type { Pausa, Plan, PuntajeMedido, Serie, Sesion, TestFisico } from "./tipos";
import { centesimasALb } from "./unidades";

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const HOY = local(2026, 12, 2);

const puntaje = (dia: string, valor: number, atributo: PuntajeMedido["atributo"] = "movilidad"): PuntajeMedido => ({
  id: `${atributo}:${dia}`,
  atributo,
  diaLogico: dia,
  fecha: local(2026, 1, 1),
  puntaje: valor,
  datos: {},
});
const test = (id: string, fecha: number, zonas: Record<string, number>): TestFisico => ({
  id,
  tipo: "movilidad",
  fecha,
  valores: Object.fromEntries(MEDICIONES_MOVILIDAD.map((k) => [k, zonas[k.split("_")[0] as string] ?? 2])),
  completo: true,
  pesoCorporal: null,
});
const serie = (sesionId: string, dia: string, o: Partial<Serie> = {}): Serie => ({
  id: `${sesionId}:0:EJ-001:${o.id ?? 1}`,
  sesionId,
  ejercicioId: "EJ-001",
  diaLogico: dia,
  carga: 10_000,
  cargaIngresada: 100,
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

describe("evolución de un atributo (REQ-F10-01)", () => {
  it("TST-F10-001 4 tests en 4 meses dan 4 puntos en orden de fecha y las líneas de rango de PAR-21", () => {
    const filas = [
      puntaje("2026-11-02", 55),
      puntaje("2026-09-02", 45),
      puntaje("2026-12-01", 61),
      puntaje("2026-10-02", 50),
    ];
    const s = serieAtributo(filas, "movilidad", "6m", HOY);
    expect(s.puntos.map((p) => p.valor)).toEqual([45, 50, 55, 61]);
    expect(s.puntos.map((p) => p.fecha)).toEqual([...s.puntos.map((p) => p.fecha)].sort());
    expect(LINEAS_RANGO.map((l) => l.desde)).toEqual([20, 40, 60, 75, 90]);
    expect(s.rango).toBe("B");
  });

  it("TST-F10-001 el rango elegido recorta hacia atrás desde hoy y no mezcla atributos", () => {
    const filas = [puntaje("2026-03-01", 30), puntaje("2026-11-20", 50), puntaje("2026-11-20", 80, "fuerza")];
    expect(serieAtributo(filas, "movilidad", "3m", HOY).puntos).toHaveLength(1);
    expect(serieAtributo(filas, "movilidad", "todo", HOY).puntos).toHaveLength(2);
  });

  it("TST-F10-002 sin ninguna medida no hay puntos (la pantalla dice qué falta, no dibuja un gráfico vacío)", () => {
    const s = serieAtributo([], "postura", "1a", HOY);
    expect(s.puntos).toEqual([]);
    expect(s.rango).toBeNull();
  });
});

describe("historial del test por mes (REQ-F10-02)", () => {
  it("TST-F10-003 enero muestra cada zona con su diferencia contra diciembre", () => {
    const meses = testsPorMes([
      test("d", local(2026, 12, 10), { cadera: 2, hombros: 2 }),
      test("e", local(2027, 1, 10), { cadera: 3, hombros: 2 }),
    ]);
    const enero = meses.find((m) => m.mes === "2027-01");
    const cadera = enero?.zonas.find((z) => z.zona === "cadera");
    expect(cadera?.diferencia).toBe(25);
    expect(enero?.zonas.find((z) => z.zona === "hombros")?.diferencia).toBe(0);
    expect(meses[0]?.zonas.every((z) => z.diferencia === null)).toBe(true);
  });

  it("TST-F10-004 con dos tests en el mismo mes se queda el último", () => {
    const meses = testsPorMes([
      test("a", local(2026, 12, 3), { cadera: 1 }),
      test("b", local(2026, 12, 20), { cadera: 3 }),
    ]);
    expect(meses).toHaveLength(1);
    expect(meses[0]?.test.id).toBe("b");
  });
});

describe("carga por ejercicio (REQ-F10-03)", () => {
  it("TST-F10-005 10 sesiones de sentadilla en lb dan 10 puntos de 1RM estimado en lb", () => {
    const series = Array.from({ length: 10 }, (_v, i) => serie(`s${i}`, sumarDias("2026-10-01", i * 3)));
    const r = serieEjercicio(series, "EJ-001", "lb", "todo", HOY);
    expect(r.tipo).toBe("1rm");
    expect(r.puntos).toHaveLength(10);
    expect(r.unidad).toBe("lb");
    // 100 kg x 5 reps: 1RM = 100 x 35 / 30 = 116,66 kg = 257,2 lb: la etiqueta usa la unidad.
    expect(r.puntos[0]?.etiqueta).toContain("lb");
    expect(r.puntos[0]?.valor).toBe(centesimasALb(11_666));
  });

  it("TST-F10-005 toma el mejor 1RM de cada sesión y saca el calentamiento y las series marcadas para revisión", () => {
    const series = [
      serie("a", "2026-11-01", { id: "1" as never, reps: 5 }),
      serie("a", "2026-11-01", { id: "2" as never, reps: 8, carga: 12_000 }),
      serie("a", "2026-11-01", { id: "3" as never, reps: 5, carga: 90_000, calentamiento: true }),
      serie("a", "2026-11-01", { id: "4" as never, reps: 5, carga: 60_000 }),
    ];
    const r = serieEjercicio(series, "EJ-001", "kg", "todo", HOY);
    expect(r.puntos).toHaveLength(1);
    // 120 kg x 8 reps = 120 x 38 / 30 = 152 kg; la serie de 600 kg está fuera de rango y no entra.
    expect(r.puntos[0]?.valor).toBe(15_200);
  });

  it("TST-F10-006 un ejercicio solo con series de 12 reps muestra las reps máximas con la nota del 1RM", () => {
    const series = [serie("a", "2026-11-01", { reps: 12 }), serie("b", "2026-11-05", { reps: 14, id: "2" as never })];
    const r = serieEjercicio(series, "EJ-001", "kg", "todo", HOY);
    expect(r.tipo).toBe("reps");
    expect(r.puntos.map((p) => p.valor)).toEqual([12, 14]);
    expect(r.nota).toBe(NOTA_1RM);
  });

  it("TST-F10-005 los ejercicios por tiempo muestran el mejor tiempo de cada sesión", () => {
    const series = [
      serie("a", "2026-11-01", { reps: null, segundos: 40, carga: 0 }),
      serie("a", "2026-11-01", { reps: null, segundos: 55, carga: 0, id: "2" as never }),
    ];
    const r = serieEjercicio(series, "EJ-001", "kg", "todo", HOY);
    expect(r.tipo).toBe("segundos");
    expect(r.puntos.map((p) => p.valor)).toEqual([55]);
  });
});

describe("XP por semana (REQ-F10-04)", () => {
  const plan: Plan = { id: "p", desde: local(2026, 1, 1), versionRutinaId: "v", diasSemana: [1], movimientos: [] };
  const sesion = (id: string, dia: string): Sesion => ({
    id,
    tipo: "fuerza",
    diaLogico: dia,
    inicio: 1,
    fin: 2,
    creadaEn: 1,
    estado: "completa",
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  const hechos = (pausas: Pausa[] = []) => {
    const dias = Array.from({ length: 12 }, (_v, i) => sumarDias("2026-09-14", 7 * i));
    return {
      sesiones: dias.map((d, i) => sesion(`s${i}`, d)),
      series: dias.map((d, i) => serie(`s${i}`, d)),
      misiones: [],
      planes: [plan],
      pausas,
      maxAhora: 0,
    };
  };

  it("TST-F10-007 12 semanas con XP dan 12 barras con las semanas cumplidas marcadas", () => {
    const semanas = xpPorSemana(hechos(), "12s", HOY);
    expect(semanas).toHaveLength(12);
    expect(semanas.filter((s) => s.estado === "cumplida").length).toBeGreaterThan(0);
    expect(semanas.filter((s) => s.estado === "cumplida").every((s) => s.xp >= 100)).toBe(true);
    expect(semanas.some((s) => s.etiqueta.includes("cumplida"))).toBe(true);
  });

  it("TST-F10-008 una semana de pausa dice 'pausa' y no aparece como fallida", () => {
    const pausa: Pausa = {
      id: "x",
      semanaDesde: "2026-10-26",
      semanaHasta: "2026-10-26",
      motivo: "",
      terminoAntes: false,
    };
    const h = hechos([pausa]);
    h.sesiones.splice(6, 1);
    h.series.splice(6, 1);
    const s = xpPorSemana(h, "12s", HOY).find((x) => x.semana === "2026-10-26");
    expect(s?.estado).toBe("en pausa");
    expect(s?.etiqueta).toContain("pausa");
    expect(s?.estado).not.toBe("no cumplida");
  });
});
