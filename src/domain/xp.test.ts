// REQ-F7-01 · REQ-F7-02 · REQ-F7-03 · REQ-F7-04 · REQ-F7-05 · TST-F7-001 · TST-F7-002 · TST-F7-003 · TST-F7-004 · TST-F7-005 · TST-F7-006 · TST-F7-007 · TST-F7-008 · TST-F7-009 · TST-F7-010 · TST-F7-011 · TST-F7-012 · TST-F7-032 · TST-F7-013 · TST-F7-014 · TASK-D3-01 · REQ-F8-11 · REQ-F7-16 · TST-F8-033 · TST-F8-034 · TST-F8-035 · TST-F7-046 · TST-F7-047 · TASK-F8-04 · TASK-D4-75 · DES-D4-51 · TST-F5-091
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { inicioDeDia } from "./semana";
import { diaLogico } from "./tiempo";
import type { Plan, Serie, Sesion, TipoSesion } from "./tipos";
import { type HechosXp, type MisionCumplida, nivelDe, xpDeCierre, xpDeRegistro, xpTotal } from "./xp";

// Fábricas armadas con los tipos compartidos. Las horas son locales: el test no depende de la zona de quien lo corre.
const local = (a: number, m: number, d: number, h = 12, min = 0) => new Date(a, m - 1, d, h, min).getTime();

function sesion(id: string, inicio: number, parcial: Partial<Sesion> = {}): Sesion {
  return {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: "EJ-1", series: 3, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...parcial,
  };
}

function serie(s: Sesion, posicion: number, ejercicioId: string, numero: number, parcial: Partial<Serie> = {}): Serie {
  return {
    id: `${s.id}:${posicion}:${ejercicioId}:${numero}`,
    sesionId: s.id,
    ejercicioId,
    diaLogico: s.diaLogico,
    carga: 8000,
    cargaIngresada: 80,
    unidad: "kg",
    reps: 8,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: s.inicio + numero * 60_000,
    ...parcial,
  };
}

/** Sesión de fuerza con `hechas` series de trabajo de 3 planificadas. */
function fuerza(id: string, inicio: number, hechas = 3) {
  const s = sesion(id, inicio);
  return { s, series: Array.from({ length: hechas }, (_, i) => serie(s, 0, "EJ-1", i + 1)) };
}

/** Sesión de movilidad con `total` ejercicios planificados y `hechos` marcados. */
function movilidad(id: string, inicio: number, total = 6, hechos = total, tipo: TipoSesion = "movilidad") {
  const ids = Array.from({ length: total }, (_, i) => `MOV-${i}`);
  return sesion(id, inicio, {
    tipo,
    fotoPlan: ids.map((ejercicioId) => ({ ejercicioId, series: 1, repsMin: 1, repsMax: 1 })),
    marcasHecho: ids.slice(0, hechos),
  });
}

const mision = (dia: string, nombre: string, instante: number): MisionCumplida => ({
  id: `${dia}:${nombre}`,
  diaLogico: dia,
  instante,
});

const vacios: HechosXp = { sesiones: [], series: [], misiones: [], planes: [], pausas: [], maxAhora: 0 };
const AHORA = local(2026, 12, 2);
const hechos = (parcial: Partial<HechosXp>): HechosXp => ({ ...vacios, ...parcial });

describe("XP por registro (PAR-01 a PAR-05)", () => {
  it("TST-F7-001 una sesión de fuerza con 15 de 15 series suma 100 XP", () => {
    expect(xpDeRegistro({ tipo: "fuerza", planificadas: [5, 5, 5], hechas: [5, 5, 5] })).toBe(100);
  });

  it("TST-F7-002 con 9 de 15 series suma 60 XP, no 100", () => {
    expect(xpDeRegistro({ tipo: "fuerza", planificadas: [3, 3, 3, 3, 3], hechas: [3, 3, 3, 0, 0] })).toBe(60);
  });

  it("TST-F7-003 con 0 series suma 0 XP y la sesión queda registrada igual", () => {
    expect(xpDeRegistro({ tipo: "fuerza", planificadas: [3, 3], hechas: [0, 0] })).toBe(0);
    const s = sesion("vacia", local(2026, 12, 1, 10), { estado: "incompleta" });
    const r = xpTotal(hechos({ sesiones: [s] }), AHORA);
    expect(r.xp).toBe(0);
  });

  it("TST-F7-002 se redondea hacia abajo y las series de más de una posición no tapan las que faltan de otra", () => {
    // 4 de 6 ⇒ ⌊400 ÷ 6⌋ = 66, aunque en total se hicieron 6 series (5 de la posición 0 y 1 de la 1).
    expect(xpDeRegistro({ tipo: "fuerza", planificadas: [3, 3], hechas: [5, 1] })).toBe(66);
    for (const hechas of [0, 1, 2, 3, 7, 100]) {
      const xp = xpDeRegistro({ tipo: "fuerza", planificadas: [3, 3], hechas: [hechas, 0] });
      expect(xp).toBeGreaterThanOrEqual(0);
      expect(xp).toBeLessThanOrEqual(100);
    }
  });

  it("TST-F7-004 una sesión de movilidad completa suma 50 XP; con 5 de 7 ejercicios, 35", () => {
    expect(xpDeRegistro({ tipo: "movilidad", planificados: 6, hechos: 6 })).toBe(50);
    expect(xpDeRegistro({ tipo: "postura", planificados: 7, hechos: 5 })).toBe(35);
    expect(xpDeRegistro({ tipo: "movilidad", planificados: 6, hechos: 0 })).toBe(0);
    const m = movilidad("mov", local(2026, 12, 1, 18));
    expect(xpTotal(hechos({ sesiones: [m] }), AHORA).xp).toBe(50);
  });

  it("TST-F5-091 la movilidad cuenta las marcas por posición (`i:id`) y también el id pelado de datos viejos", () => {
    const conMarcas = (marcas: string[]) =>
      sesion("mp", local(2026, 12, 1, 18), {
        tipo: "movilidad",
        fotoPlan: ["A", "B", "C", "D"].map((ejercicioId) => ({ ejercicioId, series: 1, repsMin: 1, repsMax: 1 })),
        marcasHecho: marcas,
      });
    const xp = (marcas: string[]) => xpTotal(hechos({ sesiones: [conMarcas(marcas)] }), AHORA).xp;
    expect(xp(["0:A", "1:B", "2:C", "3:D"])).toBe(50);
    expect(xp(["0:A", "1:B"])).toBe(25);
    expect(xp(["A", "B", "C", "D"])).toBe(50);
    expect(xp(["A", "B"])).toBe(25);
  });

  it("TST-F7-005 el calentamiento no suma XP aparte: la sesión de fuerza da 100 en total", () => {
    const { s, series } = fuerza("f1", local(2026, 12, 1, 18));
    const calentamiento = [1, 2].map((n) => serie(s, 0, "EJ-1", 10 + n, { calentamiento: true }));
    expect(xpTotal(hechos({ sesiones: [s], series: [...series, ...calentamiento] }), AHORA).xp).toBe(100);
    // Las series de calentamiento tampoco completan las series de trabajo que faltan.
    const parcial = fuerza("f2", local(2026, 11, 30, 18), 1);
    const calen = [1, 2].map((n) => serie(parcial.s, 0, "EJ-1", 10 + n, { calentamiento: true }));
    expect(xpTotal(hechos({ sesiones: [parcial.s], series: [...parcial.series, ...calen] }), AHORA).xp).toBe(33);
  });

  it("TST-F7-002 la alternativa por dolor cuenta para la posición del ejercicio cortado", () => {
    const s = sesion("alt", local(2026, 12, 1, 18), {
      estado: "incompleta",
      fotoPlan: [
        { ejercicioId: "EJ-1", series: 3, repsMin: 6, repsMax: 10 },
        { ejercicioId: "EJ-2", series: 3, repsMin: 6, repsMax: 10 },
      ],
    });
    const series = [
      serie(s, 0, "EJ-1", 1, { dolor: 5 }),
      serie(s, 0, "EJ-9", 1),
      serie(s, 0, "EJ-9", 2),
      ...[1, 2, 3].map((n) => serie(s, 1, "EJ-2", n)),
    ];
    // Una sesión cortada por dolor cuenta y suma lo hecho: 3 de la posición 0 (1 + 2) y 3 de la 1 → 100.
    expect(xpTotal(hechos({ sesiones: [s], series }), AHORA).xp).toBe(100);
  });
});

describe("topes de XP por día (PAR-06, PAR-07)", () => {
  it("TST-F7-006 fuerza (100), movilidad (50) y 3 misiones (60) el mismo día dan 210", () => {
    const f = fuerza("f", local(2026, 12, 1, 9));
    const m = movilidad("m", local(2026, 12, 1, 14));
    const misiones = ["a", "b", "c"].map((n, i) => mision("2026-12-01", n, local(2026, 12, 1, 15 + i)));
    const r = xpTotal(hechos({ sesiones: [f.s, m], series: f.series, misiones }), AHORA);
    expect(r.xp).toBe(210);
    expect(r.porDia["2026-12-01"]).toBe(210);
  });

  it("TST-F7-006 el día con otra movilidad: la segunda recibe lo que falta hasta 250", () => {
    const f = fuerza("f", local(2026, 12, 1, 9));
    const m1 = movilidad("m1", local(2026, 12, 1, 12));
    const m2 = movilidad("m2", local(2026, 12, 1, 20));
    const misiones = ["a", "b", "c"].map((n, i) => mision("2026-12-01", n, local(2026, 12, 1, 14 + i)));
    const r = xpTotal(hechos({ sesiones: [f.s, m1, m2], series: f.series, misiones }), AHORA);
    expect(r.xp).toBe(250);
    expect(r.eventos.find((e) => e.id === "m2")?.xp).toBe(40);
  });

  it("TST-F7-007 una segunda sesión de fuerza el mismo día queda registrada con 0 XP", () => {
    const a = fuerza("a", local(2026, 12, 1, 9));
    const b = fuerza("b", local(2026, 12, 1, 19));
    const r = xpTotal(hechos({ sesiones: [a.s, b.s], series: [...a.series, ...b.series] }), AHORA);
    expect(r.xp).toBe(100);
    expect(r.eventos.find((e) => e.id === "b")?.xp).toBe(0);
  });

  it("TST-F7-007 da XP la sesión de fuerza que más da, no la primera (D33)", () => {
    const corta = fuerza("corta", local(2026, 12, 1, 9), 1);
    const larga = fuerza("larga", local(2026, 12, 1, 19), 3);
    const r = xpTotal(hechos({ sesiones: [corta.s, larga.s], series: [...corta.series, ...larga.series] }), AHORA);
    expect(r.xp).toBe(100);
    expect(r.eventos.find((e) => e.id === "corta")?.xp).toBe(0);
    // Con empate gana la primera en el orden.
    const x = fuerza("x", local(2026, 12, 1, 9));
    const y = fuerza("y", local(2026, 12, 1, 19));
    const e = xpTotal(hechos({ sesiones: [y.s, x.s], series: [...x.series, ...y.series] }), AHORA);
    expect(e.eventos.find((ev) => ev.id === "x")?.xp).toBe(100);
    expect(e.eventos.find((ev) => ev.id === "y")?.xp).toBe(0);
  });

  it("TST-F7-008 una sesión a las 23:00 y otra a las 03:30 del día siguiente son del mismo día: la segunda da 0", () => {
    const a = fuerza("noche", local(2026, 12, 1, 23));
    const b = fuerza("madrugada", local(2026, 12, 2, 3, 30));
    expect(a.s.diaLogico).toBe(b.s.diaLogico);
    const r = xpTotal(hechos({ sesiones: [a.s, b.s], series: [...a.series, ...b.series] }), AHORA);
    expect(r.xp).toBe(100);
    expect(r.eventos.find((e) => e.id === "madrugada")?.xp).toBe(0);
  });

  it("TST-F7-009 un día con 240 XP no pasa de 250 al cumplir otra misión de 20", () => {
    const f = fuerza("f", local(2026, 12, 1, 9));
    const m1 = movilidad("m1", local(2026, 12, 1, 12));
    const m2 = movilidad("m2", local(2026, 12, 1, 13));
    const dia = "2026-12-01";
    const base = hechos({
      sesiones: [f.s, m1, m2],
      series: f.series,
      misiones: [mision(dia, "a", local(2026, 12, 1, 14)), mision(dia, "b", local(2026, 12, 1, 15))],
    });
    expect(xpTotal(base, AHORA).xp).toBe(240);
    const mas = { ...base, misiones: [...base.misiones, mision(dia, "c", local(2026, 12, 1, 16))] };
    expect(xpTotal(mas, AHORA).xp).toBe(250);
  });

  it("TST-F7-009 una misma misión del mismo día da XP una sola vez", () => {
    const dos = [
      mision("2026-12-01", "caminar", local(2026, 12, 1, 10)),
      mision("2026-12-01", "caminar", local(2026, 12, 1, 11)),
    ];
    expect(xpTotal(hechos({ misiones: dos }), AHORA).xp).toBe(20);
  });

  it("TST-F7-003 la sesión vacía de las 10:00 no tiene series de trabajo: la de las 18:00 da 100", () => {
    const vacia = sesion("vacia", local(2026, 12, 1, 10), { estado: "incompleta" });
    const real = fuerza("real", local(2026, 12, 1, 18));
    const r = xpTotal(hechos({ sesiones: [vacia, real.s], series: real.series }), AHORA);
    expect(r.xp).toBe(100);
  });
});

describe("misión semanal (PAR-05, D26)", () => {
  // Semana del 23/11 al 29/11 de 2026; cierra el lunes 30/11 a las 04:00. Plan de 3 días: hacen falta 2.
  const plan: Plan = {
    id: "p",
    desde: local(2026, 1, 1),
    versionRutinaId: "v1",
    diasSemana: [1, 3, 5],
    movimientos: [],
  };
  const dosSesiones = () => {
    const a = fuerza("a", local(2026, 11, 24, 18));
    const b = fuerza("b", local(2026, 11, 26, 18));
    return { sesiones: [a.s, b.s], series: [...a.series, ...b.series] };
  };

  it("TST-F7-009 al cerrar la semana (lunes 04:00) suma 150 XP aparte del tope diario", () => {
    const base = hechos({ ...dosSesiones(), planes: [plan] });
    expect(xpTotal(base, local(2026, 11, 29, 23)).xp).toBe(200); // todavía no cerró
    expect(xpTotal(base, local(2026, 11, 30, 3, 59)).xp).toBe(200);
    const cerrada = xpTotal(base, local(2026, 11, 30, 4, 0));
    expect(cerrada.xp).toBe(350);
    expect(cerrada.porDia["2026-11-30"]).toBe(150);
  });

  it("TST-F7-009 aunque el domingo ya sumó 250 XP, la semanal suma 150 completos", () => {
    const f = fuerza("dom", local(2026, 11, 29, 9));
    const m1 = movilidad("m1", local(2026, 11, 29, 11));
    const m2 = movilidad("m2", local(2026, 11, 29, 12));
    const m3 = movilidad("m3", local(2026, 11, 29, 13));
    const lun = fuerza("lun", local(2026, 11, 24, 18));
    const r = xpTotal(
      hechos({ sesiones: [f.s, m1, m2, m3, lun.s], series: [...f.series, ...lun.series], planes: [plan] }),
      AHORA,
    );
    expect(r.porDia["2026-11-29"]).toBe(250); // 100 + 3 × 50 = 250
    expect(r.porDia["2026-11-30"]).toBe(150);
  });

  it("TST-F7-014 si se borra una sesión y la semana deja de llegar al mínimo, los 150 XP se restan", () => {
    const { sesiones, series } = dosSesiones();
    const completo = xpTotal(hechos({ sesiones, series, planes: [plan] }), AHORA).xp;
    const sin = xpTotal(
      hechos({ sesiones: sesiones.slice(0, 1), series: series.filter((s) => s.sesionId === "a"), planes: [plan] }),
      AHORA,
    ).xp;
    expect(completo).toBe(350);
    expect(sin).toBe(100);
  });

  it("TST-F7-011 atrasar el reloj no reabre semanas cerradas ni baja nada: se usa máx(ahora, maxAhora)", () => {
    const base = hechos({ ...dosSesiones(), planes: [plan], maxAhora: local(2026, 12, 2) });
    expect(xpTotal(base, local(2026, 11, 25)).xp).toBe(350);
    expect(xpTotal(base, local(2026, 12, 2)).xp).toBe(350);
  });

  it("TST-F7-009 una semana en pausa o sin plan no da misión semanal", () => {
    const base = hechos({ ...dosSesiones(), planes: [plan] });
    const conPausa = {
      ...base,
      pausas: [
        { id: "x", semanaDesde: "2026-11-23", semanaHasta: "2026-11-23", motivo: "" as const, terminoAntes: false },
      ],
    };
    expect(xpTotal(conPausa, AHORA).xp).toBe(200);
    expect(xpTotal({ ...base, planes: [] }, AHORA).xp).toBe(200);
  });

  it("TST-F7-009 faltar no resta: una semana sin sesiones no cambia la XP", () => {
    const base = hechos({ ...dosSesiones(), planes: [plan] });
    expect(xpTotal(base, local(2026, 12, 20)).xp).toBe(350);
  });
});

describe("nivel (PAR-08, PAR-09)", () => {
  it("TST-F7-010 la XP acumulada para los niveles 2, 3, 5, 10, 20, 50 y 100", () => {
    const esperado: [number, number][] = [
      [2, 200],
      [3, 450],
      [5, 1100],
      [10, 3600],
      [20, 12350],
      [50, 68600],
      [100, 262350],
    ];
    for (const [nivel, xp] of esperado) {
      expect(nivelDe(xp).nivel).toBe(nivel);
      expect(nivelDe(xp - 1).nivel).toBe(nivel - 1);
      expect(nivelDe(xp).xpEnNivel).toBe(0);
    }
  });

  it("TST-F7-010 nivel con 199, 200, 449, 450 y 3.600 XP", () => {
    expect([199, 200, 449, 450, 3600].map((xp) => nivelDe(xp).nivel)).toEqual([1, 2, 2, 3, 10]);
  });

  it("TST-F7-010 449 XP más una sesión de fuerza quedan en 549 XP y nivel 3", () => {
    const f = fuerza("f", local(2026, 12, 1, 18));
    const previa = Array.from({ length: 4 }, (_, i) => mision(`2026-11-${10 + i}`, "x", local(2026, 11, 10 + i, 9)));
    const r = xpTotal(hechos({ sesiones: [f.s], series: f.series, misiones: previa }), AHORA);
    expect(r.xp).toBe(180);
    expect(nivelDe(449 + 100)).toEqual({ nivel: 3, xpEnNivel: 99, xpParaSiguiente: 201 });
  });

  it("TST-F7-010 con 1.000 XP está en nivel 4 y faltan 100 para el 5", () => {
    expect(nivelDe(1000)).toEqual({ nivel: 4, xpEnNivel: 250, xpParaSiguiente: 100 });
  });

  it("TST-F7-011 una persona en nivel 12 que no abre la app 10 semanas sigue en el mismo nivel y XP", () => {
    const sesiones: Sesion[] = [];
    const series: Serie[] = [];
    for (let i = 0; i < 60; i++) {
      const f = fuerza(`f${i}`, local(2026, 6, 1 + i, 18));
      sesiones.push(f.s);
      series.push(...f.series);
    }
    const h = hechos({ sesiones, series });
    const antes = xpTotal(h, local(2026, 8, 5));
    const despues = xpTotal(h, local(2026, 8, 5) + 10 * 7 * 86_400_000);
    expect(despues.xp).toBe(antes.xp);
    expect(nivelDe(despues.xp).nivel).toBe(nivelDe(antes.xp).nivel);
  });

  it("TST-F7-012 con 262.350 XP el nivel es 100 y no pasa de ahí: 262.450 sigue en 100", () => {
    expect(nivelDe(262350)).toEqual({ nivel: 100, xpEnNivel: 0, xpParaSiguiente: 0 });
    expect(nivelDe(262450)).toEqual({ nivel: 100, xpEnNivel: 100, xpParaSiguiente: 0 });
  });

  it("TST-F7-012 rechaza una XP negativa o que no es un número", () => {
    expect(() => nivelDe(-1)).toThrow(RangeError);
    expect(() => nivelDe(Number.NaN)).toThrow(RangeError);
    expect(() => nivelDe(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("recalcular da lo mismo (REQ-F7-05)", () => {
  it("TST-F7-032 3 sesiones de fuerza completas en días distintos y 2 misiones: 340 XP y nivel 2, antes y después de recalcular", () => {
    const fs = [1, 2, 3].map((d) => fuerza(`f${d}`, local(2026, 12, d, 18)));
    const misiones = [
      mision("2026-12-01", "a", local(2026, 12, 1, 9)),
      mision("2026-12-02", "a", local(2026, 12, 2, 9)),
    ];
    const h = hechos({ sesiones: fs.map((f) => f.s), series: fs.flatMap((f) => f.series), misiones });
    const una = xpTotal(h, local(2026, 12, 5));
    const otra = xpTotal(structuredClone(h), local(2026, 12, 5));
    expect(una.xp).toBe(340);
    expect(nivelDe(una.xp).nivel).toBe(2);
    expect(otra).toEqual(una);
  });

  it("TST-F7-014 borrar la sesión que daba la XP del día hace que la segunda pase a darla (D19)", () => {
    const a = fuerza("a", local(2026, 12, 1, 9));
    const b = fuerza("b", local(2026, 12, 1, 19), 2);
    const dos = xpTotal(hechos({ sesiones: [a.s, b.s], series: [...a.series, ...b.series] }), AHORA);
    const sinA = xpTotal(hechos({ sesiones: [b.s], series: b.series }), AHORA);
    expect(dos.xp).toBe(100);
    expect(sinA.xp).toBe(66);
    // Recalcular desde cero da exactamente lo que tenía la app después de borrar.
    expect(xpTotal(hechos({ sesiones: [b.s], series: [...b.series] }), AHORA)).toEqual(sinA);
  });

  it("TST-F7-014 la explicación dice qué sesión no dio XP y por qué", () => {
    const a = fuerza("a", local(2026, 12, 1, 9));
    const b = fuerza("b", local(2026, 12, 1, 19));
    const r = xpTotal(hechos({ sesiones: [a.s, b.s], series: [...a.series, ...b.series] }), AHORA);
    expect(r.explicacion.length).toBeGreaterThan(0);
    expect(r.explicacion.join("\n")).toMatch(/otra sesión de fuerza/);
  });

  it("TST-F7-013 1.000 historiales al azar dan lo mismo recalculados dos veces y con los registros en otro orden", () => {
    const tipo = fc.constantFrom<TipoSesion>("fuerza", "movilidad", "postura");
    const spec = fc.record({
      sesiones: fc.array(fc.record({ tipo, dia: fc.nat(41), hora: fc.nat(23), hechas: fc.nat(5), marcas: fc.nat(6) }), {
        maxLength: 18,
      }),
      misiones: fc.array(
        fc.record({ dia: fc.nat(41), nombre: fc.constantFrom("a", "b", "c", "d"), hora: fc.nat(23) }),
        {
          maxLength: 12,
        },
      ),
      dias: fc.constantFrom<number[]>([1, 3, 5], [1, 2, 4, 5], []),
      ahoraDia: fc.nat(60),
      semilla: fc.nat(1000),
    });
    const hash = (id: string, k: number) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0) + k) % 1_000_003, 7);
    const barajar = <T extends { id: string }>(xs: readonly T[], k: number) =>
      [...xs].sort((a, b) => hash(a.id, k) - hash(b.id, k));

    fc.assert(
      fc.property(spec, (g) => {
        const sesiones: Sesion[] = [];
        const series: Serie[] = [];
        g.sesiones.forEach((x, i) => {
          const inicio = local(2026, 11, 2 + x.dia, x.hora);
          if (x.tipo === "fuerza") {
            const f = fuerza(`s${i}`, inicio, x.hechas);
            sesiones.push(f.s);
            series.push(...f.series);
          } else {
            sesiones.push(movilidad(`s${i}`, inicio, 6, Math.min(6, x.marcas), x.tipo));
          }
        });
        const misiones = g.misiones.map((m) =>
          mision(diaLogico(local(2026, 11, 2 + m.dia, m.hora)), m.nombre, local(2026, 11, 2 + m.dia, m.hora)),
        );
        const plan: Plan = {
          id: "p",
          desde: local(2026, 1, 1),
          versionRutinaId: "v1",
          diasSemana: g.dias,
          movimientos: [],
        };
        const h = hechos({ sesiones, series, misiones, planes: [plan], maxAhora: 0 });
        const ahora = local(2026, 11, 2 + g.ahoraDia, 12);
        const uno = xpTotal(h, ahora);
        const dos = xpTotal(h, ahora);
        const otro = xpTotal(
          {
            ...h,
            sesiones: barajar(h.sesiones, g.semilla),
            series: barajar(h.series, g.semilla + 1),
            misiones: barajar(h.misiones, g.semilla + 2),
          },
          ahora,
        );
        expect(dos).toEqual(uno);
        expect(otro.xp).toBe(uno.xp);
        expect(otro.porDia).toEqual(uno.porDia);
        expect(nivelDe(otro.xp)).toEqual(nivelDe(uno.xp));
        // Invariantes: XP = suma de los eventos y del día; ningún día común pasa de 250; nunca negativa.
        expect(uno.xp).toBe(Object.values(uno.porDia).reduce((a, b) => a + b, 0));
        expect(uno.xp).toBeGreaterThanOrEqual(0);
        for (const e of uno.eventos) expect(e.xp).toBeGreaterThanOrEqual(0);
        for (const dia of Object.keys(uno.porDia)) {
          const delDia = uno.eventos.filter((e) => e.dia === dia && e.tipo !== "semanal").reduce((a, e) => a + e.xp, 0);
          expect(delDia).toBeLessThanOrEqual(250);
          expect(
            uno.eventos.filter((e) => e.dia === dia && e.tipo === "fuerza" && e.xp > 0).length,
          ).toBeLessThanOrEqual(1);
        }
      }),
      { numRuns: 1000, seed: 20261202 },
    );
  });
});

describe("encabezado de datos", () => {
  it("TST-F7-013 inicioDeDia coincide con el día lógico de las 04:00", () => {
    expect(diaLogico(inicioDeDia("2026-11-30"))).toBe("2026-11-30");
    expect(diaLogico(inicioDeDia("2026-11-30") - 1)).toBe("2026-11-29");
  });
});

describe("XP por bloque completo (REQ-F8-11, PAR-80, DES-F8-03)", () => {
  const DIA = "2026-12-01";
  const fin = local(2026, 12, 1, 19);

  it("TST-F8-033 una sesión completa con los tres bloques suma 100 de la sesión y 60 de los bloques", () => {
    const { s, series } = fuerza("f1", local(2026, 12, 1, 18));
    const bloques = ["B-CAL", "B-CIERRE", "B-CALMA"].map((b) => mision(DIA, b, fin));
    const r = xpTotal(hechos({ sesiones: [s], series, misiones: bloques }), AHORA);
    expect(r.xp).toBe(160);
    expect(r.eventos.find((e) => e.id === "f1")?.xp).toBe(100);
    const deBloques = r.eventos.filter((e) => e.id.startsWith(`${DIA}:B-`));
    expect(deBloques.map((e) => [e.tipo, e.xp])).toEqual([
      ["mision", 20],
      ["mision", 20],
      ["mision", 20],
    ]);
  });

  it("TST-F8-034 el calentamiento suma una sola vez en el día: M02 y B-CAL del mismo día cuentan una vez, igual M03 y B-CIERRE", () => {
    const { s, series } = fuerza("f1", local(2026, 12, 1, 18));
    const misiones = [
      mision(DIA, "M02", fin - 1000),
      mision(DIA, "B-CAL", fin),
      mision(DIA, "M03", fin),
      mision(DIA, "B-CIERRE", fin + 1000),
    ];
    const r = xpTotal(hechos({ sesiones: [s], series, misiones }), AHORA);
    expect(r.xp).toBe(140);
    // Se queda la que se cumplió primero.
    expect(r.eventos.filter((e) => e.tipo === "mision").map((e) => e.id)).toEqual([`${DIA}:M02`, `${DIA}:M03`]);
    // En días distintos no se juntan: cada día paga lo suyo.
    const otroDia = xpTotal(
      hechos({ misiones: [mision("2026-11-30", "M02", local(2026, 11, 30, 19)), mision(DIA, "B-CAL", fin)] }),
      AHORA,
    );
    expect(otroDia.xp).toBe(40);
  });

  it("TST-F8-034 los bloques van dentro del tope diario de 250 y la explicación nombra el bloque, no una misión", () => {
    const { s, series } = fuerza("f1", local(2026, 12, 1, 8));
    const mov = movilidad("mov", local(2026, 12, 1, 9));
    const previas = ["M10", "M12", "M13", "M14"].map((m, i) => mision(DIA, m, local(2026, 12, 1, 10, i)));
    const bloques = [mision(DIA, "B-CAL", fin), mision(DIA, "B-CALMA", fin + 1)];
    // 100 + 50 + 80 = 230: el calentamiento suma 20 y la vuelta a la calma 0.
    const r = xpTotal(hechos({ sesiones: [s, mov], series, misiones: [...previas, ...bloques] }), AHORA);
    expect(r.porDia[DIA]).toBe(250);
    const calma = r.eventos.find((e) => e.id === `${DIA}:B-CALMA`);
    expect(calma).toMatchObject({ xp: 0, motivo: "tope-diario" });
    const texto = r.explicacion.join("\n");
    expect(texto).toContain("Estiramientos completos");
    expect(texto).not.toContain("B-CALMA");
  });

  it("TST-F8-035 las misiones ya cumplidas siguen sumando y borrar la sesión de hoy resta solo su bloque", () => {
    const ayer = "2026-11-30";
    const deAyer = ["M01", "M02", "M03"].map((m) => mision(ayer, m, local(2026, 11, 30, 19)));
    const hoy = fuerza("hoy", local(2026, 12, 1, 18));
    const con = xpTotal(
      hechos({ sesiones: [hoy.s], series: hoy.series, misiones: [...deAyer, mision(DIA, "B-CAL", fin)] }),
      AHORA,
    );
    expect(con.porDia[ayer]).toBe(60);
    expect(con.porDia[DIA]).toBe(120);
    // Borrada la sesión, el registro del bloque también se borró (D32): quedan los 60 de ayer.
    const sin = xpTotal(hechos({ misiones: deAyer }), AHORA);
    expect(sin.xp).toBe(60);
    expect(con.xp - sin.xp).toBe(120);
  });
});

describe("XP del cierre de sesión (REQ-F7-16, DES-F8-03)", () => {
  const DIA = "2026-12-01";

  it("TST-F7-046 nivel 3 con 500 XP y una sesión completa con todo el calentamiento: +120, nivel 3, faltan 130 para el 4", () => {
    // 500 XP de antes: 5 días con 100 de fuerza cada uno.
    const previas = [1, 2, 3, 4, 5].map((n) => fuerza(`p${n}`, local(2026, 11, 20 + n, 18)));
    const antesHechos = hechos({ sesiones: previas.map((p) => p.s), series: previas.flatMap((p) => p.series) });
    // Con la hora en la primera semana no hay semanas cerradas: la misión semanal no entra en la cuenta.
    const ahora = local(2026, 11, 21, 0);
    const antes = xpTotal(antesHechos, ahora);
    expect(antes.xp).toBe(500);
    expect(nivelDe(antes.xp).nivel).toBe(3);
    const hoy = fuerza("hoy", local(2026, 12, 1, 18));
    const despues = xpTotal(
      hechos({
        ...antesHechos,
        sesiones: [...antesHechos.sesiones, hoy.s],
        series: [...antesHechos.series, ...hoy.series],
        misiones: [mision(DIA, "B-CAL", local(2026, 12, 1, 19))],
      }),
      ahora,
    );
    expect(xpDeCierre(antes, despues)).toEqual({ ganada: 120, nivel: 3, xpEnNivel: 170, xpParaSiguiente: 130 });
  });

  it("TST-F7-047 una segunda sesión de fuerza el mismo día suma 0 y el motivo es que ya sumó su sesión de fuerza", () => {
    const primera = fuerza("f1", local(2026, 12, 1, 9));
    const base = hechos({
      sesiones: [primera.s],
      series: primera.series,
      misiones: [mision(DIA, "B-CAL", local(2026, 12, 1, 10))],
    });
    const antes = xpTotal(base, AHORA);
    const segunda = fuerza("f2", local(2026, 12, 1, 18));
    const despues = xpTotal(
      hechos({ ...base, sesiones: [primera.s, segunda.s], series: [...primera.series, ...segunda.series] }),
      AHORA,
    );
    expect(xpDeCierre(antes, despues)).toMatchObject({ ganada: 0, motivo: "otra-fuerza" });
  });

  it("TST-F7-047 si el tope del día recorta la sesión, el motivo es el tope; sin recorte no hay motivo", () => {
    const mov = movilidad("mov", local(2026, 12, 1, 8));
    const previas = ["M10", "M12", "M13", "M14", "M15"].map((m, i) => mision(DIA, m, local(2026, 12, 1, 9, i)));
    const base = hechos({ sesiones: [mov], misiones: previas });
    const antes = xpTotal(base, AHORA);
    expect(antes.porDia[DIA]).toBe(150);
    const f = fuerza("f1", local(2026, 12, 1, 18));
    const despues = xpTotal(hechos({ ...base, sesiones: [mov, f.s], series: f.series }), AHORA);
    expect(xpDeCierre(antes, despues)).toMatchObject({ ganada: 100 });
    expect(xpDeCierre(antes, despues).motivo).toBeUndefined();
    const conBloque = xpTotal(
      hechos({
        ...base,
        sesiones: [mov, f.s],
        series: f.series,
        misiones: [...previas, mision(DIA, "B-CAL", local(2026, 12, 1, 20))],
      }),
      AHORA,
    );
    expect(xpDeCierre(antes, conBloque)).toMatchObject({ ganada: 100, motivo: "tope-diario" });
  });

  it("TST-F7-046 si terminar la sesión después del lunes 04:00 cierra la semana, el +N XP no cuenta la misión semanal", () => {
    // Semana del 23/11 al 29/11 con plan de 3 días (hacen falta 2): una sesión el martes y la segunda el domingo a las
    // 23:00, que se termina el lunes 30/11 a las 04:30. Esa sesión cumple la semana: la semanal (150) entra en el total.
    const plan: Plan = {
      id: "p",
      desde: local(2026, 1, 1),
      versionRutinaId: "v1",
      diasSemana: [1, 3, 5],
      movimientos: [],
    };
    const martes = fuerza("mar", local(2026, 11, 24, 18));
    const domingo = fuerza("dom", local(2026, 11, 29, 23));
    const ahora = local(2026, 11, 30, 4, 30);
    const antes = xpTotal(hechos({ sesiones: [martes.s], series: martes.series, planes: [plan] }), ahora);
    const despues = xpTotal(
      hechos({ sesiones: [martes.s, domingo.s], series: [...martes.series, ...domingo.series], planes: [plan] }),
      ahora,
    );
    expect(despues.eventos.some((e) => e.tipo === "semanal" && e.xp === 150)).toBe(true);
    expect(despues.xp - antes.xp).toBe(250);
    const cierre = xpDeCierre(antes, despues);
    expect(cierre.ganada).toBe(100);
    // El nivel y la barra sí van con el total real (con la semanal).
    expect(cierre).toMatchObject(nivelDe(despues.xp));
  });

  it("TST-F7-046 en el nivel máximo no queda XP para el siguiente", () => {
    const enorme = { xp: 300_000, porDia: {}, eventos: [], explicacion: [] };
    expect(xpDeCierre(enorme, enorme)).toEqual({
      ganada: 0,
      nivel: 100,
      xpEnNivel: 300_000 - 262_350,
      xpParaSiguiente: 0,
    });
  });
});
