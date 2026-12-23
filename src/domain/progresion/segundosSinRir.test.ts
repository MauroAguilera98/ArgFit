// REQ-F6-02 · REQ-F6-01 · REQ-F6-15 · TST-F6-109 · TST-F6-101 · TST-F6-102 · TST-F6-103 · TST-F6-104 · TST-F6-105 · TST-F6-106 · TST-F6-107 · TST-F6-108 · TST-F6-111 · TST-F6-115 · TST-F6-117 · TASK-D3-18
// REQ-F6-02 · TST-F6-101 · TST-F6-106 · TST-F6-107 · TST-F6-109 · TST-F6-111 · TST-F6-115 · TST-F6-160 · TST-F6-161 · TST-F6-162 · TST-F6-163 · TST-F6-164 · TASK-D3-23
// D142: en los ejercicios por segundos no se pide RIR; para subir el tope alcanza con llegar al tope de segundos en todas
// las series planificadas con dolor leve (de 0 a 3 y sin punzante; decisión de Mauro "Hasta 3") en toda serie del
// ejercicio en la sesión (también calentamiento y extras), y sube
// +5 s desde el tope del rango (no desde lo logrado), hasta 60 s. Topes, freno por dolor, descarga, sesión mala y bajadas siguen igual. Con reps o kg no
// cambia nada: el diferencial compara con lo que daba main antes de D142 (`segundosSinRir.main.json`).
import { describe, expect, it } from "vitest";
import { diaLogico, diasEntre } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, ModoCarga, Serie, Sesion } from "../tipos";
import { hayCorteDolor } from "./bajadas";
import CASOS_MAIN from "./segundosSinRir.main.json";
import { cotaSegundos, sugerirCarga } from "./sugerirCarga";
import { objetivoComun, rangoDeLaFoto, topeDeLaFoto } from "./topeVigente";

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
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    expect(s.explicacion).not.toContain("RIR");
  });

  it("TST-F6-109 al llegar a 60 s sin dolor queda en 60 y propone una variante más difícil", () => {
    const s = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 40, max: 60 }));
    expect(s.segMax).toBe(60);
    expect(s.variante?.criterio).toBe("mas-dificil");
    expect(s.explicacion).toBe(
      "llegaste al tope de 60 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio: es el máximo (60 s), así que probá una variante más difícil del mismo patrón.",
    );
  });

  it("TST-F6-101 con dolor 4 o punzante en una serie el tope no sube (freno); sin llegar al tope el texto dice lo que falta", () => {
    for (const marca of [{ dolor: 4 }, { dolor: 6 }, { punzante: true }, { dolor: 2, punzante: true }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, ...marca }, { seg: 45 }]));
      // Dolor de 4 o más, o punzante, es un corte (PAR-34): frena por dolor.
      expect(s.regla).toBe("freno-dolor");
      expect(s.segMax).toBe(45);
    }
    // Sin llegar al tope, el texto dice lo que falta: el tope sin dolor de más de 3 ni punzante.
    const corta = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 40 }, { seg: 45 }]));
    expect(corta.explicacion).toBe(
      "mismo tope: todavía no hiciste las 3 series al tope (45 s) sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
  });

  it("TST-F6-101 un dolor que no es válido (fuera de 0 a 10) cuenta como dolor y no deja subir", () => {
    for (const dolor of [Number.NaN, -1, 11, 2.5]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45 }, { seg: 45, dolor }, { seg: 45 }]));
      expect(s.segMax).toBe(45);
    }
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
  it("TST-F6-106 una serie de calentamiento con dolor de 4 o más o punzante frena la suba aunque las 3 planificadas lleguen sin dolor", () => {
    for (const marca of [{ dolor: 4 }, { dolor: 7 }, { punzante: true }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true, ...marca }, ...tresSeg(45)]));
      expect(s.regla).toBe("freno-dolor");
      expect(s.segMax).toBe(45);
    }
    // Decisión de Mauro ("Hasta 3"): el calentamiento con dolor de 1 a 3, sin punzante, no frena; sin dolor, tampoco.
    for (const dolor of [0, 1, 3]) {
      const leve = sugerir(sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true, dolor }, ...tresSeg(45)]));
      expect(leve.regla).toBe("sube-rango");
      expect(leve.segMax).toBe(50);
    }
  });

  it("TST-F6-106 una serie extra (después de las planificadas) con dolor de 4 o más, punzante o no válido frena la suba", () => {
    for (const marca of [{ dolor: 5 }, { punzante: true }, { dolor: Number.NaN }]) {
      const s = sugerir(sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30, ...marca }], { planificadas: 3 }));
      expect(s.segMax).toBe(45);
      expect(s.regla).not.toBe("sube-rango");
    }
    // Decisión de Mauro ("Hasta 3"): la extra con dolor de 1 a 3, sin punzante, no frena; sin dolor, tampoco.
    for (const dolor of [0, 2, 3]) {
      const leve = sugerir(sesionSeg("vie", VIERNES, [...tresSeg(45), { seg: 30, dolor }], { planificadas: 3 }));
      expect(leve.segMax).toBe(50);
    }
  });
});

describe("el tope sube +5 s desde el tope del rango (REQ-F6-02, D142)", () => {
  it("TST-F6-107 rango 33 a 45 con 56 s sin dolor sube a 50 (no a 60); tope 32 con 60 s sube a 37 (no a 60)", () => {
    const a = sugerir(sesionSeg("vie", VIERNES, tresSeg(56), { min: 33, max: 45 }));
    expect(a.regla).toBe("sube-rango");
    expect(a.segMax).toBe(50);
    expect(a.variante).toBeUndefined();
    expect(a.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    const b = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 20, max: 32 }));
    expect(b.segMax).toBe(37);
    expect(b.variante).toBeUndefined();
    // Tope 58: sube hasta 60, sin pasarlo; la variante llega recién con el tope en 60.
    const c = sugerir(sesionSeg("vie", VIERNES, tresSeg(60), { min: 40, max: 58 }));
    expect(c.segMax).toBe(60);
    expect(c.variante).toBeUndefined();
    expect(c.explicacion).toBe(
      "el tope del rango sube de 58 a 60 s porque llegaste a 58 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
  });

  it("TST-F6-107 oráculo: 400 sesiones al azar nunca suben más de 5 s ni pasan de 60 s, y suben solo al tope con dolor leve", () => {
    const r = azar(142);
    const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
    let subidas = 0;
    let quietas = 0;
    for (let i = 0; i < 400; i++) {
      const max = entre(10, 60);
      const min = Math.max(5, max - entre(0, 15));
      const n = entre(1, 4);
      const defs: DefSeg[] = [];
      // Dolor de 1 a 5 y a veces punzante: hasta 3 sin punzante deja subir (decisión de Mauro, "Hasta 3").
      const dolorAzar = (p: number) => (r() < p ? entre(1, 5) : 0);
      const punzanteAzar = () => r() < 0.03;
      if (r() < 0.3)
        defs.push({ seg: entre(5, 30), calentamiento: true, dolor: dolorAzar(0.3), punzante: punzanteAzar() });
      for (let k = 0; k < n; k++)
        defs.push({
          seg: r() < 0.7 ? entre(max, 60) : entre(min, 60),
          dolor: dolorAzar(0.1),
          punzante: punzanteAzar(),
        });
      if (r() < 0.2) defs.push({ seg: entre(5, 60), dolor: dolorAzar(0.3), punzante: punzanteAzar() });
      const s = sugerir(sesionSeg(`v${i}`, VIERNES, defs, { min, max, planificadas: n }));
      const tope = s.segMax ?? 0;
      // Nunca más de +5 s por sesión ni más de 60 s, sin importar cuánto se hizo.
      expect(tope - max).toBeLessThanOrEqual(5);
      expect(tope).toBeLessThanOrEqual(60);
      expect(tope).toBe(s.regla === "sube-rango" ? Math.min(60, max + 5) : max);
      // Sube solo con las planificadas al tope y dolor de 0 a 3, sin punzante, en toda serie del ejercicio.
      const plan = defs.filter((d) => d.calentamiento !== true).slice(0, n);
      const puede = plan.every((d) => d.seg >= max) && defs.every((d) => (d.dolor ?? 0) <= 3 && d.punzante !== true);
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
  it("TST-F6-108 el texto nombra solo el mínimo del rango; una serie vieja con RIR 0 que llegó al mínimo no cuenta", () => {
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
    expect(viejas.regla).toBe("misma-carga");
    expect(viejas.segMax).toBe(45);
  });
});

describe("dolor en una sesión que no da la base (REQ-F6-02, D142)", () => {
  const TEXTO_INVALIDA =
    "mismo tope: en tu última sesión una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas.";
  /** La sesión que llegó al tope sin dolor (miércoles) y una más nueva (viernes) con las 3 planificadas fuera de PAR-40. */
  const conSalteada = (marca: Partial<DefSeg>, defs?: DefSeg[]) =>
    juntar(
      sesionSeg("mie", MIERCOLES, tresSeg(45)),
      sesionSeg("vie", VIERNES, defs ?? [{ seg: 700 }, { seg: 700, ...marca }, { seg: 700 }], { planificadas: 3 }),
    );

  it("TST-F6-111 la sesión más nueva con las planificadas fuera de rango no deja subir con la anterior; su dolor de 1 a 3 no cuenta como dolor", () => {
    // Decisión de Mauro ("Hasta 3"): el dolor de 1 a 3 sin punzante no frena, pero la sesión fuera de rango es la última
    // con el ejercicio y la garantía única no deja subir (el mismo resultado que sin dolor).
    for (const dolor of [1, 2, 3]) {
      const s = sugerir(conSalteada({ dolor }));
      expect(s.regla).toBe("misma-carga");
      expect(s.segMax).toBe(45);
      expect(s.explicacion).toBe(TEXTO_INVALIDA);
    }
    // Un dolor que no es válido cuenta como dolor (y como corte): tampoco sube.
    expect(sugerir(conSalteada({ dolor: Number.NaN })).segMax).toBe(45);
    // Dolor leve solo en una serie de calentamiento de esa sesión (sin series de trabajo): no sube, porque no llegó.
    const soloCalentamiento = sugerir(conSalteada({}, [{ seg: 20, calentamiento: true, dolor: 1 }]));
    expect(soloCalentamiento.segMax).toBe(45);
    expect(soloCalentamiento.regla).not.toBe("sube-rango");
  });

  it("TST-F6-111 con dolor de 4 o punzante en esa sesión frena por dolor; sin dolor tampoco sube: es la última con el ejercicio", () => {
    for (const marca of [{ dolor: 4 }, { punzante: true }]) {
      const s = sugerir(conSalteada(marca));
      expect(s.regla).toBe("freno-dolor");
      expect(s.segMax).toBe(45);
    }
    // Garantía única (D142): la sesión fuera de rango es la última con el ejercicio (objetivo 45) y no deja subir.
    const sana = sugerir(conSalteada({}));
    expect(sana.regla).toBe("misma-carga");
    expect(sana.segMax).toBe(45);
    expect(sana.explicacion).toBe(TEXTO_INVALIDA);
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
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en la serie, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    // Decisión de Mauro ("Hasta 3"): con dolor 2 en la única serie, sube igual, y el texto va en singular.
    const conDolor = sugerir(sesionSeg("vie", VIERNES, [{ seg: 45, dolor: 2 }]));
    expect(conDolor.explicacion).toBe(sube.explicacion);
    const corta = sugerir(sesionSeg("vie", VIERNES, [{ seg: 40 }]));
    expect(corta.explicacion).toBe(
      "mismo tope: todavía no hiciste la serie al tope (45 s) sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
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

describe('dolor leve de hasta 3 en los ejercicios por segundos (REQ-F6-02, D142, decisión de Mauro: "Hasta 3")', () => {
  const SUBE =
    "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.";

  it("TST-F6-160 dolor 3 sin punzante en cada serie del ejercicio (calentamiento, planificadas y extra): el tope sube 5 s", () => {
    const h = sesionSeg(
      "vie",
      VIERNES,
      [{ seg: 20, calentamiento: true, dolor: 3 }, ...tresSeg(45, { dolor: 3 }), { seg: 30, dolor: 3 }],
      { planificadas: 3 },
    );
    const s = sugerir(h);
    expect(s.regla).toBe("sube-rango");
    expect(s.segMax).toBe(50);
    expect(s.explicacion).toBe(SUBE);
    expect(s.explicacion).not.toContain("RIR");
    // La cota de la garantía única (la sesión deja subir) dice lo mismo: 45 + 5.
    const cota = cotaSegundos(plancha, h, null);
    expect(cota?.motivo).toBe("sube");
    expect(cota?.tope).toBe(50);
    // Con dolor de 1 a 3 mezclado entre las series, también sube; y con el tope en 60 sugiere la variante.
    expect(sugerir(sesionSeg("vie", VIERNES, [{ seg: 45, dolor: 1 }, { seg: 46, dolor: 2 }, { seg: 45 }])).segMax).toBe(
      50,
    );
    const alTecho = sugerir(sesionSeg("vie", VIERNES, tresSeg(60, { dolor: 3 }), { min: 40, max: 60 }));
    expect(alTecho.segMax).toBe(60);
    expect(alTecho.variante?.criterio).toBe("mas-dificil");
  });

  it("TST-F6-161 dolor 3 punzante en una serie: el tope no sube (es un corte y frena por dolor)", () => {
    for (const defs of [
      [{ seg: 45 }, { seg: 45, dolor: 3, punzante: true }, { seg: 45 }],
      [{ seg: 20, calentamiento: true, dolor: 3, punzante: true }, ...tresSeg(45)],
      [...tresSeg(45), { seg: 30, dolor: 3, punzante: true }],
    ]) {
      const h = sesionSeg("vie", VIERNES, defs, { planificadas: 3 });
      const s = sugerir(h);
      expect(s.regla).toBe("freno-dolor");
      expect(s.segMax).toBe(45);
      expect(cotaSegundos(plancha, h, null)?.motivo).toBe("dolor");
      expect(cotaSegundos(plancha, h, null)?.tope).toBe(45);
    }
  });

  it("TST-F6-162 dolor 4 en el calentamiento: es un corte y el tope no sube, tampoco cuando el freno del patrón ya pasó", () => {
    const defs: DefSeg[] = [{ seg: 20, calentamiento: true, dolor: 4 }, ...tresSeg(45)];
    const [calentamiento] = sesionSeg("x", VIERNES, defs).series;
    if (calentamiento === undefined) throw new Error("sin serie");
    expect(hayCorteDolor(calentamiento)).toBe(true);
    const hoy = sugerir(sesionSeg("vie", VIERNES, defs));
    expect(hoy.regla).toBe("freno-dolor");
    expect(hoy.segMax).toBe(45);
    // Dos sesiones del mismo patrón (otro ejercicio de core, sin dolor) después: el freno del patrón terminó, pero la
    // última sesión con la plancha tuvo dolor 4 en el calentamiento y no deja subir.
    const OTRO = "EJ-OTRO-CORE";
    const otro = (id: string, inicio: number): Hist => {
      const h = sesionSeg(id, inicio, tresSeg(10));
      return {
        sesiones: h.sesiones.map((x) => ({
          ...x,
          fotoPlan: [{ ejercicioId: OTRO, series: 3, repsMin: 8, repsMax: 12 }],
        })),
        series: h.series.map((x, i) => ({
          ...x,
          id: `${id}:0:${OTRO}:${i + 1}`,
          ejercicioId: OTRO,
          reps: 10,
          segundos: null,
          rir: 2,
        })),
      };
    };
    const c = contexto({ patrones: { [PLAN]: "core", [OTRO]: "core" } });
    const h = juntar(sesionSeg("mie", MIERCOLES, defs), otro("vie", VIERNES), otro("sab", local(2026, 11, 28, 18)));
    const despues = sugerir(h, c);
    expect(despues.regla).not.toBe("freno-dolor");
    expect(despues.regla).not.toBe("sube-rango");
    expect(despues.segMax).toBe(45);
    expect(despues.explicacion).toBe(
      "mismo tope: llegaste a 45 s en las 3 series, pero hubo dolor de más de 3 o punzante en el calentamiento o en una serie extra de este ejercicio; para subir no puede haber dolor de más de 3 ni punzante en ninguna.",
    );
  });

  it("TST-F6-163 un dolor que no se puede leer (fuera de 0 a 10 o no entero) cuenta como dolor: el tope no sube", () => {
    for (const dolor of [Number.NaN, -1, 11, 2.5, Number.POSITIVE_INFINITY, undefined]) {
      // En el calentamiento (serie 0) o en una planificada (serie 2).
      for (const indice of [0, 2]) {
        const h = sesionSeg("vie", VIERNES, [{ seg: 20, calentamiento: true }, ...tresSeg(45)]);
        const conIlegible: Hist = {
          ...h,
          series: h.series.map((x, i) => (i === indice ? { ...x, dolor: dolor as number } : x)),
        };
        const s = sugerir(conIlegible);
        expect(s.segMax).toBe(45);
        expect(s.regla).not.toBe("sube-rango");
        expect(cotaSegundos(plancha, conIlegible, null)?.tope).toBe(45);
      }
    }
  });

  it("TST-F6-164 con reps o kg el dolor de 1 a 3 no cambia nada: igual que sin dolor, y el de 4 frena como antes", () => {
    const flexiones: EjercicioCarga = { ...plancha, id: "EJ-REPS", modo: "reps" };
    const press: EjercicioCarga = { ...plancha, id: "EJ-KG", modo: "kg", paso: 250, cargaMinima: 100, estandar: 2500 };
    const conReps = (ej: EjercicioCarga, dolor: number): Hist => {
      const h = sesionSeg("vie", VIERNES, tresSeg(0), { min: 8, max: 10 });
      return {
        sesiones: h.sesiones.map((x) => ({
          ...x,
          fotoPlan: [{ ejercicioId: ej.id, series: 3, repsMin: 8, repsMax: 10 }],
        })),
        series: h.series.map((x, i) => ({
          ...x,
          id: `vie:0:${ej.id}:${i + 1}`,
          ejercicioId: ej.id,
          carga: ej.modo === "kg" ? 8000 : 0,
          cargaIngresada: ej.modo === "kg" ? 80 : 0,
          reps: 10,
          segundos: null,
          rir: 2,
          dolor: i === 1 ? dolor : 0,
        })),
      };
    };
    for (const ej of [flexiones, press]) {
      const c = contexto({ patrones: { [ej.id]: "core" } });
      const sano = sugerirCarga(ej, conReps(ej, 0), c, AHORA);
      expect(sano.regla).toBe(ej.modo === "kg" ? "doble-progresion" : "sube-rango");
      for (const dolor of [1, 2, 3]) expect(sugerirCarga(ej, conReps(ej, dolor), c, AHORA)).toEqual(sano);
      expect(sugerirCarga(ej, conReps(ej, 4), c, AHORA).regla).toBe("freno-dolor");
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

describe("la cadena por segundos con alternativas, ejercicio repetido y cortes, al azar (REQ-F6-02, D142)", () => {
  /**
   * Simula el flujo de la app: "Empezar" guarda en la foto el tope de cada puesto con la plancha (uno solo, el menor); en la
   * sesión en curso otro ejercicio se corta por dolor y se elige la plancha como su alternativa, a veces a otra hora lógica
   * que el inicio (pasadas las 04:00), con el historial que ya trae la sesión en curso (`fichaDe`); el objetivo que se
   * muestra se guarda en la sesión, uno por ejercicio, el menor (`objetivoComun`, `fijarObjetivoAlternativa`), y la
   * tarjeta de los demás puestos con la plancha pasa a mostrarlo. Después se termina y el resumen dice la próxima.
   * Invariantes, con el oráculo calculado aparte:
   * - ningún objetivo mostrado pasa de 60 s ni de +5 s sobre el último objetivo mostrado (el de la sesión anterior con la
   *   plancha, después de unificarlo);
   * - un objetivo más alto que el último solo si esa sesión tenía la plancha en el plan, no la usó como alternativa, todas
   *   las series planificadas de todos sus puestos llegaron al tope con dolor de 0 a 3 en toda serie de la plancha, y no hay un
   *   corte por dolor del patrón en las 2 últimas sesiones terminadas ni en la sesión en curso (freno);
   * - el texto es lo que pasa: "sube de X a Y s" nombra el último objetivo y el nuevo, "mismo tope" deja el último, y la
   *   sesión siguiente (sin pausa en el medio) empieza en lo que dijo el resumen.
   */
  it("TST-F6-115 oráculo: 400 cadenas de 12 sesiones con cortes, alternativas, puestos salteados, sesiones sin dato y retomar nunca suben de más", () => {
    let semilla = 1142;
    const azar = () => {
      semilla = (semilla * 1_103_515_245 + 12_345) % 2_147_483_648;
      return semilla / 2_147_483_648;
    };
    const entre = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1));
    const MIN_MS = 60_000;
    const OTRO_CORE = "EJ-OTRO-CORE";
    const OTRO_EMPUJE = "EJ-OTRO-EMPUJE";
    const patrones = { [PLAN]: "core", [OTRO_CORE]: "core", [OTRO_EMPUJE]: "empuje" };
    const ctx = (rango: { repsMin: number; repsMax: number }) =>
      contexto({ patrones, rutina: { ...rango, creadaEn: 0 } });
    const cuenta = {
      subidas: 0,
      subidasAlElegir: 0,
      repetida: 0,
      alternativas: 0,
      dosAlternativas: 0,
      conCorteEnCurso: 0,
      tras0400: 0,
      sigueAlResumen: 0,
      bajadas: 0,
      salteadas: 0,
      alternativaSinSeries: 0,
      viejas: 0,
      viejasConAlternativa: 0,
      retomadas: 0,
      exportadas: 0,
      acotadaPorCota: 0,
      mantieneTrasDescarga: 0,
      subeTrasDescarga: 0,
    };
    for (let caso = 0; caso < 400; caso++) {
      const rangoAzar = () => {
        const min = entre(10, 45);
        return { repsMin: min, repsMax: Math.min(60, min + 5 * entre(1, 4)) };
      };
      let hist: Hist = { sesiones: [], series: [] };
      // El oráculo de la garantía, calculado aparte: el último objetivo mostrado de la plancha (el de la última sesión
      // donde apareció, con series o sin ellas; en una sesión sin dato, lo que hay) y si esa sesión deja subir.
      let previa: { objetivo: number; cumplio: boolean } | null = null;
      // Lo que dijo el resumen de la última sesión con la plancha, para comparar con la siguiente.
      let dijo: { segMax: number; dia: string; vieja: boolean } | null = null;
      // Si ya hizo la plancha en un puesto propio (si no, cada foto sale del rango de su puesto, como la primera vez).
      let hizoPropia = false;
      let t = local(2026, 3, 2, 18);
      for (let k = 0; k < 12; k++) {
        // A veces la sesión empieza antes de las 04:00 (cuenta para el día anterior) y la alternativa se elige después.
        const madrugada = azar() < 0.15;
        t = new Date(t + entre(1, azar() < 0.1 ? 20 : 5) * 86_400_000).setHours(madrugada ? 3 : 18, entre(0, 50));
        const id = `c${caso}s${k}`;
        // Una sesión de antes de la actualización o de un respaldo: la foto guarda el rango de la rutina y la alternativa no
        // guarda su objetivo; la app nueva la ve solo como historial (y al retomarla).
        const vieja = azar() < 0.12;
        const descarga = azar() < 0.06;
        if (vieja) cuenta.viejas++;
        const puestos: {
          tipo: "plancha" | "otro";
          ejercicioId: string;
          rango: { repsMin: number; repsMax: number };
        }[] = [];
        const cuantos = entre(1, 3);
        for (let i = 0; i < cuantos; i++) {
          const plancha = azar() < 0.5;
          puestos.push({
            tipo: plancha ? "plancha" : "otro",
            ejercicioId: plancha ? PLAN : azar() < 0.6 ? OTRO_CORE : OTRO_EMPUJE,
            // Cada puesto con su rango: la plancha en dos días (o dos veces en el día) con rangos distintos.
            rango: rangoAzar(),
          });
        }
        const conPlancha = puestos.flatMap((p, i) => (p.tipo === "plancha" ? [i] : []));
        if (conPlancha.length > 1) cuenta.repetida++;

        /** El corte del patrón core en las 2 últimas sesiones terminadas con el patrón o en la sesión en curso. */
        const corte = (x: Serie) => x.punzante || x.dolor >= 4;
        const delCore = (x: Serie) => x.ejercicioId === PLAN || x.ejercicioId === OTRO_CORE;
        const frenoAhora = (enCurso: Serie[]) => {
          const conCore = hist.sesiones.filter((ses) => hist.series.some((x) => x.sesionId === ses.id && delCore(x)));
          const ultimas = new Set(conCore.slice(-2).map((ses) => ses.id));
          return (
            hist.series.some((x) => ultimas.has(x.sesionId) && delCore(x) && corte(x)) ||
            enCurso.some((x) => delCore(x) && corte(x))
          );
        };
        /** Cada objetivo que se muestra cumple la garantía contra el último objetivo mostrado (oráculo). */
        const revisar = (v: number, enCurso: Serie[], cuando: number, alElegir = false) => {
          expect(v).toBeLessThanOrEqual(60);
          expect(v).toBeGreaterThanOrEqual(1);
          if (previa === null) return;
          expect(v).toBeLessThanOrEqual(previa.objetivo + (previa.cumplio ? 5 : 0));
          if (v > previa.objetivo) {
            expect(frenoAhora(enCurso)).toBe(false);
            cuenta.subidas++;
            if (alElegir) cuenta.subidasAlElegir++;
          }
          if (diaLogico(cuando) !== diaLogico(t)) cuenta.tras0400++;
        };

        // "Empezar": un tope por puesto con la plancha (cada uno con el rango de su puesto) y el menor para todos. Una
        // sesión vieja guardaba el rango de la rutina.
        const fotoPlan = puestos.map((p) => ({ ejercicioId: p.ejercicioId, series: 3, ...p.rango }));
        let topeFoto: number | null = null;
        if (conPlancha.length > 0 && !vieja) {
          const topes = conPlancha.map((i) => {
            const r = puestos[i]?.rango ?? { repsMin: 30, repsMax: 45 };
            const sugerencia = sugerirCarga(plancha, hist, ctx(r), t);
            const foto = rangoDeLaFoto("segundos", r, sugerencia);
            expect(foto.repsMax).toBe(topeDeLaFoto("segundos", r.repsMax, sugerencia));
            expect(foto.repsMin).toBeLessThanOrEqual(foto.repsMax);
            return foto.repsMax;
          });
          topeFoto = Math.min(...topes);
          for (const i of conPlancha) {
            const f = fotoPlan[i];
            if (f !== undefined) Object.assign(f, { repsMin: Math.min(f.repsMin, topeFoto), repsMax: topeFoto });
          }
          revisar(topeFoto, [], t);
          // Lo que dijo el resumen sigue en la foto siguiente (salvo mientras no la hizo en su puesto, que usa el rango
          // de cada puesto).
          if (dijo !== null && !dijo.vieja && hizoPropia && diasEntre(dijo.dia, diaLogico(t)) < 14) {
            expect(topeFoto).toBe(dijo.segMax);
            cuenta.sigueAlResumen++;
          }
        }
        const sesion: Sesion = {
          id,
          tipo: "fuerza",
          diaLogico: diaLogico(t),
          inicio: t,
          fin: null,
          creadaEn: t,
          estado: "en curso",
          versionRutinaId: "v1",
          diaDeRutina: 0,
          fotoPlan,
          marcasHecho: [],
          chequeoZonas: [],
          cerradaSola: false,
          cargadaDespues: false,
          ...(descarga ? { descarga: true } : {}),
        };
        const enCurso: Serie[] = [];
        let reloj = t;
        const agregar = (pos: number, ejercicioId: string, numero: number, seg: number, dolor: number) => {
          reloj += entre(2, azar() < 0.15 ? 40 : 6) * MIN_MS;
          enCurso.push({
            id: `${id}:${pos}:${ejercicioId}:${numero}`,
            sesionId: id,
            ejercicioId,
            diaLogico: sesion.diaLogico,
            carga: 0,
            cargaIngresada: 0,
            unidad: "kg",
            reps: null,
            segundos: Math.max(1, Math.min(600, seg)),
            rir: null,
            calentamiento: false,
            dolor,
            punzante: false,
            zonaDolor: null,
            confirmadaEn: reloj,
          });
        };
        // El objetivo de la plancha que muestra la app en esta sesión (uno solo, el menor) y el guardado al elegirla.
        let mostrado: number | null = topeFoto;
        let guardado = null as { repsMin: number; repsMax: number } | null;
        let comoAlternativa = 0;
        const alternativas: number[] = [];
        const dolorPlancha = () => (azar() < 0.1 ? entre(1, 5) : 0);
        const cerca = (base: number) => base + (azar() < 0.7 ? entre(0, 3) : entre(-8, 2));
        const abierta = () => juntar(hist, { sesiones: [sesion], series: enCurso });
        puestos.forEach((p, pos) => {
          if (p.tipo === "plancha") {
            // A veces el puesto queda salteado (ninguna serie) o a medias.
            const r = azar();
            const hechas = r < 0.7 ? 3 : r < 0.85 ? 0 : entre(1, 4);
            if (hechas === 0) cuenta.salteadas++;
            for (let n = 1; n <= hechas; n++) agregar(pos, PLAN, n, cerca(mostrado ?? p.rango.repsMax), dolorPlancha());
            return;
          }
          if (azar() < 0.35) {
            for (let n = 1; n <= 3; n++) agregar(pos, p.ejercicioId, n, p.rango.repsMax, 0);
            return;
          }
          // Corte por dolor en la primera serie del otro ejercicio y la plancha como su alternativa (`fichaDe`).
          agregar(pos, p.ejercicioId, 1, p.rango.repsMin, entre(4, 7));
          if (p.ejercicioId === OTRO_CORE) cuenta.conCorteEnCurso++;
          reloj += azar() < 0.3 ? entre(30, 120) * MIN_MS : MIN_MS;
          alternativas.push(pos);
          comoAlternativa++;
          cuenta.alternativas++;
          if (comoAlternativa === 2) cuenta.dosAlternativas++;
          if (!vieja) {
            const sugerencia = sugerirCarga(plancha, abierta(), ctx(p.rango), reloj);
            const propio = rangoDeLaFoto("segundos", p.rango, sugerencia);
            revisar(propio.repsMax, enCurso, reloj, true);
            // La sesión en curso ya mostró un objetivo de la plancha: la alternativa no lo pasa (uno por ejercicio).
            if (mostrado !== null) expect(propio.repsMax).toBeLessThanOrEqual(mostrado);
            const enLaFoto = conPlancha.map((i) => fotoPlan[i]);
            const comun = objetivoComun(guardado, propio, ...enLaFoto);
            if (comun === null) throw new Error("sin objetivo");
            // Un solo objetivo por ejercicio en la sesión: el menor de todos los que se fijaron.
            expect(comun.repsMax).toBe(Math.min(propio.repsMax, guardado?.repsMax ?? 99, topeFoto ?? 99));
            guardado = comun;
            mostrado = comun.repsMax;
            // Se guarda con la sesión en el momento (`fijarObjetivoAlternativa`).
            sesion.objetivosAlternativa = [{ ejercicioId: PLAN, ...comun }];
          }
          // A veces se elige y no se hace ninguna serie.
          if (azar() < 0.2) {
            cuenta.alternativaSinSeries++;
            return;
          }
          for (let n = 1; n <= entre(2, 3); n++)
            agregar(pos, PLAN, n, cerca(mostrado ?? p.rango.repsMax), dolorPlancha());
        });
        // Retomar: lo que muestra la tarjeta de cada alternativa. Con objetivo guardado, ese; en una sesión vieja (sin
        // dato), su propio tope vigente con el historial que ya trae la sesión en curso (`conObjetivoPropio`).
        for (const pos of alternativas) {
          const p = puestos[pos];
          if (p === undefined) continue;
          if (!vieja) {
            expect(guardado?.repsMax).toBe(mostrado);
            continue;
          }
          if (conPlancha.length > 0) continue;
          const retomada = rangoDeLaFoto("segundos", p.rango, sugerirCarga(plancha, abierta(), ctx(p.rango), reloj));
          revisar(retomada.repsMax, enCurso, reloj);
          cuenta.retomadas++;
          if (enCurso.some((x) => x.ejercicioId === PLAN)) cuenta.viejasConAlternativa++;
        }
        // Terminar.
        const { objetivosAlternativa: _enCurso, ...sinObjetivo } = sesion;
        const terminadaSesion: Sesion = {
          ...sinObjetivo,
          estado: "completa",
          fin: reloj + MIN_MS,
          ...(vieja || guardado === null ? {} : { objetivosAlternativa: [{ ejercicioId: PLAN, ...guardado }] }),
        };
        hist = juntar(hist, { sesiones: [terminadaSesion], series: enCurso });
        // Exportar e importar el historial no cambia nada (el objetivo guardado viaja con la sesión).
        if (azar() < 0.1) {
          const copia = JSON.parse(JSON.stringify(hist)) as Hist;
          const r = puestos[0]?.rango ?? { repsMin: 30, repsMax: 45 };
          expect(sugerirCarga(plancha, copia, ctx(r), reloj + 2 * MIN_MS)).toEqual(
            sugerirCarga(plancha, hist, ctx(r), reloj + 2 * MIN_MS),
          );
          hist = copia;
          cuenta.exportadas++;
        }
        // El oráculo de la sesión que termina: su objetivo mostrado y si deja subir.
        const dePlancha = enCurso.filter((x) => x.ejercicioId === PLAN);
        const enOtroPuesto = dePlancha.some((x) => !conPlancha.includes(Number(x.id.split(":")[1])));
        if (dePlancha.some((x) => conPlancha.includes(Number(x.id.split(":")[1])))) hizoPropia = true;
        let objetivo: number | null;
        if (vieja) {
          const enLaFoto =
            conPlancha.length > 0 ? Math.min(...conPlancha.map((i) => fotoPlan[i]?.repsMax ?? 99)) : null;
          const hecho = enOtroPuesto ? Math.max(...dePlancha.map((x) => x.segundos ?? 0)) : null;
          const candidatos = [enLaFoto, hecho].filter((x): x is number => x !== null);
          objetivo = candidatos.length === 0 ? null : Math.min(...candidatos);
        } else objetivo = mostrado;
        if (objetivo === null) continue;
        const cumplio =
          !descarga &&
          conPlancha.length > 0 &&
          (vieja ? !enOtroPuesto : comoAlternativa === 0) &&
          conPlancha.every((i) => {
            const delPuesto = dePlancha.filter((x) => x.id.split(":")[1] === String(i));
            return delPuesto.length >= 3 && delPuesto.slice(0, 3).every((x) => (x.segundos ?? 0) >= (objetivo ?? 0));
          }) &&
          dePlancha.every((x) => x.dolor <= 3 && !x.punzante);
        // D149 (Mauro, "Mantener la subida"): una sesión de descarga mantiene la subida de la última normal (o de la
        // descarga anterior que ya la mantuvo) si tiene el mismo objetivo, la plancha solo en sus puestos, todas las series
        // planificadas hechas y dolor leve en todas: la cota sigue siendo ese objetivo + 5 s.
        const anterior = previa as { objetivo: number; cumplio: boolean } | null;
        const mantiene: boolean =
          descarga &&
          anterior?.cumplio === true &&
          anterior.objetivo === objetivo &&
          conPlancha.length > 0 &&
          (vieja ? !enOtroPuesto : comoAlternativa === 0) &&
          conPlancha.every((i) => dePlancha.filter((x) => x.id.split(":")[1] === String(i)).length >= 3) &&
          dePlancha.every((x) => x.dolor <= 3 && !x.punzante);
        if (mantiene) cuenta.mantieneTrasDescarga++;
        previa = { objetivo, cumplio: cumplio || mantiene };
        // El resumen al terminar: nunca pasa la cota, y el texto es lo que pasa.
        const resumen = sugerirCarga(
          plancha,
          hist,
          ctx(puestos[0]?.rango ?? { repsMin: 30, repsMax: 45 }),
          reloj + 2 * MIN_MS,
        );
        const segMax = resumen.segMax ?? 0;
        expect(segMax).toBeLessThanOrEqual(Math.min(60, objetivo + (previa.cumplio ? 5 : 0)));
        const cota = cotaSegundos(plancha, hist, ctx(puestos[0]?.rango ?? { repsMin: 30, repsMax: 45 }).rutina);
        expect(cota?.objetivo).toBe(objetivo);
        expect(cota?.tope).toBe(objetivo + (previa.cumplio ? 5 : 0));
        if (segMax === objetivo && !previa.cumplio) cuenta.acotadaPorCota++;
        const sube = /sube de (\d+) a (\d+) s/.exec(resumen.explicacion);
        if (sube !== null) {
          expect(Number(sube[1])).toBe(objetivo);
          expect(Number(sube[2])).toBe(segMax);
        }
        if (segMax > objetivo) {
          expect(sube).not.toBeNull();
          expect(previa.cumplio).toBe(true);
          if (!cumplio) cuenta.subeTrasDescarga++;
          expect(frenoAhora([])).toBe(false);
        }
        if (resumen.explicacion.startsWith("mismo tope") && !vieja) expect(segMax).toBe(objetivo);
        if (resumen.explicacion.startsWith("−")) {
          // Una bajada por días sin el ejercicio puede venir ya aplicada en la foto de una sesión donde no hizo series.
          expect(segMax).toBeLessThanOrEqual(objetivo);
          if (segMax < objetivo) cuenta.bajadas++;
        }
        dijo = { segMax, dia: sesion.diaLogico, vieja };
      }
    }
    // El oráculo no es trivial: cubre cada camino.
    expect(cuenta.subidas).toBeGreaterThan(100);
    expect(cuenta.subidasAlElegir).toBeGreaterThan(20);
    expect(cuenta.repetida).toBeGreaterThan(1000);
    expect(cuenta.alternativas).toBeGreaterThan(2500);
    expect(cuenta.dosAlternativas).toBeGreaterThan(400);
    expect(cuenta.conCorteEnCurso).toBeGreaterThan(1500);
    expect(cuenta.tras0400).toBeGreaterThan(150);
    expect(cuenta.sigueAlResumen).toBeGreaterThan(2000);
    expect(cuenta.bajadas).toBeGreaterThan(40);
    expect(cuenta.salteadas).toBeGreaterThan(300);
    expect(cuenta.alternativaSinSeries).toBeGreaterThan(400);
    expect(cuenta.viejas).toBeGreaterThan(400);
    expect(cuenta.viejasConAlternativa).toBeGreaterThan(50);
    expect(cuenta.retomadas).toBeGreaterThan(100);
    expect(cuenta.exportadas).toBeGreaterThan(300);
    expect(cuenta.acotadaPorCota).toBeGreaterThan(500);
    // D149: hay descargas que el oráculo deja mantener la subida. Desde la revisión crítica del PR #339 un corte del patrón
    // alrededor de la descarga también la hace perder y estas cadenas tienen cortes del core en muchas sesiones, así que
    // casi nunca sube después de una descarga: el camino que sube lo cubren TST-F6-166 y TST-F6-170. Lo que sube nunca
    // pasa lo que el oráculo permite.
    expect(cuenta.mantieneTrasDescarga).toBeGreaterThan(5);
    expect(cuenta.subeTrasDescarga).toBeLessThanOrEqual(cuenta.mantieneTrasDescarga);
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

const AL_LIMITE = [71, 84, 85, 89, 95, 133, 169, 179, 185, 186, 200, 214, 254];

describe("con reps o kg nada cambia (TST-F6-105)", () => {
  it("TST-F6-105 diferencial: 300 historiales al azar con reps o kg dan lo mismo que main antes de D142", () => {
    expect(CASOS_MAIN).toHaveLength(CANTIDAD_DIFERENCIAL);
    const distintos: number[] = [];
    for (let i = 0; i < CANTIDAD_DIFERENCIAL; i++) {
      const [antes, ahora] = [[...(CASOS_MAIN[i] ?? [])], casoDiferencial(i)];
      // D156 (TASK-F2-32): sin carga en kg, la bajada por dos malas sesiones dejó de hablar de un porcentaje y dice qué tope
      // baja. El resto del caso (regla, rango, variante) sigue igual a main, y el texto nuevo da los mismos números.
      if (antes[0] === null && antes[1] === "bajada-mala-sesion") {
        const [, , minimo, tope] = antes;
        antes[6] = String(antes[6]).replace(
          "−10 % porque",
          `el tope del rango baja de ${Number(tope) + 1} a ${tope} reps porque`,
        );
        if (minimo === tope) antes[6] = ahora[6] as string;
        expect(String(ahora[6])).not.toContain("%");
      }
      // D158: estas 13 bajaban porque una de las dos sesiones terminó con RIR 0 en el mínimo o arriba: ahora repiten el peso.
      if (AL_LIMITE.includes(i)) {
        expect([antes[1], ahora[1]]).toEqual(["bajada-mala-sesion", "misma-carga"]);
        if (antes[0] === null) expect(Number(ahora[3])).toBeGreaterThan(Number(antes[3]));
        else expect(Number(ahora[0])).toBeGreaterThan(Number(antes[0]));
        continue;
      }
      if (JSON.stringify(ahora) !== JSON.stringify(antes)) distintos.push(i);
    }
    expect(distintos).toEqual([]);
    // El diferencial no es trivial: cubre subidas, misma carga, rango, frenos, bajadas y descarga.
    const reglas = new Set(CASOS_MAIN.map((c) => c[1]));
    for (const regla of ["doble-progresion", "misma-carga", "sube-rango", "freno-dolor", "bajada-pausa", "descarga"]) {
      expect(reglas).toContain(regla);
    }
  });
});
