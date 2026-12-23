// REQ-F6-01 · REQ-F6-03 · REQ-F6-13 · REQ-F6-15 · TST-F6-091 · TST-F6-092 · TST-F6-093 · TST-F6-094 · TST-F6-095 · TST-F6-096 · TST-F6-097 · TST-F6-099 · TASK-D3-17
// D141: el top set tiene su propia sugerencia (+paso cuando sube el ejercicio) con topes calculados desde el top set
// anterior; las series livianas siguen como antes (base + paso, D30, D139). Los tests afirman invariantes, no fotos, y un
// diferencial contra main: todo lo que no es el top set queda idéntico.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { diaLogico, diasEntre } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion, Sugerencia } from "../tipos";
import { lbACentesimas } from "../unidades";
import { sugerirCarga } from "./sugerirCarga";
import { maximoPorTope, superaTopeDeSemana, TOPES } from "./topes";
import { cargaDeSerie, esSerieTop, topeSemanaDeSerie } from "./topSet";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
/** Miércoles 2/12/2026; la semana abrió el lunes 30/11 a las 04:00. */
const AHORA = local(2026, 12, 2);
/** Viernes de la semana anterior: la sesión da la base, el top set y las referencias semanales. */
const VIERNES = local(2026, 11, 27, 18);
const LUNES = local(2026, 11, 30, 18);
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
  patrones: { [SENT]: "sentadilla" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
  ...parcial,
});

type Def = { kg: number; reps: number; rir?: number | null; dolor?: number };
type Hist = { sesiones: Sesion[]; series: Serie[] };

/** Una sesión terminada con las series de trabajo del ejercicio y la foto del plan (rango 6 a 10 salvo otro). */
function sesion(
  id: string,
  inicio: number,
  defs: Def[],
  op: { min?: number; max?: number; descarga?: boolean; planificadas?: number } = {},
): Hist {
  const s: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [
      { ejercicioId: SENT, series: op.planificadas ?? defs.length, repsMin: op.min ?? 6, repsMax: op.max ?? 10 },
    ],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...(op.descarga === true ? { descarga: true } : {}),
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:0:${SENT}:${i + 1}`,
      sesionId: id,
      ejercicioId: SENT,
      diaLogico: s.diaLogico,
      carga: Math.round(d.kg * 100),
      cargaIngresada: d.kg,
      unidad: "kg",
      reps: d.reps,
      segundos: null,
      rir: d.rir === undefined ? 2 : d.rir,
      calentamiento: false,
      dolor: d.dolor ?? 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesiones: [s], series };
}
const juntar = (...hs: Hist[]): Hist => ({
  sesiones: hs.flatMap((h) => h.sesiones),
  series: hs.flatMap((h) => h.series),
});
const sugerir = (h: Hist, e = ejercicio(), c = contexto(), ahora = AHORA) => sugerirCarga(e, h, c, ahora);

const TOP: Def = { kg: 100, reps: 10, rir: 2 };
const BACK: Def = { kg: 85, reps: 8, rir: 3 };

describe("D141: el top set tiene su propia sugerencia (REQ-F6-01)", () => {
  it("TST-F6-091 top set de 100 kg al tope y 2 back-off de 85 kg: el top set sube a 102,5 kg y las back-off a 87,5 kg", () => {
    const s = sugerir(sesion("vie", VIERNES, [TOP, BACK, BACK]));
    // Las livianas, como antes (D139).
    expect(s.carga).toBe(8750);
    expect(s.regla).toBe("doble-progresion");
    expect(s.topeSemana).toBe(9350);
    // El top set, con sus topes calculados sobre el top set anterior (100 kg).
    expect(s.topSet).toEqual({
      carga: 10_250,
      series: [1],
      anterior: 10_000,
      referencia: 10_000,
      topeSesion: 10_500,
      topeSemana: 11_000,
      explicacion: "Top set: 102,5 kg, +2,5 kg sobre el de la última sesión (100 kg).",
    });
    expect(cargaDeSerie(s, 1)).toBe(10_250);
    expect(cargaDeSerie(s, 2)).toBe(8750);
    expect(cargaDeSerie(s, 3)).toBe(8750);
    expect(topeSemanaDeSerie(s, 1)).toBe(11_000);
    expect(topeSemanaDeSerie(s, 2)).toBe(9350);
    expect(s.topSet?.carga ?? 0).toBeLessThanOrEqual(maximoPorTope(10_000, TOPES.normal.sesion));
  });

  it("TST-F6-091 pirámide de 80, 90 y 100 kg con la de 100 al tope: la serie 3 sube a 102,5 kg y las otras a 82,5 kg", () => {
    const s = sugerir(
      sesion("vie", VIERNES, [
        { kg: 80, reps: 10, rir: 3 },
        { kg: 90, reps: 9, rir: 2 },
        { kg: 100, reps: 10, rir: 2 },
      ]),
    );
    expect(s.carga).toBe(8250);
    expect(s.topSet?.carga).toBe(10_250);
    expect(s.topSet?.series).toEqual([3]);
    expect([1, 2, 3].map((n) => esSerieTop(s, n))).toEqual([false, false, true]);
    expect([1, 2, 3].map((n) => cargaDeSerie(s, n))).toEqual([8250, 8250, 10_250]);
  });

  it("TST-F6-091 dos series comparten la carga más alta: las dos son el top set", () => {
    const s = sugerir(sesion("vie", VIERNES, [TOP, TOP, BACK]));
    expect(s.topSet?.series).toEqual([1, 2]);
    expect(s.topSet?.carga).toBe(10_250);
  });

  it("TST-F6-091 en la misma semana el top set sube de a un paso y nunca pasa su tope semanal (110 kg sobre 100 kg)", () => {
    const viernes = sesion("vie", VIERNES, [TOP, BACK]);
    const conLunes = (kg: number) =>
      sugerir(juntar(viernes, sesion(`lun${kg}`, LUNES, [{ kg, reps: 10, rir: 2 }, BACK])));
    // El lunes hizo 107,5 kg en el top set: el miércoles sube a 110 kg, justo el tope semanal (100 kg + 10 %).
    const s = conLunes(107.5);
    expect(s.topSet?.referencia).toBe(10_000);
    expect(s.topSet?.topeSemana).toBe(11_000);
    expect(s.topSet?.carga).toBe(11_000);
    // Con 110 kg el lunes, +2,5 pasaría el tope semanal: sigue en 110 kg.
    expect(conLunes(110).topSet?.carga).toBe(11_000);
    expect(conLunes(110).topSet?.explicacion).toBe("Top set: 110 kg, el mismo de la última sesión.");
    // Con 115 kg confirmados a mano el lunes, baja a 110 kg y lo explica.
    const forzado = conLunes(115);
    expect(forzado.topSet?.carga).toBe(11_000);
    expect(forzado.topSet?.explicacion).toBe("Top set: 110 kg, el tope semanal del top set (10 % sobre 100 kg).");
  });

  it("TST-F6-092 repetir el top set anterior (100 kg) o anotar el sugerido (102,5 kg) no avisa del tope semanal; 100 kg en una back-off sí", () => {
    const s = sugerir(sesion("vie", VIERNES, [TOP, BACK, BACK]));
    expect(superaTopeDeSemana(10_000, topeSemanaDeSerie(s, 1))).toBe(false);
    expect(superaTopeDeSemana(10_250, topeSemanaDeSerie(s, 1))).toBe(false);
    expect(superaTopeDeSemana(10_000, topeSemanaDeSerie(s, 2))).toBe(true);
    // Sin subir (la más pesada no llegó): el top set sigue en 100 kg y repetirlo tampoco avisa.
    const igual = sugerir(sesion("vie", VIERNES, [{ kg: 100, reps: 8, rir: 2 }, BACK]));
    expect(igual.carga).toBe(8500);
    expect(igual.topSet?.carga).toBe(10_000);
    expect(igual.topSet?.explicacion).toBe("Top set: 100 kg, el mismo de la última sesión.");
    expect(superaTopeDeSemana(10_000, topeSemanaDeSerie(igual, 1))).toBe(false);
  });

  it("TST-F6-093 el top set sobre su propio tope semanal avisa: 111 kg con un top set anterior de 100 kg", () => {
    const s = sugerir(sesion("vie", VIERNES, [TOP, BACK]));
    expect(superaTopeDeSemana(11_000, topeSemanaDeSerie(s, 1))).toBe(false);
    expect(superaTopeDeSemana(11_100, topeSemanaDeSerie(s, 1))).toBe(true);
    // En modo prudente los topes del top set son 2,5 % y 5 %: top set de 120 kg y back-off de 100 kg con RIR 3.
    const prudente = sugerir(
      sesion("vie", VIERNES, [
        { kg: 120, reps: 10, rir: 3 },
        { kg: 100, reps: 8, rir: 3 },
      ]),
      ejercicio(),
      contexto({ modoPrudente: true }),
    );
    expect(prudente.carga).toBe(10_250);
    expect(prudente.topSet?.carga).toBe(12_250);
    expect(prudente.topSet?.topeSesion).toBe(12_300);
    expect(prudente.topSet?.topeSemana).toBe(12_600);
    expect(superaTopeDeSemana(12_600, topeSemanaDeSerie(prudente, 1))).toBe(false);
    expect(superaTopeDeSemana(12_700, topeSemanaDeSerie(prudente, 1))).toBe(true);
    // En modo prudente, con 85 kg de base el paso pasa el 2,5 %: no sube ninguna (D139) y el top set tampoco.
    const sinSubir = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10, rir: 3 },
        { kg: 85, reps: 8, rir: 3 },
      ]),
      ejercicio(),
      contexto({ modoPrudente: true }),
    );
    expect([sinSubir.carga, sinSubir.topSet?.carga]).toEqual([8500, 10_000]);
  });

  it("TST-F6-095 dolor, descarga, sesión mala y RIR sin anotar frenan también el top set (queda en 100 kg)", () => {
    const casos: [string, Sugerencia][] = [
      ["dolor 4 en una back-off", sugerir(sesion("vie", VIERNES, [TOP, { ...BACK, dolor: 4 }]))],
      ["sesión de descarga", sugerir(sesion("vie", VIERNES, [TOP, BACK], { descarga: true }))],
      ["semana de descarga", sugerir(sesion("vie", VIERNES, [TOP, BACK]), ejercicio(), contexto({ enDescarga: true }))],
      ["back-off con RIR 0", sugerir(sesion("vie", VIERNES, [TOP, { ...BACK, rir: 0 }]))],
      ["back-off debajo del mínimo", sugerir(sesion("vie", VIERNES, [TOP, { ...BACK, reps: 5 }]))],
      ["back-off sin RIR", sugerir(sesion("vie", VIERNES, [TOP, { ...BACK, rir: null }]))],
      ["top set con RIR 1", sugerir(sesion("vie", VIERNES, [{ ...TOP, rir: 1 }, BACK]))],
    ];
    for (const [nombre, s] of casos) {
      expect([nombre, s.carga, s.topSet?.carga]).toEqual([nombre, 8500, 10_000]);
      expect(s.topSet?.explicacion).toBe("Top set: 100 kg, el mismo de la última sesión.");
    }
  });

  it("TST-F6-097 con una bajada (pausa, dos malas sesiones o desbloqueo) no hay sugerencia del top set: una sola carga, como antes", () => {
    const vieja = local(2026, 10, 30, 18); // 33 días antes: −20 %
    const pausa = sugerir(sesion("vie", vieja, [TOP, BACK]));
    expect(pausa.regla).toBe("bajada-pausa");
    expect(pausa.topSet).toBeUndefined();
    const martes = local(2026, 11, 24, 18);
    const malas = sugerir(
      juntar(sesion("mar", martes, [TOP, { ...BACK, reps: 5 }]), sesion("vie", VIERNES, [TOP, { ...BACK, reps: 5 }])),
    );
    expect(malas.regla).toBe("bajada-mala-sesion");
    expect(malas.topSet).toBeUndefined();
    const desbloqueo = sugerir(
      sesion("vie", VIERNES, [TOP, BACK]),
      ejercicio(),
      contexto({ desbloqueos: [{ ejercicioId: SENT, fecha: VIERNES + 7_200_000 }] }),
    );
    expect(desbloqueo.regla).toBe("bajada-desbloqueo");
    expect(desbloqueo.topSet).toBeUndefined();
    // La semana empezó con una bajada por pausa (D28: referencia de 85 kg − 20 % = 67,5 kg): tampoco, aunque hoy suba.
    const vuelta = sugerir(
      juntar(
        sesion("vie", vieja, [TOP, BACK]),
        sesion("lun", LUNES, [
          { kg: 80, reps: 10, rir: 2 },
          { kg: 67.5, reps: 8, rir: 3 },
        ]),
      ),
    );
    expect(vuelta.regla).toBe("doble-progresion");
    expect(vuelta.carga).toBe(7000);
    expect(vuelta.topSet).toBeUndefined();
  });

  describe("TST-F6-097 la bajada corresponde aunque las livianas ya estén en la carga mínima (barra de 20 kg): tampoco hay top set", () => {
    const minimo = ejercicio({ cargaMinima: 2000 });
    const top40: Def = { kg: 40, reps: 10, rir: 2 };
    const top60: Def = { kg: 60, reps: 10, rir: 2 };
    const malo: Def = { ...top60, reps: 5 };
    const back20: Def = { kg: 20, reps: 8, rir: 3 };
    const hace62 = local(2026, 10, 1, 18);
    const martes = local(2026, 11, 24, 18);
    // Antes de corregirlo, la bajada que no bajaba nada desaparecía y el top set quedaba al 100 % (o subía).
    const casos: [string, () => Sugerencia, number][] = [
      // Pausa de 62 días (−30 %): antes, top set de 40 kg.
      ["pausa de 62 días", () => sugerir(sesion("vie", hace62, [top40, back20]), minimo), 2000],
      // Con paso de 1 kg, antes el top set subía a 41 kg (las livianas suben a 21 kg como en main).
      [
        "pausa de 62 días, paso de 1 kg",
        () => sugerir(sesion("vie", hace62, [top40, back20]), ejercicio({ cargaMinima: 2000, paso: 100 })),
        2100,
      ],
      // Desbloqueo tras un bloqueo por dolor (−30 %): antes, 60 kg.
      [
        "desbloqueo",
        () =>
          sugerir(
            sesion("vie", VIERNES, [top60, back20]),
            minimo,
            contexto({ desbloqueos: [{ ejercicioId: SENT, fecha: VIERNES + 7_200_000 }] }),
          ),
        2000,
      ],
      // Dos malas sesiones (top set debajo del mínimo): antes, 60 kg.
      [
        "dos malas sesiones",
        () => sugerir(juntar(sesion("mar", martes, [malo, back20]), sesion("vie", VIERNES, [malo, back20])), minimo),
        2000,
      ],
      // La semana empezó después de una pausa de 60 días (D28) y el lunes repitió 40 y 20 kg: antes, 40 kg.
      [
        "semana que empezó con una pausa",
        () => sugerir(juntar(sesion("vie", hace62, [top40, back20]), sesion("lun", LUNES, [top40, back20])), minimo),
        2000,
      ],
    ];
    it.each(casos)("%s: sin top set, la serie 1 como las livianas y con su tope", (_nombre, calcular, carga) => {
      const s = calcular();
      expect(s.topSet).toBeUndefined();
      expect(s.carga).toBe(carga);
      expect(cargaDeSerie(s, 1)).toBe(carga);
      expect(topeSemanaDeSerie(s, 1)).toBe(s.topeSemana);
    });
  });

  it("TST-F6-099 el texto del top set acotado dice el tope verdadero: la carga del salto con menos reps, no el 10 % sobre la referencia", () => {
    const mancuerna = ejercicio({ paso: 200, cargaMinima: 0 });
    const jueves = local(2026, 11, 26, 18);
    const martes = local(2026, 12, 1, 18);
    const quince: Def = { kg: 8, reps: 15, rir: 2 };
    // La semana anterior: 3 × 8 kg × 15 con RIR 2. El lunes, el salto con menos reps a 10 kg (2 kg pasan el 10 %).
    const previa = sesion("jue", jueves, [quince, quince, quince], { min: 8, max: 15 });
    const lunes = sugerir(previa, mancuerna, contexto(), LUNES - 3_600_000);
    expect([lunes.regla, lunes.carga, lunes.repsMax]).toEqual(["salto-menos-reps", 1000, 12]);
    const salto: Def = { kg: 10, reps: 12, rir: 2 };
    const h = juntar(
      previa,
      sesion("lun", LUNES, [salto, salto, salto], { min: 8, max: 12 }),
      // El martes, top set de 12 kg (a mano) y back-off de 9 kg.
      sesion(
        "mar",
        martes,
        [
          { kg: 12, reps: 10, rir: 2 },
          { kg: 9, reps: 10, rir: 2 },
          { kg: 9, reps: 10, rir: 2 },
        ],
        {
          min: 8,
          max: 12,
        },
      ),
    );
    const s = sugerir(h, mancuerna, contexto(), AHORA + 7_200_000);
    expect(s.carga).toBe(900);
    expect(s.topeSemana).toBe(1000);
    expect(s.topSet?.carga).toBe(1000);
    expect(s.topSet?.topeSemana).toBe(1000);
    expect(s.topSet?.explicacion).toBe(
      "Top set: 10 kg, el tope de esta semana, la carga del salto con menos reps (10 kg), hasta el lunes.",
    );
    expect(s.topSet?.explicacion).not.toContain("%");
  });

  it("TST-F6-094 series rectas, casi iguales (kg y lb) y sin carga en kg: no hay sugerencia del top set", () => {
    const rectas = sugerir(sesion("vie", VIERNES, [TOP, TOP, TOP]));
    expect(rectas.carga).toBe(10_250);
    expect("topSet" in rectas).toBe(false);
    expect(cargaDeSerie(rectas, 1)).toBe(10_250);
    expect(topeSemanaDeSerie(rectas, 1)).toBe(rectas.topeSemana);
    const casi = sugerir(sesion("vie", VIERNES, [TOP, { kg: 100.02, reps: 10, rir: 2 }]));
    expect("topSet" in casi).toBe(false);
    const reps = sugerir(sesion("vie", VIERNES, [TOP, BACK]), ejercicio({ modo: "reps", paso: 0 }));
    expect("topSet" in reps).toBe(false);
  });
});

/** Historiales al azar de 1 a 4 sesiones (semanas anteriores, el viernes y el lunes), rectas o de distinta carga. */
const defArb = fc.record({
  cuartos: fc.integer({ min: 8, max: 120 }),
  reps: fc.integer({ min: 4, max: 12 }),
  rir: fc.option(fc.integer({ min: 0, max: 4 }), { nil: null }),
  dolor: fc.oneof({ weight: 9, arbitrary: fc.constant(0) }, { weight: 1, arbitrary: fc.integer({ min: 0, max: 6 }) }),
});
const sesionArb = fc.record({
  defs: fc.array(defArb, { minLength: 1, maxLength: 5 }),
  rectas: fc.boolean(),
  descarga: fc.oneof({ weight: 9, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
  planificadasExtra: fc.oneof({ weight: 9, arbitrary: fc.constant(0) }, { weight: 1, arbitrary: fc.constant(1) }),
});
const DIAS = [local(2026, 10, 20, 18), local(2026, 11, 20, 18), VIERNES, LUNES];
const historialDe = (sesiones: typeof sesionArb) =>
  fc.record({
    sesiones: fc.array(sesiones, { minLength: 1, maxLength: 4 }),
    desde: fc.integer({ min: 0, max: 3 }),
    paso: fc.constantFrom(0, 100, 125, 200, 250, 500),
    prudente: fc.boolean(),
    enDescarga: fc.oneof({ weight: 9, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
  });
const historialArb = historialDe(sesionArb);
/**
 * Para el invariante: más series al tope del rango con el RIR exigido, así hay subidas que mirar; back-off a menudo en la
 * barra sola (20 kg, la carga mínima, donde una bajada no baja nada), a veces en lb y a veces con un desbloqueo.
 */
const historialQueSubeArb = fc.record({
  sesiones: fc.array(
    fc.record({
      defs: fc.array(
        fc.record({
          // Cuartos de 2,5 kg: la barra sola (20 kg), de 20 a 300 kg y, para el tope de 500 kg (PAR-40), de 490 a 500 kg.
          cuartos: fc.oneof(
            { weight: 3, arbitrary: fc.constant(8) },
            { weight: 4, arbitrary: fc.integer({ min: 8, max: 120 }) },
            { weight: 3, arbitrary: fc.integer({ min: 196, max: 200 }) },
          ),
          reps: fc.oneof(
            { weight: 7, arbitrary: fc.constant(10) },
            { weight: 3, arbitrary: fc.integer({ min: 4, max: 12 }) },
          ),
          rir: fc.oneof(
            { weight: 8, arbitrary: fc.integer({ min: 2, max: 4 }) },
            { weight: 2, arbitrary: fc.option(fc.integer({ min: 0, max: 4 }), { nil: null }) },
          ),
          dolor: fc.oneof(
            { weight: 19, arbitrary: fc.constant(0) },
            { weight: 1, arbitrary: fc.integer({ min: 0, max: 6 }) },
          ),
        }),
        { minLength: 2, maxLength: 5 },
      ),
      rectas: fc.oneof({ weight: 1, arbitrary: fc.constant(true) }, { weight: 4, arbitrary: fc.constant(false) }),
      descarga: fc.oneof({ weight: 19, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
      planificadasExtra: fc.constant(0),
    }),
    { minLength: 1, maxLength: 4 },
  ),
  desde: fc.integer({ min: 0, max: 3 }),
  paso: fc.constantFrom(0, 100, 125, 200, 250, 500),
  prudente: fc.boolean(),
  enDescarga: fc.oneof({ weight: 9, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
  lb: fc.oneof({ weight: 4, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
  desbloqueo: fc.oneof({ weight: 9, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
});
type HistArb = typeof historialArb extends fc.Arbitrary<infer T> ? T : never;

type HistQueSube = typeof historialQueSubeArb extends fc.Arbitrary<infer T> ? T : never;

/** Las sesiones de un historial al azar: el día de cada una y sus series (en lb, la carga escrita en libras). */
function sesionesDe(x: HistArb | HistQueSube): { inicio: number; descarga: boolean; defs: Def[] }[] {
  const dias = DIAS.slice(Math.min(x.desde, DIAS.length - 1));
  return x.sesiones.slice(0, dias.length).map((s, i) => {
    const primera = s.defs[0] as (typeof s.defs)[number];
    return {
      inicio: dias[i] as number,
      descarga: s.descarga,
      defs: s.defs.map((d) => ({
        kg: (s.rectas ? primera.cuartos : d.cuartos) * 2.5,
        reps: d.reps,
        rir: d.rir,
        dolor: d.dolor,
      })),
    };
  });
}

function armar(x: HistArb | HistQueSube): { h: Hist; e: EjercicioCarga; c: ContextoCarga } {
  const lb = "lb" in x && x.lb;
  const partes = sesionesDe(x).map((s, i) => {
    const h = sesion(`s${i}`, s.inicio, s.defs, {
      descarga: s.descarga,
      planificadas: s.defs.length + (x.sesiones[i]?.planificadasExtra ?? 0),
    });
    if (!lb) return h;
    // Las mismas cifras escritas en lb: se guardan en kg (DES-F1-04).
    return {
      ...h,
      series: h.series.map((serie) => ({ ...serie, unidad: "lb" as const, carga: lbACentesimas(serie.carga) })),
    };
  });
  const ultima = partes[partes.length - 1]?.sesiones[0];
  const desbloqueos =
    "desbloqueo" in x && x.desbloqueo && ultima !== undefined
      ? [{ ejercicioId: SENT, fecha: ultima.inicio + 7_200_000 }]
      : [];
  return {
    h: juntar(...partes),
    e: ejercicio({ paso: x.paso }),
    c: contexto({ modoPrudente: x.prudente, enDescarga: x.enDescarga, desbloqueos }),
  };
}

/**
 * Huella de main (antes de D141, main en 4596b07) de 1.500 historiales al azar con la semilla fija: la sugerencia entera
 * (carga, regla, rango, texto, datos y topes de las livianas) en JSON, una por línea, con SHA-256. Se calculó con el código
 * de main, antes de tocar `sugerirCarga`. D157 la cambió en 10 de los 1.500 historiales, comparados uno por uno con la de antes:
 * en 9 la primera sesión fue para encontrar el peso y en 1 sobró margen. Los otros 1.490 dieron lo mismo. D158 la cambió en 339,
 * también comparados uno por uno: 176 bajan igual y solo dejan de nombrar el RIR 0, y en 163 una sesión con RIR 0 que llegó al
 * mínimo ya no hace bajar.
 */
const HUELLA_MAIN = "0ec3ced984e226da99fd64e999560d3ed44e0b5dfca9d14c2a8fa526da03be03";

describe("D141: diferencial e invariantes (REQ-F6-01, REQ-F6-13)", () => {
  it("TST-F6-094 diferencial: sin el top set, la sugerencia es idéntica a la de main en 1.500 historiales al azar", async () => {
    const lineas = fc.sample(historialArb, { seed: 20_261_213, numRuns: 1500 }).map((x) => {
      const { h, e, c } = armar(x);
      const { topSet: _top, ...resto } = sugerir(h, e, c);
      return JSON.stringify(resto);
    });
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(lineas.join("\n")));
    const huella = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    expect(huella).toBe(HUELLA_MAIN);
  });

  it("TST-F6-096 invariante: el top set nunca pasa el top set anterior × (1 + tope por sesión), su referencia × (1 + tope semanal) ni 500 kg, y sube solo si sube el ejercicio", () => {
    let conTop = 0;
    let conBajada = 0;
    let alTope = 0;
    fc.assert(
      fc.property(historialQueSubeArb, (x) => {
        const { h, e, c } = armar(x);
        const s = sugerir(h, e, c);
        const t = s.topSet;
        // Oráculo independiente: lo que dice la regla, calculado acá desde los datos al azar y no desde la sugerencia.
        const o = oraculo(x);
        if (o.bajada) {
          // Con cualquier bajada que corresponda (aunque no baje nada), no hay top set (TST-F6-097).
          conBajada++;
          expect(t).toBeUndefined();
        }
        if (t === undefined) return;
        conTop++;
        expect(t.carga).toBeLessThanOrEqual(o.maxSesion);
        expect(t.carga).toBeLessThanOrEqual(o.maxSemana);
        // Las mismas cotas con lo que reporta la propia sugerencia.
        const topes = s.datos.estricto ? TOPES.estricto : TOPES.normal;
        expect(e.modo).toBe("kg");
        expect(s.carga).not.toBeNull();
        expect(t.carga).toBeGreaterThan(s.carga ?? 0);
        expect(t.carga).toBeLessThanOrEqual(maximoPorTope(t.anterior, topes.sesion));
        expect(t.carga).toBeLessThanOrEqual(t.topeSemana);
        expect(t.topeSesion).toBe(maximoPorTope(t.anterior, topes.sesion));
        expect(t.topeSemana).toBeGreaterThanOrEqual(maximoPorTope(t.referencia, topes.semana));
        expect(t.carga).toBeLessThanOrEqual(50_000);
        expect(t.series.length).toBeGreaterThan(0);
        expect(s.regla.startsWith("bajada-")).toBe(false);
        if (t.carga > t.anterior) {
          // Sube solo cuando sube el ejercicio, y de a un paso (o hasta 500 kg, si el paso los pasa).
          expect(s.regla).toBe("doble-progresion");
          expect(t.carga).toBe(Math.min(t.anterior + e.paso, 50_000));
        }
        // Que el azar llegue al tope de 500 kg: el paso lo pasaría y el top set queda en 500 kg.
        if (t.anterior + e.paso > 50_000 && s.regla === "doble-progresion" && o.maxSesion > 50_000) alTope++;
        if (["freno-dolor", "descarga", "reloj-atrasado"].includes(s.regla)) {
          expect(t.carga).toBeLessThanOrEqual(t.anterior);
        }
      }),
      { seed: 20_261_213, numRuns: 4000 },
    );
    // Que el azar sí mire los dos casos.
    expect(conTop).toBeGreaterThan(200);
    expect(conBajada).toBeGreaterThan(100);
    expect(alTope).toBeGreaterThan(5);
  });

  it("TST-F6-096 oráculo independiente en lb y con un salto con menos reps en la semana", () => {
    // lb: top set de 225 lb (102,06 kg) y back-off de 185 lb, paso de 5 lb (2,27 kg).
    const enLb = (defs: Def[]): Hist => {
      const h = sesion("vie", VIERNES, defs);
      return { ...h, series: h.series.map((x) => ({ ...x, unidad: "lb" as const, carga: lbACentesimas(x.carga) })) };
    };
    const lb = sugerir(
      enLb([
        { kg: 225, reps: 10, rir: 2 },
        { kg: 185, reps: 8, rir: 3 },
      ]),
      ejercicio({ paso: 227 }),
    );
    const top225 = lbACentesimas(22_500);
    expect(top225).toBe(10_206);
    expect(lb.topSet?.carga).toBe(top225 + 227);
    expect(lb.topSet?.carga ?? 0).toBeLessThanOrEqual(Math.floor((top225 * 1050) / 1000));
    expect(lb.topSet?.carga ?? 0).toBeLessThanOrEqual(Math.floor((top225 * 1100) / 1000));
    // Salto: la semana anterior 3 × 8 kg × 15; el lunes, el salto a 10 kg; el martes, top set de 12 kg y back-off de 9 kg.
    const quince: Def = { kg: 8, reps: 15, rir: 2 };
    const salto: Def = { kg: 10, reps: 12, rir: 2 };
    const h = juntar(
      sesion("jue", local(2026, 11, 26, 18), [quince, quince, quince], { min: 8, max: 15 }),
      sesion("lun", LUNES, [salto, salto, salto], { min: 8, max: 12 }),
      sesion(
        "mar",
        local(2026, 12, 1, 18),
        [
          { kg: 12, reps: 12, rir: 2 },
          { kg: 9, reps: 10, rir: 2 },
        ],
        { min: 8, max: 12 },
      ),
    );
    const s = sugerir(h, ejercicio({ paso: 200, cargaMinima: 0 }), contexto(), AHORA + 7_200_000);
    // Tope de la semana: máx(⌊8 kg × 1,10⌋, 10 kg del salto) = 10 kg; por sesión, ⌊12 kg × 1,05⌋ = 12,6 kg.
    const maxSemana = Math.max(Math.floor((800 * 1100) / 1000), 1000);
    expect(s.topSet?.carga).toBe(1000);
    expect(s.topSet?.carga ?? 0).toBeLessThanOrEqual(maxSemana);
    expect(s.topSet?.carga ?? 0).toBeLessThanOrEqual(Math.floor((1200 * 1050) / 1000));
  });

  it("TST-F6-096 tope de 500 kg: top set de 499 kg × 10 con RIR 2 y back-off de 450 kg × 8: el top set queda en 500 kg, nunca 501,5", () => {
    const s = sugerir(
      sesion("vie", VIERNES, [
        { kg: 499, reps: 10, rir: 2 },
        { kg: 450, reps: 8, rir: 3 },
      ]),
    );
    // Las livianas suben de 450 a 452,5 kg; el top set, 499 + 2,5 = 501,5 kg, pasa los 500 kg (PAR-40) y queda en 500.
    expect(s.carga).toBe(45_250);
    expect(s.regla).toBe("doble-progresion");
    expect(s.topSet?.anterior).toBe(49_900);
    // Los topes por sesión y semanal (⌊499 × 1,05⌋ y ⌊499 × 1,10⌋) no frenan los 501,5 kg: solo los frena el de 500 kg.
    expect(s.topSet?.topeSesion).toBeGreaterThan(50_150);
    expect(s.topSet?.topeSemana).toBeGreaterThan(50_150);
    expect(s.topSet?.carga).toBe(50_000);
    expect(s.topSet?.carga).not.toBe(50_150);
    expect(cargaDeSerie(s, 1)).toBe(50_000);
  });
});

/**
 * Oráculo de TST-F6-096, sin usar la sugerencia: el máximo del plan válido de la última sesión × (1 + tope por sesión), el
 * máximo de la sesión que da la referencia semanal (la última antes del lunes, o la primera de la semana) × (1 + tope
 * semanal) y si corresponde alguna bajada (pausa de 14 días o más, dos malas sesiones seguidas sin contar las de descarga,
 * un desbloqueo, o lo mismo antes del lunes con una sesión en la semana). Los datos al azar son siempre válidos (PAR-40) y
 * nunca llegan a 15 reps, así que no hay salto con menos reps.
 */
function oraculo(x: HistQueSube): { maxSesion: number; maxSemana: number; bajada: boolean } {
  const lb = x.lb;
  const sesiones = sesionesDe(x).map((s) => ({
    ...s,
    cargas: s.defs.map((d) => (lb ? lbACentesimas(Math.round(d.kg * 100)) : Math.round(d.kg * 100))),
  }));
  const ultima = sesiones[sesiones.length - 1] as (typeof sesiones)[number];
  const lunes = local(2026, 11, 30, 4);
  const antes = sesiones.filter((s) => s.inicio < lunes);
  const enSemana = sesiones.filter((s) => s.inicio >= lunes);
  const ref = antes[antes.length - 1] ?? enSemana[0] ?? ultima;
  // Estricto: modo prudente o un desbloqueo reciente (2,5 % y 5 %); si no, 5 % y 10 %.
  const estricto = x.prudente || x.desbloqueo;
  const [porSesion, porSemana] = estricto ? [25, 50] : [50, 100];
  const mala = (s: (typeof sesiones)[number]) => !s.descarga && s.defs.some((d) => d.reps < 6);
  const dosMalas = (lista: typeof sesiones) => {
    const ult = lista[lista.length - 1];
    if (ult === undefined || ult.descarga) return false;
    const normales = lista.filter((s) => !s.descarga).slice(-2);
    return normales.length === 2 && normales.every(mala);
  };
  const pausa = diasEntre(diaLogico(ultima.inicio), diaLogico(AHORA)) >= 14;
  const previa = antes[antes.length - 1];
  const primera = enSemana[0];
  const semana =
    previa !== undefined &&
    primera !== undefined &&
    (dosMalas(antes) || diasEntre(diaLogico(previa.inicio), diaLogico(primera.inicio)) >= 14);
  return {
    maxSesion: Math.floor((Math.max(...ultima.cargas) * (1000 + porSesion)) / 1000),
    maxSemana: Math.floor((Math.max(...ref.cargas) * (1000 + porSemana)) / 1000),
    bajada: pausa || dosMalas(sesiones) || x.desbloqueo || semana,
  };
}
