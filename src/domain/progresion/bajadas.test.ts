// REQ-F6-06 · REQ-F6-07 · REQ-F6-14 · REQ-F6-16 · REQ-F6-04 · REQ-F6-05 · TST-F6-016 · TST-F6-017 · TST-F6-195 · TST-F6-018 · TST-F6-019 · TST-F6-020 · TST-F6-021 · TST-F6-053 · TST-F6-054 · TST-F6-055 · TST-F6-038 · TST-F6-039 · TST-F6-047 · TST-F6-048 · TST-F6-049 · TST-F6-050 · TST-F6-042 · TST-F6-043 · TST-F6-010 · TST-F6-045 · TST-F6-046 · TASK-D3-04 · TASK-D3-09
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { motivosInvalidos, relojAtrasado, separarSeries, validarCargaEscrita } from "../validacion";
import { esMalaSesion, noDejaSubir, porcentajePorPausa, rangoBajado } from "./bajadas";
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
    expect(motivosInvalidos(serieCon({ dolor: 0 }), "kg")).toEqual([]);
    expect(motivosInvalidos(serieCon({ dolor: 10 }), "kg")).toEqual([]);
    for (const dolor of [Number.NaN, 11, -1, 2.5, Number.POSITIVE_INFINITY, undefined as unknown as number]) {
      expect(motivosInvalidos(serieCon({ dolor }), "kg")).toContain("dolor");
    }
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
    // PAR-40: la carga va de a 0,25 kg.
    for (const ok of [0.25, 82.25, 82.5, 82.75, 100]) expect(validarCargaEscrita(ok)).toEqual({ ok: true });
    for (const mala of [82.3, 82.1, 0.1, 0.35, 20.01]) expect(validarCargaEscrita(mala).ok).toBe(false);
  });

  it("TST-F6-043 con la última sesión el 10 de marzo y el reloj en el 5 de marzo no se sugieren subidas y se avisa", () => {
    const h = registrar("previa", local(2026, 3, 10, 18), tres(80));
    const s = sugerirHoy(ejercicio(), h, contexto(), local(2026, 3, 5, 12));
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("reloj-atrasado");
    expect(s.datos.relojAtrasado).toBe(true);
    // Se compara contra el instante de la última sesión (inicio o última serie), no contra el día lógico.
    const ultima = local(2026, 3, 10, 18, 3); // la última serie se confirmó a las 18:03
    expect(relojAtrasado(local(2026, 3, 5, 12), ultima)).toBe(true);
    expect(relojAtrasado(local(2026, 3, 10, 12), ultima)).toBe(true); // mismo día, seis horas antes
    expect(relojAtrasado(ultima - 1, ultima)).toBe(true);
    expect(relojAtrasado(ultima, ultima)).toBe(false);
    expect(relojAtrasado(local(2026, 3, 10, 20), ultima)).toBe(false);
    expect(relojAtrasado(AHORA, null)).toBe(false);
    expect(sugerirHoy(ejercicio(), h, contexto(), local(2026, 3, 12, 12)).datos.relojAtrasado).toBe(false);
    // Misma fecha pero horas antes de la última serie: tampoco sube.
    const mismoDia = sugerirHoy(ejercicio(), h, contexto(), local(2026, 3, 10, 12));
    expect(mismoDia.regla).toBe("reloj-atrasado");
    expect(mismoDia.datos.relojAtrasado).toBe(true);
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

  it("TST-F6-195 completar todo al límite (RIR 0) en 2 sesiones seguidas repite el peso: ni baja ni sube", () => {
    const alLimite = (id: string, dia: number, reps: number) =>
      registrar(id, local(2026, 11, dia, 18), tres(80, reps, 0), { min: 6, max: 10 });
    for (const reps of [6, 8, 10, 14]) {
      const s = sugerirHoy(ejercicio(), juntar(alLimite("a", 24, reps), alLimite("b", 27, reps)));
      expect([reps, kg(s.carga), s.regla]).toEqual([reps, 80, "misma-carga"]);
    }
    // Una al límite y la otra debajo del mínimo: no son 2 seguidas debajo del mínimo.
    const mezcla = sugerirHoy(ejercicio(), juntar(mala("a", 24), alLimite("b", 27, 8)));
    expect(kg(mezcla.carga)).toBe(80);
    // Debajo del mínimo y además al límite, 2 seguidas: baja.
    const baja = sugerirHoy(ejercicio(), juntar(alLimite("a", 24, 5), alLimite("b", 27, 5)));
    expect([kg(baja.carga), baja.regla]).toEqual([70, "bajada-mala-sesion"]);
    expect(baja.explicacion).not.toContain("RIR");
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
    // D158: con RIR 0 en el mínimo no es mala (no baja), pero tampoco deja subir.
    const alLimite = registrar("w", local(2026, 11, 24, 18), [{ kg: 80, reps: 6, rir: 0 }]).series;
    expect(esMalaSesion(alLimite, 6, "kg")).toBe(false);
    expect(noDejaSubir(alLimite, 6, "kg")).toBe(true);
    expect(noDejaSubir(h.series, 6, "kg")).toBe(false);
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
    expect(porcentajePorPausa(13, null)).toBe(0);
    expect(porcentajePorPausa(14, null)).toBe(10);
    expect(porcentajePorPausa(27, null)).toBe(10);
    expect(porcentajePorPausa(28, null)).toBe(20);
    expect(porcentajePorPausa(55, null)).toBe(20);
    expect(porcentajePorPausa(56, null)).toBe(30);
  });

  it("TST-F6-021 última sesión el lunes a las 23:30 y entrenar 14 días después a las 03:30: cuentan 13 días y no hay regresión", () => {
    const h = registrar("p", local(2026, 11, 16, 23, 30), tres(100, 8));
    const s = sugerirHoy(ejercicio(), h, contexto(), local(2026, 11, 30, 3, 30));
    expect(s.datos.diasSinPatron).toBe(13);
    expect(kg(s.carga)).toBe(100);
    // A las 04:00 en punto ya es el lunes y cuentan 14.
    expect(kg(sugerirHoy(ejercicio(), h, contexto(), local(2026, 11, 30, 4, 0)).carga)).toBe(90);
  });

  it("TST-F6-018 la pausa se mide por ejercicio (D77): otro ejercicio del mismo patrón entrenado ayer baja un escalón, no evita la regresión", () => {
    const viejo = registrar("viejo", hace(40), tres(60, 8), { ejercicioId: "EJ-BANCA" });
    const reciente = registrar("reciente", hace(1), tres(30, 8), { ejercicioId: "EJ-MILI" });
    const s = sugerirHoy(ej, juntar(viejo, reciente));
    expect(s.datos.diasSinPatron).toBe(1);
    expect(s.datos.diasSinEjercicio).toBe(40);
    // 40 días sin el press banca: −20 %, un escalón menos por el press militar de ayer: −10 %. 60 × 0,90 = 54 → 53,75.
    expect(s.regla).toBe("bajada-pausa");
    expect(kg(s.carga)).toBe(53.75);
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

describe("pausa por ejercicio con un escalón menos si el patrón se entrenó (REQ-F6-07, PAR-37, D77)", () => {
  const PRENSA = "EJ-PRENSA";
  const ctx = (parcial: Partial<ContextoCarga> = {}) =>
    contexto({ patrones: { [SENT]: "sentadilla", [PRENSA]: "sentadilla", "EJ-BANCA": "empuje" }, ...parcial });
  const propio = (dias: number, kgBase = 100) => registrar("propio", hace(dias), tres(kgBase, 8));
  const otro = (dias: number, opciones: { estado?: Sesion["estado"]; calentamiento?: boolean } = {}) =>
    registrar(
      "otro",
      hace(dias),
      [0, 1, 2].map(() => ({ kg: 120, reps: 8, calentamiento: opciones.calentamiento ?? false })),
      opciones.estado === undefined ? { ejercicioId: PRENSA } : { ejercicioId: PRENSA, estado: opciones.estado },
    );
  /** PAR-37 tal como lo escribe la tabla, sin el escalón (la regla vieja, medida sobre los días que se le pasen). */
  const tabla = (dias: number) => (dias >= 56 ? 30 : dias >= 28 ? 20 : dias >= 14 ? 10 : 0);

  it("TST-F6-053 búlgara de 40 kg hace 70 días y una prensa ayer: 32 kg (−20 %), no 40 ni 28", () => {
    const bulgara = ejercicio({ id: "EJ-BULG", patron: "sentadilla", paso: 200, cargaMinima: 200 });
    const h = juntar(registrar("bulg", hace(70), tres(40, 8), { ejercicioId: "EJ-BULG" }), otro(1));
    const s = sugerirHoy(bulgara, h, ctx({ patrones: { "EJ-BULG": "sentadilla", [PRENSA]: "sentadilla" } }));
    expect(kg(s.carga)).toBe(32);
    expect(s.regla).toBe("bajada-pausa");
    expect(s.datos.bajadas.find((b) => b.regla === "bajada-pausa")?.porcentaje).toBe(20);
    expect(s.explicacion).toMatch(/70 días sin hacer este ejercicio/);
  });

  it("TST-F6-054 un ejercicio que se rota cada 14 días con otro del mismo patrón hace 7 días: sin regresión por pausa", () => {
    const s = sugerirHoy(ejercicio(), juntar(propio(14), otro(7)), ctx());
    expect(kg(s.carga)).toBe(100);
    expect(s.datos.bajadas.some((b) => b.regla === "bajada-pausa")).toBe(false);
    // Sin el otro ejercicio, los mismos 14 días sí bajan (borde rechazado).
    expect(kg(sugerirHoy(ejercicio(), propio(14), ctx()).carga)).toBe(90);
  });

  it("TST-F6-055 última carga de 100 kg hace 30 días: con el otro ejercicio hace 13 días, 90 kg; hace 14 días, 80 kg", () => {
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), otro(13)), ctx()).carga)).toBe(90);
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), otro(14)), ctx()).carga)).toBe(80);
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(60), otro(2)), ctx()).carga)).toBe(80);
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(60), otro(20)), ctx()).carga)).toBe(70);
  });

  it("TST-F6-055 el escalón pide una sesión terminada con series de trabajo de otro ejercicio del patrón (ante la duda, sin escalón)", () => {
    // Sesión en curso, solo calentamiento o de otro patrón: no cuentan, la bajada es la de la tabla.
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), otro(2, { estado: "en curso" })), ctx()).carga)).toBe(80);
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), otro(2, { calentamiento: true })), ctx()).carga)).toBe(80);
    const banca = registrar("banca", hace(2), tres(60, 8), { ejercicioId: "EJ-BANCA" });
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), banca), ctx()).carga)).toBe(80);
    // Una sesión del propio ejercicio con solo calentamiento tampoco corta la pausa ni da escalón.
    const calentar = registrar("calentar", hace(2), [{ kg: 40, reps: 8, calentamiento: true }]);
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), calentar), ctx()).carga)).toBe(80);
    // Series fuera de rango (PAR-40) del otro ejercicio tampoco: quedan para revisar y no prueban que se entrenó.
    const rota = otro(2);
    const invalidas = { ...rota, series: rota.series.map((x) => ({ ...x, reps: 0 })) };
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), invalidas), ctx()).carga)).toBe(80);
    const sinDolor = { ...rota, series: rota.series.map((x) => ({ ...x, dolor: 11 })) };
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), sinDolor), ctx()).carga)).toBe(80);
    // Con una sola serie válida alcanza.
    const unaBuena = { ...rota, series: rota.series.map((x, i) => (i === 0 ? x : { ...x, reps: 0 })) };
    expect(kg(sugerirHoy(ejercicio(), juntar(propio(30), unaBuena), ctx()).carga)).toBe(90);
  });

  it("TST-F6-053 sin carga en kg el escalón también aplica: 56 días sin flexiones y press banca ayer → −20 % → −2 reps", () => {
    const flexEj = ejercicio({
      id: "EJ-FLEX",
      patron: "empuje",
      modo: "reps",
      paso: 0,
      cargaMinima: 0,
      estandar: null,
    });
    const flex = registrar(
      "flex",
      hace(56),
      Array.from({ length: 3 }, () => ({ kg: 0, reps: 12 })),
      { ejercicioId: "EJ-FLEX", min: 8, max: 12 },
    );
    const banca = registrar("banca", hace(1), tres(60, 8), { ejercicioId: "EJ-BANCA" });
    expect(sugerirHoy(flexEj, juntar(flex, banca)).repsMax).toBe(10);
    expect(sugerirHoy(flexEj, flex).repsMax).toBe(9);
  });

  it("TST-F6-055 grilla de 0 a 80 días: la regla nueva coincide con PAR-37 y nunca baja menos que la regla vieja por patrón", () => {
    for (let ej = 0; ej <= 80; ej++) {
      // El patrón no se entrenó aparte: mismos valores que la tabla.
      expect(porcentajePorPausa(ej, null)).toBe(tabla(ej));
      for (let pat = 0; pat <= ej; pat++) {
        const nueva = porcentajePorPausa(ej, pat);
        const esperado = tabla(ej) - (pat < 14 && tabla(ej) > 0 ? 10 : 0);
        expect(nueva).toBe(esperado);
        // La regla vieja medía los días sin el patrón (el mínimo de los dos): la nueva baja igual o más.
        expect(nueva).toBeGreaterThanOrEqual(tabla(pat));
        expect(nueva).toBeGreaterThanOrEqual(0);
      }
    }
    // Una sesión del patrón con fecha futura (reloj atrasado) no está "en los últimos 13 días": sin escalón.
    expect(porcentajePorPausa(30, -1)).toBe(20);
  });

  it("TST-F6-055 la referencia semanal (D28) también usa la pausa por ejercicio con el escalón: ninguna sugerencia de esa semana pasa de 70 × 1,10", () => {
    const domingo = local(2026, 12, 6, 12);
    // 80 kg el 31/10 (30 días antes del lunes 30/11) y una prensa el 25/11: −10 % → 72 → 70 kg al paso al volver el lunes.
    let h: Reg = juntar(
      registrar("vieja", local(2026, 10, 31, 18), tres(80, 8)),
      registrar("prensa", local(2026, 11, 25, 18), tres(120, 8), { ejercicioId: PRENSA }),
    );
    const cargas: number[] = [];
    for (let i = 0; i < 5; i++) {
      const s = sugerirCarga(ejercicio(), h, ctx(), domingo);
      cargas.push(s.carga as number);
      h = juntar(h, registrar(`s${i}`, local(2026, 11, 30, 5 + i), tres((s.carga as number) / 100)));
    }
    // A mano: 70, 72,5 y 75; 77,5 pasaría 70 × 1,10 = 77 (con la referencia de 80 kg habría llegado a 77,5).
    expect(cargas).toEqual([7000, 7250, 7500, 7500, 7500]);
    for (const c of cargas) expect(c).toBeLessThanOrEqual(7700);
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

describe("dolor que no puede dejar de frenar (revisión crítica, DES-D3-03 pasos 1 y 6)", () => {
  const defsBanca = tres(80);
  const empuje = (id: string, dias: number, ejercicioId: string, defs: Def[], estado: Sesion["estado"] = "completa") =>
    registrar(id, hace(dias), defs, { ejercicioId, estado });
  const banca = () => ejercicio({ id: "EJ-BANCA", patron: "empuje", paso: 250, cargaMinima: 2000, estandar: 1750 });
  const s0 = () => empuje("s0", 9, "EJ-BANCA", defsBanca);
  const conDolor = (r: Reg, dolor: number): Reg => ({ ...r, series: r.series.map((x) => ({ ...x, dolor })) });
  const militar = (dolor: number, estado: Sesion["estado"] = "completa") =>
    conDolor(
      empuje(
        "a",
        2,
        "EJ-MILI",
        [
          { kg: 40, reps: 8 },
          { kg: 40, reps: 8 },
        ],
        estado,
      ),
      dolor,
    );

  it("TST-F6-010 un dolor que no es un entero de 0 a 10 (NaN, indefinido, 11, −1, 2,5) cuenta como corte y no sube", () => {
    for (const dolor of [Number.NaN, undefined as unknown as number, 11, -1, 2.5]) {
      const s = sugerirHoy(banca(), juntar(s0(), militar(dolor)), contexto());
      expect(s.regla).toBe("freno-dolor");
      expect(kg(s.carga)).toBe(80);
    }
    // Un 3 válido sigue sin frenar (el borde de abajo del corte).
    expect(kg(sugerirHoy(banca(), juntar(s0(), militar(3)), contexto()).carga)).toBe(82.5);
  });

  it("TST-F6-010 el dolor de una sesión en curso o cargada después también frena; la base sigue saliendo de una sesión terminada", () => {
    for (const estado of ["en curso", "cargando despues"] as const) {
      const s = sugerirHoy(banca(), juntar(s0(), militar(6, estado)), contexto());
      expect(s.regla).toBe("freno-dolor");
      expect(s.datos.base).toBe(8000);
    }
    // Una sesión en curso sin dolor no corre la ventana: el corte de la sesión terminada sigue dentro de las 2 últimas.
    const a = militar(6);
    const b = empuje("b", 1, "EJ-BANCA", defsBanca);
    const enCurso = empuje("hoy", 0.5, "EJ-BANCA", [{ kg: 80, reps: 3 }], "en curso");
    expect(sugerirHoy(banca(), juntar(a, b, enCurso), contexto()).regla).toBe("freno-dolor");
  });

  it("TST-F6-010 un ejercicio con dolor que no está en los patrones conocidos frena todos los patrones mientras dure la ventana, y se indica", () => {
    const raro = (dolor: number) => empuje("a", 20, "EJ-RARO", [{ kg: 10, reps: 8, dolor }]);
    const b = empuje("b", 13, "EJ-BANCA", defsBanca);
    const c = empuje("c", 6, "EJ-BANCA", defsBanca);
    const frenada = sugerirHoy(banca(), juntar(raro(5), b), contexto());
    expect(frenada.regla).toBe("freno-dolor");
    expect(frenada.datos.dolorSinPatron).toBe(true);
    // Sin dolor en ese ejercicio desconocido, no frena ni lo marca.
    const libre = sugerirHoy(banca(), juntar(raro(0), b), contexto());
    expect(kg(libre.carga)).toBe(82.5);
    expect(libre.datos.dolorSinPatron).toBe(false);
    // La ventana es la de siempre: [raro, b] frena; [b, c] ya no.
    expect(sugerirHoy(banca(), juntar(raro(5), b, c), contexto()).regla).toBe("doble-progresion");
  });
});

describe("carga inicial con datos fuera de rango (revisión crítica, PAR-40)", () => {
  const sentadilla = ejercicio();
  const inicial = (c: Partial<ContextoCarga>, e = sentadilla) => cargaInicial(e, contexto(c));

  it("TST-F6-050 un peso corporal de 2500, Infinity, NaN, 0 o fuera de 30–250 kg no da carga: sin dato, y se pide", () => {
    for (const pesoCorporal of [2500, Number.POSITIVE_INFINITY, Number.NaN, 0, -75, 29.99, 250.01]) {
      const r = inicial({ experiencia: "avanzado", pesoCorporal });
      expect(r.carga).toBeNull();
      expect(r.regla).toBe("sin-dato");
      expect(r.explicacion.length).toBeGreaterThan(0);
    }
    // Los bordes válidos sí dan número: 30 % × 2,5 × 30 kg = 22,5 → 22,5 con paso de 2,5; con 250 kg → 187,5.
    expect(kg(inicial({ experiencia: "intermedio", pesoCorporal: 30 }).carga)).toBe(22.5);
    expect(kg(inicial({ experiencia: "intermedio", pesoCorporal: 250 }).carga)).toBe(187.5);
  });

  it("TST-F6-047 una marca de 90000 (900 kg), Infinity, NaN, 0 o negativa no da carga: sin dato; 50000 (500 kg) es el máximo válido", () => {
    for (const marca1RM of [90000, 50001, Number.POSITIVE_INFINITY, Number.NaN, 0, -100]) {
      const r = inicial({ experiencia: "principiante", marca1RM });
      expect(r.carga).toBeNull();
      expect(r.regla).toBe("sin-dato");
    }
    expect(kg(inicial({ marca1RM: 50000 }).carga)).toBe(300); // 60 % de 500 kg
  });

  it("TST-F6-048 con zona declarada o modo prudente la carga mínima sigue ganando aunque los datos estén mal (no los usa)", () => {
    const trasera = ejercicio({ id: "EJ-TRAS", cargaAltaPara: ["lumbar"] });
    expect(kg(inicial({ zonasDeclaradas: ["lumbar"], marca1RM: 90000, pesoCorporal: 2500 }, trasera).carga)).toBe(20);
    expect(kg(inicial({ modoPrudente: true, marca1RM: Number.NaN }).carga)).toBe(20);
  });

  it("TST-F6-050 sin peso corporal cargado (null) sigue dando la carga mínima del equipo, no sin dato", () => {
    expect(kg(inicial({ experiencia: "avanzado", pesoCorporal: null }).carga)).toBe(20);
  });
});

describe("la serie planificada inválida no se reemplaza por una extra (revisión crítica)", () => {
  it("TST-F6-042 con 3 planificadas y la 2ª en 999 kg, aunque haya una 4ª válida, no se sube", () => {
    const h = registrar(
      "previa",
      local(2026, 11, 27, 18),
      [
        { kg: 80, reps: 10 },
        { kg: 999, reps: 10 },
        { kg: 80, reps: 10 },
        { kg: 80, reps: 10 },
      ],
      { planificadas: 3 },
    );
    const s = sugerirHoy(ejercicio(), h);
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("misma-carga");
    expect(s.datos.marcadasParaRevision).toEqual(["previa:0:EJ-SENT:2"]);
  });
});
