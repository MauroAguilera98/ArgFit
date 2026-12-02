// REQ-F7-06 · REQ-F7-07 · REQ-F7-08 · REQ-F7-09 · REQ-F7-10 · TST-F7-015 · TST-F7-016 · TST-F7-017 · TST-F7-018 · TST-F7-019 · TST-F7-020 · TST-F7-021 · TST-F7-022 · TST-F7-023 · TST-F7-024 · TST-F7-025 · TST-F7-026 · TST-F7-027 · TASK-D3-02
import { describe, expect, it } from "vitest";
import {
  disciplina,
  fuerza,
  movilidad,
  postura,
  rangoDe,
  rangoMostrado,
  resistencia,
  ultimoPesoCorporal,
} from "./atributos";
import { inicioDeDia } from "./semana";
import { diaLogico, sumarDias } from "./tiempo";
import type { Atributo, Pausa, Plan, PuntajeMedido, Serie, Sesion, TestFisico } from "./tipos";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime();
const AHORA = local(2026, 12, 2);
const DIA_MS = 86_400_000;

function serie(
  ejercicioId: string,
  cargaKg: number,
  reps: number | null,
  hace = 3,
  parcial: Partial<Serie> = {},
): Serie {
  const confirmadaEn = AHORA - hace * DIA_MS;
  return {
    id: `s-${ejercicioId}-${hace}-${cargaKg}-${reps}:0:${ejercicioId}:1`,
    sesionId: `s-${ejercicioId}-${hace}`,
    ejercicioId,
    diaLogico: diaLogico(confirmadaEn),
    carga: Math.round(cargaKg * 100),
    cargaIngresada: cargaKg,
    unidad: "kg",
    reps,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn,
    ...parcial,
  };
}

function test(tipo: string, valores: Record<string, number>, hace = 5, parcial: Partial<TestFisico> = {}): TestFisico {
  return {
    id: `t-${tipo}-${hace}`,
    tipo,
    fecha: AHORA - hace * DIA_MS,
    valores,
    completo: true,
    pesoCorporal: null,
    ...parcial,
  };
}
const conPeso = (kg: number, hace = 20): TestFisico =>
  test("movilidad", {}, hace, { id: `peso-${kg}`, pesoCorporal: kg, completo: false });
const hombre = { sexo: "hombre" };

describe("Fuerza (PAR-23, PAR-24, PAR-25, PAR-49)", () => {
  it("TST-F7-015 hombre de 75 kg con sentadilla 80 × 8 y press banca 60 × 8: Fuerza 55", () => {
    const r = fuerza([serie("sentadilla", 80, 8), serie("press-banca", 60, 8)], [conPeso(75)], hombre, AHORA);
    expect(r.valor).toBe(55);
    expect(r.datos.pesoCorporal).toBe(75);
  });

  it("TST-F7-015 ejemplo de Mauro con zona lumbar: prensa 160 × 10, hip thrust 100 × 8, remo con apoyo 50 × 10 da 57", () => {
    const series = [serie("prensa", 160, 10), serie("hip-thrust", 100, 8), serie("remo-con-apoyo", 50, 10)];
    expect(fuerza(series, [conPeso(75)], hombre, AHORA).valor).toBe(57);
  });

  it("TST-F7-016 una serie de más de 10 reps, de calentamiento, sin reps o fuera de la ventana no cambia el resultado", () => {
    const base = [serie("sentadilla", 80, 8), serie("press-banca", 60, 8)];
    const antes = fuerza(base, [conPeso(75)], hombre, AHORA).valor;
    const ruido = [
      serie("sentadilla", 60, 15),
      serie("sentadilla", 300, 5, 3, { calentamiento: true }),
      serie("sentadilla", 300, null),
      serie("sentadilla", 300, 0),
      serie("sentadilla", 300, 5, 56),
      serie("remo-inventado", 100, 8),
    ];
    expect(fuerza([...base, ...ruido], [conPeso(75)], hombre, AHORA).valor).toBe(antes);
  });

  it("TST-F7-016 la ventana es de 8 semanas: a los 55 días entra y a los 56 no", () => {
    expect(fuerza([serie("sentadilla", 80, 8, 55)], [conPeso(75)], hombre, AHORA).valor).not.toBeNull();
    expect(fuerza([serie("sentadilla", 80, 8, 56)], [conPeso(75)], hombre, AHORA).valor).toBeNull();
  });

  it("TST-F7-016 de cada ejercicio cuenta el mejor 1RM estimado de la ventana", () => {
    const una = fuerza([serie("sentadilla", 80, 8)], [conPeso(75)], hombre, AHORA).valor;
    const dos = fuerza(
      [serie("sentadilla", 80, 8), serie("sentadilla", 60, 6, 10)],
      [conPeso(75)],
      hombre,
      AHORA,
    ).valor;
    expect(dos).toBe(una);
  });

  it("TST-F7-017 mujer de 60 kg con sentadilla 50 × 8 y ningún otro ejercicio base: Fuerza 60", () => {
    expect(fuerza([serie("sentadilla", 50, 8)], [conPeso(60)], { sexo: "mujer" }, AHORA).valor).toBe(60);
  });

  it("TST-F7-015 el factor por sexo ordena los puntajes: hombre ≤ sin dato ≤ mujer, y ninguno pasa de 100", () => {
    const series = [serie("press-banca", 70, 6)];
    const h = fuerza(series, [conPeso(75)], { sexo: "hombre" }, AHORA).valor;
    const s = fuerza(series, [conPeso(75)], { sexo: "" }, AHORA).valor;
    const m = fuerza(series, [conPeso(75)], { sexo: "mujer" }, AHORA).valor;
    expect(h).not.toBeNull();
    expect(Number(h)).toBeLessThanOrEqual(Number(s));
    expect(Number(s)).toBeLessThanOrEqual(Number(m));
    expect(fuerza([serie("press-banca", 400, 1)], [conPeso(50)], { sexo: "mujer" }, AHORA).valor).toBe(100);
  });

  it("TST-F7-015 sin peso corporal cargado, Fuerza queda sin medir (no 0)", () => {
    const r = fuerza([serie("sentadilla", 80, 8)], [], hombre, AHORA);
    expect(r.valor).toBeNull();
    expect(r.explicacion.length).toBeGreaterThan(0);
  });

  it("TST-F7-015 sin series de ejercicios base, Fuerza queda sin medir", () => {
    expect(fuerza([], [conPeso(75)], hombre, AHORA).valor).toBeNull();
  });

  it("TST-F7-015 usa el último peso corporal, no el primero", () => {
    expect(ultimoPesoCorporal([conPeso(90, 40), conPeso(75, 10), test("resistencia", {}, 1)])).toBe(75);
    expect(ultimoPesoCorporal([])).toBeNull();
  });

  it("TST-F7-015 una marca de fuerza del test (1RM estimado) cuenta como dato de la ventana", () => {
    const marca = test("fuerza", { sentadilla: 10133 }, 4, { pesoCorporal: 75 });
    expect(fuerza([], [marca], hombre, AHORA).valor).toBe(54); // 101,33 ÷ 75 ÷ 2,5 = 54,04
  });

  it("TST-F7-026 la explicación trae cada ejercicio con su puntaje, el peso corporal y la fórmula", () => {
    const r = fuerza([serie("sentadilla", 80, 8), serie("press-banca", 60, 8)], [conPeso(75)], hombre, AHORA);
    expect(r.datos.ejercicios).toHaveLength(2);
    expect(r.regla).toMatch(/1RM/);
    expect(r.explicacion).toContain("75");
    expect(r.explicacion).toContain("sentadilla");
    expect(r.explicacion).toContain("press-banca");
  });
});

describe("Movilidad, Postura y Resistencia (PAR-26, PAR-27, PAR-28)", () => {
  const zonas = (a: number, b: number, c: number, d: number, e: number) => ({
    hombros: a,
    toracica: b,
    cadera: c,
    isquiotibiales: d,
    tobillos: e,
  });

  it("TST-F7-018 zonas 2, 3, 1, 2, 3 dan Movilidad 55, rango C", () => {
    const r = movilidad([test("movilidad", zonas(2, 3, 1, 2, 3))]);
    expect(r.valor).toBe(55);
    expect(rangoDe(Number(r.valor))).toBe("C");
  });

  it("TST-F7-018 cada zona toma el lado peor", () => {
    const valores = { hombros_izq: 4, hombros_der: 2, toracica: 3, cadera: 1, isquiotibiales: 2, tobillos: 3 };
    expect(movilidad([test("movilidad", valores)]).valor).toBe(55);
  });

  it("TST-F7-018 usa el último test completo: un test a mitad o más viejo no pisa al último", () => {
    const viejo = test("movilidad", zonas(4, 4, 4, 4, 4), 40);
    const reciente = test("movilidad", zonas(2, 3, 1, 2, 3), 10);
    const aMitad = test("movilidad", zonas(0, 0, 0, 0, 0), 2, { completo: false });
    expect(movilidad([viejo, aMitad, reciente]).valor).toBe(55);
  });

  it("TST-F7-019 sin ningún test completo, Postura y Movilidad dicen sin medir (null, no 0)", () => {
    expect(postura([]).valor).toBeNull();
    expect(movilidad([test("movilidad", zonas(1, 1, 1, 1, 1), 3, { completo: false })]).valor).toBeNull();
    expect(postura([]).explicacion.length).toBeGreaterThan(0);
  });

  it("TST-F7-019 un test con una zona que falta o un valor fuera de 0 a 4 no se usa", () => {
    expect(movilidad([test("movilidad", { hombros: 2, toracica: 2 })]).valor).toBeNull();
    expect(movilidad([test("movilidad", zonas(5, 1, 1, 1, 1))]).valor).toBeNull();
    expect(movilidad([test("movilidad", zonas(-1, 1, 1, 1, 1))]).valor).toBeNull();
  });

  it("TST-F7-018 Postura con 7 de 12 da 58", () => {
    expect(postura([test("postura", { cabeza: 2, hombros: 2, lumbar: 2, pelvis: 1 })]).valor).toBe(58);
    expect(postura([test("postura", { cabeza: 3, hombros: 3, lumbar: 3, pelvis: 3 })]).valor).toBe(100);
  });

  it("TST-F7-018 Resistencia con 22 flexiones y plancha de 75 s da 48", () => {
    expect(resistencia([test("resistencia", { flexiones: 22, plancha: 75 })]).valor).toBe(48);
    expect(resistencia([test("resistencia", { flexiones: 80, plancha: 900 })]).valor).toBeNull(); // plancha fuera de 0–600 s
    expect(resistencia([test("resistencia", { flexiones: 80, plancha: 600 })]).valor).toBe(100);
  });

  it("TST-F7-027 Resistencia con solo la plancha lo dice: las flexiones no se midieron", () => {
    const r = resistencia([test("resistencia", { plancha: 90 })]);
    expect(r.valor).toBe(50);
    expect(r.datos.flexiones).toBeNull();
    expect(r.explicacion).toMatch(/flexiones/);
  });
});

describe("Disciplina (PAR-29)", () => {
  // Hoy es miércoles 2/12/2026; las 4 semanas cerradas son las del 2/11, 9/11, 16/11 y 23/11.
  const LUNES_ACTUAL = "2026-11-30";
  const semanasAtras = (n: number) => sumarDias(LUNES_ACTUAL, -7 * n);
  const plan = (dias: number[]): Plan[] => [
    { id: "p", desde: local(2026, 1, 1), versionRutinaId: "v1", diasSemana: dias, movimientos: [] },
  ];
  const pausaDe = (semana: string): Pausa => ({
    id: `p-${semana}`,
    semanaDesde: semana,
    semanaHasta: semana,
    motivo: "",
    terminoAntes: false,
  });

  /** `porSemana[i]` sesiones de fuerza hechas en la semana cerrada `i + 1` hacia atrás (i = 0 es la más reciente). */
  function sesiones(porSemana: number[]) {
    const ss: Sesion[] = [];
    const series: Serie[] = [];
    porSemana.forEach((n, i) => {
      for (let k = 0; k < n; k++) {
        const dia = sumarDias(semanasAtras(i + 1), k);
        const inicio = inicioDeDia(dia) + 10 * 3_600_000;
        const id = `s-${i}-${k}`;
        ss.push({
          id,
          tipo: "fuerza",
          diaLogico: dia,
          inicio,
          fin: inicio + 3_600_000,
          creadaEn: inicio,
          estado: "completa",
          versionRutinaId: "v1",
          diaDeRutina: 0,
          fotoPlan: [],
          marcasHecho: [],
          chequeoZonas: [],
          cerradaSola: false,
          cargadaDespues: false,
        });
        series.push(serie("sentadilla", 80, 8, 1, { id: `${id}:0:sentadilla:1`, sesionId: id, diaLogico: dia }));
      }
    });
    return { sesiones: ss, series };
  }
  const hechosDe = (porSemana: number[], dias = [1, 3, 5]) => ({ ...sesiones(porSemana), planes: plan(dias) });
  const SIEMPRE = local(2026, 1, 1);

  it("TST-F7-020 plan de 3 días y 10 de 12 sesiones en 4 semanas: Disciplina 83", () => {
    expect(disciplina(hechosDe([3, 3, 2, 2]), [], SIEMPRE, AHORA).valor).toBe(83);
  });

  it("TST-F7-021 con una semana en pausa se usan las 3 sin pausa: 8 de 9 da 88", () => {
    const h = hechosDe([3, 0, 3, 2]);
    expect(disciplina(h, [pausaDe(semanasAtras(2))], SIEMPRE, AHORA).valor).toBe(88);
    // La pausa no baja el puntaje: sin la pausa declarada esa semana de 0 hechas sí lo bajaría.
    expect(disciplina(h, [], SIEMPRE, AHORA).valor).toBe(66);
  });

  it("TST-F7-020 hacer más sesiones que las planificadas no pasa de 100", () => {
    expect(disciplina(hechosDe([4, 4, 4, 4]), [], SIEMPRE, AHORA).valor).toBe(100);
    const r = disciplina(hechosDe([5, 0, 3, 3]), [], SIEMPRE, AHORA);
    expect(r.valor).toBe(75); // mín(5, 3) + 0 + 3 + 3 = 9 de 12
  });

  it("TST-F7-022 con 4 días de uso (la semana del alta no cuenta) dice sin medir", () => {
    const inicio = local(2026, 11, 28);
    expect(disciplina(hechosDe([]), [], inicio, AHORA).valor).toBeNull();
  });

  it("TST-F7-020 con menos de 4 semanas de uso usa las semanas que hay", () => {
    // Alta el martes 10/11: la semana del 9/11 no cuenta; cuentan la del 16/11 y la del 23/11.
    const inicio = local(2026, 11, 10);
    expect(disciplina(hechosDe([3, 2, 3, 3]), [], inicio, AHORA).valor).toBe(83); // 5 de 6
  });

  it("TST-F7-022 con todas las semanas en pausa o sin plan dice sin medir", () => {
    const todas = [1, 2, 3, 4].map((n) => pausaDe(semanasAtras(n)));
    expect(disciplina(hechosDe([3, 3, 3, 3]), todas, SIEMPRE, AHORA).valor).toBeNull();
    expect(disciplina({ sesiones: [], series: [], planes: [] }, [], SIEMPRE, AHORA).valor).toBeNull();
  });
});

describe("Rangos sin castigo (PAR-21, PAR-22, PAR-41, PAR-42)", () => {
  const fila = (atributo: Atributo, hace: number, puntaje: number): PuntajeMedido => {
    const fecha = AHORA - hace * DIA_MS;
    const dia = diaLogico(fecha);
    return { id: `${atributo}:${dia}`, atributo, diaLogico: dia, fecha, puntaje, datos: {} };
  };

  it("TST-F7-023 los límites de los rangos: E 0–19, D 20–39, C 40–59, B 60–74, A 75–89, S 90–100", () => {
    const esperado: [number, string][] = [
      [0, "E"],
      [19, "E"],
      [20, "D"],
      [39, "D"],
      [40, "C"],
      [59, "C"],
      [60, "B"],
      [74, "B"],
      [75, "A"],
      [89, "A"],
      [90, "S"],
      [100, "S"],
    ];
    for (const [p, r] of esperado) expect(rangoDe(p)).toBe(r);
    expect(() => rangoDe(101)).toThrow(RangeError);
    expect(() => rangoDe(-1)).toThrow(RangeError);
  });

  it("TST-F7-023 mejor rango B con puntaje actual 55 (C) y un test de hace 3 semanas: B y 55 hoy", () => {
    const r = rangoMostrado([fila("movilidad", 35, 70), fila("movilidad", 21, 55)], AHORA);
    expect(r.valor.rango).toBe("B");
    expect(r.valor.puntajeActual).toBe(55);
    expect(r.valor.aRevalidar).toBe(false);
  });

  it("TST-F7-024 con el último test hace 9 semanas el rango B se atenúa como a revalidar, sin bajar", () => {
    const r = rangoMostrado([fila("movilidad", 90, 70), fila("movilidad", 63, 55)], AHORA);
    expect(r.valor.rango).toBe("B");
    expect(r.valor.aRevalidar).toBe(true);
    // Borde: 55 días no es revalidar, 56 días (8 semanas) sí.
    expect(rangoMostrado([fila("movilidad", 55, 70)], AHORA).valor.aRevalidar).toBe(false);
    expect(rangoMostrado([fila("movilidad", 56, 70)], AHORA).valor.aRevalidar).toBe(true);
  });

  it("TST-F7-025 el re-test después de revalidar fija el rango aunque sea más bajo y abre una ventana nueva", () => {
    const r = rangoMostrado([fila("movilidad", 100, 70), fila("movilidad", 0, 45)], AHORA);
    expect(r.valor.rango).toBe("C");
    expect(r.valor.aRevalidar).toBe(false);
    // Una medida posterior más alta sube el rango dentro de la ventana nueva.
    const mas = rangoMostrado([fila("movilidad", 100, 70), fila("movilidad", 10, 45), fila("movilidad", 0, 62)], AHORA);
    expect(mas.valor.rango).toBe("B");
  });

  it("TST-F7-023 mientras haya medidas no hay revalidación aunque el puntaje no cambie", () => {
    const filas = [0, 7, 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84].map((d) => fila("movilidad", d, 70));
    expect(rangoMostrado(filas, AHORA).valor.aRevalidar).toBe(false);
  });

  it("TST-F7-024 sin filas el rango es sin medir y nunca baja con el paso del tiempo", () => {
    expect(rangoMostrado([], AHORA).valor.rango).toBeNull();
    const filas = [fila("fuerza", 400, 80)];
    for (const dias of [0, 60, 365, 3650]) {
      expect(rangoMostrado(filas, AHORA + dias * DIA_MS).valor.rango).toBe("A");
    }
  });

  it("TST-F7-024 no importa el orden de las filas", () => {
    const filas = [fila("movilidad", 100, 70), fila("movilidad", 30, 45), fila("movilidad", 5, 62)];
    expect(rangoMostrado([...filas].reverse(), AHORA)).toEqual(rangoMostrado(filas, AHORA));
  });
});
