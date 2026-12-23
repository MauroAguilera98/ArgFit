// REQ-F6-01 · REQ-F6-02 · REQ-F6-03 · REQ-F6-13 · TST-F6-080 · TST-F6-081 · TST-F6-082 · TST-F6-083 · TST-F6-084 · TST-F6-085 · TST-F6-086 · TST-F6-087 · TST-F6-088 · TST-F6-089 · TST-F6-090 · TASK-D3-16
// D139: con series de distinta carga (top set y back-off, pirámide) la subida mira la serie más pesada. Los tests
// afirman invariantes (topes sobre la base y sobre la más pesada, frenos, series rectas como antes), no fotos.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { lbACentesimas } from "../unidades";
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

/** `lb`: la carga se anotó en libras (`kg` es lo que se anotó, en lb) y se guarda en centésimas de kg, como la app. */
type Def = { kg: number; reps: number; rir?: number | null; dolor?: number; lb?: boolean };
type Hist = { sesiones: Sesion[]; series: Serie[] };
const centesimas = (d: Def) => (d.lb === true ? lbACentesimas(Math.round(d.kg * 100)) : Math.round(d.kg * 100));

/** Una sesión terminada con las series de trabajo del ejercicio y la foto del plan (rango 6 a 10 salvo otro). */
function sesion(
  id: string,
  inicio: number,
  defs: Def[],
  op: { min?: number; max?: number; descarga?: boolean; planificadas?: number } = {},
) {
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
      carga: centesimas(d),
      cargaIngresada: d.kg,
      unidad: d.lb === true ? "lb" : "kg",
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
          } else if (
            defs.every((d) => (d.rir ?? 0) >= 4) &&
            (base + 250) * (30 + 6 + 2) <= base * (30 + Math.min(...defs.map((d) => d.reps + (d.rir ?? 0))))
          ) {
            // D157: sobró margen y con la carga nueva salen 6 con 2 en reserva: sube igual.
            expect(s.regla).toBe("salto-holgura");
            expect(s.carga).toBe(base + 250);
            expect(s.repsMax).toBe(10);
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

  it("TST-F6-082 diferencial: con series rectas da lo mismo que antes de D139 en 13 casos de todas las reglas", () => {
    const V = VIERNES;
    const M = local(2026, 11, 24, 18);
    const rectas = (kg: number, reps: number[], rir: (number | null)[] = []): Def[] =>
      reps.map((r, i) => ({ kg, reps: r, rir: rir[i] === undefined ? 2 : rir[i] }));
    const manc = ejercicio({ paso: 200, cargaMinima: 100 });
    // Resultados de main antes de D139 (main en 4933b56), fijados a mano: carga, regla, tope de reps y texto.
    const casos: [string, () => ReturnType<typeof sugerir>, number, string, number, string][] = [
      [
        "3 × 80 al tope",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 10]))),
        8250,
        "doble-progresion",
        10,
        "82,5 kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2.",
      ],
      [
        "una en 9",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 9]))),
        8000,
        "misma-carga",
        10,
        "80 kg: misma carga: todavía no hiciste las 3 series al tope (10 reps) con RIR 2 o más.",
      ],
      [
        "una sin RIR",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 10], [2, null, 2]))),
        8000,
        "misma-carga",
        10,
        "80 kg: misma carga: todavía no hiciste las 3 series al tope (10 reps) con RIR 2 o más.",
      ],
      [
        "3 de 4 planificadas",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 10]), { planificadas: 4 })),
        8000,
        "misma-carga",
        10,
        "80 kg: misma carga: todavía no hiciste las 3 series al tope (10 reps) con RIR 2 o más.",
      ],
      [
        "menor salto",
        () => sugerir(sesion("v", V, rectas(20, [15, 15, 15]), { min: 12, max: 15 }), manc),
        2200,
        "salto-minimo",
        15,
        "22 kg: +2 kg, el menor salto de tu equipo, porque hiciste las 3 series de 15 o más con RIR 2. El rango vuelve a 12 a 15.",
      ],
      [
        "salto con menos reps",
        () => sugerir(sesion("v", V, rectas(16, [15, 15, 15]), { min: 12, max: 15 }), manc),
        1800,
        "salto-menos-reps",
        14,
        "18 kg: +2 kg, el menor salto de tu equipo, con menos reps (hasta 14) para que el trabajo de cada serie no suba más del 5 %, porque hiciste las 3 series de 15 o más con RIR 2.",
      ],
      [
        "sube el rango",
        () => sugerir(sesion("v", V, rectas(30, [10, 10, 10]))),
        3000,
        "sube-rango",
        12,
        "30 kg: el tope del rango sube a 12 reps porque subir 2,5 kg pasaría el tope por sesión (5 %) o el semanal (10 %).",
      ],
      [
        "paso 0",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 10])), ejercicio({ paso: 0 })),
        8000,
        "sube-rango",
        12,
        "80 kg: el tope del rango sube a 12 reps porque subir 0 kg pasaría el tope por sesión (5 %) o el semanal (10 %).",
      ],
      [
        "dos malas",
        () =>
          sugerir(juntar(sesion("m", M, rectas(80, [10, 10, 10], [0, 2, 2])), sesion("v", V, rectas(80, [5, 10, 10])))),
        7000,
        "bajada-mala-sesion",
        10,
        "70 kg: −10 % porque las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (6 reps) o terminaron con RIR 0.",
      ],
      [
        "dolor 4",
        () =>
          sugerir(
            sesion("v", V, [
              { kg: 80, reps: 10 },
              { kg: 80, reps: 10, dolor: 4 },
              { kg: 80, reps: 10 },
            ]),
          ),
        8000,
        "freno-dolor",
        10,
        "80 kg: misma carga: hubo dolor en una de las últimas 2 sesiones de este patrón, así que por ahora no se sube.",
      ],
      [
        "modo prudente",
        () => sugerir(sesion("v", V, rectas(80, [10, 10, 10])), ejercicio(), contexto({ modoPrudente: true })),
        8000,
        "misma-carga",
        10,
        "80 kg: misma carga: todavía no hiciste las 3 series al tope (10 reps) con RIR 3 o más.",
      ],
      [
        "una serie fuera de rango",
        () => sugerir(sesion("v", V, rectas(80, [10, 200, 10]))),
        8000,
        "misma-carga",
        10,
        "80 kg: misma carga: todavía no hiciste las 2 series al tope (10 reps) con RIR 2 o más.",
      ],
      [
        "extra más pesada fuera del plan",
        () => sugerir(sesion("v", V, [...rectas(80, [10, 10, 10]), { kg: 90, reps: 10 }], { planificadas: 3 })),
        8250,
        "doble-progresion",
        10,
        "82,5 kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2.",
      ],
    ];
    for (const [nombre, calcular, carga, regla, repsMax, texto] of casos) {
      const s = calcular();
      expect([nombre, s.carga, s.regla, s.repsMax, s.explicacion]).toEqual([nombre, carga, regla, repsMax, texto]);
    }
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
    let tanteos = 0;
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
          const pesada = Math.max(...cargas(defs));
          // D157: si es la única sesión, fue de menos a más y no dolió, vale la más pesada que terminó bien, si pasa a la más
          // liviana en 50 % o más. Con dos sesiones, la última es una pirámide como siempre.
          const minima = Math.min(...cargas(defs));
          const sube = cargas(defs).every((x, i, t) => i === 0 || x >= (t[i - 1] ?? 0));
          const bien = defs.filter((d) => d.reps >= 6 && (d.rir ?? 0) >= 2).map((d) => Math.round(d.kg * 100));
          const mejor = Math.max(0, ...bien);
          const tanteo =
            !conLunes && !prudente && sube && defs.every((d) => (d.dolor ?? 0) < 4) && mejor * 2 >= minima * 3;
          if (tanteo) tanteos++;
          const base = tanteo ? mejor : minima;
          const topes = prudente ? TOPES.estricto : TOPES.normal;
          const carga = s.carga ?? 0;
          expect(s.datos.base).toBe(base);
          expect(carga).toBeLessThanOrEqual(maximoPorTope(base, topes.sesion));
          expect(carga).toBeLessThanOrEqual(maximoPorTope(pesada, topes.sesion));
          expect(carga).toBeLessThanOrEqual(maximoPorTope(base, topes.semana));
          // Sin todas las series con la misma carga no hay menor salto, salto con menos reps ni subida del rango.
          expect(["salto-minimo", "salto-menos-reps", "salto-holgura", "sube-rango"]).not.toContain(s.regla);
          expect(s.repsMax).toBe(10);
          const pesadas = defs.filter((d) => Math.round(d.kg * 100) === pesada);
          const llegan = pesadas.every(
            (d) => d.reps >= 10 && d.rir !== null && d.rir !== undefined && d.rir >= topes.rir,
          );
          // REQ-F6-15: el texto nunca dice que la más pesada no llegó si llegó, ni que llegó si no llegó.
          if (/más pesadas? no llegó|más pesadas no llegaron/.test(s.explicacion)) expect(llegan).toBe(false);
          if (/más pesadas? llegó a|más pesadas llegaron a/.test(s.explicacion)) expect(llegan).toBe(true);
          if (carga > base) {
            // Ante la duda, no sube: todas las series del plan tienen el RIR anotado.
            expect(defs.every((d) => d.rir !== null && d.rir !== undefined)).toBe(true);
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
    expect(tanteos).toBeGreaterThan(20);
  });
  it("TST-F6-088 una back-off sin RIR anotado: no sube aunque la más pesada llegue (ante la duda, no)", () => {
    const una = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10, rir: 2 },
        { kg: 85, reps: 8, rir: null },
      ]),
    );
    expect(una.carga).toBe(8500);
    expect(una.regla).toBe("misma-carga");
    expect(una.explicacion).toBe(
      "85 kg: misma carga: una serie no tiene el RIR anotado, y con series de distinta carga no se sube sin el RIR de todas.",
    );
    const dos = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10, rir: 2 },
        { kg: 85, reps: 8, rir: null },
        { kg: 85, reps: 8, rir: null },
      ]),
    );
    expect(dos.carga).toBe(8500);
    expect(dos.explicacion).toContain("2 series no tienen el RIR anotado");
    // Con el RIR anotado en las back-off, sí sube.
    const conRir = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100, reps: 10, rir: 2 },
        { kg: 85, reps: 8, rir: 3 },
      ]),
    );
    expect(conRir.carga).toBe(8750);
  });

  it("TST-F6-089 la más pesada llega y no sube: el texto dice el motivo verdadero, nunca que no llegó", () => {
    const top: Def = { kg: 100, reps: 10, rir: 2 };
    const back: Def = { kg: 85, reps: 8, rir: 3 };
    const incompleta = sugerir(sesion("vie", VIERNES, [top, back, back], { planificadas: 4 }));
    expect(incompleta.carga).toBe(8500);
    expect(incompleta.explicacion).toBe(
      "85 kg: misma carga: hiciste 3 de las 4 series planificadas, y para subir tienen que estar todas.",
    );
    const invalida = sugerir(sesion("vie", VIERNES, [top, back, { kg: 85, reps: 200, rir: 3 }]));
    expect(invalida.carga).toBe(8500);
    expect(invalida.explicacion).toBe(
      "85 kg: misma carga: una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas.",
    );
    const sinPaso = sugerir(sesion("vie", VIERNES, [top, back]), ejercicio({ paso: 0 }));
    expect(sinPaso.carga).toBe(8500);
    expect(sinPaso.regla).toBe("misma-carga");
    expect(sinPaso.repsMax).toBe(10);
    expect(sinPaso.explicacion).toBe(
      "85 kg: misma carga: tu serie más pesada llegó a 10 reps con RIR 2, pero este ejercicio no tiene un aumento de peso para sumar.",
    );
    // La suba pasaría los 500 kg de PAR-40: queda en 500 kg y el texto lo dice.
    const maximo = sugerir(
      sesion("vie", VIERNES, [
        { kg: 500, reps: 10 },
        { kg: 498.75, reps: 8 },
      ]),
    );
    expect(maximo.carga).toBe(50_000);
    expect(maximo.explicacion).toBe(
      "500 kg: tu serie más pesada llegó a 10 reps con RIR 2, pero la app no sugiere más de 500 kg.",
    );
    for (const s of [incompleta, invalida, sinPaso, maximo]) expect(s.explicacion).not.toContain("no llegó");
    // Cuando de verdad no llegó, lo dice.
    const noLlega = sugerir(sesion("vie", VIERNES, [{ kg: 100, reps: 9, rir: 2 }, back]));
    expect(noLlega.explicacion).toBe(
      "85 kg: misma carga: todavía tu serie más pesada no llegó al tope (10 reps) con RIR 2 o más.",
    );
  });

  it("TST-F6-090 [SUPUESTO D139] kg y lb mezclados: cargas a menos de medio paso cuentan como la misma carga", () => {
    const kg100: Def = { kg: 100, reps: 10, rir: 2 };
    // 220,5 lb = 100,02 kg: con el paso de 2,5 kg (tolerancia 1,25 kg) es la misma carga que 100 kg.
    expect(centesimas({ kg: 220.5, reps: 0, lb: true })).toBe(10_002);
    const unaAlTope = sugerir(sesion("vie", VIERNES, [kg100, { kg: 220.5, reps: 8, rir: 3, lb: true }]));
    expect(unaAlTope.carga).toBe(10_000);
    expect(unaAlTope.regla).toBe("misma-carga");
    expect(unaAlTope.explicacion).toBe(
      "100 kg: misma carga: todavía no hiciste las 2 series al tope (10 reps) con RIR 2 o más.",
    );
    // Las dos al tope, con cargas apenas distintas: la regla de siempre pide la misma carga (la opción que sube menos).
    const dosAlTope = sugerir(sesion("vie", VIERNES, [kg100, { kg: 220.5, reps: 10, rir: 2, lb: true }]));
    expect(dosAlTope.carga).toBe(10_000);
    expect(dosAlTope.explicacion).toBe(
      "100 kg: misma carga: hiciste las 2 series de 10 con RIR 2, pero con cargas apenas distintas (de 100 a 100,02 kg), y para subir tienen que tener todas la misma carga.",
    );
    // Con una back-off de verdad, las dos de unos 100 kg son las más pesadas y las dos tienen que llegar.
    const back: Def = { kg: 85, reps: 8, rir: 3 };
    const llegan = sugerir(sesion("vie", VIERNES, [kg100, { kg: 220.5, reps: 10, rir: 2, lb: true }, back]));
    expect(llegan.carga).toBe(8750);
    expect(llegan.explicacion).toContain("tus 2 series más pesadas llegaron");
    const noLlegan = sugerir(sesion("vie", VIERNES, [kg100, { kg: 220.5, reps: 8, rir: 2, lb: true }, back]));
    expect(noLlegan.carga).toBe(8500);
    expect(noLlegan.explicacion).toContain("tus 2 series más pesadas no llegaron");
    // Borde de la tolerancia (medio paso, 1,25 kg): 101,25 kg es otra carga; 101,24 kg, la misma.
    expect(
      sugerir(
        sesion("vie", VIERNES, [
          { kg: 101.25, reps: 10 },
          { kg: 100, reps: 8 },
        ]),
      ).carga,
    ).toBe(10_250);
    expect(
      sugerir(
        sesion("vie", VIERNES, [
          { kg: 101.24, reps: 10 },
          { kg: 100, reps: 8 },
        ]),
      ).carga,
    ).toBe(10_000);
    // En cadena: 100, 101,2 y 102,4 kg cuentan como una sola carga aunque 100 y 102,4 difieran más que medio paso.
    const cadena = sugerir(
      sesion("vie", VIERNES, [
        { kg: 102.4, reps: 10 },
        { kg: 101.2, reps: 10 },
        { kg: 100, reps: 8 },
      ]),
    );
    expect(cadena.carga).toBe(10_000);
    // Sin paso, la tolerancia es 0,5 kg: 100,49 kg es la misma carga que 100 kg y 100,5 kg ya es otra.
    const sinPaso = ejercicio({ paso: 0 });
    const igual = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100.49, reps: 10 },
        { kg: 100, reps: 8 },
      ]),
      sinPaso,
    );
    expect(igual.explicacion).not.toContain("más pesada");
    const otra = sugerir(
      sesion("vie", VIERNES, [
        { kg: 100.5, reps: 10 },
        { kg: 100, reps: 8 },
      ]),
      sinPaso,
    );
    expect(otra.carga).toBe(10_000);
    expect(otra.explicacion).toContain("no tiene un aumento de peso");
  });
});
