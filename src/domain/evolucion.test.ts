// REQ-F10-01 · TST-F10-052 · TASK-D3-27
// REQ-F10-03 · TST-F10-005 · TST-F10-006 · TASK-F10-11 · DES-F10-01
// REQ-F10-03 · REQ-F7-06 · TST-F10-038 · TST-F10-039 · TASK-F7-06 · DES-D3-02
// REQ-F7-14 · TST-F7-036 · TASK-F7-02
// REQ-F10-09 · TST-F10-021 · TST-F10-022 · TST-F10-023 · TASK-F10-04
// REQ-F10-10 · TST-F10-019 · TST-F10-020 · TASK-F10-09
// REQ-F10-07 · REQ-F10-08 · REQ-F10-09 · REQ-F10-10 · TST-F10-013 · TST-F10-014 · TST-F10-015 · TST-F10-016 · TST-F10-017 · TST-F10-018 · TST-F10-019 · TST-F10-020 · TASK-F10-03
// REQ-F10-01 · REQ-F10-02 · REQ-F10-03 · REQ-F10-04 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-004 · TST-F10-005 · TST-F10-006 · TST-F10-007 · TST-F10-008 · TASK-F10-01
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { ZONAS_MOVILIDAD } from "./atributos";

const MEDICIONES_MOVILIDAD = ZONAS_MOVILIDAD.flatMap((z) => [`${z}_izquierdo`, `${z}_derecho`]);

import {
  lineasRangoDe,
  NOTA_1RM,
  periodo,
  resumenCarga,
  resumenPeriodo,
  serieAtributo,
  serieEjercicio,
  seriesPorGrupo,
  seriesPorMusculo,
  seriesPorZona,
  sesionesDelDia,
  testsPorMes,
  todosLosMusculos,
  unoRmEstimado,
  xpPorSemana,
} from "./evolucion";
import { ZONAS_CUERPO } from "./gruposMusculares";
import { diaLogico, diasEntre, sumarDias } from "./tiempo";
import type { Pausa, Plan, PuntajeMedido, Serie, Sesion, TestFisico, VersionRutina } from "./tipos";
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
  // Sin RIR anotado (cuenta 0, PAR-24): los 1RM de estos ejemplos son los de una serie al fallo. TST-F10-038 y 039 lo anotan.
  rir: null,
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
    expect(s.lineas.map((l) => l.desde)).toEqual([20, 40, 60, 75, 90]);
    expect(s.rango).toBe("B");
  });

  it("TST-F10-052 con dos tests el mismo día el punto y el rango son los del último, como en el personaje, y no el más alto", () => {
    const t = (id: string, hora: number, suma: number): TestFisico => ({
      id,
      tipo: "movilidad",
      fecha: new Date(2026, 10, 20, hora).getTime(),
      valores: { hombros: suma, toracica: suma, cadera: suma, isquiotibiales: suma, tobillos: suma },
      completo: true,
      pesoCorporal: null,
    });
    const filas = [puntaje("2026-11-02", 55), puntaje("2026-11-20", 100)];
    const tests = [t("manana", 9, 4), t("tarde", 18, 2)];
    const s = serieAtributo(filas, "movilidad", "3m", HOY, tests);
    expect(s.puntos.map((p) => p.valor)).toEqual([55, 50]);
    expect(s.puntos[1]?.etiqueta).toBe("2026-11-20: 50");
    expect(s.rango).toBe("C");
    // Con un solo test ese día manda la fila guardada.
    expect(serieAtributo(filas, "movilidad", "3m", HOY, tests.slice(0, 1)).puntos[1]?.valor).toBe(100);
  });

  it("TST-F10-001 el rango elegido recorta hacia atrás desde hoy y no mezcla atributos", () => {
    const filas = [puntaje("2026-03-01", 30), puntaje("2026-11-20", 50), puntaje("2026-11-20", 80, "fuerza")];
    expect(serieAtributo(filas, "movilidad", "3m", HOY).puntos).toHaveLength(1);
    expect(serieAtributo(filas, "movilidad", "todo", HOY).puntos).toHaveLength(2);
  });

  it("TST-F7-036 las líneas de rango de Fuerza son las de PAR-74 y las de los demás atributos las de PAR-21", () => {
    expect(lineasRangoDe("fuerza").map((l) => [l.rango, l.desde])).toEqual([
      ["D", 37],
      ["C", 50],
      ["B", 65],
      ["A", 82],
      ["S", 100],
    ]);
    expect(lineasRangoDe("postura").map((l) => l.desde)).toEqual([20, 40, 60, 75, 90]);
    const s = serieAtributo([puntaje("2026-12-01", 90, "fuerza")], "fuerza", "3m", HOY);
    expect(s.lineas).toEqual(lineasRangoDe("fuerza"));
    expect(s.rango).toBe("A");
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

  it("TST-F10-038 una serie de 100 kg × 5 con RIR 3 da un punto de 126,66 kg, lo mismo que 100 kg × 8 al fallo", () => {
    const conRir = serieEjercicio([serie("a", "2026-11-01", { rir: 3 })], "EJ-001", "kg", "todo", HOY);
    expect(conRir.tipo).toBe("1rm");
    expect(conRir.puntos.map((p) => p.valor)).toEqual([12_666]);
    expect(conRir.puntos[0]?.etiqueta).toBe("2026-11-01: 126,66 kg");
    const alFallo = serieEjercicio([serie("a", "2026-11-01", { reps: 8, rir: 0 })], "EJ-001", "kg", "todo", HOY);
    expect(alFallo.puntos.map((p) => p.valor)).toEqual([12_666]);
    // En lb, la misma cuenta pasada a libras.
    const lb = serieEjercicio([serie("a", "2026-11-01", { rir: 3 })], "EJ-001", "lb", "todo", HOY);
    expect(lb.puntos[0]?.valor).toBe(centesimasALb(12_666));
    // La planilla y la marca nueva usan la misma función.
    expect(unoRmEstimado({ carga: 10_000, reps: 5, rir: 3 }, "kg")).toBe(12_666);
    expect(unoRmEstimado({ carga: 10_000, reps: 5, rir: null }, "kg")).toBe(11_666);
  });

  it("TST-F10-039 con todas las series de 10 reps y RIR 2 (12 efectivas) no hay peso estimado: se ven las reps con la nota", () => {
    const series = [
      serie("a", "2026-11-01", { reps: 10, rir: 2 }),
      serie("b", "2026-11-05", { reps: 10, rir: 2, id: "2" as never }),
    ];
    const r = serieEjercicio(series, "EJ-001", "kg", "todo", HOY);
    expect(r.tipo).toBe("reps");
    expect(r.puntos.map((p) => p.valor)).toEqual([10, 10]);
    expect(r.nota).toBe(NOTA_1RM);
    expect(NOTA_1RM).toMatch(/reserva/);
    expect(unoRmEstimado({ carga: 10_000, reps: 10, rir: 2 }, "kg")).toBeNull();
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

describe("texto de la carga por ejercicio (REQ-F10-03, DES-F10-01)", () => {
  const punto = (valor: number, n: number) => ({ fecha: sumarDias("2026-11-01", n), valor, etiqueta: "" });
  const sr = (tipo: "1rm" | "reps" | "segundos", unidad: "kg" | "lb", valores: number[]) => ({
    tipo,
    unidad,
    puntos: valores.map(punto),
    nota: null,
  });

  it("TST-F10-005 con varias sesiones dice el progreso y la mejor marca, que no es la última", () => {
    const t = resumenCarga(sr("1rm", "kg", [8_000, 9_500, 9_250]));
    expect(t).toBe("De 80 a 92,5 kg en 3 sesiones. Mejor marca: 95 kg.");
  });

  it("TST-F10-005 en lb usa la unidad del gráfico", () => {
    expect(resumenCarga(sr("1rm", "lb", [17_600, 20_300]))).toBe("De 176 a 203 lb en 2 sesiones. Mejor marca: 203 lb.");
  });

  it("TST-F10-005 con una sola sesión dice el valor sin progreso", () => {
    expect(resumenCarga(sr("1rm", "kg", [8_000]))).toBe("1 sesión: 80 kg.");
  });

  it("TST-F10-006 con repeticiones máximas lo dice en repeticiones", () => {
    expect(resumenCarga(sr("reps", "kg", [8, 12, 10]))).toBe(
      "De 8 a 10 repeticiones en 3 sesiones. Mejor marca: 12 repeticiones.",
    );
    expect(resumenCarga(sr("reps", "kg", [1]))).toBe("1 sesión: 1 repetición.");
  });

  it("TST-F10-005 con tiempos lo dice en segundos", () => {
    expect(resumenCarga(sr("segundos", "kg", [30, 45, 40, 45]))).toBe("De 30 a 45 s en 4 sesiones. Mejor marca: 45 s.");
  });

  it("TST-F10-005 sin puntos devuelve vacío y nunca repite la medida del título", () => {
    expect(resumenCarga(sr("1rm", "kg", []))).toBe("");
    expect(resumenCarga(sr("1rm", "kg", [8_000, 9_000]))).not.toMatch(/1rm|estimado/i);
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

// ---------------------------------------------------------------------------------------------------------------
// TASK-F10-03: período, resumen, sesiones por semana, series por grupo e historial (DES-F10-03)
// ---------------------------------------------------------------------------------------------------------------

const LUNES_ACTUAL = "2026-11-30";
const planF: Plan = {
  id: "pf",
  desde: local(2026, 1, 1),
  versionRutinaId: "v",
  diasSemana: [1, 3, 5],
  movimientos: [],
};
const sesionF = (id: string, dia: string, o: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: local(2026, 1, 1, 10),
  fin: local(2026, 1, 1, 11),
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serieDe = (sesionId: string, dia: string, ejercicioId: string, n: number, o: Partial<Serie> = {}): Serie =>
  serie(sesionId, dia, { id: `${sesionId}:0:${ejercicioId}:${n}`, ejercicioId, ...o });
const idEj = (nombre: string) => {
  const f = BIBLIOTECA.find((e) => e.nombre === nombre);
  if (f === undefined) throw new Error(nombre);
  return f.id;
};
const BANCA = idEj("Press banca con barra");
const REMO = idEj("Remo con mancuerna a una mano apoyado en banco");

describe("período (REQ-F10-07)", () => {
  it("TST-F10-013 Semana es la semana en curso, Mes las últimas 4 semanas y 3 meses las últimas 13, siempre de lunes a domingo", () => {
    const sem = periodo(HOY, "semana");
    expect([sem.desde, sem.hasta]).toEqual([LUNES_ACTUAL, "2026-12-06"]);
    const mes = periodo(HOY, "mes");
    expect(mes.hasta).toBe(sem.hasta);
    expect(diasEntre(mes.desde, mes.hasta) + 1).toBe(28);
    const tres = periodo(HOY, "3meses");
    expect(diasEntre(tres.desde, tres.hasta) + 1).toBe(13 * 7);
    for (const p of [sem, mes, tres]) expect(p.desde <= diaLogico(HOY) && diaLogico(HOY) <= p.hasta).toBe(true);
  });

  it("TST-F10-013 el domingo a la noche sigue en su semana y el lunes a las 3 de la mañana todavía es la semana anterior", () => {
    expect(periodo(local(2026, 12, 6, 23), "semana").desde).toBe(LUNES_ACTUAL);
    expect(periodo(local(2026, 12, 7, 3), "semana").desde).toBe(LUNES_ACTUAL);
    expect(periodo(local(2026, 12, 7, 5), "semana").desde).toBe("2026-12-07");
  });
});

describe("resumen del período (REQ-F10-07)", () => {
  const semanas = [
    sumarDias(LUNES_ACTUAL, -21),
    sumarDias(LUNES_ACTUAL, -14),
    sumarDias(LUNES_ACTUAL, -7),
    LUNES_ACTUAL,
  ];
  // 3 sesiones en las 3 primeras semanas del mes (cumplen: mínimo 2 de 3) y ninguna en la actual: 9 sesiones y 3 semanas.
  const sesiones = semanas
    .slice(0, 3)
    .flatMap((l, i) => [0, 2, 4].map((d, j) => sesionF(`s${i}${j}`, sumarDias(l, d))));
  const series = sesiones.map((s) => serieDe(s.id, s.diaLogico, BANCA, 1));
  const base = { sesiones, series, planes: [planF], pausas: [] as Pausa[] };

  it("TST-F10-013 9 sesiones completas en las últimas 4 semanas con 3 cumplidas dan 9 sesiones y 3 de 4 semanas", () => {
    const r = resumenPeriodo(base, periodo(HOY, "mes"));
    expect(r.sesiones).toBe(9);
    expect(r.semanas).toEqual({ cumplidas: 3, total: 4 });
  });

  it("TST-F10-013 solo cuentan las sesiones de fuerza completas del período: ni incompletas, ni de movilidad, ni de afuera", () => {
    const extra = [
      sesionF("inc", sumarDias(LUNES_ACTUAL, 1), { estado: "incompleta" }),
      sesionF("mov", sumarDias(LUNES_ACTUAL, 1), { tipo: "movilidad" }),
      sesionF("viejo", sumarDias(LUNES_ACTUAL, -60)),
    ];
    const r = resumenPeriodo({ ...base, sesiones: [...sesiones, ...extra] }, periodo(HOY, "mes"));
    expect(r.sesiones).toBe(9);
  });

  it("TST-F10-014 sin plan no hay semanas cumplidas y las semanas en pausa no cuentan en el total", () => {
    expect(resumenPeriodo({ ...base, planes: [] }, periodo(HOY, "mes")).semanas).toBeNull();
    const pausa: Pausa = {
      id: "p",
      semanaDesde: LUNES_ACTUAL,
      semanaHasta: LUNES_ACTUAL,
      motivo: "",
      terminoAntes: false,
    };
    expect(resumenPeriodo({ ...base, pausas: [pausa] }, periodo(HOY, "mes")).semanas).toEqual({
      cumplidas: 3,
      total: 3,
    });
  });

  it("TST-F10-014 sesiones solo de hace 2 meses: la semana elegida da 0 sesiones sin semanas incumplidas inventadas", () => {
    const viejas = [sesionF("v1", "2026-10-05")];
    const r = resumenPeriodo(
      { sesiones: viejas, series: [serieDe("v1", "2026-10-05", BANCA, 1)], planes: [planF], pausas: [] },
      periodo(HOY, "semana"),
    );
    expect(r.sesiones).toBe(0);
  });
});

describe("series por grupo (REQ-F10-09)", () => {
  const p = () => periodo(HOY, "mes");
  const sesionHoy = "2026-12-01";

  it("TST-F10-017 6 series de press de banca y 4 de remo dan Pecho 6 y Espalda 4 arriba, de mayor a menor, con los secundarios a media serie y sin sumar kilos ni reps", () => {
    const series = [
      ...Array.from({ length: 6 }, (_x, i) =>
        serieDe("s1", sesionHoy, BANCA, i + 1, { carga: 5_000 + i, reps: 8 + i }),
      ),
      ...Array.from({ length: 4 }, (_x, i) => serieDe("s1", sesionHoy, REMO, i + 1)),
    ];
    expect(seriesPorGrupo(series, p())).toEqual([
      { grupo: "Pecho", series: 6 },
      { grupo: "Espalda", series: 4 },
      // Banca: Hombros y Tríceps a media serie (3 cada uno, desempate por el orden de GRUPOS); remo: Bíceps 2.
      { grupo: "Hombros", series: 3 },
      { grupo: "Tríceps", series: 3 },
      { grupo: "Bíceps", series: 2 },
    ]);
  });

  it("TST-F10-018 el calentamiento y las series marcadas para revisión no suman, igual que en la carga por ejercicio", () => {
    const series = [
      serieDe("s1", sesionHoy, BANCA, 1, { calentamiento: true }),
      serieDe("s1", sesionHoy, BANCA, 2, { calentamiento: true }),
      serieDe("s1", sesionHoy, BANCA, 3, { reps: 0 }),
      serieDe("s1", sesionHoy, BANCA, 4),
    ];
    expect(seriesPorGrupo(series, p())).toEqual([
      { grupo: "Pecho", series: 1 },
      { grupo: "Hombros", series: 0.5 },
      { grupo: "Tríceps", series: 0.5 },
    ]);
    const sinValidas = series.slice(0, 3);
    expect(seriesPorGrupo(sinValidas, p())).toEqual([]);
    // La misma serie que no entra acá tampoco entra en la carga por ejercicio.
    expect(serieEjercicio(sinValidas, BANCA, "kg", "3m", HOY).puntos).toEqual([]);
  });

  it("TST-F10-017 solo cuentan las series del período y un ejercicio propio va aparte como 'Ejercicio propio'", () => {
    const series = [
      serieDe("s1", sesionHoy, BANCA, 1),
      serieDe("viejo", "2026-08-01", BANCA, 1),
      serieDe("s1", sesionHoy, "propio-1", 1),
      serieDe("s1", sesionHoy, "propio-2", 1),
    ];
    expect(seriesPorGrupo(series, p())).toEqual([
      { grupo: "Ejercicio propio", series: 2 },
      { grupo: "Pecho", series: 1 },
      { grupo: "Hombros", series: 0.5 },
      { grupo: "Tríceps", series: 0.5 },
    ]);
  });

  it("TST-F10-017 en un ejercicio por segundos las series válidas son las que tienen tiempo", () => {
    const plancha = idEj("Plancha frontal");
    const series = [1, 2].map((n) => serieDe("s1", sesionHoy, plancha, n, { reps: null, segundos: 40, carga: 0 }));
    // Plancha frontal: principal Core, secundario Hombros a media serie.
    expect(seriesPorGrupo(series, p())).toEqual([
      { grupo: "Core", series: 2 },
      { grupo: "Hombros", series: 1 },
    ]);
  });

  it("TST-F10-021 6 series de press de banca dan Pecho 6 y Hombros y Tríceps 3 cada uno, y 3 de remo dejan a Bíceps en 1,5 (un grupo suma como principal y como secundario)", () => {
    const banca = Array.from({ length: 6 }, (_x, i) => serieDe("s1", sesionHoy, BANCA, i + 1));
    expect(seriesPorGrupo(banca, p())).toEqual([
      { grupo: "Pecho", series: 6 },
      { grupo: "Hombros", series: 3 },
      { grupo: "Tríceps", series: 3 },
    ]);
    const mezcla = [...banca, ...[1, 2, 3].map((n) => serieDe("s1", sesionHoy, REMO, n))];
    expect(seriesPorGrupo(mezcla, p()).find((g) => g.grupo === "Bíceps")).toEqual({ grupo: "Bíceps", series: 1.5 });
    // Un grupo suma como principal y como secundario: Hombros = 2 del press militar + 3 de la banca.
    const militar = idEj("Press militar de pie con barra");
    const conMilitar = [...banca, ...[1, 2].map((n) => serieDe("s1", sesionHoy, militar, n))];
    expect(seriesPorGrupo(conMilitar, p())).toEqual([
      { grupo: "Pecho", series: 6 },
      { grupo: "Hombros", series: 5 },
      { grupo: "Tríceps", series: 4 },
      // El press militar también suma el trapecio superior (Espalda) y el abdomen (Core) a media serie.
      { grupo: "Espalda", series: 1 },
      { grupo: "Core", series: 1 },
    ]);
  });

  it("TST-F10-022 el calentamiento y las series para revisión no suman ni al principal ni al secundario; movilidad suma solo a Movilidad", () => {
    const series = [
      ...[1, 2, 3, 4].map((n) => serieDe("s1", sesionHoy, BANCA, n, { calentamiento: true })),
      ...[5, 6].map((n) => serieDe("s1", sesionHoy, BANCA, n, { reps: 0 })),
    ];
    expect(seriesPorGrupo(series, p())).toEqual([]);
    const dislocaciones = idEj("Dislocaciones de hombro con banda o palo");
    const movilidad = [1, 2, 3].map((n) =>
      serieDe("s1", sesionHoy, dislocaciones, n, { reps: null, segundos: 30, carga: 0 }),
    );
    expect(seriesPorGrupo(movilidad, p())).toEqual([{ grupo: "Movilidad", series: 3 }]);
  });

  it("TST-F10-023 el resultado son solo grupos y series: no depende de los kilos ni de las repeticiones", () => {
    const liviana = Array.from({ length: 3 }, (_x, i) =>
      serieDe("s1", sesionHoy, BANCA, i + 1, { carga: 1_000, reps: 5 }),
    );
    const pesada = Array.from({ length: 3 }, (_x, i) =>
      serieDe("s1", sesionHoy, BANCA, i + 1, { carga: 20_000, reps: 12 }),
    );
    expect(seriesPorGrupo(pesada, p())).toEqual(seriesPorGrupo(liviana, p()));
    for (const g of seriesPorGrupo(pesada, p())) expect(Object.keys(g).sort()).toEqual(["grupo", "series"]);
  });
});

describe("series por zona de la figura (DES-F10-05, pedidos de Mauro)", () => {
  const p = () => periodo(HOY, "mes");
  const sesionHoy = "2026-12-01";
  const PESO_MUERTO = idEj("Peso muerto convencional con barra");
  const DOMINADAS = idEj("Dominadas");
  const LENADOR = idEj("Leñador con banda");

  it("TST-F10-017 cada serie suma 1 a las zonas del músculo principal y media a las de los demás, solo con series de trabajo", () => {
    const series = [
      // Remo: dorsales, y acompañan espalda alta y bíceps.
      ...Array.from({ length: 4 }, (_x, i) => serieDe("s1", sesionHoy, REMO, i + 1)),
      // Dominadas: dorsales, y acompaña bíceps.
      ...Array.from({ length: 2 }, (_x, i) => serieDe("s1", sesionHoy, DOMINADAS, i + 1, { carga: 0 })),
      // Peso muerto: glúteos, y acompañan isquiotibiales, espalda baja y el trapecio superior.
      ...Array.from({ length: 3 }, (_x, i) => serieDe("s1", sesionHoy, PESO_MUERTO, i + 1)),
      serieDe("s1", sesionHoy, PESO_MUERTO, 9, { calentamiento: true }),
      serieDe("s1", sesionHoy, BANCA, 1),
      // Leñador: oblicuos y, de acompañante, abdominales.
      ...Array.from({ length: 2 }, (_x, i) => serieDe("s1", sesionHoy, LENADOR, i + 1, { carga: 0 })),
    ];
    // `principal` cuenta solo las series del músculo principal: con ellas la figura lo pinta más oscuro.
    expect(seriesPorZona(series, p())).toEqual([
      { grupo: "Dorsales", series: 6, principal: 6 },
      { grupo: "Bíceps", series: 3, principal: 0 },
      { grupo: "Glúteos", series: 3, principal: 3 },
      { grupo: "Trapecio medio", series: 2, principal: 0 },
      { grupo: "Romboides", series: 2, principal: 0 },
      { grupo: "Oblicuos", series: 2, principal: 2 },
      { grupo: "Trapecio superior", series: 1.5, principal: 0 },
      { grupo: "Lumbares", series: 1.5, principal: 0 },
      { grupo: "Isquiotibiales", series: 1.5, principal: 0 },
      { grupo: "Pecho", series: 1, principal: 1 },
      { grupo: "Abdominales", series: 1, principal: 0 },
      { grupo: "Hombros anteriores", series: 0.5, principal: 0 },
      { grupo: "Tríceps", series: 0.5, principal: 0 },
    ]);
    // Los grupos no cambian: la espalda sigue entera en las series por grupo.
    expect(seriesPorGrupo(series, p()).find((g) => g.grupo === "Espalda")).toEqual({ grupo: "Espalda", series: 7.5 });
  });
});

describe("series por músculo para la lista de Evolución (REQ-F10-15)", () => {
  const p = () => periodo(HOY, "mes");
  const sesionHoy = "2026-12-01";
  const DISLOCACIONES = idEj("Dislocaciones de hombro con banda o palo");

  it("TST-F10-035 usa los nombres de la figura y suma al final lo que no tiene zona, sin perder ninguna serie", () => {
    const series = [
      ...Array.from({ length: 4 }, (_x, i) => serieDe("s1", sesionHoy, REMO, i + 1)),
      serieDe("s1", sesionHoy, "propio-1", 1),
      ...[1, 2].map((n) => serieDe("s1", sesionHoy, DISLOCACIONES, n, { reps: null, segundos: 30, carga: 0 })),
    ];
    expect(seriesPorMusculo(series, p())).toEqual([
      { musculo: "Dorsales", series: 4, zona: "Dorsales" },
      { musculo: "Trapecio medio", series: 2, zona: "Trapecio medio" },
      { musculo: "Romboides", series: 2, zona: "Romboides" },
      { musculo: "Bíceps", series: 2, zona: "Bíceps" },
      { musculo: "Movilidad", series: 2, zona: null },
      { musculo: "Ejercicio propio", series: 1, zona: null },
    ]);
    expect(seriesPorMusculo([], p())).toEqual([]);
  });

  it("TST-F10-034 la lista completa suma al final, en 0 y en el orden de la figura, cada músculo sin series", () => {
    const series = Array.from({ length: 4 }, (_x, i) => serieDe("s1", sesionHoy, REMO, i + 1));
    const filas = todosLosMusculos(seriesPorMusculo(series, p()));
    expect(filas).toHaveLength(ZONAS_CUERPO.length);
    expect(filas.slice(0, 4).map((f) => f.musculo)).toEqual(["Dorsales", "Trapecio medio", "Romboides", "Bíceps"]);
    expect(filas[4]).toEqual({ musculo: "Pecho", series: 0, zona: "Pecho" });
    expect(filas.slice(4).every((f) => f.series === 0)).toBe(true);
    expect(new Set(filas.map((f) => f.zona))).toEqual(new Set(ZONAS_CUERPO));
    expect(todosLosMusculos([]).map((f) => f.zona)).toEqual([...ZONAS_CUERPO]);
  });
});

describe("detalle de las sesiones de un día (REQ-F10-10)", () => {
  const version: VersionRutina = {
    id: "v1",
    rutinaId: "r1",
    creadaEn: 1,
    dias: [
      { nombre: "Empuje", ejercicios: [] },
      { nombre: "Tirón", ejercicios: [] },
    ],
  };
  const conDia = (id: string, dia: string, o: Partial<Sesion> = {}) =>
    sesionF(id, dia, { versionRutinaId: "v1", diaDeRutina: 1, ...o });

  it("TST-F10-019 las sesiones completas del día van en orden de inicio, con el día de la rutina y los minutos", () => {
    const a = conDia("a", "2026-12-01", { inicio: local(2026, 12, 1, 18), fin: local(2026, 12, 1, 19) });
    const b = sesionF("b", "2026-12-01", {
      tipo: "movilidad",
      inicio: local(2026, 12, 1, 8),
      fin: local(2026, 12, 1, 8) + 20 * 60_000,
    });
    const otro = conDia("otro", "2026-12-02");
    const h = sesionesDelDia([a, b, otro], [serieDe("a", "2026-12-01", BANCA, 1)], "2026-12-01", [version], "kg");
    expect(h.map((x) => x.id)).toEqual(["b", "a"]);
    expect(h[1]).toMatchObject({ nombreDia: "Tirón", minutos: 60, ejercicios: 1 });
    expect(h[0]).toMatchObject({ nombreDia: null, tipo: "movilidad" });
  });

  it("TST-F10-019 al tocar una sesión se ven sus ejercicios con las series hechas, sin el calentamiento", () => {
    const s = conDia("s1", "2026-12-01");
    const series = [
      serieDe("s1", "2026-12-01", BANCA, 1, { calentamiento: true, carga: 2_000, reps: 10 }),
      serieDe("s1", "2026-12-01", BANCA, 2, { carga: 6_000, reps: 8, confirmadaEn: 2 }),
      serieDe("s1", "2026-12-01", BANCA, 3, { carga: 6_250, reps: 7, confirmadaEn: 3 }),
      serieDe("s1", "2026-12-01", idEj("Plancha frontal"), 1, { reps: null, segundos: 45, carga: 0, confirmadaEn: 4 }),
    ];
    const [fila] = sesionesDelDia([s], series, "2026-12-01", [version], "kg");
    expect(fila?.detalle.map((d) => d.ejercicioId)).toEqual([BANCA, idEj("Plancha frontal")]);
    expect(fila?.detalle[0]?.series).toHaveLength(2);
    expect(fila?.detalle[0]?.series[0]).toMatch(/8/);
    expect(fila?.detalle[0]?.series[0]).toMatch(/60/);
    expect(fila?.detalle[1]?.series).toEqual(["45 s"]);
    expect(fila?.ejercicios).toBe(2);
  });

  it("TST-F10-020 una sesión cerrada sola figura como cortada y sin minutos; una en curso no figura", () => {
    const sola = conDia("sola", "2026-12-01", { estado: "incompleta", cerradaSola: true, fin: local(2026, 12, 1, 23) });
    const curso = conDia("curso", "2026-12-01", { estado: "en curso", fin: null });
    const ok = conDia("ok", "2026-12-01", { inicio: local(2026, 1, 1, 8), fin: local(2026, 1, 1, 9) });
    const h = sesionesDelDia([sola, curso, ok], [], "2026-12-01", [version], "kg");
    expect(h.map((x) => `${x.id}:${x.cortada}`)).toEqual(["ok:false", "sola:true"]);
    expect(h[1]?.minutos).toBeNull();
  });
});

describe("una plancha que pasó de repeticiones a segundos (REQ-F10-03, REQ-F10-09, D143)", () => {
  /** 3 sesiones viejas en reps y 2 nuevas en segundos, sin carga (peso corporal). */
  const plancha = (sesionId: string, dia: string, valor: number, enSegundos: boolean, n = 1, hora = 1): Serie =>
    serieDe(sesionId, dia, "EJ-058", n, {
      carga: 0,
      cargaIngresada: 0,
      reps: enSegundos ? null : valor,
      segundos: enSegundos ? valor : null,
      rir: enSegundos ? null : 2,
      confirmadaEn: hora,
    });
  const mezcla = [
    plancha("v1", "2026-11-02", 12, false),
    plancha("v2", "2026-11-05", 14, false),
    plancha("v3", "2026-11-09", 15, false),
    plancha("n1", "2026-11-16", 30, true),
    plancha("n2", "2026-11-19", 40, true),
  ];

  it("TST-F10-050 el gráfico usa solo los segundos (la medida de la serie más nueva), sin mezclar las reps viejas", () => {
    const r = serieEjercicio(mezcla, "EJ-058", "kg", "todo", HOY);
    expect(r.tipo).toBe("segundos");
    expect(r.puntos.map((x) => [x.fecha, x.valor])).toEqual([
      ["2026-11-16", 30],
      ["2026-11-19", 40],
    ]);
    expect(resumenCarga(r)).toBe("De 30 a 40 s en 2 sesiones. Mejor marca: 40 s.");
  });

  it("TST-F10-050 negativo: sin series en segundos todavía, el gráfico sigue en repeticiones con las viejas", () => {
    const r = serieEjercicio(mezcla.slice(0, 3), "EJ-058", "kg", "todo", HOY);
    expect(r.tipo).toBe("reps");
    expect(r.puntos.map((x) => x.valor)).toEqual([12, 14, 15]);
  });

  it("TST-F10-051 las series por grupo cuentan las de las dos medidas, cada una validada en la suya", () => {
    const p = periodo(HOY, "3meses");
    const conMezcla = seriesPorGrupo(mezcla, p);
    const soloReps = seriesPorGrupo(
      mezcla.map((s) => ({ ...s, reps: s.reps ?? 30, segundos: null })),
      p,
    );
    expect(conMezcla).toEqual(soloReps);
    expect(conMezcla.reduce((n, g) => (g.grupo === conMezcla[0]?.grupo ? n + g.series : n), 0)).toBe(5);
    // Una serie en segundos fuera de rango (más de 600 s) no cuenta.
    const fuera = seriesPorGrupo([...mezcla, plancha("n3", "2026-11-20", 601, true)], p);
    expect(fuera).toEqual(conMezcla);
  });
});
