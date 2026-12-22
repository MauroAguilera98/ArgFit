// REQ-F7-06 · TST-F7-060 · TASK-D3-27
// REQ-F3-02 · TST-F3-004 · TST-F3-005 · TST-F3-028 · TASK-F3-06
// REQ-F7-14 · TST-F7-035 · TST-F7-036 · TST-F7-037 · TST-F7-038 · TASK-F7-02
// REQ-F7-06 · REQ-F7-07 · REQ-F7-08 · REQ-F7-09 · REQ-F7-10 · TST-F7-015 · TST-F7-016 · TST-F7-017 · TST-F7-018 · TST-F7-019 · TST-F7-020 · TST-F7-021 · TST-F7-022 · TST-F7-023 · TST-F7-024 · TST-F7-025 · TST-F7-026 · TST-F7-027 · TST-F7-041 · TST-F7-042 · TASK-D3-02 · TASK-F7-04
// TST-F7-057 · TST-F7-058 · TASK-F7-07
// TST-F7-048 · TST-F7-049 · TST-F7-050 · TST-F7-051 · TASK-F7-05
// TST-F7-054 · TST-F7-055 · TASK-F7-06
import { describe, expect, it } from "vitest";
import {
  disciplina,
  fuerza,
  ITEMS_POSTURA,
  movilidad,
  percentilAprox,
  postura,
  puntajeDeTest,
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
    // Sin RIR anotado (cuenta 0, PAR-24): los ejemplos de F7 son series como al fallo. TST-F7-054 y 055 lo anotan.
    rir: null,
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

  it("TST-F7-015 persona de ejemplo con zona lumbar: prensa 160 × 10, hip thrust 100 × 8, remo con apoyo 25 por mancuerna × 10 da 57", () => {
    // D133: la carga del remo con mancuernas es por mancuerna (25 + 25 = 50 entre las dos).
    const series = [serie("prensa", 160, 10), serie("hip-thrust", 100, 8), serie("remo-con-apoyo", 25, 10)];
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

  it("TST-F7-017 mujer de 60 kg con sentadilla 50 × 8 y ningún otro ejercicio base: Fuerza 49 (factor de PAR-73)", () => {
    expect(fuerza([serie("sentadilla", 50, 8)], [conPeso(60)], { sexo: "mujer" }, AHORA).valor).toBe(49);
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

  it("TST-F7-060 un test de fuerza nuevo reemplaza lo anterior de ese ejercicio, también si da menos, y no toca a los demás", () => {
    const antes = [
      test("fuerza", { sentadilla: 12000, "press-banca": 8000 }, 30, { pesoCorporal: 75 }),
      { ...serie("EJ-001", 100, 5), confirmadaEn: AHORA - 20 * DIA_MS, diaLogico: diaLogico(AHORA - 20 * DIA_MS) },
    ] as const;
    const nuevo = test("fuerza", { sentadilla: 9000 }, 4, { pesoCorporal: 75 });
    const de = (r: ReturnType<typeof fuerza>) =>
      Object.fromEntries(
        (r.datos.ejercicios as { ejercicioId: string; rm1: number }[]).map((e) => [e.ejercicioId, e.rm1]),
      );
    expect(de(fuerza([antes[1]], [antes[0]], hombre, AHORA))).toEqual({ sentadilla: 12000, "press-banca": 8000 });
    expect(de(fuerza([antes[1]], [antes[0], nuevo], hombre, AHORA))).toEqual({ sentadilla: 9000, "press-banca": 8000 });
  });

  it("TST-F7-060 lo que se registra después de la marca sigue contando, y un test solo de peso no reemplaza nada", () => {
    const marca = test("fuerza", { sentadilla: 9000 }, 4, { pesoCorporal: 75 });
    const despues = { ...serie("EJ-001", 80, 8), confirmadaEn: AHORA - DIA_MS, diaLogico: diaLogico(AHORA - DIA_MS) };
    const rm = (r: ReturnType<typeof fuerza>) => (r.datos.ejercicios as { rm1: number }[])[0]?.rm1;
    expect(rm(fuerza([despues], [marca], hombre, AHORA))).toBe(10133); // 80 × (30 + 8) ÷ 30
    expect(rm(fuerza([], [marca, test("fuerza", {}, 1, { pesoCorporal: 75 })], hombre, AHORA))).toBe(9000);
  });

  it("TST-F7-048 series de una sesión guardadas con el código del ejercicio (EJ-001 80 × 8 y EJ-025 60 × 8): Fuerza 55, igual que con las marcas", () => {
    const r = fuerza([serie("EJ-001", 80, 8), serie("EJ-025", 60, 8)], [conPeso(75)], hombre, AHORA);
    expect(r.valor).toBe(55);
    expect(r.valor).toBe(
      fuerza([serie("sentadilla", 80, 8), serie("press-banca", 60, 8)], [conPeso(75)], hombre, AHORA).valor,
    );
    // Los resultados se agrupan por clave de PAR-25, no por código.
    expect((r.datos.ejercicios as { ejercicioId: string }[]).map((e) => e.ejercicioId)).toEqual([
      "press-banca",
      "sentadilla",
    ]);
  });

  it("TST-F7-048 la clave y el código del mismo ejercicio base cuentan como uno solo (el mejor 1RM)", () => {
    const r = fuerza([serie("EJ-001", 80, 8), serie("sentadilla", 60, 8)], [conPeso(75)], hombre, AHORA);
    expect(r.datos.ejercicios).toHaveLength(1);
    expect(r.valor).toBe(fuerza([serie("sentadilla", 80, 8)], [conPeso(75)], hombre, AHORA).valor);
  });

  it("TST-F7-049 remo con apoyo con mancuernas (EJ-040) 25 kg por mancuerna × 10: cuentan las dos y da 59", () => {
    const r = fuerza([serie("EJ-040", 25, 10)], [conPeso(75)], hombre, AHORA);
    expect(r.valor).toBe(59); // 50 × (1 + 10 ÷ 30) = 66,67 ÷ 75 ÷ 1,5 = 59,26
    expect((r.datos.ejercicios as { ejercicioId: string; rm1: number }[])[0]).toMatchObject({
      ejercicioId: "remo-con-apoyo",
      rm1: 6667,
    });
  });

  it("TST-F7-049 la marca del test del remo (26,66 kg por mancuerna) también suma las dos: da 47", () => {
    const marca = test("fuerza", { "remo-con-apoyo": 2666 }, 4, { pesoCorporal: 75 });
    expect(fuerza([], [marca], hombre, AHORA).valor).toBe(47); // 53,32 ÷ 75 ÷ 1,5 = 47,4
  });

  it("TST-F7-050 dominadas sin lastre (EJ-044, carga 0) × 8 cuentan con el peso corporal: 1RM 95 kg y da 70", () => {
    const r = fuerza([serie("EJ-044", 0, 8)], [conPeso(75)], hombre, AHORA);
    expect(r.valor).toBe(70); // 75 × (1 + 8 ÷ 30) = 95 ÷ 75 ÷ 1,8 = 70,37
    expect((r.datos.ejercicios as { ejercicioId: string; rm1: number }[])[0]).toMatchObject({
      ejercicioId: "dominada",
      rm1: 9500,
    });
  });

  it("TST-F7-050 con dominadas con lastre (EJ-045) de 10 kg × 5 cuenta la mejor de las dos: 1RM 99,1 kg y da 73", () => {
    const r = fuerza([serie("EJ-044", 0, 8), serie("EJ-045", 10, 5)], [conPeso(75)], hombre, AHORA);
    expect(r.valor).toBe(73); // 85 × (1 + 5 ÷ 30) = 99,17 ÷ 75 ÷ 1,8 = 73,46
    expect(r.datos.ejercicios).toHaveLength(1);
  });

  it("TST-F7-050 la marca de dominadas del test ya trae el peso corporal: no se le suma nada", () => {
    const marca = test("fuerza", { dominada: 9500 }, 4, { pesoCorporal: 75 });
    expect(fuerza([], [marca], hombre, AHORA).valor).toBe(70);
  });

  it("TST-F7-050 una serie de dominadas con carga negativa o no numérica no cuenta", () => {
    const malas = [
      serie("EJ-044", -5, 8),
      serie("EJ-045", -5, 5),
      serie("EJ-044", 0, 8, 3, { carga: Number.NaN }),
      serie("EJ-045", 0, 5, 3, { carga: Number.POSITIVE_INFINITY }),
    ];
    expect(fuerza(malas, [conPeso(75)], hombre, AHORA).valor).toBeNull();
  });

  it("TST-F7-050 sin peso corporal, las dominadas no se pueden medir: Fuerza sigue sin medir", () => {
    expect(fuerza([serie("EJ-044", 0, 8)], [], hombre, AHORA).valor).toBeNull();
  });

  it("TST-F7-051 sentadilla goblet (EJ-003, no es base) 30 × 8 y dominadas × 12 no cambian el 55", () => {
    const base = [serie("EJ-001", 80, 8), serie("EJ-025", 60, 8)];
    const ruido = [serie("EJ-003", 30, 8), serie("EJ-044", 0, 12)];
    expect(fuerza([...base, ...ruido], [conPeso(75)], hombre, AHORA).valor).toBe(55);
  });

  it("TST-F7-054 sentadilla 80 × 8 y press banca 60 × 8 con RIR 2 cuentan como de 10 reps: Fuerza 58, no 55", () => {
    const conRir = [serie("EJ-001", 80, 8, 3, { rir: 2 }), serie("EJ-025", 60, 8, 3, { rir: 2 })];
    const r = fuerza(conRir, [conPeso(75)], hombre, AHORA);
    // 80 × 40 ÷ 30 = 106,67 ÷ 75 ÷ 2,5 = 56,89 · 60 × 40 ÷ 30 = 80 ÷ 75 ÷ 1,75 = 60,95 → 58,92.
    expect(r.valor).toBe(58);
    expect((r.datos.ejercicios as { ejercicioId: string; rm1: number }[]).map((e) => e.rm1)).toEqual([8000, 10667]);
    // Las mismas series sin RIR anotado dan lo de siempre, y con RIR 0 también.
    const sinRir = [serie("EJ-001", 80, 8), serie("EJ-025", 60, 8)];
    expect(fuerza(sinRir, [conPeso(75)], hombre, AHORA).valor).toBe(55);
    const rir0 = [serie("EJ-001", 80, 8, 3, { rir: 0 }), serie("EJ-025", 60, 8, 3, { rir: 0 })];
    expect(fuerza(rir0, [conPeso(75)], hombre, AHORA).valor).toBe(55);
  });

  it("TST-F7-054 en las dominadas el RIR también cuenta, sobre el peso corporal más el lastre", () => {
    // 75 kg × (30 + 6 + 2) ÷ 30 = 95 kg, lo mismo que × 8 sin RIR (TST-F7-050): da 70.
    expect(fuerza([serie("EJ-044", 0, 6, 3, { rir: 2 })], [conPeso(75)], hombre, AHORA).valor).toBe(70);
  });

  it("TST-F7-055 las marcas del test no cambian y una serie de más de 10 reps efectivas no cuenta: Fuerza sigue en 55", () => {
    const marcas = test("fuerza", { sentadilla: 10133, "press-banca": 7600 }, 4, { pesoCorporal: 75 });
    expect(fuerza([], [marcas], hombre, AHORA).valor).toBe(55);
    // Sentadilla 90 × 8 con RIR 3 son 11 efectivas: no cuenta. Sin el RIR (114 kg) subiría el puntaje.
    expect(fuerza([serie("EJ-001", 90, 8, 3, { rir: 3 })], [marcas], hombre, AHORA).valor).toBe(55);
    expect(fuerza([serie("EJ-001", 90, 8)], [marcas], hombre, AHORA).valor).toBeGreaterThan(55);
    // Solo con esa serie, Fuerza queda sin medir.
    expect(fuerza([serie("EJ-001", 90, 8, 3, { rir: 3 })], [conPeso(75)], hombre, AHORA).valor).toBeNull();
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
    expect(rangoDe(Number(r.valor), "movilidad")).toBe("C");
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

  it("TST-F7-018 Postura con 6 de 9 da 66: la pelvis de un chequeo anterior a D119 no cuenta", () => {
    expect(postura([test("postura", { cabeza: 2, hombros: 2, lumbar: 2, pelvis: 1 })]).valor).toBe(66);
    expect(postura([test("postura", { cabeza: 3, hombros: 3, lumbar: 3, pelvis: 3 })]).valor).toBe(100);
  });

  it("TST-F3-004 Postura con cabeza 2, hombros 1 y lumbar 3 da 66 (100 × 6 ÷ 9), sin ítem de pelvis", () => {
    expect(ITEMS_POSTURA).toEqual(["cabeza", "hombros", "lumbar"]);
    const m = postura([test("postura", { cabeza: 2, hombros: 1, lumbar: 3 })]);
    expect(m.valor).toBe(66);
    expect(m.regla).toBe("100 × suma de los 3 ítems del chequeo (de 0 a 3) ÷ 9.");
  });

  it("TST-F3-005 un chequeo de postura incompleto o con un ítem que falta no da medida", () => {
    expect(postura([test("postura", { cabeza: 2, hombros: 1, lumbar: 3 }, 5, { completo: false })]).valor).toBeNull();
    expect(postura([test("postura", { cabeza: 2, hombros: 1, pelvis: 3 })]).valor).toBeNull();
  });

  it("TST-F3-028 un chequeo de antes de D119 con cabeza 2, hombros 1, lumbar 3 y pelvis 0 da 66 y conserva la pelvis", () => {
    const viejo = test("postura", { cabeza: 2, hombros: 1, lumbar: 3, pelvis: 0 });
    expect(puntajeDeTest("postura", viejo)).toBe(66);
    expect(postura([viejo]).valor).toBe(66);
    expect(viejo.valores.pelvis).toBe(0);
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

  it("TST-F7-041 Resistencia sin flexiones y con plancha de 90 s: 50, provisoria por la plancha (y al revés, por las flexiones)", () => {
    const soloPlancha = resistencia([test("resistencia", { plancha: 90 })]);
    expect(soloPlancha.valor).toBe(50);
    expect(soloPlancha.provisorio).toBe("plancha");
    const soloFlexiones = resistencia([test("resistencia", { flexiones: 20 })]);
    expect(soloFlexiones.valor).toBe(50);
    expect(soloFlexiones.provisorio).toBe("flexiones");
    // Manda el último test: uno completo después de uno a medias deja de ser provisorio.
    const despues = resistencia([
      test("resistencia", { plancha: 90 }, 10),
      test("resistencia", { flexiones: 20, plancha: 90 }, 2),
    ]);
    expect(despues.provisorio).toBeNull();
  });

  it("TST-F7-042 Resistencia con 20 flexiones y plancha de 90 s: 50 sin provisorio; sin test, tampoco", () => {
    const r = resistencia([test("resistencia", { flexiones: 20, plancha: 90 })]);
    expect(r.valor).toBe(50);
    expect(r.provisorio).toBeNull();
    expect(resistencia([]).provisorio).toBeNull();
    // El puntaje no cambia por ser provisorio: es el mismo que da `puntajeDeTest`.
    const t = test("resistencia", { plancha: 90 });
    expect(resistencia([t]).valor).toBe(puntajeDeTest("resistencia", t));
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

describe("Rango de la medida más reciente (PAR-21, PAR-22, PAR-41, PAR-42, D153)", () => {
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
    for (const [p, r] of esperado) expect(rangoDe(p, "movilidad")).toBe(r);
    expect(() => rangoDe(101, "movilidad")).toThrow(RangeError);
    expect(() => rangoDe(-1, "movilidad")).toThrow(RangeError);
  });

  it("TST-F7-023 un test de 70 (B) hace 5 semanas y uno de 55 (C) hace 3: rango C con 55 (D153)", () => {
    const r = rangoMostrado([fila("movilidad", 35, 70), fila("movilidad", 21, 55)], AHORA);
    expect(r.valor.rango).toBe("C");
    expect(r.valor.puntajeActual).toBe(55);
    expect(r.valor.aRevalidar).toBe(false);
  });

  it("TST-F7-057 el rango sigue a la medida más reciente en los 5 atributos, también hacia abajo", () => {
    const atributos: Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
    for (const a of atributos) {
      for (const [antes, despues] of [
        [100, 0],
        [65, 10],
        [10, 95],
        [45, 44],
      ] as const) {
        const r = rangoMostrado([fila(a, 1, antes), fila(a, 0, despues)], AHORA);
        expect(r.valor.puntajeActual).toBe(despues);
        expect(r.valor.rango).toBe(rangoDe(despues, a));
      }
    }
  });

  it("TST-F7-058 con el puntaje del último test del día como actual, el rango sale de ese puntaje y no del máximo", () => {
    const r = rangoMostrado([fila("resistencia", 3, 70), fila("resistencia", 0, 65)], AHORA, 10);
    expect(r.valor.puntajeActual).toBe(10);
    expect(r.valor.rango).toBe("E");
  });

  it("TST-F7-024 con el último test hace 9 semanas el rango B se atenúa como a revalidar, sin bajar", () => {
    const r = rangoMostrado([fila("movilidad", 90, 50), fila("movilidad", 63, 70)], AHORA);
    expect(r.valor.rango).toBe("B");
    expect(r.valor.aRevalidar).toBe(true);
    // Borde: 55 días no es revalidar, 56 días (8 semanas) sí.
    expect(rangoMostrado([fila("movilidad", 55, 70)], AHORA).valor.aRevalidar).toBe(false);
    expect(rangoMostrado([fila("movilidad", 56, 70)], AHORA).valor.aRevalidar).toBe(true);
  });

  it("TST-F7-025 el re-test después de revalidar fija el rango aunque sea más bajo", () => {
    const r = rangoMostrado([fila("movilidad", 100, 70), fila("movilidad", 0, 45)], AHORA);
    expect(r.valor.rango).toBe("C");
    expect(r.valor.aRevalidar).toBe(false);
    // Una medida posterior más alta lo sube.
    const mas = rangoMostrado([fila("movilidad", 100, 70), fila("movilidad", 10, 45), fila("movilidad", 0, 62)], AHORA);
    expect(mas.valor.rango).toBe("B");
  });

  it("TST-F7-023 mientras haya medidas no hay revalidación aunque el puntaje no cambie", () => {
    const filas = [0, 7, 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84].map((d) => fila("movilidad", d, 70));
    expect(rangoMostrado(filas, AHORA).valor.aRevalidar).toBe(false);
  });

  it("TST-F7-024 sin filas el rango es sin medir y nunca baja con el paso del tiempo", () => {
    expect(rangoMostrado([], AHORA).valor.rango).toBeNull();
    const filas = [fila("fuerza", 400, 85)]; // 85 es A con PAR-74 (con PAR-21 era 80)
    for (const dias of [0, 60, 365, 3650]) {
      expect(rangoMostrado(filas, AHORA + dias * DIA_MS).valor.rango).toBe("A");
    }
  });

  it("TST-F7-024 no importa el orden de las filas", () => {
    const filas = [fila("movilidad", 100, 70), fila("movilidad", 30, 45), fila("movilidad", 5, 62)];
    expect(rangoMostrado([...filas].reverse(), AHORA)).toEqual(rangoMostrado(filas, AHORA));
  });
});

describe("Rango de Fuerza por percentil (PAR-73, PAR-74)", () => {
  const ORDEN = ["E", "D", "C", "B", "A", "S"];
  const atributos: Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];

  it("TST-F7-035 un puntaje de Fuerza de 66 es rango B y cae alrededor del percentil 50", () => {
    expect(rangoDe(66, "fuerza")).toBe("B");
    expect(percentilAprox(66)).toBe(50);
  });

  it("TST-F7-036 los cortes de Fuerza: 99 es A y solo 100 es S", () => {
    const esperado: [number, string][] = [
      [0, "E"],
      [36, "E"],
      [37, "D"],
      [49, "D"],
      [50, "C"],
      [64, "C"],
      [65, "B"],
      [81, "B"],
      [82, "A"],
      [99, "A"],
      [100, "S"],
    ];
    for (const [p, r] of esperado) expect(rangoDe(p, "fuerza")).toBe(r);
  });

  it("TST-F7-037 con 90, Movilidad es S (PAR-21) y Fuerza es A (PAR-74)", () => {
    expect(rangoDe(90, "movilidad")).toBe("S");
    expect(rangoDe(90, "fuerza")).toBe("A");
    for (const a of ["postura", "resistencia", "disciplina"] as const) expect(rangoDe(90, a)).toBe("S");
  });

  it("TST-F7-037 rangoMostrado usa el atributo de sus filas", () => {
    const fila = (atributo: Atributo): PuntajeMedido => ({
      id: `${atributo}:${diaLogico(AHORA)}`,
      atributo,
      diaLogico: diaLogico(AHORA),
      fecha: AHORA,
      puntaje: 90,
      datos: {},
    });
    expect(rangoMostrado([fila("fuerza")], AHORA).valor.rango).toBe("A");
    expect(rangoMostrado([fila("movilidad")], AHORA).valor.rango).toBe("S");
  });

  it("TST-F7-036 el rango no baja al subir el puntaje, en ningún atributo", () => {
    for (const a of atributos) {
      let previo = 0;
      for (let p = 0; p <= 100; p++) {
        const i = ORDEN.indexOf(rangoDe(p, a));
        expect(i).toBeGreaterThanOrEqual(previo);
        previo = i;
      }
    }
  });

  it("TST-F7-035 el percentil sigue la recta por tramos de PAR-74, redondeado hacia abajo a múltiplo de 5", () => {
    const esperado: [number, number][] = [
      [0, 0],
      [37, 5],
      [50, 20],
      [65, 50],
      [82, 80],
      [100, 95],
      [99, 90],
      [66, 50],
    ];
    for (const [p, q] of esperado) expect(percentilAprox(p)).toBe(q);
    let previo = 0;
    for (let p = 0; p <= 100; p++) {
      const q = percentilAprox(p);
      expect(q % 5).toBe(0);
      expect(q).toBeGreaterThanOrEqual(previo);
      previo = q;
    }
    expect(() => percentilAprox(101)).toThrow(RangeError);
    expect(() => percentilAprox(-1)).toThrow(RangeError);
  });

  it("TST-F7-015 el factor de la mujer en el puntaje de Fuerza es 0,85 y sin dato 0,925", () => {
    const series = [serie("press-banca", 40, 8)];
    const v = (sexo: string) => {
      const e = fuerza(series, [conPeso(60)], { sexo }, AHORA).datos.ejercicios;
      return Array.isArray(e) ? Number(e[0]?.puntaje) : Number.NaN;
    };
    expect(v("hombre")).toBeCloseTo((v("mujer") * 0.85) / 1, 1);
    expect(v("")).toBeCloseTo((v("hombre") * 1) / 0.925, 1);
  });
});
