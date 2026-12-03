// REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15
import { describe, expect, it } from "vitest";
import { type DiaDeLaSemana, estadoDeDia } from "./dias";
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
  it("TST-F4-047 sin fuerza: descanso o movilidad opcional", () => {
    expect(estadoDeDia(dia(6, null), HOY, [])).toBe("descanso");
    expect(estadoDeDia(dia(2, null, true), HOY, [])).toBe("movilidad opcional");
  });
});
