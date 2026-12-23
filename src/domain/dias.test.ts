// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15 · TST-F4-072 · TST-F4-073 · TASK-F4-12 · TST-F4-174 · TASK-F4-35
import { describe, expect, it } from "vitest";
import {
  type DiaDeLaSemana,
  diasDeMovilidadDelPlan,
  estadoDeDia,
  MENSAJE_DIA_REPETIDO,
  type PlanDias,
  sesionDeHoy,
  sesionesDeSemana,
  validarDiasMovilidad,
  validarDiasPorSesion,
  vistaSemana,
} from "./dias";
import { inicioDeDia } from "./semana";
import { sumarDias } from "./tiempo";
import type { DiaLogico } from "./tipos";

const dia = (n: number, fuerza: number | null, movilidad = false): DiaDeLaSemana => ({
  diaLogico: `2026-12-0${n}` as DiaLogico,
  numero: n,
  fuerza,
  movilidad,
});
const HOY = "2026-12-03" as DiaLogico;

describe("estadoDeDia", () => {
  it("TST-F4-047 una sesión hecha es 'hecha', aunque sea hoy", () => {
    expect(estadoDeDia(dia(1, 0), HOY, ["2026-12-01" as DiaLogico])).toBe("hecha");
    expect(estadoDeDia(dia(3, 1), HOY, ["2026-12-03" as DiaLogico])).toBe("hecha");
  });
  it("TST-F4-047 hoy sin hacer es 'hoy'; el futuro, 'pendiente'", () => {
    expect(estadoDeDia(dia(3, 1), HOY, [])).toBe("hoy");
    expect(estadoDeDia(dia(5, 2), HOY, [])).toBe("pendiente");
  });
  it("TST-F4-048 un día de fuerza anterior sin hacer es 'ya pasó', no 'pendiente'", () => {
    expect(estadoDeDia(dia(1, 0), HOY, [])).toBe("ya pasó");
  });
  it("TST-F4-047 sin fuerza: descanso o, de hoy en adelante, movilidad opcional", () => {
    expect(estadoDeDia(dia(6, null), HOY, [])).toBe("descanso");
    expect(estadoDeDia(dia(3, null, true), HOY, [])).toBe("movilidad opcional");
    expect(estadoDeDia(dia(5, null, true), HOY, [])).toBe("movilidad opcional");
  });
  it("TST-F4-072 un día sin fuerza con una sesión de movilidad hecha es 'hecha'", () => {
    expect(estadoDeDia(dia(2, null, true), HOY, [], ["2026-12-02" as DiaLogico])).toBe("hecha");
    // También si esa movilidad no estaba entre los días propuestos.
    expect(estadoDeDia(dia(6, null), HOY, [], ["2026-12-06" as DiaLogico])).toBe("hecha");
  });
  it("TST-F4-073 un día de movilidad opcional anterior a hoy y sin hacer es 'ya pasó', no 'movilidad opcional'", () => {
    expect(estadoDeDia(dia(2, null, true), HOY, [])).toBe("ya pasó");
    expect(estadoDeDia(dia(2, null, true), HOY, [], ["2026-12-01" as DiaLogico])).toBe("ya pasó");
    // Un día de descanso que pasó no es "ya pasó": nada estaba planificado.
    expect(estadoDeDia(dia(2, null), HOY, [])).toBe("descanso");
  });
  it("TST-F4-072 la movilidad hecha no cuenta como la sesión de fuerza de ese día", () => {
    expect(estadoDeDia(dia(1, 0), HOY, [], ["2026-12-01" as DiaLogico])).toBe("ya pasó");
  });
});

describe("días por sesión y movilidad con días propios (D61)", () => {
  const LUNES = "2026-11-30" as DiaLogico;
  it("TST-F4-049 martes, jueves y sábado para tres sesiones es válido", () => {
    expect(validarDiasPorSesion([2, 4, 6])).toEqual({ ok: true });
  });
  it("TST-F4-049 domingo, jueves y martes para las sesiones 1, 2 y 3 es válido (cualquier orden, D152)", () => {
    expect(validarDiasPorSesion([7, 4, 2])).toEqual({ ok: true });
    expect(validarDiasPorSesion([4, 2])).toEqual({ ok: true });
  });
  it("TST-F4-049 la semana pone la sesión 3 el martes, la 2 el jueves y la 1 el domingo", () => {
    const plan = { diasSemana: [7, 4, 2], movimientos: [] };
    const s = sesionesDeSemana(LUNES, plan);
    expect(s.map((x) => [x.diaLogico, x.indice])).toEqual([
      ["2026-12-01", 2],
      ["2026-12-03", 1],
      ["2026-12-06", 0],
    ]);
    const vista = vistaSemana(LUNES, plan, []);
    expect(vista.map((d) => d.fuerza)).toEqual([null, 2, null, 1, null, null, 0]);
  });
  it("TST-F4-049 la semana pone la sesión 1 el martes, la 2 el jueves y la 3 el sábado", () => {
    const s = sesionesDeSemana(LUNES, { diasSemana: [2, 4, 6], movimientos: [] });
    expect(s.map((x) => [x.diaLogico, x.indice])).toEqual([
      ["2026-12-01", 0],
      ["2026-12-03", 1],
      ["2026-12-05", 2],
    ]);
  });
  it("TST-F4-053 un dato corrupto de movilidad no rompe: se ignoran los valores inválidos", () => {
    const corrupto = { diasSemana: [1], diasMovilidad: [3, 3, 9, 1.5] };
    expect(diasDeMovilidadDelPlan(corrupto)).toEqual([3]);
    expect(diasDeMovilidadDelPlan({ diasSemana: [1, 3, 5], diasMovilidad: null as unknown as number[] })).toEqual([
      2, 4,
    ]);
  });
  it("TST-F4-050 dos sesiones el mismo día se rechazan con su explicación", () => {
    expect(validarDiasPorSesion([2, 2])).toEqual({ ok: false, motivo: MENSAJE_DIA_REPETIDO });
    expect(validarDiasPorSesion([7, 4, 7])).toEqual({ ok: false, motivo: MENSAJE_DIA_REPETIDO });
    expect(validarDiasPorSesion([1, 2, 3, 4, 5, 6, 7]).ok).toBe(false);
    expect(validarDiasPorSesion([0, 2]).ok).toBe(false);
    expect(validarDiasPorSesion([]).ok).toBe(false);
  });
  it("TST-F4-051 la movilidad puede repetir un día de fuerza", () => {
    const plan = { diasSemana: [1, 3], movimientos: [], diasMovilidad: [1, 6] };
    const vista = vistaSemana(LUNES, plan, diasDeMovilidadDelPlan(plan));
    expect(vista[0]).toMatchObject({ fuerza: 0, movilidad: true });
    expect(vista[5]).toMatchObject({ fuerza: null, movilidad: true });
    expect(vista[2]).toMatchObject({ fuerza: 1, movilidad: false });
  });
  it("TST-F4-052 sin elegir, valen los días propuestos", () => {
    expect(diasDeMovilidadDelPlan({ diasSemana: [1, 3, 5] })).toEqual([2, 4]);
  });
  it("TST-F4-053 una lista vacía es válida y no deja movilidad; un día repetido o fuera de rango, no", () => {
    expect(diasDeMovilidadDelPlan({ diasSemana: [1, 3, 5], diasMovilidad: [] })).toEqual([]);
    expect(validarDiasMovilidad([]).ok).toBe(true);
    expect(validarDiasMovilidad([2, 2]).ok).toBe(false);
    expect(validarDiasMovilidad([0]).ok).toBe(false);
  });
});

describe("cuerpo completo de 3 días alterna las semanas (REQ-F4-10, DES-F4-03, D156)", () => {
  const LUNES = "2026-11-30" as DiaLogico;
  const plan = { diasSemana: [1, 3, 5], movimientos: [], alternaDesde: inicioDeDia("2026-12-02" as DiaLogico) };
  const indices = (semana: DiaLogico, p: PlanDias) => sesionesDeSemana(semana, p).map((s) => s.indice);

  it("TST-F4-174 la primera semana es A, B y A; la segunda B, A y B; la tercera vuelve a A, B y A", () => {
    expect(indices(LUNES, plan)).toEqual([0, 1, 2]);
    expect(indices(sumarDias(LUNES, 7), plan)).toEqual([1, 0, 1]);
    expect(indices(sumarDias(LUNES, 14), plan)).toEqual([0, 1, 2]);
    // La sesión de hoy y la vista de la semana salen de la misma cuenta.
    expect(sesionDeHoy(inicioDeDia(sumarDias(LUNES, 7)), plan)?.indice).toBe(1);
    expect(vistaSemana(sumarDias(LUNES, 7), plan, []).map((d) => d.fuerza)).toEqual([1, null, 0, null, 1, null, null]);
  });

  it("TST-F4-174 sin `alternaDesde` (los demás tipos y las rutinas propias) la semana es siempre la misma", () => {
    const fijo = { diasSemana: [1, 3, 5], movimientos: [] };
    expect(indices(sumarDias(LUNES, 7), fijo)).toEqual([0, 1, 2]);
  });
});
