// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04 · TST-F10-032 · TASK-D4-48 · TASK-F10-09
import { describe, expect, it } from "vitest";
import { constancia, textoSemanaConstancia } from "./evolucion";
import type { Sesion } from "./tipos";

const local = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();
// Viernes 4 de diciembre de 2026.
const VIERNES = local(2026, 12, 4);

const sesion = (id: string, dia: string, o: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: 1,
  fin: 2,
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

const pintados = (c: ReturnType<typeof constancia>) =>
  c.semanas.flatMap((s) => s.dias.filter((d) => d.tipo !== null).map((d) => `${d.dia}:${d.tipo}`));

describe("constancia de un vistazo (REQ-F10-11)", () => {
  it("TST-F10-024 13 semanas (3 meses) de lunes a domingo, con fuerza, movilidad y hoy", () => {
    const c = constancia(
      [
        sesion("a", "2026-11-30"),
        sesion("b", "2026-12-02"),
        sesion("c", "2026-12-04"),
        sesion("m", "2026-11-24", { tipo: "movilidad" }),
      ],
      VIERNES,
    );
    expect(c.semanas).toHaveLength(13);
    for (const s of c.semanas) expect(s.dias).toHaveLength(7);
    // De la más vieja a la actual: la primera empieza 12 semanas antes del lunes de esta.
    expect(c.semanas[0]?.lunes).toBe("2026-09-07");
    expect(c.semanas[12]?.lunes).toBe("2026-11-30");
    expect(pintados(c)).toEqual([
      "2026-11-24:movilidad",
      "2026-11-30:fuerza",
      "2026-12-02:fuerza",
      "2026-12-04:fuerza",
    ]);
    expect(c.diasEntrenados).toBe(4);
    const hoy = c.semanas.flatMap((s) => s.dias).filter((d) => d.hoy);
    expect(hoy.map((d) => d.dia)).toEqual(["2026-12-04"]);
    expect(textoSemanaConstancia(c.semanas[12] as (typeof c.semanas)[number])).toBe(
      "Semana del 30 nov: 3 días de fuerza",
    );
    expect(textoSemanaConstancia(c.semanas[11] as (typeof c.semanas)[number])).toBe(
      "Semana del 23 nov: 1 día de movilidad",
    );
    expect(textoSemanaConstancia(c.semanas[0] as (typeof c.semanas)[number])).toBe("Semana del 7 sep: sin sesiones");
  });

  it("TST-F10-025 no cuentan la abandonada, la de hace 14 semanas ni los días que no llegaron; dos el mismo día son un día", () => {
    const c = constancia(
      [
        sesion("x", "2026-12-01", { estado: "incompleta" }),
        sesion("y", "2026-12-03", { estado: "en curso" }),
        sesion("vieja", "2026-08-31"),
        sesion("d1", "2026-12-02"),
        sesion("d2", "2026-12-02"),
        sesion("d3", "2026-12-02", { tipo: "postura" }),
        sesion("futura", "2026-12-05"),
      ],
      VIERNES,
    );
    expect(pintados(c)).toEqual(["2026-12-02:fuerza"]);
    expect(c.diasEntrenados).toBe(1);
    const actual = c.semanas[12]?.dias ?? [];
    expect(actual.filter((d) => d.futuro).map((d) => d.dia)).toEqual(["2026-12-05", "2026-12-06"]);
    expect(actual.filter((d) => d.futuro).every((d) => d.tipo === null)).toBe(true);
  });

  it("TST-F10-025 un día con movilidad y después fuerza queda como fuerza, sin importar el orden; sin sesiones da todo vacío (borde)", () => {
    const m = sesion("m", "2026-12-01", { tipo: "movilidad" });
    const f = sesion("f", "2026-12-01");
    expect(pintados(constancia([m, f], VIERNES))).toEqual(["2026-12-01:fuerza"]);
    expect(pintados(constancia([f, m], VIERNES))).toEqual(["2026-12-01:fuerza"]);
    const vacio = constancia([], VIERNES);
    expect(vacio.diasEntrenados).toBe(0);
    expect(pintados(vacio)).toEqual([]);
    expect(constancia([], VIERNES, 0).semanas).toHaveLength(1);
    expect(constancia([], VIERNES, Number.POSITIVE_INFINITY).semanas).toHaveLength(13);
    expect(constancia([], VIERNES, Number.NaN).semanas).toHaveLength(13);
  });
});

describe("semanas en pausa en la constancia (REQ-F10-11)", () => {
  const pausa = (semanaDesde: string, semanaHasta: string) => ({
    id: `pausa-${semanaDesde}`,
    semanaDesde,
    semanaHasta,
    motivo: "" as const,
    terminoAntes: false,
  });

  it("TST-F10-032 las semanas de una pausa declarada quedan marcadas y las demás no", () => {
    const c = constancia([], VIERNES, 4, [pausa("2026-11-16", "2026-11-23")]);
    expect(c.semanas.map((s) => `${s.lunes}:${s.pausa}`)).toEqual([
      "2026-11-09:false",
      "2026-11-16:true",
      "2026-11-23:true",
      "2026-11-30:false",
    ]);
    expect(textoSemanaConstancia(c.semanas[1] as (typeof c.semanas)[number])).toBe(
      "Semana del 16 nov (en pausa): sin sesiones",
    );
  });

  it("TST-F10-032 sin pausas ninguna semana se marca", () => {
    expect(constancia([], VIERNES, 4).semanas.some((s) => s.pausa)).toBe(false);
  });
});
