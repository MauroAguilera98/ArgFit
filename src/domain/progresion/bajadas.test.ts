// REQ-F6-06 · REQ-F6-07 · REQ-F6-14 · REQ-F6-16 · REQ-F6-04 · REQ-F6-05 · TST-F6-016 · TST-F6-017 · TST-F6-018 · TST-F6-019 · TST-F6-020 · TST-F6-021 · TST-F6-038 · TST-F6-039 · TST-F6-047 · TST-F6-048 · TST-F6-049 · TST-F6-050 · TST-F6-042 · TST-F6-043 · TST-F6-010 · TST-F6-045 · TST-F6-046 · TASK-D3-04
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { motivosInvalidos, relojAtrasado, separarSeries, validarCargaEscrita } from "../validacion";
import { esMalaSesion, porcentajePorPausa, rangoBajado } from "./bajadas";
import { cargaInicial } from "./inicial";
import { sugerirCarga } from "./sugerirCarga";

const local = (a: number, m: number, d: number, h = 12, min = 0) => new Date(a, m - 1, d, h, min).getTime();
const AHORA = local(2026, 12, 2);
const SENT = "EJ-SENT";
const DIA_MS = 86_400_000;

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
  patrones: { [SENT]: "sentadilla", "EJ-BANCA": "empuje", "EJ-MILI": "empuje", "EJ-FLEX": "empuje" },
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
const kg = (c: number | null) => (c === null ? null : c / 100);
const hace = (dias: number) => AHORA - dias * DIA_MS;
const sugerirHoy = (e: EjercicioCarga, h: Reg, c = contexto(), ahora = AHORA) => sugerirCarga(e, h, c, ahora);

describe("datos fuera de rango y reloj (REQ-F6-16, PAR-40)", () => {
  const serieCon = (parcial: Partial<Serie>): Serie => {
    const base = registrar("s", local(2026, 11, 27, 18), [{ kg: 80, reps: 8 }]).series[0] as Serie;
    return { ...base, ...parcial };
  };

  it("TST-F6-042 los límites de PAR-40: carga 0–500 kg, reps 1–100, RIR 0–5", () => {
    expect(motivosInvalidos(serieCon({ carga: 50000 }), "kg")).toEqual([]);
    expect(motivosInvalidos(serieCon({ carga: 50001 }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ carga: -1 }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ carga: Number.NaN }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: 0 }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: 101 }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: 100 }), "kg")).toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: null }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ rir: 6 }), "kg")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ rir: 5 }), "kg")).toEqual([]);
    expect(motivosInvalidos(serieCon({ rir: null }), "kg")).toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: null, segundos: 601 }), "segundos")).not.toEqual([]);
    expect(motivosInvalidos(serieCon({ reps: null, segundos: 600 }), "segundos")).toEqual([]);
  });

  it("TST-F6-042 una serie de 999 kg ya guardada no se usa para calcular y queda marcada para revisión", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [...tres(80), { kg: 999, reps: 5 }], { planificadas: 3 });
    const s = sugerirHoy(ejercicio(), h);
    expect(kg(s.carga)).toBe(82.5);
    expect(s.datos.base).toBe(8000);
    expect(s.datos.marcadasParaRevision).toEqual(["previa:0:EJ-SENT:4"]);
    const { validas, marcadas } = separarSeries(h.series, "kg");
    expect(validas).toHaveLength(3);
    expect(marcadas).toEqual(["previa:0:EJ-SENT:4"]);
  });

  it("TST-F6-042 una serie inválida entre las planificadas no cuenta como hecha: no se sube", () => {
    const h = registrar("previa", local(2026, 11, 27, 18), [
      { kg: 80, reps: 10 },
      { kg: 999, reps: 10 },
      { kg: 80, reps: 10 },
    ]);
    const s = sugerirHoy(ejercicio(), h);
    expect(kg(s.carga)).toBe(80);
    expect(s.datos.marcadasParaRevision).toHaveLength(1);
  });

  it("TST-F6-042 una sesión con todas las series inválidas no es la última: se usa la anterior", () => {
    const h = juntar(
      registrar("vieja", local(2026, 11, 20, 18), tres(70)),
      registrar("rota", local(2026, 11, 27, 18), tres(999)),
    );
    expect(kg(sugerirHoy(ejercicio(), h).carga)).toBe(72.5);
  });

  it("TST-F6-039 sin carga cargada no se puede confirmar la serie: se pide la carga", () => {
    for (const mala of [null, undefined, Number.NaN, -1, 500.01]) {
      const r = validarCargaEscrita(mala as number | null);
      expect(r.ok).toBe(false);
    }
    expect(validarCargaEscrita(82.5)).toEqual({ ok: true });
    expect(validarCargaEscrita(500)).toEqual({ ok: true });
    expect(validarCargaEscrita(0)).toEqual({ ok: true });
  });

  it("TST-F6-043 con la última sesión el 10 de marzo y el reloj en el 5 de marzo no se sugieren subidas y se avisa", () => {
    const h = registrar("previa", local(2026, 3, 10, 18), tres(80));
    const s = sugerirHoy(ejercicio(), h, contexto(), local(2026, 3, 5, 12));
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("reloj-atrasado");
    expect(s.datos.relojAtrasado).toBe(true);
    expect(relojAtrasado(local(2026, 3, 5, 12), diaLogico(local(2026, 3, 10, 18)))).toBe(true);
    // El mismo día o después no es reloj atrasado y ahí sí sube.
    expect(relojAtrasado(local(2026, 3, 10, 20), "2026-03-10")).toBe(false);
    expect(relojAtrasado(local(2026, 3, 10, 2), "2026-03-10")).toBe(true); // 02:00 todavía es el día lógico anterior
    expect(sugerirHoy(ejercicio(), h, contexto(), local(2026, 3, 12, 12)).datos.relojAtrasado).toBe(false);
    expect(relojAtrasado(AHORA, null)).toBe(false);
  });
});

describe("bajada por mala sesión (REQ-F6-06, PAR-36)", () => {
  const mala = (id: string, dia: number, defs?: Def[]) =>
    registrar(
      id,
      local(2026, 11, dia, 18),
      defs ?? [
        { kg: 80, reps: 10 },
        { kg: 80, reps: 10 },
        { kg: 80, reps: 5 },
      ],
    );
  const buena = (id: string, dia: number) => registrar(id, local(2026, 11, dia, 18), tres(80, 8));

  it("TST-F6-016 sentadilla 80 kg con rango 6–10: 2 sesiones seguidas con una serie de 5 reps bajan a 70 kg", () => {
    const s = sugerirHoy(ejercicio(), juntar(mala("a", 24), mala("b", 27)));
    expect(kg(s.carga)).toBe(70);
    expect(s.regla).toBe("bajada-mala-sesion");
    expect(s.explicacion).toMatch(/70/);
  });

  it("TST-F6-016 terminar con RIR 0 también es una mala sesión", () => {
    const rir0 = (id: string, dia: number) =>
      mala(id, dia, [
        { kg: 80, reps: 8, rir: 0 },
        { kg: 80, reps: 8 },
        { kg: 80, reps: 8 },
      ]);
    expect(kg(sugerirHoy(ejercicio(), juntar(rir0("a", 24), rir0("b", 27))).carga)).toBe(70);
  });

  it("TST-F6-017 con solo 1 mala sesión y la siguiente en el mínimo, la carga no baja (en cualquiera de los dos órdenes)", () => {
    expect(kg(sugerirHoy(ejercicio(), juntar(mala("a", 24), buena("b", 27))).carga)).toBe(80);
    expect(kg(sugerirHoy(ejercicio(), juntar(buena("a", 24), mala("b", 27))).carga)).toBe(80);
  });

  it("TST-F6-016 esMalaSesion mira todas las series de trabajo, no el calentamiento", () => {
    const h = registrar("x", local(2026, 11, 24, 18), [{ kg: 20, reps: 2, calentamiento: true }, ...tres(80, 8)]);
    expect(esMalaSesion(h.series, 6, "kg")).toBe(false);
    expect(esMalaSesion(registrar("y", local(2026, 11, 24, 18), [{ kg: 80, reps: 5 }]).series, 6, "kg")).toBe(true);
    expect(esMalaSesion(registrar("z", local(2026, 11, 24, 18), [{ kg: 80, reps: 6 }]).series, 6, "kg")).toBe(false);
  });

  it("TST-F6-016 la bajada baja al paso del equipo y no pasa de la mínima si la base ya es la mínima", () => {
    const poca = (id: string, dia: number) =>
      registrar(id, local(2026, 11, dia, 18), [
        { kg: 20, reps: 4 },
        { kg: 20, reps: 4 },
        { kg: 20, reps: 4 },
      ]);
    const s = sugerirHoy(ejercicio({ cargaMinima: 2000 }), juntar(poca("a", 24), poca("b", 27)));
    expect(s.carga).toBe(2000); // 18 kg → 17,5 kg: nunca por debajo de la mínima del equipo si la base ya estaba ahí
  });
});

describe("regresión después de una pausa (REQ-F6-07, PAR-37, D13)", () => {
  const press = (kgBase: number, diasAtras: number, hora = 18) =>
    registrar("p", new Date(2026, 11, 2 - diasAtras, hora).getTime(), tres(kgBase, 8));
  const ej = ejercicio({ id: "EJ-BANCA", patron: "empuje", paso: 125, cargaMinima: 2000 });
  const sug = (h: Reg, ahora = AHORA) =>
    sugerirHoy(
      ej,
      {
        ...h,
        series: h.series.map((s) => ({ ...s, ejercicioId: "EJ-BANCA", id: s.id.replace(SENT, "EJ-BANCA") })),
        sesiones: h.sesiones.map((s) => ({
          ...s,
          fotoPlan: s.fotoPlan.map((f) => ({ ...f, ejercicioId: "EJ-BANCA" })),
        })),
      },
      contexto(),
      ahora,
    );

  it("TST-F6-018 press banca con última carga de 60 kg y paso 1,25: a los 30 días sugiere 47,5 kg", () => {
    const s = sug(press(60, 30));
    expect(kg(s.carga)).toBe(47.5);
    expect(s.regla).toBe("bajada-pausa");
    expect(s.datos.diasSinPatron).toBe(30);
  });

  it("TST-F6-019 a los 13 días no hay regresión (carga de REQ-F6-01 o la misma)", () => {
    const s = sug(press(60, 13));
    expect(kg(s.carga)).toBe(60);
    expect(s.datos.bajadas).toEqual([]);
  });

  it("TST-F6-020 sentadilla de 100 kg: a los 14, 28 y 56 días sugiere 90, 80 y 70 kg (y 27, 55 se quedan en el tramo de abajo)", () => {
    const sent = (dias: number) =>
      kg(sugerirHoy(ejercicio(), registrar("p", new Date(2026, 11, 2 - dias, 18).getTime(), tres(100, 8))).carga);
    expect([14, 28, 56].map(sent)).toEqual([90, 80, 70]);
    expect([27, 55, 120].map(sent)).toEqual([90, 80, 70]);
    expect(porcentajePorPausa(13)).toBe(0);
    expect(porcentajePorPausa(14)).toBe(10);
    expect(porcentajePorPausa(27)).toBe(10);
    expect(porcentajePorPausa(28)).toBe(20);
    expect(porcentajePorPausa(55)).toBe(20);
    expect(porcentajePorPausa(56)).toBe(30);
  });

  it("TST-F6-021 última sesión el lunes a las 23:30 y entrenar 14 días después a las 03:30: cuentan 13 días y no hay regresión", () => {
    const h = registrar("p", local(2026, 11, 16, 23, 30), tres(100, 8));
    const s = sugerirHoy(ejercicio(), h, contexto(), local(2026, 11, 30, 3, 30));
    expect(s.datos.diasSinPatron).toBe(13);
    expect(kg(s.carga)).toBe(100);
    // A las 04:00 en punto ya es el lunes y cuentan 14.
    expect(kg(sugerirHoy(ejercicio(), h, contexto(), local(2026, 11, 30, 4, 0)).carga)).toBe(90);
  });

  it("TST-F6-018 la pausa se mide sobre el patrón: un ejercicio distinto del mismo patrón entrenado ayer evita la regresión", () => {
    const viejo = registrar("viejo", hace(40), tres(60, 8), { ejercicioId: "EJ-BANCA" });
    const reciente = registrar("reciente", hace(1), tres(30, 8), { ejercicioId: "EJ-MILI" });
    const s = sugerirHoy(ej, juntar(viejo, reciente));
    expect(s.datos.diasSinPatron).toBe(1);
    expect(kg(s.carga)).toBe(60);
  });

  it("TST-F6-018 sin carga en kg la pausa baja el tope del rango: −10 % → −1 rep, −20 % → −2, −30 % → −3, nunca bajo el mínimo (D29)", () => {
    const flex = (dias: number, min = 8) =>
      sugerirHoy(
        ejercicio({ id: "EJ-FLEX", patron: "empuje", modo: "reps", paso: 0, cargaMinima: 0, estandar: null }),
        registrar(
          "p",
          new Date(2026, 11, 2 - dias, 18).getTime(),
          Array.from({ length: 3 }, () => ({ kg: 0, reps: 12 })),
          { ejercicioId: "EJ-FLEX", min, max: 12 },
        ),
      );
    expect([14, 28, 56].map((d) => flex(d).repsMax)).toEqual([11, 10, 9]);
    expect(flex(56, 11).repsMax).toBe(11);
    expect(flex(56).carga).toBeNull();
    expect(rangoBajado(12, 8, 10, "reps")).toBe(11);
    expect(rangoBajado(60, 30, 20, "segundos")).toBe(54);
    expect(rangoBajado(60, 58, 30, "segundos")).toBe(58);
  });
});

describe("desbloqueo y freno por dolor (REQ-F6-05, REQ-F6-04, DES-D3-03 pasos 5 y 6)", () => {
  it("TST-F6-045 al desbloquear, la sentadilla de 80 kg vuelve en 55 kg y el bloqueado de 100 kg en 70 kg", () => {
    const desbloqueo = (ejercicioId: string) => [{ ejercicioId, fecha: hace(0) - 3_600_000 }];
    const ochenta = sugerirHoy(
      ejercicio(),
      registrar("p", hace(10), tres(80, 8)),
      contexto({ desbloqueos: desbloqueo(SENT) }),
    );
    expect(kg(ochenta.carga)).toBe(55);
    expect(ochenta.regla).toBe("bajada-desbloqueo");
    const cien = sugerirHoy(
      ejercicio(),
      registrar("p", hace(10), tres(100, 8)),
      contexto({ desbloqueos: desbloqueo(SENT) }),
    );
    expect(kg(cien.carga)).toBe(70);
  });

  it("TST-F6-045 la bajada del desbloqueo es solo la primera sesión: después de entrenarlo vuelve a regir la carga de esa sesión", () => {
    const h = juntar(registrar("antes", hace(20), tres(100, 8)), registrar("despues", hace(2), tres(70, 8)));
    const s = sugerirHoy(ejercicio(), h, contexto({ desbloqueos: [{ ejercicioId: SENT, fecha: hace(5) }] }));
    expect(kg(s.carga)).toBe(70);
    expect(s.datos.bajadas).toEqual([]);
  });

  it("TST-F6-046 desbloqueado hace 15 días, sin zona ni modo prudente y con RIR 2: vuelven los topes normales y la carga sube", () => {
    const h = juntar(registrar("antes", hace(30), tres(100, 8)), registrar("despues", hace(3), tres(70)));
    const s = sugerirHoy(ejercicio(), h, contexto({ desbloqueos: [{ ejercicioId: SENT, fecha: hace(15) }] }));
    expect(kg(s.carga)).toBe(72.5);
    expect(s.datos.estricto).toBe(false);
  });

  const empuje = (id: string, dias: number, ejercicioId: string, defs: Def[]) =>
    registrar(id, hace(dias), defs, { ejercicioId });
  const banca = () => ejercicio({ id: "EJ-BANCA", patron: "empuje", paso: 250, cargaMinima: 2000, estandar: 1750 });
  const corte = (dolor: number, punzante = false): Def[] => [
    { kg: 40, reps: 8 },
    { kg: 40, reps: 8, dolor, punzante },
  ];

  it("TST-F6-010 corte por dolor en press militar: la sesión siguiente con press banca (mismo patrón) no sube", () => {
    const h = juntar(empuje("s0", 9, "EJ-BANCA", tres(80)), empuje("a", 2, "EJ-MILI", corte(5)));
    const sin = sugerirHoy(banca(), empuje("s0", 9, "EJ-BANCA", tres(80)), contexto());
    expect(kg(sin.carga)).toBe(82.5);
    const con = sugerirHoy(banca(), h, contexto());
    expect(kg(con.carga)).toBe(80);
    expect(con.regla).toBe("freno-dolor");
  });

  it("TST-F6-010 el freno dura las 2 sesiones siguientes que incluyen el patrón y se levanta a la tercera", () => {
    const a = empuje("a", 20, "EJ-MILI", corte(5));
    const b = empuje("b", 13, "EJ-BANCA", tres(80));
    const c = empuje("c", 6, "EJ-BANCA", tres(80));
    expect(kg(sugerirHoy(banca(), juntar(b, a)).carga)).toBe(80); // 1ª siguiente: [a, b]
    expect(kg(sugerirHoy(banca(), juntar(a, b, c)).carga)).toBe(82.5); // 2ª ya pasó: [b, c]
    expect(sugerirHoy(banca(), juntar(a, b)).regla).toBe("freno-dolor"); // al empezar la 2ª: últimas 2 = [a, b]
  });

  it("TST-F6-010 un dolor de 3 no punzante no frena; un dolor de 1 punzante sí; el calentamiento y las series inválidas también cuentan", () => {
    const ok = (defs: Def[]) =>
      sugerirHoy(banca(), juntar(empuje("s0", 9, "EJ-BANCA", tres(80)), empuje("a", 2, "EJ-MILI", defs)));
    expect(kg(ok(corte(3)).carga)).toBe(82.5);
    expect(ok(corte(1, true)).regla).toBe("freno-dolor");
    expect(ok([{ kg: 20, reps: 10, calentamiento: true, dolor: 6 }]).regla).toBe("freno-dolor");
    expect(ok([{ kg: 999, reps: 10, dolor: 8 }]).regla).toBe("freno-dolor");
  });

  it("TST-F6-010 el dolor en otro patrón no frena este", () => {
    const h = juntar(empuje("s0", 9, "EJ-BANCA", tres(80)), registrar("a", hace(2), corte(7), { ejercicioId: SENT }));
    expect(kg(sugerirHoy(banca(), h).carga)).toBe(82.5);
  });

  it("TST-F6-010 sin carga en kg el freno por dolor congela el rango", () => {
    const flex = ejercicio({ id: "EJ-FLEX", patron: "empuje", modo: "reps", paso: 0, cargaMinima: 0, estandar: null });
    const f = registrar(
      "f",
      hace(9),
      Array.from({ length: 3 }, () => ({ kg: 0, reps: 12 })),
      { ejercicioId: "EJ-FLEX", min: 8, max: 12 },
    );
    expect(sugerirHoy(flex, f).repsMax).toBe(14);
    expect(sugerirHoy(flex, juntar(f, empuje("a", 2, "EJ-MILI", corte(5)))).repsMax).toBe(12);
  });
});

describe("primera vez en un ejercicio (REQ-F6-14, D20, PAR-59)", () => {
  const sentadilla = ejercicio();
  const inicial = (e: EjercicioCarga, c: Partial<ContextoCarga>) => cargaInicial(e, contexto(c));

  it("TST-F6-038 intermedio, hombre de 75 kg, sin marcas ni registros de sentadilla: 55 kg con la regla y la indicación de ajustarla", () => {
    const s = sugerirHoy(sentadilla, { sesiones: [], series: [] });
    expect(kg(s.carga)).toBe(55);
    expect(s.regla).toBe("primera-vez");
    expect(s.explicacion).toMatch(/55/);
    expect(s.explicacion).toMatch(/RIR 3/);
  });

  it("TST-F6-038 los ejemplos de REQ-F6-14: avanzado 75 kg → 75 kg; mujer intermedia de 60 kg → 30 kg; press banca avanzado sin sexo → 47,5 kg", () => {
    expect(kg(inicial(sentadilla, { experiencia: "avanzado" }).carga)).toBe(75);
    expect(kg(inicial(sentadilla, { experiencia: "intermedio", sexo: "mujer", pesoCorporal: 60 }).carga)).toBe(30);
    const banca = ejercicio({ id: "EJ-BANCA", patron: "empuje", paso: 125, estandar: 1750 });
    expect(kg(inicial(banca, { experiencia: "avanzado", sexo: "", pesoCorporal: 80 }).carga)).toBe(47.5);
  });

  it("TST-F6-047 con una marca de 1RM de 100 kg sugiere 60 kg, aunque sea principiante", () => {
    expect(kg(inicial(sentadilla, { experiencia: "principiante", marca1RM: 10000 }).carga)).toBe(60);
    expect(
      kg(
        sugerirHoy(sentadilla, { sesiones: [], series: [] }, contexto({ experiencia: "principiante", marca1RM: 10000 }))
          .carga,
      ),
    ).toBe(60);
  });

  it("TST-F6-048 avanzada con zona lumbar y sentadilla trasera mantenida, con marca de 140 kg: la carga mínima del equipo, no 84 kg", () => {
    const trasera = ejercicio({ id: "EJ-TRAS", cargaAltaPara: ["lumbar"], cargaMinima: 2000 });
    const r = inicial(trasera, { experiencia: "avanzado", zonasDeclaradas: ["lumbar"], marca1RM: 14000 });
    expect(kg(r.carga)).toBe(20);
    // Con otra zona declarada que no es la del ejercicio, la marca sí cuenta.
    expect(kg(inicial(trasera, { experiencia: "avanzado", zonasDeclaradas: ["hombro"], marca1RM: 14000 }).carga)).toBe(
      82.5,
    );
  });

  it("TST-F6-048 el modo prudente también pide la carga mínima del equipo", () => {
    expect(kg(inicial(sentadilla, { experiencia: "avanzado", modoPrudente: true, marca1RM: 14000 }).carga)).toBe(20);
  });

  it("TST-F6-049 un principiante sin marcas y sin registros de press banca arranca con la carga mínima del equipo", () => {
    const banca = ejercicio({ id: "EJ-BANCA", patron: "empuje", paso: 125, cargaMinima: 2000, estandar: 1750 });
    expect(kg(inicial(banca, { experiencia: "principiante" }).carga)).toBe(20);
    expect(kg(inicial(banca, { experiencia: "algo raro" }).carga)).toBe(20);
  });

  it("TST-F6-050 avanzada sin peso corporal cargado, o un ejercicio sin estándar: la carga mínima del equipo", () => {
    expect(kg(inicial(sentadilla, { experiencia: "avanzado", pesoCorporal: null }).carga)).toBe(20);
    expect(kg(inicial(ejercicio({ estandar: null }), { experiencia: "avanzado" }).carga)).toBe(20);
  });

  it("TST-F6-038 nunca por debajo de la carga mínima del equipo, y siempre hacia abajo al paso", () => {
    // 30 % × 2,5 × 30 kg = 22,5 kg: queda por debajo de la mínima del equipo (30 kg), así que sube a la mínima.
    expect(kg(inicial(ejercicio({ cargaMinima: 3000 }), { experiencia: "intermedio", pesoCorporal: 30 }).carga)).toBe(
      30,
    );
    expect(kg(inicial(ejercicio({ paso: 500 }), { experiencia: "intermedio" }).carga)).toBe(55); // 56,25 → 55 con paso de 5
    expect(kg(inicial(ejercicio({ paso: 200 }), { experiencia: "intermedio" }).carga)).toBe(56); // 56,25 → 56 con paso de 2
  });

  it("TST-F6-038 sin carga en kg la primera vez no tiene carga y usa el rango de la rutina", () => {
    const flex = ejercicio({ id: "EJ-FLEX", modo: "reps", paso: 0, cargaMinima: 0, estandar: null });
    const s = sugerirHoy(
      flex,
      { sesiones: [], series: [] },
      contexto({ rutina: { repsMin: 8, repsMax: 12, creadaEn: 0 } }),
    );
    expect(s.carga).toBeNull();
    expect(s.repsMin).toBe(8);
    expect(s.repsMax).toBe(12);
  });
});
