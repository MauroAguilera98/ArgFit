// REQ-F6-01 · REQ-F6-02 · REQ-F6-03 · REQ-F6-12 · REQ-F6-15 · TST-F6-001 · TST-F6-002 · TST-F6-003 · TST-F6-004 · TST-F6-005 · TST-F6-006 · TST-F6-052 · TST-F6-007 · TST-F6-008 · TST-F6-009 · TST-F6-051 · TST-F6-034 · TST-F6-035 · TST-F6-040 · TST-F6-041 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TASK-D3-03 · TASK-D3-12 · REQ-F6-13 · TST-F6-068 · TST-F6-069 · TST-F6-070 · TST-F6-071 · TST-F6-072 · TASK-D3-15 · TST-F6-080 · TASK-D3-16
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";
import {
  acotarSemanal,
  bajarAlPaso,
  kgTexto,
  maximoPorTope,
  superaTope,
  superaTopeDeSemana,
  superaTopeSemanal,
  TOPE_SALTO_MINIMO,
  TOPES,
} from "./topes";

const local = (a: number, m: number, d: number, h = 12, min = 0) => new Date(a, m - 1, d, h, min).getTime();
/** Miércoles 2/12/2026; la semana en curso abrió el lunes 30/11 a las 04:00. */
const AHORA = local(2026, 12, 2);
const SENT = "EJ-SENT";

const ejercicio = (parcial: Partial<EjercicioCarga> = {}): EjercicioCarga => ({
  id: SENT,
  patron: "sentadilla",
  modo: "kg",
  paso: 250,
  cargaMinima: 2000,
  cargaAltaPara: [],
  estandar: 2500,
  ...parcial,
});
const contexto = (parcial: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [SENT]: "sentadilla", "EJ-BANCA": "empuje", "EJ-MILI": "empuje", "EJ-PESO": "bisagra" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
  ...parcial,
});

type Def = {
  kg: number;
  reps: number;
  rir?: number | null;
  calentamiento?: boolean;
  dolor?: number;
  punzante?: boolean;
};
type Reg = { sesiones: Sesion[]; series: Serie[] };

/** Una sesión con las series de un ejercicio (posición 0) y la foto del plan con su rango. */
function registrar(
  id: string,
  inicio: number,
  defs: Def[],
  opciones: { ejercicioId?: string; planificadas?: number; min?: number; max?: number; estado?: Sesion["estado"] } = {},
): Reg {
  const ejercicioId = opciones.ejercicioId ?? SENT;
  const sesion: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: opciones.estado ?? "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [
      {
        ejercicioId,
        series: opciones.planificadas ?? defs.length,
        repsMin: opciones.min ?? 6,
        repsMax: opciones.max ?? 10,
      },
    ],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:0:${ejercicioId}:${i + 1}`,
      sesionId: id,
      ejercicioId,
      diaLogico: sesion.diaLogico,
      carga: Math.round(d.kg * 100),
      cargaIngresada: d.kg,
      unidad: "kg",
      reps: d.reps,
      segundos: null,
      rir: d.rir === undefined ? 2 : d.rir,
      calentamiento: d.calentamiento ?? false,
      dolor: d.dolor ?? 0,
      punzante: d.punzante ?? false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesiones: [sesion], series };
}
const juntar = (...regs: Reg[]): Reg => ({
  sesiones: regs.flatMap((r) => r.sesiones),
  series: regs.flatMap((r) => r.series),
});
const tres = (kg: number, reps = 10, rir: number | null = 2): Def[] => [0, 1, 2].map(() => ({ kg, reps, rir }));
/** Sesión de la semana pasada (viernes 27/11) con 3 series. */
const previa = (kg: number, reps = 10, rir: number | null = 2) =>
  registrar("previa", local(2026, 11, 27, 18), tres(kg, reps, rir));
const sugerir = (e: EjercicioCarga, h: Reg, c = contexto(), ahora = AHORA) => sugerirCarga(e, h, c, ahora);
const kg = (c: number | null) => (c === null ? null : c / 100);

describe("aritmética entera de los topes (DES-D3, reglas comunes)", () => {
  it("TST-F6-005 100 kg con tope de 2,5 % deja exactamente 102,5 kg (en coma flotante 100 × 1,025 daría 102,4999…)", () => {
    expect(maximoPorTope(10000, TOPES.estricto.sesion)).toBe(10250);
    expect(superaTope(10250, 10000, TOPES.estricto.sesion)).toBe(false);
    expect(superaTope(10251, 10000, TOPES.estricto.sesion)).toBe(true);
    expect(superaTope(4200, 4000, TOPES.normal.sesion)).toBe(false); // 40 → 42 es justo 5 %
    expect(superaTope(2100, 2000, TOPES.normal.sesion)).toBe(false);
    expect(superaTope(2200, 2000, TOPES.normal.sesion)).toBe(true); // 20 → 22 es 10 %
  });

  it("TST-F6-007 acotar al paso: el tope se redondea hacia abajo al paso, y una carga ≤ tope queda como está", () => {
    expect(bajarAlPaso(7700, 250)).toBe(7500);
    expect(bajarAlPaso(7500, 250)).toBe(7500);
    expect(acotarSemanal(1900, 1800, 1000, 200)).toEqual({ carga: 1900, acotada: false }); // 19 kg con paso 2 sigue en 19
    expect(acotarSemanal(11500, 10000, TOPES.normal.semana, 250)).toEqual({ carga: 11000, acotada: true });
    expect(acotarSemanal(7750, 7000, TOPES.normal.semana, 250)).toEqual({ carga: 7500, acotada: true }); // tope 77 → 75
  });

  it("TST-F6-008 una carga escrita a mano sobre el tope semanal pide aviso; justo en el tope, no", () => {
    expect(superaTopeSemanal(11500, 10000, false)).toBe(true);
    expect(superaTopeSemanal(11000, 10000, false)).toBe(false);
    expect(superaTopeSemanal(10500, 10000, true)).toBe(false);
    expect(superaTopeSemanal(10501, 10000, true)).toBe(true); // modo estricto: 5 %
  });

  it("TST-F6-040 los números se muestran con coma y sin ceros de más", () => {
    expect(kgTexto(8250)).toBe("82,5");
    expect(kgTexto(8000)).toBe("80");
    expect(kgTexto(4750)).toBe("47,5");
    expect(kgTexto(125)).toBe("1,25");
  });
});

describe("doble progresión (REQ-F6-01, PAR-30, PAR-31)", () => {
  it("TST-F6-001 sentadilla 80 kg, 3 series de 10 con RIR 2: la próxima carga es 82,5 kg", () => {
    const s = sugerir(ejercicio(), previa(80));
    expect(kg(s.carga)).toBe(82.5);
    expect(s.regla).toBe("doble-progresion");
    expect(s.repsMax).toBe(10);
  });

  it("TST-F6-002 con 10, 10 y 9 reps la carga queda en 80 kg", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 80, reps: 10 },
      { kg: 80, reps: 10 },
      { kg: 80, reps: 9 },
    ]);
    expect(kg(sugerir(ejercicio(), h).carga)).toBe(80);
  });

  it("TST-F6-003 con una serie de RIR 1 la carga queda en 80 kg; sin RIR cargado tampoco sube", () => {
    const uno = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 80, reps: 10, rir: 2 },
      { kg: 80, reps: 10, rir: 1 },
      { kg: 80, reps: 10, rir: 2 },
    ]);
    expect(kg(sugerir(ejercicio(), uno).carga)).toBe(80);
    const sinRir = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 80, reps: 10, rir: null },
      { kg: 80, reps: 10, rir: 2 },
      { kg: 80, reps: 10, rir: 2 },
    ]);
    expect(kg(sugerir(ejercicio(), sinRir).carga)).toBe(80);
  });

  it("TST-F6-001 con 1 de 3 series hechas no sube: faltan series planificadas", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [{ kg: 80, reps: 10 }], { planificadas: 3 });
    const s = sugerir(ejercicio(), h);
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("misma-carga");
  });

  it("TST-F6-001 las series de calentamiento no cuentan para subir ni para la base", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [{ kg: 40, reps: 10, calentamiento: true }, ...tres(80)], {
      planificadas: 3,
    });
    expect(kg(sugerir(ejercicio(), h).carga)).toBe(82.5);
  });

  it("TST-F6-080 con series piramidales (90, 100, 110) la base sigue siendo 90 (D30) y sube a 92,5 porque la más pesada llegó (D139)", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 90, reps: 10 },
      { kg: 100, reps: 10 },
      { kg: 110, reps: 10 },
    ]);
    const s = sugerir(ejercicio(), h);
    expect(s.datos.base).toBe(9000);
    expect(kg(s.carga)).toBe(92.5);
    expect(s.carga ?? 0).toBeLessThanOrEqual(maximoPorTope(9000, TOPES.normal.sesion));
  });

  it("TST-F6-001 una serie extra más pesada fuera de las planificadas no sube la base", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [...tres(80), { kg: 100, reps: 4 }], { planificadas: 3 });
    const s = sugerir(ejercicio(), h);
    expect(s.datos.base).toBe(8000);
  });

  it("TST-F6-001 sin foto del ejercicio en el plan de la última sesión no sube", () => {
    const r = previa(80);
    const sinFoto = { ...r, sesiones: r.sesiones.map((s) => ({ ...s, fotoPlan: [] })) };
    const s = sugerir(ejercicio(), sinFoto);
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("sin-plan");
  });

  it("TST-F6-001 solo cuenta la última sesión del ejercicio, en el orden fijo, aunque se carguen al revés", () => {
    const vieja = registrar("vieja", local(2026, 11, 20, 18), tres(70));
    const nueva = previa(80);
    const a = sugerir(ejercicio(), juntar(vieja, nueva));
    const b = sugerir(ejercicio(), juntar(nueva, vieja));
    expect(kg(a.carga)).toBe(82.5);
    expect(b).toEqual(a);
  });

  it("TST-F6-001 una sesión en curso no cuenta como la última", () => {
    const enCurso = registrar("hoy", local(2026, 12, 2, 9), [{ kg: 60, reps: 3 }], { estado: "en curso" });
    expect(kg(sugerir(ejercicio(), juntar(previa(80), enCurso)).carga)).toBe(82.5);
  });
});

describe("tope por sesión (REQ-F6-02, PAR-32)", () => {
  it("TST-F6-004 elevación lateral 8 kg, rango 10–12, paso 1,25: 8 kg con rango hasta 14", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), tres(8, 12), { ejercicioId: "EJ-LAT", min: 10, max: 12 });
    const s = sugerir(ejercicio({ id: "EJ-LAT", paso: 125, cargaMinima: 100 }), h);
    expect(kg(s.carga)).toBe(8);
    expect(s.repsMin).toBe(10);
    expect(s.repsMax).toBe(14);
    expect(s.regla).toBe("sube-rango");
  });

  it("TST-F6-005 20 kg con salto de 2 kg (10 %): la carga no pasa de 21 kg, es 20, y el rango sube +2", () => {
    const s = sugerir(ejercicio({ paso: 200 }), previa(20));
    expect(kg(s.carga)).toBe(20);
    expect(s.repsMax).toBe(12);
    // Con 40 kg y salto de 2 kg es justo 5 %: sube.
    expect(kg(sugerir(ejercicio({ paso: 200 }), previa(40)).carga)).toBe(42);
  });

  it("TST-F6-006 con 8 kg, rango 13–15 y salto de 2 kg que pasa el 10 %: carga y rango iguales y propone una variante", () => {
    // D138: el salto con menos reps dejaría el tope en ⌊8 × 15 × 1,05 ÷ 10⌋ = 12, debajo del mínimo 13: va la variante.
    const h = registrar("previa", local(2026, 11, 27, 18), tres(8, 15), { min: 13, max: 15 });
    const s = sugerir(ejercicio({ paso: 200, cargaMinima: 100 }), h);
    expect(kg(s.carga)).toBe(8);
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.repsMin).toBe(13);
    expect(s.repsMax).toBe(15);
    expect(s.variante).toEqual({ patron: "sentadilla", criterio: "saltos-mas-chicos" });
  });

  it("TST-F6-005 el rango sube de a 2 y nunca pasa de 15: 12 → 14 → 15", () => {
    // Con 10 kg el salto de 2 kg es 20 %: pasa también el tope del menor salto (D108). Al llegar a 15, D138 (salto con
    // menos reps): 12 kg con tope ⌊10 × 15 × 1,05 ÷ 12⌋ = ⌊13,125⌋ = 13, que no pasa del máximo del rango (15).
    const base = (max: number) =>
      sugerir(ejercicio({ paso: 200 }), registrar("previa", local(2026, 11, 27, 18), tres(10, max), { min: 8, max }));
    expect(base(12).repsMax).toBe(14);
    expect(base(14).repsMax).toBe(15);
    expect(base(14).variante).toBeUndefined();
    const ultimo = base(15);
    expect(ultimo.regla).toBe("salto-menos-reps");
    expect(ultimo.carga).toBe(1200);
    expect(ultimo.repsMin).toBe(8);
    expect(ultimo.repsMax).toBe(13);
    expect(ultimo.repsMax as number).toBeLessThanOrEqual(15);
    expect(ultimo.variante).toBeUndefined();
  });
});

describe("un rango que ya pasa de 15 repeticiones (REQ-F6-02, D156)", () => {
  const acc = (kgs: number, reps: number, max = 20) =>
    sugerir(ejercicio({ paso: 200 }), registrar("previa", local(2026, 11, 27, 18), tres(kgs, reps), { min: 12, max }));

  it("TST-F6-187 de 12 a 20: con 15 sigue igual, con 20 sube el peso y el rango nunca pasa de 20", () => {
    const quince = acc(10, 15);
    expect(quince.carga).toBe(1000);
    expect([quince.repsMin, quince.repsMax]).toEqual([12, 20]);
    // 10 → 12 kg es 20 %: sube con el tope bajado a ⌊10 × 20 × 1,05 ÷ 12⌋ = 17, para que el volumen no suba más del 5 %.
    const veinte = acc(10, 20);
    expect(veinte.regla).toBe("salto-menos-reps");
    expect(veinte.carga).toBe(1200);
    expect([veinte.repsMin, veinte.repsMax]).toEqual([12, 17]);
    // 20 → 22 kg es 10 %: el menor salto del equipo, y vuelve el rango entero.
    const pesado = acc(20, 20);
    expect(pesado.carga).toBe(2200);
    expect([pesado.repsMin, pesado.repsMax]).toEqual([12, 20]);
  });
});

describe("ejercicios sin carga en kg (D25)", () => {
  const flexiones = (max: number, rir = 2, hechas = 3) =>
    sugerir(
      ejercicio({ id: "EJ-FLEX", patron: "empuje", modo: "reps", paso: 0, cargaMinima: 0, estandar: null }),
      registrar(
        "previa",
        local(2026, 11, 27, 18),
        Array.from({ length: hechas }, () => ({ kg: 0, reps: max, rir })),
        {
          ejercicioId: "EJ-FLEX",
          planificadas: 3,
          min: 8,
          max,
        },
      ),
      contexto({ patrones: { "EJ-FLEX": "empuje" } }),
    );

  it("TST-F6-052 flexiones sin carga, rango 8–12: el tope sube de a 2 (14, después 15) y nunca pasa de 15", () => {
    expect(flexiones(12).carga).toBeNull();
    expect(flexiones(12).repsMax).toBe(14);
    expect(flexiones(14).repsMax).toBe(15);
    expect(flexiones(15).repsMax).toBe(15);
  });

  it("TST-F6-052 al llegar a 15 la app sugiere una variante más difícil", () => {
    expect(flexiones(15).variante).toEqual({ patron: "empuje", criterio: "mas-dificil" });
    expect(flexiones(14).variante).toBeUndefined();
  });

  it("TST-F6-052 si no todas las series llegan al tope con RIR 2 el rango no cambia", () => {
    expect(flexiones(12, 1).repsMax).toBe(12);
    expect(flexiones(12, 2, 2).repsMax).toBe(12);
  });

  it("TST-F6-052 por segundos sube +5 s hasta 60 s y ahí propone la variante", () => {
    const plancha = (max: number) =>
      sugerirCarga(
        ejercicio({ id: "EJ-PLAN", modo: "segundos", paso: 0, cargaMinima: 0, estandar: null }),
        (() => {
          const r = registrar("previa", local(2026, 11, 27, 18), tres(0, 1), { ejercicioId: "EJ-PLAN", min: 30, max });
          return { ...r, series: r.series.map((x) => ({ ...x, reps: null, segundos: max })) };
        })(),
        contexto({ patrones: { "EJ-PLAN": "core" } }),
        AHORA,
      );
    expect(plancha(45).segMax).toBe(50);
    expect(plancha(58).segMax).toBe(60);
    expect(plancha(60).segMax).toBe(60);
    expect(plancha(60).variante?.criterio).toBe("mas-dificil");
    expect(plancha(45).carga).toBeNull();
    expect(plancha(45).repsMax).toBeNull();
  });
});

describe("tope por semana (REQ-F6-03, PAR-33)", () => {
  /** Sesiones de esta semana empezando de `referencia` (la carga de la semana pasada) y repitiendo lo que sugiere. */
  function simular(referencia: number, paso: number, vueltas: number) {
    let h: Reg = registrar("previa", local(2026, 11, 27, 18), tres(referencia));
    const cargas: number[] = [];
    for (let i = 0; i < vueltas; i++) {
      const s = sugerir(ejercicio({ paso }), h, contexto(), local(2026, 12, 6, 12));
      const c = s.carga ?? 0;
      cargas.push(c);
      h = juntar(h, registrar(`s${i}`, local(2026, 11, 30, 5 + i), tres(c / 100)));
    }
    return cargas;
  }

  it("TST-F6-007 referencia 100 kg: ninguna carga sugerida de la semana supera 110 kg, aunque se cumplan las condiciones siempre", () => {
    const cargas = simular(100, 250, 8);
    expect(Math.max(...cargas)).toBe(11000);
    for (const c of cargas) expect(c).toBeLessThanOrEqual(11000);
    expect(cargas.slice(0, 4)).toEqual([10250, 10500, 10750, 11000]);
  });

  it("TST-F6-007 hoy en 107,5 sube a 110; hoy en 110 se queda en 110 y sube el rango", () => {
    const en = (hoy: number) =>
      sugerir(ejercicio(), juntar(previa(100), registrar("hoy", local(2026, 11, 30, 9), tres(hoy))));
    expect(kg(en(107.5).carga)).toBe(110);
    const tope = en(110);
    expect(kg(tope.carga)).toBe(110);
    expect(tope.regla).toBe("sube-rango");
    expect(tope.repsMax).toBe(12);
  });

  it("TST-F6-009 con 115 kg confirmados a mano y referencia de 100, la sugerencia baja a 110 kg y lo explica", () => {
    const s = sugerir(ejercicio(), juntar(previa(100), registrar("hoy", local(2026, 11, 30, 9), tres(115))));
    expect(kg(s.carga)).toBe(110);
    expect(s.regla).toBe("tope-semanal");
    expect(s.explicacion).toContain("110");
    expect(s.explicacion).toMatch(/tope semanal/);
    expect(s.datos.referencia).toBe(10000);
    expect(s.topeSemana).toBe(11000);
  });

  it("TST-F6-051 volvió de una pausa a 70 kg antes del lunes: con 72,5 y 75 en la semana, el siguiente queda en 75 con el rango +2", () => {
    const h = juntar(
      registrar("antigua", local(2026, 10, 20, 18), tres(100)),
      registrar("previa", local(2026, 11, 27, 18), tres(70)),
      registrar("lun", local(2026, 11, 30, 18), tres(72.5)),
      registrar("mar", local(2026, 12, 1, 18), tres(75)),
    );
    const s = sugerir(ejercicio(), h);
    expect(kg(s.carga)).toBe(75);
    expect(s.repsMax).toBe(12);
    expect(s.topeSemana).toBe(7700);
  });

  it("TST-F6-007 un ejercicio nuevo esta semana toma como referencia su primera carga de trabajo de la semana", () => {
    const h = juntar(
      registrar("lun", local(2026, 11, 30, 9), tres(60)),
      registrar("mar", local(2026, 12, 1, 9), tres(66)),
    );
    const s = sugerir(ejercicio(), h);
    expect(s.datos.referencia).toBe(6000);
    expect(kg(s.carga)).toBe(66); // 66 + 2,5 = 68,5 > 66 (tope semanal)
  });

  it("TST-F6-007 la referencia es la carga con la que empezó la semana, no la última de la semana pasada si hubo varias", () => {
    const h = juntar(
      registrar("a", local(2026, 11, 24, 18), tres(90)),
      registrar("b", local(2026, 11, 27, 18), tres(100)),
    );
    expect(sugerir(ejercicio(), h).datos.referencia).toBe(10000);
  });
});

describe("la sugerencia explica de dónde sale y es determinista (REQ-F6-15)", () => {
  it("TST-F6-040 una sugerencia de 82,5 kg trae la regla y las series que la produjeron", () => {
    const s = sugerir(ejercicio(), previa(80));
    expect(s.explicacion).toContain("82,5");
    expect(s.explicacion).toMatch(/3 series de 10/);
    expect(s.explicacion).toMatch(/RIR 2/);
    expect(s.datos.seriesUsadas).toBe(3);
    expect(s.datos.seriesPlanificadas).toBe(3);
    expect(s.datos.rirExigido).toBe(2);
    expect(s.datos.base).toBe(8000);
  });

  it("TST-F6-041 el mismo historial cargado dos veces desde cero, o en otro orden, da resultados idénticos", () => {
    const hist = () =>
      juntar(registrar("a", local(2026, 11, 20, 18), tres(77.5)), registrar("b", local(2026, 11, 27, 18), tres(80)));
    const uno = sugerir(ejercicio(), hist());
    const dos = sugerir(ejercicio(), hist());
    const h = hist();
    const alReves = sugerir(ejercicio(), { sesiones: [...h.sesiones].reverse(), series: [...h.series].reverse() });
    expect(dos).toEqual(uno);
    expect(alReves).toEqual(uno);
  });

  it("TST-F6-041 no muta los datos que recibe", () => {
    const h = previa(80);
    const copia = structuredClone(h);
    sugerir(ejercicio(), h);
    expect(h).toEqual(copia);
  });
});

describe("la regla más baja gana, sin acumular (REQ-F6-12)", () => {
  it("TST-F6-035 pausa de 30 días y 2 malas sesiones antes de la pausa: −20 % y no −28 % (sentadilla 80 kg → 62,5 kg)", () => {
    const mala = (id: string, d: number) =>
      registrar(id, local(2026, 10, d, 18), [
        { kg: 80, reps: 5 },
        { kg: 80, reps: 5 },
        { kg: 80, reps: 5 },
      ]);
    const h = juntar(mala("m1", 25), mala("m2", 30));
    const s = sugerir(ejercicio(), h, contexto(), local(2026, 11, 29, 12));
    expect(kg(s.carga)).toBe(62.5);
    expect(s.datos.bajadas.map((b) => b.regla).sort()).toEqual(["bajada-mala-sesion", "bajada-pausa"]);
  });

  it("TST-F6-034 pausa de 30 días con modo prudente: −20 % y los topes del modo prudente", () => {
    const h = registrar("previa", local(2026, 11, 2, 18), tres(80));
    const s = sugerir(ejercicio(), h, contexto({ modoPrudente: true }), local(2026, 12, 2, 12));
    expect(kg(s.carga)).toBe(62.5);
    expect(s.datos.estricto).toBe(true);
    expect(s.datos.rirExigido).toBe(3);
  });
});

describe("la sugerencia respeta los topes aunque la historia sea cualquiera (invariante, oráculo aparte)", () => {
  // Oráculo escrito aparte: calcula el tope esperado desde la lista de sesiones generada, sin leer `datos.base` ni
  // `datos.referencia` del motor. Todas las series de una sesión tienen la misma carga, así que la base es esa carga.
  type Gen = { dia: number; kg: number; reps: number; rir: number; hechas: number };
  const gen = fc.record({
    dia: fc.integer({ min: 0, max: 20 }), // día 20 = lunes 30/11, el primero de la semana en curso
    kg: fc.integer({ min: 20, max: 200 }).map((n) => n * 2.5),
    reps: fc.integer({ min: 4, max: 12 }),
    rir: fc.integer({ min: 0, max: 4 }),
    hechas: fc.integer({ min: 1, max: 4 }),
  });
  const historia = (ss: Gen[]) =>
    juntar(
      ...ss.map((x, i) =>
        registrar(
          `s${i}`,
          local(2026, 11, 10 + x.dia, 8 + i),
          Array.from({ length: x.hechas }, () => ({ kg: x.kg, reps: x.reps, rir: x.rir })),
          { planificadas: 3 },
        ),
      ),
    );
  const ordenadas = (ss: Gen[]) => ss.map((x, i) => ({ ...x, i })).sort((a, b) => a.dia - b.dia || a.i - b.i);
  /** Carga (centésimas) de la última sesión y de la referencia semanal, a mano (D24): la última antes del lunes o, si no hay, la primera de la semana. */
  const baseYReferencia = (ss: Gen[]) => {
    const o = ordenadas(ss);
    const ultima = o[o.length - 1];
    const antes = o.filter((x) => x.dia < 20);
    const ref = antes.length > 0 ? antes[antes.length - 1] : o.find((x) => x.dia >= 20);
    if (ultima === undefined || ref === undefined) throw new Error("historia vacía");
    return { base: Math.round(ultima.kg * 100), ref: Math.round(ref.kg * 100), ultimoDia: ultima.dia };
  };
  const lista = fc.array(gen, { minLength: 1, maxLength: 6 });
  const paso = fc.constantFrom(125, 250, 200, 500);

  it("TST-F6-007 modo normal: carga ≤ ⌊referencia × 1,10⌋ y ≤ ⌊base × 1,05⌋, en enteros", () => {
    let porMargen = 0;
    fc.assert(
      fc.property(lista, paso, (ss, p) => {
        const { base, ref } = baseYReferencia(ss);
        const s = sugerir(ejercicio({ paso: p }), historia(ss));
        expect(s.carga).not.toBeNull();
        const enTope = Math.min(Math.floor((ref * 1100) / 1000), Math.floor((base * 1050) / 1000));
        const o = ordenadas(ss);
        const ultima = o[o.length - 1];
        if (s.regla === "salto-holgura") {
          // D157: solo si la última sesión hizo todo al tope con RIR 4 y con la carga nueva salen 6 con 2 en reserva.
          porMargen++;
          expect(ultima?.hechas).toBeGreaterThanOrEqual(3);
          expect(ultima?.reps).toBeGreaterThanOrEqual(10);
          expect(ultima?.rir).toBe(4);
          expect(s.carga).toBe(base + p);
          expect((base + p) * 38).toBeLessThanOrEqual(base * (34 + (ultima?.reps ?? 0)));
          return;
        }
        // Una carga de esta semana a la que se subió por margen también es tope de la semana.
        const subidas = o.filter(
          (x, i) =>
            x.dia >= 20 &&
            i > 0 &&
            (o[i - 1]?.rir ?? 0) >= 4 &&
            Math.round(x.kg * 100) === Math.round((o[i - 1]?.kg ?? 0) * 100) + p,
        );
        const semana = Math.max(Math.floor((ref * 1100) / 1000), ...subidas.map((x) => Math.round(x.kg * 100)));
        expect(s.carga as number).toBeLessThanOrEqual(subidas.length > 0 ? semana : enTope);
        expect(s.carga as number).toBeLessThanOrEqual(Math.floor((base * 1050) / 1000));
      }),
      { numRuns: 3000, seed: 20261202 },
    );
    expect(porMargen).toBeGreaterThan(5);
  });

  it("TST-F6-027 con zona declarada para el ejercicio: carga ≤ ⌊referencia × 1,05⌋ y ≤ ⌊base × 1,025⌋", () => {
    fc.assert(
      fc.property(lista, paso, (ss, p) => {
        const { base, ref } = baseYReferencia(ss);
        const s = sugerir(
          ejercicio({ paso: p, cargaAltaPara: ["lumbar"] }),
          historia(ss),
          contexto({ zonasDeclaradas: ["lumbar"] }),
        );
        expect(s.carga as number).toBeLessThanOrEqual(Math.floor((ref * 1050) / 1000));
        expect(s.carga as number).toBeLessThanOrEqual(Math.floor((base * 1025) / 1000));
      }),
      { numRuns: 300, seed: 20261203 },
    );
  });

  it("TST-F6-018 con una pausa (ahora el 11/1/2027): carga ≤ ⌊base × (100 − tramo) ÷ 100⌋ con el tramo de PAR-37 calculado a mano", () => {
    fc.assert(
      fc.property(lista, paso, (ss, p) => {
        const { base, ultimoDia } = baseYReferencia(ss);
        const dias = Math.round((Date.UTC(2027, 0, 11) - Date.UTC(2026, 10, 10 + ultimoDia)) / 86_400_000);
        const tramo = dias >= 56 ? 30 : dias >= 28 ? 20 : 10; // siempre hay al menos 42 días
        const s = sugerir(ejercicio({ paso: p }), historia(ss), contexto(), local(2027, 1, 11, 12));
        expect(s.carga as number).toBeLessThanOrEqual(Math.floor((base * (100 - tramo)) / 100));
      }),
      { numRuns: 300, seed: 20261204 },
    );
  });
});

describe("D28: la referencia semanal queda en la carga bajada toda la semana (REQ-F6-12)", () => {
  it("TST-F6-051 80 kg, una pausa de 30 días y vuelta el lunes con 62,5 kg: ninguna sugerencia de esa semana pasa de 68,75 kg (67,5 al paso)", () => {
    const domingo = local(2026, 12, 6, 12);
    let h: Reg = registrar("vieja", local(2026, 10, 31, 18), tres(80, 8));
    const cargas: (number | null)[] = [];
    for (let i = 0; i < 5; i++) {
      const s = sugerir(ejercicio(), h, contexto(), domingo);
      cargas.push(s.carga);
      h = juntar(h, registrar(`s${i}`, local(2026, 11, 30, 5 + i), tres((s.carga ?? 0) / 100)));
    }
    // A mano: −20 % de 80 = 64 → 62,5; después 65 y 67,5; 70 pasaría 62,5 × 1,10 = 68,75.
    expect(cargas).toEqual([6250, 6500, 6750, 6750, 6750]);
    for (const c of cargas) expect(c as number).toBeLessThanOrEqual(6875);
  });

  it("TST-F6-051 con 2 malas sesiones pasa lo mismo: el tope semanal sale de la carga bajada", () => {
    const mala = (id: string, dia: number) =>
      registrar(id, local(2026, 11, dia, 18), [
        { kg: 80, reps: 5 },
        { kg: 80, reps: 5 },
        { kg: 80, reps: 5 },
      ]);
    let h: Reg = juntar(mala("m1", 20), mala("m2", 27));
    const cargas: number[] = [];
    for (let i = 0; i < 4; i++) {
      const c = sugerir(ejercicio(), h, contexto(), local(2026, 12, 6, 12)).carga as number;
      cargas.push(c);
      h = juntar(h, registrar(`s${i}`, local(2026, 11, 30, 5 + i), tres(c / 100)));
    }
    // −10 % de 80 = 72 → 70; con referencia 70 el tope semanal es 77 (75 al paso): 72,5, 75, 75.
    expect(cargas).toEqual([7000, 7250, 7500, 7500]);
  });
});

describe("salida acotada a 500 kg (PAR-40) y a ahora inválido", () => {
  it("TST-F6-005 con 500 kg y todo al tope, la sugerencia no pasa de 500 kg", () => {
    const s = sugerir(ejercicio(), previa(500));
    expect(s.carga).toBe(50000);
    expect(s.regla).toBe("misma-carga");
  });

  it("TST-F6-041 con ahora NaN o infinito no lanza: devuelve sin sugerencia y lo dice", () => {
    for (const ahora of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const s = sugerirCarga(ejercicio(), previa(80), contexto(), ahora);
      expect(s.regla).toBe("sin-sugerencia");
      expect(s.carga).toBeNull();
      expect(s.explicacion.length).toBeGreaterThan(0);
    }
  });

  it("TST-F6-006 un rango vigente por encima del techo no baja: 18 reps se quedan en 18 y se propone la variante", () => {
    const flex = ejercicio({ id: "EJ-FLEX", patron: "empuje", modo: "reps", paso: 0, cargaMinima: 0, estandar: null });
    const h = registrar("previa", local(2026, 11, 27, 18), tres(0, 18), { ejercicioId: "EJ-FLEX", min: 12, max: 18 });
    const s = sugerir(flex, h, contexto({ patrones: { "EJ-FLEX": "empuje" } }));
    expect(s.repsMax).toBe(18);
    expect(s.variante?.criterio).toBe("mas-dificil");
    const plancha = ejercicio({
      id: "EJ-PLAN",
      patron: "core",
      modo: "segundos",
      paso: 0,
      cargaMinima: 0,
      estandar: null,
    });
    const r = registrar("previa", local(2026, 11, 27, 18), tres(0, 1), { ejercicioId: "EJ-PLAN", min: 30, max: 70 });
    const hs = { ...r, series: r.series.map((x) => ({ ...x, reps: null, segundos: 70 })) };
    expect(sugerir(plancha, hs, contexto({ patrones: { "EJ-PLAN": "core" } })).segMax).toBe(70);
  });
});

describe("menor salto del equipo hasta el 10 % con todas las series en 15 (REQ-F6-02, D108)", () => {
  const en15 = (kgs: number, rir = 2) => previa(kgs, 15, rir);

  it("TST-F6-056 20 kg, rango 6–10, salto de 2 kg (10 %), todas las series en 15 con RIR 2: 22 kg con rango 6 a 10", () => {
    const s = sugerir(ejercicio({ paso: 200 }), en15(20));
    expect(s.carga).toBe(2200);
    expect(s.regla).toBe("salto-minimo");
    expect(s.repsMin).toBe(6);
    expect(s.repsMax).toBe(10);
    expect(s.variante).toBeUndefined();
    expect(s.explicacion).toMatch(/menor salto/);
    expect(s.explicacion).toContain("22");
  });

  it("TST-F6-057 10 kg, rango 12–15, salto de 5 kg (50 %), todas en 15: sigue en 10 kg y propone una variante con saltos más chicos", () => {
    // D138: el salto con menos reps dejaría el tope en ⌊10 × 15 × 1,05 ÷ 15⌋ = 10, debajo del mínimo 12.
    const h = registrar("previa", local(2026, 11, 27, 18), tres(10, 15), { min: 12, max: 15 });
    const s = sugerir(ejercicio({ paso: 500, cargaMinima: 100 }), h);
    expect(s.carga).toBe(1000);
    expect(s.regla).not.toBe("salto-minimo");
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.variante).toEqual({ patron: "sentadilla", criterio: "saltos-mas-chicos" });
  });

  it("TST-F6-058 20 kg, rango 6–10, salto de 2 kg: hecho de 10, de 12 y de 14 el tope sugerido es 12, 14 y 15, con 20 kg", () => {
    const con = (reps: number) => sugerir(ejercicio({ paso: 200 }), previa(20, reps));
    expect([10, 12, 14].map((r) => con(r).repsMax)).toEqual([12, 14, 15]);
    for (const r of [10, 12, 14]) {
      expect(con(r).carga).toBe(2000);
      expect(con(r).regla).toBe("sube-rango");
      expect(con(r).variante).toBeUndefined();
    }
  });

  it("TST-F6-059 modo estricto: el menor salto no aplica; 20 kg con salto de 2 kg (10 %) y 40 kg (5 %) quedan igual, con variante", () => {
    const e = ejercicio({ paso: 200, cargaAltaPara: ["lumbar"] });
    const c = contexto({ zonasDeclaradas: ["lumbar"] });
    const veinte = sugerir(e, en15(20, 3), c);
    expect(veinte.datos.estricto).toBe(true);
    expect(veinte.carga).toBe(2000);
    expect(veinte.variante?.criterio).toBe("saltos-mas-chicos");
    const cuarenta = sugerir(e, en15(40, 3), c);
    expect(cuarenta.carga).toBe(4000);
    expect(cuarenta.regla).toBe("sube-rango");
    expect(cuarenta.variante?.criterio).toBe("saltos-mas-chicos");
    // 80 kg con paso 2,5 (3,1 %) también pasa el 2,5 % del modo estricto: queda en 80 (TST-F6-027).
    const ochenta = sugerir(ejercicio({ paso: 250, cargaAltaPara: ["lumbar"] }), en15(80, 3), c);
    expect(ochenta.carga).toBe(8000);
    expect(ochenta.regla).toBe("sube-rango");
  });

  it("TST-F6-060 20 kg, salto de 2 kg, todas en 15 con RIR 2 y dolor en el patrón: sigue en 20 kg por el freno por dolor", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 20, reps: 15 },
      { kg: 20, reps: 15, dolor: 5 },
      { kg: 20, reps: 15 },
    ]);
    const s = sugerir(ejercicio({ paso: 200 }), h);
    expect(s.carga).toBe(2000);
    expect(s.regla).toBe("freno-dolor");
    expect(s.variante).toBeUndefined();
  });

  it("TST-F6-056 borde entero: un salto de justo 10 % es el menor salto y con 10 % + 1 centésima ya no (pasa a salto con menos reps; en estricto, el tope por sesión)", () => {
    expect(superaTope(2200, 2000, TOPE_SALTO_MINIMO.normal)).toBe(false);
    expect(superaTope(2201, 2000, TOPE_SALTO_MINIMO.normal)).toBe(true);
    expect(TOPE_SALTO_MINIMO.estricto).toBe(TOPES.estricto.sesion);
    expect(superaTope(4100, 4000, TOPE_SALTO_MINIMO.estricto)).toBe(false);
    expect(superaTope(4101, 4000, TOPE_SALTO_MINIMO.estricto)).toBe(true);
    const justo = sugerir(ejercicio({ paso: 200 }), en15(20));
    expect(justo.carga).toBe(2200);
    // 10 % + 1 centésima ya no es el menor salto: D138 lo da como salto con menos reps, 22,01 kg con tope
    // ⌊20 × 15 × 1,05 ÷ 22,01⌋ = 14, acotado al máximo del rango vigente (10).
    const pasado = sugerir(ejercicio({ paso: 201 }), en15(20));
    expect(pasado.regla).toBe("salto-menos-reps");
    expect(pasado.carga).toBe(2201);
    expect(pasado.repsMin).toBe(6);
    expect(pasado.repsMax).toBe(10);
    expect(pasado.variante).toBeUndefined();
  });

  it("TST-F6-057 con el tope semanal ya consumido no sube aunque el salto sea ≤ 10 %", () => {
    // Referencia 20 kg (semana pasada); hoy 21 kg: 21 + 2 = 23 es 9,5 % sobre la base pero pasa 22 (tope semanal).
    const h = juntar(en15(20), registrar("hoy", local(2026, 11, 30, 9), tres(21, 15)));
    const s = sugerir(ejercicio({ paso: 200 }), h);
    expect(s.carga).toBe(2100);
    expect(s.regla).not.toBe("salto-minimo");
    expect(s.carga as number).toBeLessThanOrEqual(maximoPorTope(2000, TOPES.normal.semana));
    expect(s.variante).toBeDefined();
  });

  it("TST-F6-057 con RIR menor al exigido en una serie, o una serie con menos de 15, no sube la carga", () => {
    const rirBajo = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 20, reps: 15 },
      { kg: 20, reps: 15, rir: 1 },
      { kg: 20, reps: 15 },
    ]);
    const a = sugerir(ejercicio({ paso: 200 }), rirBajo);
    expect(a.carga).toBe(2000);
    expect(a.regla).toBe("misma-carga");
    const una14 = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 20, reps: 15 },
      { kg: 20, reps: 14 },
      { kg: 20, reps: 15 },
    ]);
    const b = sugerir(ejercicio({ paso: 200 }), una14);
    expect(b.carga).toBe(2000);
    expect(b.regla).toBe("sube-rango");
    expect(b.repsMax).toBe(15);
    expect(b.variante).toBeUndefined();
  });

  it("TST-F6-056 después de un salto mínimo, la sesión siguiente con la carga nueva dentro del rango de la rutina es normal", () => {
    const primera = sugerir(ejercicio({ paso: 200 }), en15(20));
    expect(primera.carga).toBe(2200);
    const h = juntar(en15(20), registrar("hoy", local(2026, 11, 30, 9), tres(22, 8)));
    const s = sugerir(ejercicio({ paso: 200 }), h);
    expect(s.carga).toBe(2200);
    expect(s.regla).toBe("misma-carga");
    expect(s.repsMax).toBe(10);
    expect(s.variante).toBeUndefined();
  });

  it("TST-F6-052 flexiones sin carga con rango 8–12 en la rutina: hechas de 12, 14 y 15 dan tope 14, 15 y variante", () => {
    const flex = ejercicio({ id: "EJ-FLEX", patron: "empuje", modo: "reps", paso: 0, cargaMinima: 0, estandar: null });
    const con = (reps: number) =>
      sugerir(
        flex,
        registrar("previa", local(2026, 11, 27, 18), tres(0, reps), { ejercicioId: "EJ-FLEX", min: 8, max: 12 }),
        contexto({ patrones: { "EJ-FLEX": "empuje" } }),
      );
    expect(con(12).repsMax).toBe(14);
    expect(con(12).variante).toBeUndefined();
    expect(con(14).repsMax).toBe(15);
    expect(con(14).variante).toBeUndefined();
    expect(con(15).repsMax).toBe(15);
    expect(con(15).variante).toEqual({ patron: "empuje", criterio: "mas-dificil" });
  });
});

describe("salto con menos reps cuando el menor salto pasa el 10 % (REQ-F6-02, REQ-F6-03, D138)", () => {
  const LAT = "EJ-LAT";
  const lateral = (parcial: Partial<EjercicioCarga> = {}) =>
    ejercicio({ id: LAT, patron: "empuje", paso: 200, cargaMinima: 100, ...parcial });
  const ctx = (parcial: Partial<ContextoCarga> = {}) => contexto({ patrones: { [LAT]: "empuje" }, ...parcial });
  const sesionLat = (id: string, inicio: number, defs: Def[], min = 10, max = 12) =>
    registrar(id, inicio, defs, { ejercicioId: LAT, min, max });
  /** Viernes 27/11 (semana pasada): 3 series de `reps` con `kgs`. */
  const previaLat = (kgs: number, reps = 15, rir = 2) =>
    sesionLat("previa", local(2026, 11, 27, 18), tres(kgs, reps, rir));

  it("TST-F6-068 elevación lateral 8 kg, rango 10–12, salto de 2 kg, todas en 15 con RIR 2: 10 kg con rango 10 a 12", () => {
    const s = sugerir(lateral(), previaLat(8), ctx());
    expect(s.carga).toBe(1000);
    expect(s.regla).toBe("salto-menos-reps");
    expect(s.repsMin).toBe(10);
    // ⌊8 × 15 × 1,05 ÷ 10⌋ = ⌊12,6⌋ = 12
    expect(s.repsMax).toBe(12);
    expect(s.variante).toBeUndefined();
    expect(s.explicacion).toMatch(/menor salto/);
    expect(s.explicacion).toMatch(/menos reps \(hasta 12\)/);
    expect(s.explicacion).toMatch(/5 %/);
    expect(s.explicacion.startsWith("10 kg")).toBe(true);
    // Escribir la carga sugerida no muestra el aviso del tope semanal (REQ-F6-03, D138); la referencia no cambia.
    expect(s.datos.referencia).toBe(800);
    expect(s.topeSemana).toBe(1000);
    expect(superaTopeDeSemana(s.carga as number, s.topeSemana)).toBe(false);
  });

  it("TST-F6-068 10 kg, rango 6–10, salto de 2 kg, todas en 15 con RIR 2: 12 kg con rango 6 a 10 (el tope de 13 no pasa del máximo)", () => {
    const s = sugerir(lateral(), sesionLat("previa", local(2026, 11, 27, 18), tres(10, 15), 6, 10), ctx());
    expect(s.regla).toBe("salto-menos-reps");
    expect(s.carga).toBe(1200);
    // ⌊10 × 15 × 1,05 ÷ 12⌋ = 13, acotado al máximo del rango vigente (D138).
    expect(s.repsMin).toBe(6);
    expect(s.repsMax).toBe(10);
    expect(s.variante).toBeUndefined();
  });

  it("TST-F6-068 el volumen de una serie no sube más del 5 %, en aritmética entera, y no pasa el tope de 500 kg", () => {
    const s = sugerir(lateral({ paso: 500 }), previaLat(20), ctx());
    // 20 kg + 5 kg es 25 %: ⌊20 × 15 × 1,05 ÷ 25⌋ = ⌊12,6⌋ = 12
    expect(s.regla).toBe("salto-menos-reps");
    expect(s.carga).toBe(2500);
    expect(s.repsMax).toBe(12);
    expect((s.carga as number) * (s.repsMax as number) * 1000).toBeLessThanOrEqual(2000 * 15 * 1050);
    const tope = sugerir(lateral({ paso: 500 }), previaLat(498, 15), ctx());
    expect(tope.carga as number).toBeLessThanOrEqual(50_000);
    expect(tope.regla).not.toBe("salto-menos-reps");
  });

  it("TST-F6-069 el mismo caso en modo estricto (zona declarada o modo prudente) con RIR 3: sigue en 8 kg con variante", () => {
    const zona = sugerir(
      lateral({ cargaAltaPara: ["hombro"] }),
      previaLat(8, 15, 3),
      ctx({ zonasDeclaradas: ["hombro"] }),
    );
    expect(zona.datos.estricto).toBe(true);
    expect(zona.carga).toBe(800);
    expect(zona.regla).not.toBe("salto-menos-reps");
    expect(zona.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
    const prudente = sugerir(lateral(), previaLat(8, 15, 3), ctx({ modoPrudente: true }));
    expect(prudente.datos.estricto).toBe(true);
    expect(prudente.carga).toBe(800);
    expect(prudente.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
  });

  it("TST-F6-070 2 kg, rango 10–12, salto de 2 kg, todas en 15: sigue en 2 kg con variante (el tope sería 7, debajo del mínimo)", () => {
    const s = sugerir(lateral(), previaLat(2), ctx());
    expect(s.carga).toBe(200);
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
    // Borde: 4 kg → 6 kg con mínimo 10, el tope ⌊4 × 15 × 1,05 ÷ 6⌋ = 10 no queda debajo: sube a 6 kg con rango 10 a 10.
    const justo = sugerir(lateral(), previaLat(4), ctx());
    expect(justo.regla).toBe("salto-menos-reps");
    expect(justo.carga).toBe(600);
    expect(justo.repsMax).toBe(10);
    // Con mínimo 11 el mismo tope (10) queda debajo: no sube.
    const debajo = sugerir(lateral(), sesionLat("previa", local(2026, 11, 27, 18), tres(4, 15), 11, 12), ctx());
    expect(debajo.carga).toBe(400);
    expect(debajo.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
  });

  it("TST-F6-071 pasó de 8 a 10 kg con el salto el martes; el jueves hace 10 kg sin llegar al tope: sigue en 10 kg y no baja a 8,8", () => {
    const martes = local(2026, 12, 1, 18);
    const jueves = local(2026, 12, 3, 12);
    // El martes, antes de entrenar, la sugerencia fue el salto con menos reps.
    const antes = sugerir(lateral(), previaLat(8), ctx(), martes - 3_600_000);
    expect(antes.regla).toBe("salto-menos-reps");
    expect(antes.carga).toBe(1000);
    const h = juntar(
      previaLat(8),
      sesionLat("martes", martes, [
        { kg: 10, reps: 12 },
        { kg: 10, reps: 11 },
        { kg: 10, reps: 10 },
      ]),
    );
    const s = sugerir(lateral(), h, ctx(), jueves);
    expect(s.carga).toBe(1000);
    expect(s.regla).toBe("misma-carga");
    // La referencia no cambia (8 kg); el tope de la semana pasa a ser la carga del salto, sin multiplicarla.
    expect(s.datos.referencia).toBe(800);
    expect(s.topeSemana).toBe(1000);
    // Al confirmar una serie con 10 kg no aparece el aviso del tope semanal; con 10,5 kg (o 10,01) sí.
    expect(superaTopeDeSemana(1000, s.topeSemana)).toBe(false);
    expect(superaTopeDeSemana(1050, s.topeSemana)).toBe(true);
    expect(superaTopeDeSemana(1001, s.topeSemana)).toBe(true);
    // El mismo historial al revés da lo mismo (DES-D3-03).
    expect(
      sugerir(lateral(), { sesiones: [...h.sesiones].reverse(), series: [...h.series].reverse() }, ctx(), jueves),
    ).toEqual(s);
    // Una sesión más en la semana con 10 kg (el miércoles) sigue con la referencia ajustada hasta el lunes.
    const h2 = juntar(h, sesionLat("miercoles", local(2026, 12, 2, 18), tres(10, 10)));
    const s2 = sugerir(lateral(), h2, ctx(), jueves);
    expect(s2.carga).toBe(1000);
    expect(s2.datos.referencia).toBe(800);
    expect(s2.topeSemana).toBe(1000);
  });

  it("TST-F6-071 sin un salto sugerido antes, 10 kg escritos a mano sobre una referencia de 8 sí bajan al tope semanal", () => {
    const h = juntar(previaLat(8, 10), sesionLat("martes", local(2026, 12, 1, 18), tres(10, 10)));
    const s = sugerir(lateral(), h, ctx(), local(2026, 12, 3, 12));
    expect(s.regla).toBe("tope-semanal");
    expect(s.carga).toBe(800);
    expect(s.datos.referencia).toBe(800);
    expect(s.topeSemana).toBe(880);
    expect(superaTopeSemanal(1000, s.datos.referencia as number, s.datos.estricto)).toBe(true);
    expect(superaTopeDeSemana(1000, s.topeSemana)).toBe(true);
  });

  it("TST-F6-071 el salto es uno por semana: con el salto ya hecho y todas en 15 otra vez, no sube de nuevo en la semana", () => {
    const h = juntar(previaLat(8), sesionLat("martes", local(2026, 12, 1, 18), tres(10, 15)));
    const s = sugerir(lateral(), h, ctx(), local(2026, 12, 3, 12));
    expect(s.carga).toBe(1000);
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
    // Desde el lunes siguiente la referencia es 10 kg y el salto vuelve a valer: 12 kg con tope ⌊10 × 15 × 1,05 ÷ 12⌋ = 13,
    // acotado al máximo del rango vigente (12, D138).
    const lunes = sugerir(lateral(), h, ctx(), local(2026, 12, 7, 12));
    expect(lunes.regla).toBe("salto-menos-reps");
    expect(lunes.carga).toBe(1200);
    expect(lunes.repsMax).toBe(12);
  });

  it("TST-F6-072 la carga ya subió esta semana (9,5 → 10 kg) y todas llegan a 15: no sube y propone una variante", () => {
    const h = juntar(previaLat(9.5, 10), sesionLat("lunes", local(2026, 11, 30, 18), tres(10, 15)));
    const s = sugerir(lateral(), h, ctx());
    expect(s.datos.referencia).toBe(950);
    expect(s.carga).toBe(1000);
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
    // Con la carga sin subir en la semana (10 → 10) el salto sí aplica.
    const igual = sugerir(
      lateral(),
      juntar(previaLat(10, 10), sesionLat("lunes", local(2026, 11, 30, 18), tres(10, 15))),
      ctx(),
    );
    expect(igual.regla).toBe("salto-menos-reps");
    expect(igual.carga).toBe(1200);
  });

  it("TST-F6-072 con dolor en el patrón, una semana de descarga o una serie con menos de 15 no hay salto con menos reps", () => {
    const dolor = sugerir(
      lateral(),
      sesionLat("previa", local(2026, 11, 27, 18), [
        { kg: 8, reps: 15 },
        { kg: 8, reps: 15, dolor: 5 },
        { kg: 8, reps: 15 },
      ]),
      ctx(),
    );
    expect(dolor.carga).toBe(800);
    expect(dolor.regla).toBe("freno-dolor");
    const descarga = sugerir(lateral(), previaLat(8), ctx({ enDescarga: true }));
    expect(descarga.carga).toBe(800);
    expect(descarga.regla).toBe("descarga");
    const una14 = sugerir(
      lateral(),
      sesionLat("previa", local(2026, 11, 27, 18), [
        { kg: 8, reps: 15 },
        { kg: 8, reps: 14 },
        { kg: 8, reps: 15 },
      ]),
      ctx(),
    );
    expect(una14.carga).toBe(800);
    expect(una14.regla).toBe("sube-rango");
  });

  it("TST-F6-077 pasó de 9 a 10 kg con el salto el martes (salto de 1 kg); el jueves hace todas en 15 con RIR 2: sigue en 10 kg", () => {
    const e = lateral({ paso: 100 });
    const martes = local(2026, 12, 1, 18);
    const jueves = local(2026, 12, 3, 12);
    // 9 → 10 kg es 11,1 %: salto con menos reps, tope ⌊9 × 15 × 1,05 ÷ 10⌋ = 14, acotado a 12.
    const antes = sugerir(e, previaLat(9), ctx(), martes - 3_600_000);
    expect(antes.regla).toBe("salto-menos-reps");
    expect(antes.carga).toBe(1000);
    const h = juntar(previaLat(9), sesionLat("martes", martes, tres(10, 15)));
    const s = sugerir(e, h, ctx(), jueves);
    // 10 → 11 kg sería un salto mínimo (10 %) sobre la carga nueva: hasta el lunes no sube más.
    expect(s.carga).toBe(1000);
    expect(s.regla).not.toBe("salto-minimo");
    expect(s.regla).not.toBe("doble-progresion");
    expect(s.datos.referencia).toBe(900);
    expect(s.topeSemana).toBe(1000);
    // Una sesión más en la semana con todas en 15 tampoco sube.
    const h2 = juntar(h, sesionLat("jueves", jueves, tres(10, 15)));
    const s2 = sugerir(e, h2, ctx(), local(2026, 12, 5, 12));
    expect(s2.carga).toBe(1000);
    expect(s2.topeSemana).toBe(1000);
    // Desde el lunes siguiente la referencia es 10 kg y el salto mínimo vuelve a valer: 11 kg.
    const lunes = sugerir(e, h2, ctx(), local(2026, 12, 7, 12));
    expect(lunes.regla).toBe("salto-minimo");
    expect(lunes.carga).toBe(1100);
  });

  it("TST-F6-077 con una carga confirmada a mano sobre la del salto en la semana, la sugerencia baja a la carga del salto, no a 11", () => {
    const e = lateral({ paso: 100 });
    const h = juntar(
      previaLat(9),
      sesionLat("martes", local(2026, 12, 1, 18), tres(10, 12)),
      sesionLat("miercoles", local(2026, 12, 2, 18), tres(12, 12)),
    );
    const s = sugerir(e, h, ctx(), local(2026, 12, 3, 12));
    expect(s.carga).toBe(1000);
    expect(s.topeSemana).toBe(1000);
    expect(s.regla).toBe("tope-semanal");
    // La explicación nombra la carga del salto, no un 10 % sobre 9 kg que daría 9,9.
    expect(s.explicacion).toBe(
      "10 kg: bajamos al tope de esta semana, la carga del salto con menos reps (10 kg), hasta el lunes.",
    );
  });

  it("TST-F6-077 un solo salto por semana: ref 10 kg, baja a 9 el lunes, salta a 11 el martes, vuelve a 10 el miércoles con todas en 15: el jueves no sugiere otro salto a 12", () => {
    const h = juntar(
      previaLat(10),
      sesionLat("lunes", local(2026, 11, 30, 18), tres(9, 15)),
      sesionLat("martes", local(2026, 12, 1, 18), tres(11, 12)),
      sesionLat("miercoles", local(2026, 12, 2, 18), tres(10, 15)),
    );
    // El martes el salto 9 → 11 kg fue sugerido (con menos reps): es la carga de salto de la semana.
    const martes = sugerir(
      lateral(),
      juntar(previaLat(10), sesionLat("lunes", local(2026, 11, 30, 18), tres(9, 15))),
      ctx(),
      local(2026, 12, 1, 17),
    );
    expect(martes.regla).toBe("salto-menos-reps");
    expect(martes.carga).toBe(1100);
    const s = sugerir(lateral(), h, ctx(), local(2026, 12, 3, 12));
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.datos.referencia).toBe(1000);
    expect(s.topeSemana).toBe(1100);
    expect(s.carga ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(1100);
  });

  it("TST-F6-078 referencia 8 kg y sugerencia de salto a 10 kg: 11 kg pide confirmar antes y después de usar los 10 kg", () => {
    const martes = local(2026, 12, 1, 18);
    const antes = sugerir(lateral(), previaLat(8), ctx(), martes - 3_600_000);
    expect(antes.regla).toBe("salto-menos-reps");
    expect(antes.topeSemana).toBe(1000);
    expect(superaTopeDeSemana(1000, antes.topeSemana)).toBe(false);
    expect(superaTopeDeSemana(1100, antes.topeSemana)).toBe(true);
    const despues = sugerir(
      lateral(),
      juntar(previaLat(8), sesionLat("martes", martes, tres(10, 11))),
      ctx(),
      local(2026, 12, 3, 12),
    );
    expect(despues.topeSemana).toBe(1000);
    expect(superaTopeDeSemana(1000, despues.topeSemana)).toBe(false);
    expect(superaTopeDeSemana(1100, despues.topeSemana)).toBe(true);
    // Sin tope (primera vez o sin carga en kg) no hay aviso.
    expect(superaTopeDeSemana(1100, null)).toBe(false);
  });

  it("TST-F6-079 2 kg, rango 6–10, salto de 2 kg, todas en 15: sigue en 2 kg con variante (4 kg es más del 50 % sobre la anterior)", () => {
    const s = sugerir(lateral(), sesionLat("previa", local(2026, 11, 27, 18), tres(2, 15), 6, 10), ctx());
    // El tope de reps (⌊2 × 15 × 1,05 ÷ 4⌋ = 7) no queda debajo del mínimo: lo frena el 50 %.
    expect(s.carga).toBe(200);
    expect(s.regla).not.toBe("salto-menos-reps");
    expect(s.variante).toEqual({ patron: "empuje", criterio: "saltos-mas-chicos" });
    // Borde entero: justo 50 % (4 → 6 kg) sube; 50 % + 1 centésima (4 → 6,01 kg con salto de 2,01) no.
    expect(sugerir(lateral(), sesionLat("previa", local(2026, 11, 27, 18), tres(4, 15), 6, 10), ctx()).carga).toBe(600);
    const pasado = sugerir(
      lateral({ paso: 201 }),
      sesionLat("previa", local(2026, 11, 27, 18), tres(4, 15), 6, 10),
      ctx(),
    );
    expect(pasado.carga).toBe(400);
    expect(pasado.regla).not.toBe("salto-menos-reps");
  });
});
