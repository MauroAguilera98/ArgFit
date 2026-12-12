// REQ-F6-01 · REQ-F6-03 · REQ-F6-13 · REQ-F6-15 · TST-F6-091 · TST-F6-092 · TST-F6-093 · TST-F6-094 · TST-F6-095 · TST-F6-096 · TST-F6-097 · TASK-D3-17
// D141: el top set tiene su propia sugerencia (+paso cuando sube el ejercicio) con topes calculados desde el top set
// anterior; las series livianas siguen como antes (base + paso, D30, D139). Los tests afirman invariantes, no fotos, y un
// diferencial contra main: todo lo que no es el top set queda idéntico.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion, Sugerencia } from "../tipos";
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

  it("TST-F6-097 [SUPUESTO D141] con una bajada (pausa, dos malas sesiones o desbloqueo) no hay sugerencia del top set: una sola carga, como antes", () => {
    const vieja = local(2026, 10, 30, 18); // 33 días antes: −20 %
    const pausa = sugerir(sesion("vie", vieja, [TOP, BACK]));
    expect(pausa.regla).toBe("bajada-pausa");
    expect(pausa.topSet).toBeUndefined();
    const martes = local(2026, 11, 24, 18);
    const malas = sugerir(
      juntar(sesion("mar", martes, [TOP, { ...BACK, rir: 0 }]), sesion("vie", VIERNES, [TOP, { ...BACK, reps: 5 }])),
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
/** Para el invariante: más series al tope del rango con el RIR exigido, así hay subidas que mirar. */
const historialQueSubeArb = historialDe(
  fc.record({
    defs: fc.array(
      fc.record({
        cuartos: fc.integer({ min: 8, max: 120 }),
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
);
type HistArb = typeof historialArb extends fc.Arbitrary<infer T> ? T : never;

function armar(x: HistArb): { h: Hist; e: EjercicioCarga; c: ContextoCarga } {
  const dias = DIAS.slice(Math.min(x.desde, DIAS.length - 1));
  const partes = x.sesiones.slice(0, dias.length).map((s, i) => {
    const primera = s.defs[0] as (typeof s.defs)[number];
    const defs: Def[] = s.defs.map((d) => ({
      kg: (s.rectas ? primera.cuartos : d.cuartos) * 2.5,
      reps: d.reps,
      rir: d.rir,
      dolor: d.dolor,
    }));
    return sesion(`s${i}`, dias[i] as number, defs, {
      descarga: s.descarga,
      planificadas: defs.length + s.planificadasExtra,
    });
  });
  return {
    h: juntar(...partes),
    e: ejercicio({ paso: x.paso }),
    c: contexto({ modoPrudente: x.prudente, enDescarga: x.enDescarga }),
  };
}

/**
 * Huella de main (antes de D141, main en 4596b07) de 1.500 historiales al azar con la semilla fija: la sugerencia entera
 * (carga, regla, rango, texto, datos y topes de las livianas) en JSON, una por línea, con SHA-256. Se calculó con el código
 * de main, antes de tocar `sugerirCarga`.
 */
const HUELLA_MAIN = "c95cd1f77f38e161825065ee826b28de107a61d27678153f1ba60daf382371d3";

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

  it("TST-F6-096 invariante: el top set nunca pasa el top set anterior × (1 + tope por sesión) ni su referencia × (1 + tope semanal), y sube solo si sube el ejercicio", () => {
    fc.assert(
      fc.property(historialQueSubeArb, (x) => {
        const { h, e, c } = armar(x);
        const s = sugerir(h, e, c);
        const t = s.topSet;
        if (t === undefined) return;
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
        // Sin bajadas: con una bajada no hay top set (TST-F6-097).
        expect(s.regla.startsWith("bajada-")).toBe(false);
        if (t.carga > t.anterior) {
          // Sube solo cuando sube el ejercicio, y de a un paso.
          expect(s.regla).toBe("doble-progresion");
          expect(t.carga).toBe(t.anterior + e.paso);
        }
        if (["freno-dolor", "descarga", "reloj-atrasado"].includes(s.regla)) {
          expect(t.carga).toBeLessThanOrEqual(t.anterior);
        }
      }),
      { seed: 20_261_213, numRuns: 2000 },
    );
  });
});
