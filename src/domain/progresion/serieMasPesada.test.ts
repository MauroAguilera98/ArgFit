// REQ-F6-01 · REQ-F6-02 · REQ-F6-03 · REQ-F6-13 · TST-F6-080 · TST-F6-081 · TST-F6-082 · TST-F6-083 · TST-F6-084 · TST-F6-085 · TST-F6-086 · TST-F6-087 · TASK-D3-16
// D139: con series de distinta carga (top set y back-off, pirámide) la subida mira la serie más pesada. Los tests
// afirman invariantes (topes sobre la base y sobre la más pesada, frenos, series rectas como antes), no fotos.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";
import { kgTexto, maximoPorTope, TOPES } from "./topes";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
/** Miércoles 2/12/2026; la semana abrió el lunes 30/11 a las 04:00. */
const AHORA = local(2026, 12, 2);
/** Viernes de la semana anterior: la sesión da la base y la referencia semanal. */
const VIERNES = local(2026, 11, 27, 18);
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
function sesion(id: string, inicio: number, defs: Def[], op: { min?: number; max?: number; descarga?: boolean } = {}) {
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
    fotoPlan: [{ ejercicioId: SENT, series: defs.length, repsMin: op.min ?? 6, repsMax: op.max ?? 10 }],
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
const sugerir = (h: Hist, e = ejercicio(), c = contexto()) => sugerirCarga(e, h, c, AHORA);
const cargas = (defs: Def[]) => defs.map((d) => Math.round(d.kg * 100));

/** Invariantes de toda sugerencia con series de distinta carga (modo normal). */
function topesDeD139(defs: Def[], carga: number | null) {
  const base = Math.min(...cargas(defs));
  const pesada = Math.max(...cargas(defs));
  expect(carga).not.toBeNull();
  const c = carga ?? 0;
  expect(c).toBeLessThanOrEqual(maximoPorTope(base, TOPES.normal.sesion));
  expect(c).toBeLessThanOrEqual(maximoPorTope(pesada, TOPES.normal.sesion));
  // La referencia semanal es la base de la sesión del viernes: el tope semanal tampoco se pasa.
  expect(c).toBeLessThanOrEqual(maximoPorTope(base, TOPES.normal.semana));
}

describe("D139: la subida con series de distinta carga mira la serie más pesada (REQ-F6-01)", () => {
  it("TST-F6-080 top set de 100 kg en 10 con RIR 2 y 2 back-off de 85 kg en 8: sube a 87,5 kg (la base más el paso)", () => {
    const defs: Def[] = [
      { kg: 100, reps: 10, rir: 2 },
      { kg: 85, reps: 8, rir: 3 },
      { kg: 85, reps: 8, rir: 3 },
    ];
    const s = sugerir(sesion("vie", VIERNES, defs));
    expect(s.regla).toBe("doble-progresion");
    expect(s.datos.base).toBe(8500);
    expect(s.carga).toBe(8500 + 250);
    topesDeD139(defs, s.carga);
    expect(s.repsMax).toBe(10);
    expect(s.explicacion).toContain("serie más pesada");
    expect(s.explicacion).toContain("serie más liviana");
    // El top set puede estar en cualquier lugar: el resultado no depende del orden de las series.
    const alFinal = sugerir(sesion("vie", VIERNES, [defs[1] as Def, defs[2] as Def, defs[0] as Def]));
    expect(alFinal.carga).toBe(s.carga);
    expect(alFinal.regla).toBe(s.regla);
  });

  it("TST-F6-080 dos series comparten la carga más alta: sube solo si las dos llegan al tope con el RIR exigido", () => {
    const llegan = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10 },
        { kg: 100, reps: 10 },
        { kg: 90, reps: 7 },
      ]),
    );
    expect(llegan.regla).toBe("doble-progresion");
    expect(llegan.carga).toBe(9250);
    expect(llegan.explicacion).toContain("tus 2 series más pesadas llegaron");
    const unaNo = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10 },
        { kg: 100, reps: 9 },
        { kg: 90, reps: 10 },
      ]),
    );
    expect(unaNo.regla).toBe("misma-carga");
    expect(unaNo.carga).toBe(9000);
    const conRirBajo = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10, rir: 1 },
        { kg: 100, reps: 10 },
        { kg: 90, reps: 10 },
      ]),
    );
    expect(conRirBajo.carga).toBe(9000);
  });

  it("TST-F6-081 pirámide de 80, 90 y 100 kg con la de 100 en 8 reps: no sube (80 kg)", () => {
    const s = sugerir(
      sesion("vie", VIERNES, [
        { kg: 80, reps: 10 },
        { kg: 90, reps: 10 },
        { kg: 100, reps: 8 },
      ]),
    );
    expect(s.carga).toBe(8000);
    expect(s.regla).toBe("misma-carga");
    expect(s.repsMax).toBe(10);
    expect(s.explicacion).toContain("serie más pesada no llegó");
  });

  it("TST-F6-081 la más pesada llega sin RIR anotado o con RIR 1: no sube", () => {
    for (const rir of [null, 1]) {
      const s = sugerir(
        sesion("vie", VIERNES, [
          { kg: 80, reps: 10 },
          { kg: 100, reps: 10, rir },
        ]),
      );
      expect(s.carga).toBe(8000);
    }
  });

  it("TST-F6-082 series rectas: suben solo con las 3 al tope y RIR 2 o más, con el mismo texto que antes de D139", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 8, max: 80 }),
        fc.array(
          fc.record({
            reps: fc.integer({ min: 6, max: 12 }),
            rir: fc.option(fc.integer({ min: 0, max: 4 }), { nil: null }),
          }),
          {
            minLength: 3,
            maxLength: 3,
          },
        ),
        (cuartos, series) => {
          const kg = cuartos * 2.5;
          const defs = series.map((x) => ({ kg, reps: x.reps, rir: x.rir }));
          const s = sugerir(sesion("vie", VIERNES, defs));
          const base = Math.round(kg * 100);
          const todas = defs.every((d) => d.reps >= 10 && d.rir !== null && d.rir >= 2);
          expect(s.datos.base).toBe(base);
          expect(s.explicacion).not.toContain("más pesada");
          if (!todas) {
            expect(s.carga).toBe(base);
            expect(s.regla).toBe("misma-carga");
            expect(s.explicacion).toBe(
              `${kgTexto(base)} kg: misma carga: todavía no hiciste las 3 series al tope (10 reps) con RIR 2 o más.`,
            );
            return;
          }
          if (base + 250 <= maximoPorTope(base, TOPES.normal.sesion)) {
            expect(s.regla).toBe("doble-progresion");
            expect(s.carga).toBe(base + 250);
            expect(s.explicacion).toBe(
              `${kgTexto(base + 250)} kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2.`,
            );
          } else {
            // El paso pasa el 5 %: misma carga y sube el rango, como antes.
            expect(s.carga).toBe(base);
            expect(s.regla).toBe("sube-rango");
          }
        },
      ),
      { seed: 139, numRuns: 400 },
    );
  });

  it("TST-F6-083 la más pesada llega pero hubo dolor de 4 en una serie: no sube (freno por dolor)", () => {
    const defs: Def[] = [
      { kg: 100, reps: 10 },
      { kg: 85, reps: 8, rir: 3, dolor: 4 },
      { kg: 85, reps: 8, rir: 3 },
    ];
    const s = sugerir(sesion("vie", VIERNES, defs));
    expect(s.carga).toBe(8500);
    expect(s.regla).toBe("freno-dolor");
    topesDeD139(defs, s.carga);
  });

  it("TST-F6-084 [SUPUESTO D139] la más pesada llega pero una back-off termina con RIR 0 o debajo del mínimo: no sube", () => {
    for (const backoff of [
      { kg: 85, reps: 8, rir: 0 },
      { kg: 85, reps: 5, rir: 2 },
    ]) {
      const s = sugerir(sesion("vie", VIERNES, [{ kg: 100, reps: 10 }, backoff, { kg: 85, reps: 8 }]));
      expect(s.carga).toBe(8500);
      expect(s.regla).toBe("misma-carga");
      expect(s.explicacion).toContain("otra serie terminó con RIR 0 o debajo del mínimo");
    }
  });

  it("TST-F6-085 [SUPUESTO D139] mancuernas: top set de 20 kg, back-off de 16 kg y paso de 2 kg (12,5 %): misma carga, sin subir el rango ni variante", () => {
    const e = ejercicio({ paso: 200, cargaMinima: 100 });
    const s = sugerir(
      sesion(
        "vie",
        VIERNES,
        [
          { kg: 20, reps: 15 },
          { kg: 16, reps: 15 },
          { kg: 16, reps: 14 },
        ],
        { min: 12, max: 15 },
      ),
      e,
    );
    expect(s.carga).toBe(1600);
    expect(s.regla).toBe("misma-carga");
    expect(s.repsMax).toBe(15);
    expect(s.variante).toBeUndefined();
    expect(s.explicacion).toContain("pasaría el tope");
  });

  it("TST-F6-087 la más pesada llega en una sesión de descarga o en la semana de descarga: no sube", () => {
    const defs: Def[] = [
      { kg: 100, reps: 10 },
      { kg: 85, reps: 8, rir: 3 },
    ];
    const marcada = sugerir(sesion("vie", VIERNES, defs, { descarga: true }));
    expect(marcada.carga).toBe(8500);
    const semana = sugerir(sesion("vie", VIERNES, defs), ejercicio(), contexto({ enDescarga: true }));
    expect(semana.carga).toBe(8500);
    expect(semana.regla).toBe("descarga");
  });

  it("TST-F6-086 historiales al azar con series de distinta carga: ninguna sugerencia pasa la base ni la más pesada × (1 + tope), y toda suba tiene a la más pesada al tope", () => {
    const serieArb = fc.record({
      cuartos: fc.integer({ min: 8, max: 120 }),
      reps: fc.integer({ min: 4, max: 12 }),
      rir: fc.option(fc.integer({ min: 0, max: 4 }), { nil: null }),
      dolor: fc.oneof(
        { weight: 8, arbitrary: fc.constant(0) },
        { weight: 2, arbitrary: fc.integer({ min: 0, max: 6 }) },
      ),
    });
    fc.assert(
      fc.property(
        fc.array(serieArb, { minLength: 2, maxLength: 5 }),
        fc.constantFrom(100, 125, 200, 250, 500),
        fc.boolean(),
        fc.boolean(),
        (crudas, paso, conLunes, prudente) => {
          const defs: Def[] = crudas.map((x) => ({ kg: x.cuartos * 2.5, reps: x.reps, rir: x.rir, dolor: x.dolor }));
          fc.pre(new Set(cargas(defs)).size > 1);
          // A veces la última sesión es el lunes de esta semana y la del viernes da la referencia semanal.
          const viernes = sesion("vie", VIERNES, defs);
          const h = conLunes ? juntar(viernes, sesion("lun", local(2026, 11, 30, 18), defs)) : viernes;
          const c = contexto({ modoPrudente: prudente });
          const s = sugerir(h, ejercicio({ paso }), c);
          const base = Math.min(...cargas(defs));
          const pesada = Math.max(...cargas(defs));
          const topes = prudente ? TOPES.estricto : TOPES.normal;
          const carga = s.carga ?? 0;
          expect(s.datos.base).toBe(base);
          expect(carga).toBeLessThanOrEqual(maximoPorTope(base, topes.sesion));
          expect(carga).toBeLessThanOrEqual(maximoPorTope(pesada, topes.sesion));
          expect(carga).toBeLessThanOrEqual(maximoPorTope(base, topes.semana));
          // Sin todas las series con la misma carga no hay menor salto, salto con menos reps ni subida del rango.
          expect(["salto-minimo", "salto-menos-reps", "sube-rango"]).not.toContain(s.regla);
          expect(s.repsMax).toBe(10);
          if (carga > base) {
            const pesadas = defs.filter((d) => Math.round(d.kg * 100) === pesada);
            expect(s.regla).toBe("doble-progresion");
            expect(carga).toBe(base + paso);
            for (const d of pesadas) {
              expect(d.reps).toBeGreaterThanOrEqual(10);
              expect(d.rir ?? -1).toBeGreaterThanOrEqual(topes.rir);
            }
            // Sesión no mala y sin dolor que corte en ninguna sesión del patrón.
            expect(defs.some((d) => d.rir === 0 || d.reps < 6)).toBe(false);
            expect(defs.some((d) => (d.dolor ?? 0) >= 4)).toBe(false);
          }
        },
      ),
      { seed: 20_261_212, numRuns: 2000 },
    );
  });
});
