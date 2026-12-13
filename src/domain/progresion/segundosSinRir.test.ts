// REQ-F6-02 · REQ-F6-01 · REQ-F6-15 · TST-F6-109 · TST-F6-101 · TST-F6-102 · TST-F6-103 · TST-F6-104 · TST-F6-105 · TST-F6-106 · TST-F6-107 · TST-F6-108 · TST-F6-111 · TST-F6-115 · TST-F6-117 · TASK-D3-18
// D142: en los ejercicios por segundos no se pide RIR; para subir el tope alcanza con llegar al tope de segundos en todas
// las series planificadas sin dolor en ninguna serie del ejercicio en la sesión (también calentamiento y extras), y sube
// +5 s desde el tope del rango (no desde lo logrado), hasta 60 s. Topes, freno por dolor, descarga, sesión mala y bajadas siguen igual. Con reps o kg no
// cambia nada: el diferencial compara con lo que daba main antes de D142 (`segundosSinRir.main.json`).
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, ModoCarga, Serie, Sesion } from "../tipos";
import CASOS_MAIN from "./segundosSinRir.main.json";
import { sugerirCarga } from "./sugerirCarga";
import { rangoDeLaFoto, topeDeLaFoto } from "./topeVigente";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
/** Miércoles 2/12/2026; la semana abrió el lunes 30/11 a las 04:00. */
const AHORA = local(2026, 12, 2);
const VIERNES = local(2026, 11, 27, 18);
const MIERCOLES = local(2026, 11, 25, 18);
const PLAN = "EJ-PROPIO-SEG";

const plancha: EjercicioCarga = {
  id: PLAN,
  patron: "core",
  modo: "segundos",
  paso: 0,
  cargaMinima: 0,
  cargaAltaPara: [],
  estandar: null,
};
const contexto = (parcial: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [PLAN]: "core" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
  ...parcial,
});

type DefSeg = { seg: number; rir?: number | null; dolor?: number; punzante?: boolean; calentamiento?: boolean };
type Hist = { sesiones: Sesion[]; series: Serie[] };

/** Una sesión terminada con las series de la plancha (rango 30 a 45 s salvo otro). Sin RIR salvo que se diga. */
function sesionSeg(
  id: string,
  inicio: number,
  defs: DefSeg[],
  op: { min?: number; max?: number; planificadas?: number; descarga?: boolean; fotoDe?: string } = {},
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
      {
        // `fotoDe`: la foto tiene otro ejercicio en el puesto 0 y la plancha se hizo como su alternativa por dolor.
        ejercicioId: op.fotoDe ?? PLAN,
        series: op.planificadas ?? defs.filter((d) => d.calentamiento !== true).length,
        repsMin: op.min ?? 30,
        repsMax: op.max ?? 45,
      },
    ],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...(op.descarga === true ? { descarga: true } : {}),
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:0:${PLAN}:${i + 1}`,
      sesionId: id,
      ejercicioId: PLAN,
      diaLogico: s.diaLogico,
      carga: 0,
      cargaIngresada: 0,
      unidad: "kg",
      reps: null,
      segundos: d.seg,
      rir: d.rir === undefined ? null : d.rir,
      calentamiento: d.calentamiento === true,
      dolor: d.dolor ?? 0,
      punzante: d.punzante ?? false,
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
const tresSeg = (seg: number, extra: Partial<DefSeg> = {}): DefSeg[] => [0, 1, 2].map(() => ({ seg, ...extra }));
const sugerir = (h: Hist, c = contexto(), ahora = AHORA) => sugerirCarga(plancha, h, c, ahora);

describe("por segundos sin RIR (REQ-F6-02, D142)", () => {
  it("TST-F6-109 3 series de 45 s sin RIR y sin dolor: el tope sube a 50 s", () => {
    const s = sugerir(sesionSeg("vie", VIERNES, tresSeg(45)));
    expect(s.regla).toBe("sube-rango");
    expect(s.segMax).toBe(50);
    expect(s.repsMax).toBeNull();
    expect(s.carga).toBeNull();
    expect(s.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor en ninguna serie de este ejercicio.",
    );
    expect(s.explicacion).not.toContain("RIR");
  });

  it("TST-F6-109 al llegar a 60 s sin dolor queda en 60 y propone una variante más difícil", () => {
    const s = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 40, max: 60 }));
    expect(s.segMax).toBe(60);
    expect(s.variante?.criterio).toBe("mas-dificil");
    expect(s.explicacion).toBe(
      "llegaste al tope de 60 s en las 3 series, sin dolor en ninguna serie de este ejercicio: es el máximo (60 s), así que probá una variante más difícil del mismo patrón.",
    );
  });

  it("TST-F6-101 con dolor 2 en una serie, o punzante, el tope no sube y el texto dice que falta llegar sin dolor", () => {
    for (const marca of [{ dolor: 2 }, { dolor: 1 }, { dolor: 3 }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, ...marca }, { seg: 45 }]));
      expect(s.regla).toBe("misma-carga");
      expect(s.segMax).toBe(45);
      expect(s.explicacion).toBe(
        "mismo tope: llegaste a 45 s en las 3 series, pero con dolor en alguna; para subir no puede haber dolor en ninguna serie de este ejercicio.",
      );
    }
    // Sin llegar al tope, el texto dice lo que falta: el tope sin dolor.
    const corta = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 40 }, { seg: 45 }]));
    expect(corta.explicacion).toBe(
      "mismo tope: todavía no hiciste las 3 series al tope (45 s) sin dolor en ninguna serie de este ejercicio.",
    );
    // Punzante es un corte (PAR-34): frena por dolor.
    const p = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, punzante: true }, { seg: 45 }]));
    expect(p.segMax).toBe(45);
    expect(p.regla).toBe("freno-dolor");
  });

  it("TST-F6-101 un dolor que no es válido (fuera de 0 a 10) no cuenta como sin dolor", () => {
    const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, dolor: Number.NaN }, { seg: 45 }]));
    expect(s.segMax).toBe(45);
  });

  it("TST-F6-102 con dolor de 4 o más en una de las 2 últimas sesiones del patrón, frena aunque la última sea sin dolor", () => {
    const hoy = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, dolor: 4 }, { seg: 45 }]));
    expect(hoy.regla).toBe("freno-dolor");
    expect(hoy.segMax).toBe(45);
    const antes = sugerir(
      juntar(
        sesionSeg("mie", MIERCOLES, [{ seg: 40, dolor: 5 }, { seg: 40 }, { seg: 40 }]),
        sesionSeg("vie", VIERNES, tresSeg(45)),
      ),
    );
    expect(antes.regla).toBe("freno-dolor");
    expect(antes.segMax).toBe(45);
    expect(antes.explicacion).toContain("hubo dolor");
  });

  it("TST-F6-103 una serie vieja con RIR guardado no decide: con RIR 1, 0 de un lado u otro, o en modo prudente, sube igual", () => {
    const vieja = sesionSeg("vie", VIERNES, [
      { seg: 45, rir: 1 },
      { seg: 45, rir: 2 },
      { seg: 45, rir: 1 },
    ]);
    const copia = structuredClone(vieja);
    expect(sugerir(vieja).segMax).toBe(50);
    // El RIR guardado queda como estaba: no se borra ni se cambia.
    expect(vieja).toEqual(copia);
    // `[SUPUESTO D142]` En modo prudente (o con zona declarada) el RIR 3 tampoco se pide en segundos.
    expect(sugerir(sesionSeg("vie", VIERNES, tresSeg(45)), contexto({ modoPrudente: true })).segMax).toBe(50);
  });

  it("TST-F6-104 sin llegar al tope, con series sin hacer, en descarga o con una pausa larga no sube", () => {
    expect(sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 44 }, { seg: 45 }])).segMax).toBe(45);
    expect(sugerir(sesionSeg("vie", VIERNES, tresSeg(45).slice(0, 2), { planificadas: 3 })).segMax).toBe(45);
    // Sesión de descarga (PAR-78): no habilita la suba.
    expect(sugerir(sesionSeg("vie", VIERNES, tresSeg(45), { descarga: true })).segMax).toBe(45);
    // Semana de descarga en curso: no se sube.
    const enDescarga = sugerir(sesionSeg("vie", VIERNES, tresSeg(45)), contexto({ enDescarga: true }));
    expect(enDescarga.segMax).toBe(45);
    expect(enDescarga.regla).toBe("descarga");
    // 20 días sin el ejercicio ni el patrón (PAR-37): −10 % → −3 s sobre el tope (D29), aunque haya llegado sin dolor.
    const pausa = sugerir(sesionSeg("vie", local(2026, 11, 12, 18), tresSeg(45)));
    expect(pausa.regla).toBe("bajada-pausa");
    expect(pausa.segMax).toBe(42);
  });

  it("TST-F6-104 dos sesiones seguidas debajo del mínimo bajan el tope (PAR-36), sin RIR", () => {
    const s = sugerir(
      juntar(
        sesionSeg("mie", MIERCOLES, [{ seg: 45 }, { seg: 25 }, { seg: 45 }]),
        sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45 }, { seg: 20 }]),
      ),
    );
    expect(s.regla).toBe("bajada-mala-sesion");
    expect(s.segMax).toBe(42);
  });
});

describe("dolor fuera de las series planificadas (REQ-F6-02, D142)", () => {
  const TEXTO_FUERA =
    "mismo tope: llegaste a 45 s en las 3 series, pero hubo dolor en el calentamiento o en una serie extra de este ejercicio; para subir no puede haber dolor en ninguna.";

  it("TST-F6-106 una serie de calentamiento con dolor (1 a 3) o punzante frena la suba aunque las 3 planificadas lleguen sin dolor", () => {
    for (const marca of [{ dolor: 1 }, { dolor: 3 }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true, ...marca }, ...tresSeg(45)]));
      expect(s.regla).toBe("misma-carga");
      expect(s.segMax).toBe(45);
      expect(s.explicacion).toBe(TEXTO_FUERA);
      expect(s.explicacion).not.toContain("sin dolor");
    }
    const punzante = sugerir(
      sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true, punzante: true }, ...tresSeg(45)]),
    );
    expect(punzante.segMax).toBe(45);
    expect(punzante.regla).not.toBe("sube-rango");
    // Control: el mismo calentamiento sin dolor no frena.
    const sano = sugerir(sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true }, ...tresSeg(45)]));
    expect(sano.segMax).toBe(50);
  });

  it("TST-F6-106 una serie extra (después de las planificadas) con dolor o punzante frena la suba", () => {
    for (const marca of [{ dolor: 2 }, { dolor: 1 }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30, ...marca }], { planificadas: 3 }));
      expect(s.regla).toBe("misma-carga");
      expect(s.segMax).toBe(45);
      expect(s.explicacion).toBe(TEXTO_FUERA);
    }
    const punzante = sugerir(
      sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30, punzante: true }], { planificadas: 3 }),
    );
    expect(punzante.segMax).toBe(45);
    expect(punzante.regla).not.toBe("sube-rango");
    // Una extra con un dolor que no es válido tampoco cuenta como sin dolor (la opción que sube menos).
    const invalida = sugerir(
      sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30, dolor: Number.NaN }], { planificadas: 3 }),
    );
    expect(invalida.segMax).toBe(45);
    // Control: la extra sin dolor no frena.
    const sana = sugerir(sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30 }], { planificadas: 3 }));
    expect(sana.segMax).toBe(50);
  });
});

describe("el tope sube +5 s desde el tope del rango (REQ-F6-02, D142)", () => {
  it("TST-F6-107 rango 33 a 45 con 56 s sin dolor sube a 50 (no a 60); tope 32 con 60 s sube a 37 (no a 60)", () => {
    const a = sugerir(sesionSeg("vie", VIERNES, tresSeg(56), { min: 33, max: 45 }));
    expect(a.regla).toBe("sube-rango");
    expect(a.segMax).toBe(50);
    expect(a.variante).toBeUndefined();
    expect(a.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor en ninguna serie de este ejercicio.",
    );
    const b = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 20, max: 32 }));
    expect(b.segMax).toBe(37);
    expect(b.variante).toBeUndefined();
    // Tope 58: sube hasta 60, sin pasarlo; la variante llega recién con el tope en 60.
    const c = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 40, max: 58 }));
    expect(c.segMax).toBe(60);
    expect(c.variante).toBeUndefined();
    expect(c.explicacion).toBe(
      "el tope del rango sube de 58 a 60 s porque llegaste a 58 s en las 3 series, sin dolor en ninguna serie de este ejercicio.",
    );
  });

  it("TST-F6-107 oráculo: 400 sesiones al azar nunca suben más de 5 s ni pasan de 60 s, y suben solo al tope sin dolor", () => {
    const r = azar(142);
    const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
    let subidas = 0;
    let quietas = 0;
    for (let i = 0; i < 400; i++) {
      const max = entre(10, 60);
      const min = Math.max(5, max - entre(0, 15));
      const n = entre(1, 4);
      const defs: DefSeg[] = [];
      if (r() < 0.3) defs.push({ seg: entre(5, 30), calentamiento: true, dolor: r() < 0.3 ? entre(1, 3) : 0 });
      for (let k = 0; k < n; k++)
        defs.push({ seg: r() < 0.7 ? entre(max, 60) : entre(min, 60), dolor: r() < 0.1 ? entre(1, 3) : 0 });
      if (r() < 0.2) defs.push({ seg: entre(5, 60), dolor: r() < 0.3 ? 1 : 0 });
      const s = sugerir(sesionSeg(`v${i}`, VIERNES, defs, { min, max, planificadas: n }));
      const tope = s.segMax ?? 0;
      // Nunca más de +5 s por sesión ni más de 60 s, sin importar cuánto se hizo.
      expect(tope - max).toBeLessThanOrEqual(5);
      expect(tope).toBeLessThanOrEqual(60);
      expect(tope).toBe(s.regla === "sube-rango" ? Math.min(60, max + 5) : max);
      // Sube solo con las planificadas al tope y sin dolor en ninguna serie del ejercicio.
      const plan = defs.filter((d) => d.calentamiento !== true).slice(0, n);
      const puede = plan.every((d) => d.seg >= max) && defs.every((d) => (d.dolor ?? 0) === 0);
      expect(s.regla === "sube-rango").toBe(puede);
      if (tope > max) subidas++;
      else quietas++;
    }
    // El oráculo no es trivial: hay subidas y sesiones que no suben.
    expect(subidas).toBeGreaterThan(50);
    expect(quietas).toBeGreaterThan(50);
  });
});

describe("texto de la bajada por mala sesión por segundos (REQ-F6-15, D142)", () => {
  it("TST-F6-108 con series nuevas sin RIR no nombra el RIR 0; con una serie vieja con RIR 0, sí", () => {
    const nuevas = sugerir(
      juntar(
        sesionSeg("mie", MIERCOLES, [{ seg: 45 }, { seg: 25 }, { seg: 45 }]),
        sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45 }, { seg: 20 }]),
      ),
    );
    expect(nuevas.regla).toBe("bajada-mala-sesion");
    expect(nuevas.explicacion).toBe(
      "−10 % porque las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (30 s).",
    );
    expect(nuevas.explicacion).not.toContain("RIR");
    const viejas = sugerir(
      juntar(
        sesionSeg("mie", MIERCOLES, [{ seg: 45, rir: 0 }, { seg: 45 }, { seg: 45 }]),
        sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45 }, { seg: 20 }]),
      ),
    );
    expect(viejas.regla).toBe("bajada-mala-sesion");
    expect(viejas.explicacion).toBe(
      "−10 % porque las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (30 s) o tuvieron una serie anotada con RIR 0.",
    );
  });
});

describe("dolor en una sesión que no da la base (REQ-F6-02, D142)", () => {
  const TEXTO_SALTEADA =
    "mismo tope: en tu última sesión hubo dolor en una serie de este ejercicio; para subir no puede haber dolor en ninguna.";
  /** La sesión que llegó al tope sin dolor (miércoles) y una más nueva (viernes) con las 3 planificadas fuera de PAR-40. */
  const conSalteada = (marca: Partial<DefSeg>, defs?: DefSeg[]) =>
    juntar(
      sesionSeg("mie", MIERCOLES, tresSeg(45)),
      sesionSeg("vie", VIERNES, defs ?? [{ seg: 700 }, { seg: 700, ...marca }, { seg: 700 }], { planificadas: 3 }),
    );

  it("TST-F6-111 la sesión más nueva con las planificadas fuera de rango y dolor 1 a 3 no deja subir con la anterior", () => {
    for (const dolor of [1, 2, 3]) {
      const s = sugerir(conSalteada({ dolor }));
      expect(s.regla).toBe("misma-carga");
      expect(s.segMax).toBe(45);
      expect(s.explicacion).toBe(TEXTO_SALTEADA);
      expect(s.explicacion).not.toContain("sin dolor en ninguna serie");
    }
    // Un dolor que no es válido tampoco cuenta como sin dolor (la opción que sube menos).
    expect(sugerir(conSalteada({ dolor: Number.NaN })).segMax).toBe(45);
    // Dolor solo en una serie de calentamiento de esa sesión (sin series de trabajo): tampoco sube.
    const soloCalentamiento = sugerir(conSalteada({}, [{ seg: 20, calentamiento: true, dolor: 1 }]));
    expect(soloCalentamiento.segMax).toBe(45);
    expect(soloCalentamiento.explicacion).toBe(TEXTO_SALTEADA);
  });

  it("TST-F6-111 con dolor de 4 o punzante en esa sesión frena por dolor; sin dolor sube con la anterior, como antes", () => {
    for (const marca of [{ dolor: 4 }, { punzante: true }]) {
      const s = sugerir(conSalteada(marca));
      expect(s.regla).toBe("freno-dolor");
      expect(s.segMax).toBe(45);
    }
    const sana = sugerir(conSalteada({}));
    expect(sana.regla).toBe("sube-rango");
    expect(sana.segMax).toBe(50);
  });

  it("TST-F6-111 con reps o kg no cambia: la sesión con las planificadas fuera de rango sigue sin contar, con o sin dolor", () => {
    const press: EjercicioCarga = { ...plancha, id: "EJ-KG", modo: "kg", paso: 250, cargaMinima: 100, estandar: 2500 };
    const kg = (id: string, inicio: number, reps: number, dolor: number): Hist => {
      const h = sesionSeg(id, inicio, tresSeg(0), { min: 8, max: 10 });
      const [sesion] = h.sesiones;
      if (sesion !== undefined) sesion.fotoPlan = [{ ejercicioId: "EJ-KG", series: 3, repsMin: 8, repsMax: 10 }];
      return {
        sesiones: h.sesiones,
        series: h.series.map((x, i) => ({
          ...x,
          id: `${id}:0:EJ-KG:${i + 1}`,
          ejercicioId: "EJ-KG",
          carga: 8000,
          cargaIngresada: 80,
          reps,
          segundos: null,
          rir: 2,
          dolor: i === 1 ? dolor : 0,
        })),
      };
    };
    const c = contexto({ patrones: { "EJ-KG": "core" } });
    const sola = sugerirCarga(press, kg("mie", MIERCOLES, 10, 0), c, AHORA);
    expect(sola.regla).toBe("doble-progresion");
    for (const dolor of [0, 2]) {
      // Reps 500: fuera de PAR-40, la sesión del viernes no da la base, como en main.
      const s = sugerirCarga(press, juntar(kg("mie", MIERCOLES, 10, 0), kg("vie", VIERNES, 500, dolor)), c, AHORA);
      expect([s.carga, s.regla, s.explicacion]).toEqual([sola.carga, sola.regla, sola.explicacion]);
    }
  });
});

describe("textos por segundos con una sola serie y sin carga (REQ-F6-15, D142)", () => {
  it("TST-F6-109 con una serie planificada el texto va en singular y el prefijo es 'mismo tope', no 'misma carga'", () => {
    const sube = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }]));
    expect(sube.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en la serie, sin dolor en ninguna serie de este ejercicio.",
    );
    const conDolor = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45, dolor: 2 }]));
    expect(conDolor.explicacion).toBe(
      "mismo tope: llegaste a 45 s en la serie, pero con dolor; para subir no puede haber dolor en ninguna serie de este ejercicio.",
    );
    const corta = sugerir(sesionSeg("vie", VIERNES, [{ seg: 40 }]));
    expect(corta.explicacion).toBe(
      "mismo tope: todavía no hiciste la serie al tope (45 s) sin dolor en ninguna serie de este ejercicio.",
    );
    const variante = sugerir(sesionSeg("vie", VIERNES, [{ seg: 60 }], { min: 40, max: 60 }));
    expect(variante.explicacion).toContain("llegaste al tope de 60 s en la serie,");
    for (const s of [sube, conDolor, corta, variante]) {
      expect(s.explicacion).not.toContain("las 1 series");
      expect(s.explicacion).not.toContain("misma carga");
    }
    // Ningún texto por segundos dice "misma carga": descarga, freno por dolor y sin plan tampoco.
    const otros = [
      sugerir(sesionSeg("vie", VIERNES, tresSeg(45)), contexto({ enDescarga: true })),
      sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, dolor: 5 }, { seg: 45 }])),
      sugerir(sesionSeg("vie", VIERNES, tresSeg(45), { descarga: true })),
    ];
    for (const s of otros) {
      expect(s.explicacion.startsWith("mismo tope: ")).toBe(true);
      expect(s.explicacion).not.toContain("peso");
    }
  });
});

// ---- Diferencial con main (TST-F6-105) ----

/** PRNG con semilla (mulberry32): los mismos casos siempre. */
function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un caso al azar con reps o kg (series rectas: cada sesión con una sola carga) y el resultado que interesa comparar. */
function casoDiferencial(i: number): unknown[] {
  const r = azar(1420 + i);
  const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const uno = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const modo: ModoCarga = uno(["kg", "kg", "reps"] as const);
  const id = modo === "kg" ? "EJ-DIF-KG" : "EJ-DIF-REPS";
  const paso = modo === "kg" ? uno([0, 100, 125, 200, 250, 500]) : 0;
  const ejercicio: EjercicioCarga = {
    id,
    patron: "empuje",
    modo,
    paso,
    cargaMinima: modo === "kg" ? 100 : 0,
    cargaAltaPara: [],
    estandar: modo === "kg" ? 2500 : null,
  };
  const min = entre(5, 10);
  const max = min + entre(2, 6);
  const cuantas = entre(1, 3);
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  // La última sesión entre 1 y 30 días antes de AHORA (a veces da la bajada por pausa); las anteriores, cada 2 días.
  const ultimoDia = r() < 0.8 ? entre(1, 10) : entre(11, 40);
  let base = modo === "kg" ? entre(8, 60) * 250 : 0;
  for (let k = 0; k < cuantas; k++) {
    const dia = new Date(2026, 11, 2 - ultimoDia - 2 * (cuantas - 1 - k), 18).getTime();
    const sid = `s${k}`;
    const planificadas = entre(2, 4);
    const hechas = r() < 0.9 ? planificadas : entre(1, planificadas);
    const descarga = r() < 0.08;
    sesiones.push({
      id: sid,
      tipo: "fuerza",
      diaLogico: diaLogico(dia),
      inicio: dia,
      fin: dia + 3_600_000,
      creadaEn: dia,
      estado: r() < 0.9 ? "completa" : "incompleta",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: id, series: planificadas, repsMin: min, repsMax: max }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
      ...(descarga ? { descarga: true } : {}),
    });
    for (let n = 1; n <= hechas; n++) {
      const reps = r() < 0.8 ? max : entre(min - 2, max + 2);
      const rir = r() < 0.06 ? null : r() < 0.8 ? entre(2, 4) : entre(0, 1);
      const dolor = r() < 0.9 ? 0 : uno([1, 2, 3, 4, 6]);
      series.push({
        id: `${sid}:0:${id}:${n}`,
        sesionId: sid,
        ejercicioId: id,
        diaLogico: diaLogico(dia),
        carga: base,
        cargaIngresada: base / 100,
        unidad: "kg",
        reps: Math.max(1, reps),
        segundos: null,
        rir,
        calentamiento: false,
        dolor,
        punzante: dolor === 0 && r() < 0.03,
        zonaDolor: null,
        confirmadaEn: dia + n * 60_000,
      });
    }
    if (modo === "kg" && r() < 0.5) base += paso;
  }
  const ctx: ContextoCarga = {
    zonasDeclaradas: [],
    modoPrudente: r() < 0.2,
    patrones: { [id]: "empuje" },
    desbloqueos: [],
    experiencia: "intermedio",
    sexo: "hombre",
    pesoCorporal: 75,
    marca1RM: null,
    rutina: null,
    ...(r() < 0.1 ? { enDescarga: true } : {}),
  };
  const s = sugerirCarga(ejercicio, { sesiones, series }, ctx, AHORA);
  return [s.carga, s.regla, s.repsMin, s.repsMax, s.segMax, s.variante?.criterio ?? null, s.explicacion];
}

/** Casos del diferencial: los que se fijaron con main antes de D142. */
const CANTIDAD_DIFERENCIAL = 300;

describe("dos días con rangos distintos y alternativas, al azar (REQ-F6-02, D142)", () => {
  it("TST-F6-115 oráculo: 120 cadenas de 14 sesiones nunca suben más de 5 s, ni con dolor, ni sin llegar, ni pasan de 60 s", () => {
    let semilla = 142;
    const azar = () => {
      semilla = (semilla * 1_103_515_245 + 12_345) % 2_147_483_648;
      return semilla / 2_147_483_648;
    };
    const entre = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1));
    const DIA_MS = 86_400_000;
    let subidas = 0;
    let bajadasEnElMinimo = 0;
    let alternativas = 0;
    for (let caso = 0; caso < 120; caso++) {
      // Dos días de la rutina con la plancha en rangos distintos (el mínimo de uno puede pasar el tope del otro).
      const dias = [0, 1].map(() => {
        const min = entre(10, 45);
        return { repsMin: min, repsMax: Math.min(60, min + 5 * entre(1, 4)) };
      });
      const topesDelPuesto = new Map<string, number>();
      let hist: Hist = { sesiones: [], series: [] };
      let t = local(2026, 6, 1);
      let previa: { tope: number; enPlan: boolean; cumplio: boolean } | null = null;
      for (let k = 0; k < 14; k++) {
        t += entre(1, azar() < 0.12 ? 25 : 4) * DIA_MS;
        const id = `c${caso}s${k}`;
        // Una de cada 4 sesiones la plancha se hace como alternativa de otro ejercicio por dolor, con el tope de la
        // rutina de ese puesto al azar (`conObjetivoPropio`).
        const comoAlternativa = azar() < 0.25;
        const dia = dias[entre(0, 1)] ?? { repsMin: 30, repsMax: 45 };
        const delPuesto = { repsMin: entre(10, 40), repsMax: entre(40, 60) };
        const plan = comoAlternativa ? delPuesto : dia;
        const ctx = contexto({
          rutina: { ...plan, creadaEn: 0 },
          topeDeRutinaDelPuesto: (sesion) => topesDelPuesto.get(sesion.id) ?? null,
        });
        const sugerencia = sugerirCarga(plancha, hist, ctx, t);
        const foto = rangoDeLaFoto("segundos", plan, sugerencia);
        expect(foto.repsMin).toBeLessThanOrEqual(foto.repsMax);
        expect(foto.repsMax).toBeLessThanOrEqual(60);
        expect(topeDeLaFoto("segundos", plan.repsMax, sugerencia)).toBe(foto.repsMax);
        if (previa !== null) {
          expect(foto.repsMax).toBeLessThanOrEqual(previa.tope + 5);
          if (foto.repsMax > previa.tope) {
            // Solo sube si la sesión anterior tenía el ejercicio en el plan y llegó al tope en todas, sin dolor.
            expect(previa.enPlan && previa.cumplio).toBe(true);
            subidas++;
          }
        }
        if (sugerencia.regla === "bajada-mala-sesion" && sugerencia.explicacion.startsWith("mismo tope"))
          bajadasEnElMinimo++;
        const series = azar() < 0.85 ? 3 : 2;
        const defs: DefSeg[] = Array.from({ length: series }, () => ({
          seg: Math.max(1, foto.repsMax + entre(-6, 6)),
          dolor: azar() < 0.08 ? entre(1, 3) : 0,
        }));
        if (comoAlternativa) {
          topesDelPuesto.set(id, delPuesto.repsMax);
          alternativas++;
        }
        hist = juntar(
          hist,
          sesionSeg(id, t, defs, {
            min: comoAlternativa ? delPuesto.repsMin : foto.repsMin,
            max: comoAlternativa ? 60 : foto.repsMax,
            planificadas: 3,
            ...(comoAlternativa ? { fotoDe: "EJ-OTRO" } : {}),
          }),
        );
        previa = {
          tope: foto.repsMax,
          enPlan: !comoAlternativa,
          cumplio: defs.length === 3 && defs.every((d) => d.seg >= foto.repsMax && d.dolor === 0),
        };
      }
    }
    // El oráculo no es trivial: hay subidas, alternativas y bajadas con el tope ya en el mínimo.
    expect(subidas).toBeGreaterThan(50);
    expect(alternativas).toBeGreaterThan(300);
    expect(bajadasEnElMinimo).toBeGreaterThan(10);
  });
});

describe("primera vez por segundos sin RIR (REQ-F6-14, D142)", () => {
  it("TST-F6-117 sin historial por segundos el texto no nombra el RIR; con reps sigue igual", () => {
    const rutina = { repsMin: 30, repsMax: 45, creadaEn: 0 };
    const s = sugerir({ sesiones: [], series: [] }, contexto({ rutina }));
    expect(s.regla).toBe("primera-vez");
    expect(s.segMax).toBe(45);
    expect(s.explicacion).toBe("Primera vez en este ejercicio: sin carga en kg.");
    expect(s.explicacion).not.toContain("RIR");
    const conReps = sugerirCarga(
      { ...plancha, modo: "reps" },
      { sesiones: [], series: [] },
      contexto({ rutina }),
      AHORA,
    );
    expect(conReps.explicacion).toBe(
      "Primera vez en este ejercicio: sin carga en kg. Ajustalo para terminar todas las series con 3 o más de RIR.",
    );
  });
});

describe("con reps o kg nada cambia (TST-F6-105)", () => {
  it("TST-F6-105 diferencial: 300 historiales al azar con reps o kg dan lo mismo que main antes de D142", () => {
    expect(CASOS_MAIN).toHaveLength(CANTIDAD_DIFERENCIAL);
    const distintos: number[] = [];
    for (let i = 0; i < CANTIDAD_DIFERENCIAL; i++) {
      if (JSON.stringify(casoDiferencial(i)) !== JSON.stringify(CASOS_MAIN[i])) distintos.push(i);
    }
    expect(distintos).toEqual([]);
    // El diferencial no es trivial: cubre subidas, misma carga, rango, frenos, bajadas y descarga.
    const reglas = new Set(CASOS_MAIN.map((c) => c[1]));
    for (const regla of ["doble-progresion", "misma-carga", "sube-rango", "freno-dolor", "bajada-pausa", "descarga"]) {
      expect(reglas).toContain(regla);
    }
  });
});
