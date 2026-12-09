// REQ-F6-04 · REQ-F6-08 · REQ-F6-09 · REQ-F6-11 · REQ-F6-12 · TST-F6-022 · TST-F6-023 · TST-F6-024 · TST-F6-025 · TST-F6-026 · TST-F6-027 · TST-F6-032 · TST-F6-033 · TST-F6-045 · TASK-D3-06 · REQ-F1-17 · TST-F1-061 · TASK-F1-08 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TST-F2-047 · TASK-F2-14
import { describe, expect, it } from "vitest";
import { BIBLIOTECA as CATALOGO } from "../../catalogo/biblioteca";
import { alternativaPara, disponiblesPara } from "../disponible";
import { diaLogico } from "../tiempo";
import type { Aptitud, Confirmacion, ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";
import {
  cargaAltaPara,
  type EjercicioDeFicha,
  elegirAlternativa,
  esModoEstricto,
  marcarCargaAlta,
  modoPrudenteActivo,
  proponibles,
  ZONA_CODO_MUNECA_ANTERIOR,
  zonasDe,
  zonasDolorNoDeclaradas,
} from "./zonas";

const local = (a: number, m: number, d: number, h = 12, min = 0) => new Date(a, m - 1, d, h, min).getTime();
const AHORA = local(2026, 12, 2);
const DIA_MS = 86_400_000;
const ZONAS = ["lumbar", "cervical", "hombro", "codo-muneca", "cadera", "rodilla", "tobillo"] as const;

// Biblioteca mínima armada con las listas de PAR-43 (el catálogo real llega con F2): id, zonas de carga alta y alternativas.
// Patrón y músculos como los del catálogo real (TASK-F2-14: la alternativa siempre es del mismo patrón): peso muerto,
// buenos días y hip thrust son bisagra de cadera; las sentadillas, la prensa y la goblet, piernas.
const ficha = (
  id: string,
  cargaAltaPara: string[],
  alternativas: Record<string, string[]> = {},
  patron?: string,
  musculos?: string[],
): EjercicioDeFicha => ({
  id,
  cargaAltaPara,
  alternativas,
  ...(patron === undefined ? {} : { patron }),
  ...(musculos === undefined ? {} : { musculos }),
});
const BISAGRA = "bisagra de cadera";
const BIBLIOTECA: EjercicioDeFicha[] = [
  ficha("peso-muerto", ["lumbar"], { lumbar: ["hip-thrust", "prensa"] }, BISAGRA, ["glúteos", "isquiotibiales"]),
  ficha("buenos-dias", ["lumbar"], { lumbar: ["hip-thrust"] }, BISAGRA, ["glúteos", "isquiotibiales"]),
  ficha(
    "sentadilla-trasera",
    ["lumbar", "cervical"],
    { lumbar: ["goblet"], cervical: ["goblet", "prensa"] },
    "piernas",
    ["cuádriceps", "glúteos"],
  ),
  ficha("remo-barra", ["lumbar"], { lumbar: ["remo-apoyo"] }, "tirón", ["espalda", "bíceps"]),
  ficha("press-militar-barra", ["lumbar", "cervical", "hombro"], { lumbar: ["press-sentado"] }, "empuje", [
    "hombros",
    "tríceps",
  ]),
  ficha("sentadilla-profunda", ["cadera", "rodilla"], { cadera: ["prensa"] }, "piernas", ["cuádriceps", "glúteos"]),
  ficha("hip-thrust", [], {}, BISAGRA, ["glúteos", "isquiotibiales"]),
  ficha("prensa", [], {}, "piernas", ["cuádriceps", "glúteos"]),
  ficha("goblet", [], {}, "piernas", ["cuádriceps", "glúteos"]),
  ficha("remo-apoyo", [], {}, "tirón", ["espalda", "bíceps"]),
  ficha("press-sentado", [], {}, "empuje", ["hombros", "tríceps"]),
  ficha("cobra-activa", ["lumbar"], {}, "postura", ["lumbar"]),
];

describe("zonas declaradas (REQ-F6-08, PAR-38, PAR-43)", () => {
  it("TST-F6-022 con zona lumbar declarada, ninguna plantilla trae peso muerto, buenos días, sentadilla trasera, remo con barra ni press militar de pie", () => {
    const salida = proponibles(BIBLIOTECA, ["lumbar"], []).map((e) => e.id);
    for (const prohibido of [
      "peso-muerto",
      "buenos-dias",
      "sentadilla-trasera",
      "remo-barra",
      "press-militar-barra",
      "cobra-activa",
    ]) {
      expect(salida).not.toContain(prohibido);
    }
    expect(salida).toContain("hip-thrust");
    expect(salida).toContain("prensa");
  });

  it("TST-F6-022 para cada una de las 128 combinaciones de zonas, el filtro único da exactamente lo que dice la tabla de PAR-43", () => {
    // Oráculo escrito aparte, a mano desde PAR-43: qué ejercicios de esta biblioteca prohíbe cada zona.
    const PROHIBIDOS: Record<(typeof ZONAS)[number], string[]> = {
      lumbar: ["peso-muerto", "buenos-dias", "sentadilla-trasera", "remo-barra", "press-militar-barra", "cobra-activa"],
      cervical: ["sentadilla-trasera", "press-militar-barra"],
      hombro: ["press-militar-barra"],
      "codo-muneca": [],
      cadera: ["sentadilla-profunda"],
      rodilla: ["sentadilla-profunda"],
      tobillo: [],
    };
    const TODOS = BIBLIOTECA.map((e) => e.id);
    for (let mascara = 0; mascara < 128; mascara++) {
      const zonas = ZONAS.filter((_, i) => (mascara >> i) & 1);
      const bloqueados = mascara % 2 === 0 ? ["prensa"] : ["hip-thrust", "goblet"];
      const fuera = new Set([...zonas.flatMap((z) => PROHIBIDOS[z]), ...bloqueados]);
      const esperado = TODOS.filter((id) => !fuera.has(id));
      expect(proponibles(BIBLIOTECA, zonas, bloqueados).map((e) => e.id)).toEqual(esperado);
    }
  });

  it("TST-F6-022 sin zonas declaradas no se saca nada, salvo lo bloqueado", () => {
    expect(proponibles(BIBLIOTECA, [], [])).toHaveLength(BIBLIOTECA.length);
    expect(proponibles(BIBLIOTECA, [], ["peso-muerto"]).map((e) => e.id)).not.toContain("peso-muerto");
  });

  it("TST-F6-023 un peso muerto en una rutina propia con zona lumbar aparece marcado con la sugerencia de hip thrust y no se reemplaza solo", () => {
    const rutina = [BIBLIOTECA[0], BIBLIOTECA[6]].filter((e): e is EjercicioDeFicha => e !== undefined);
    const copia = structuredClone(rutina);
    const marcas = marcarCargaAlta(rutina, ["lumbar"], [], BIBLIOTECA, []);
    expect(marcas).toHaveLength(1);
    expect(marcas[0]).toMatchObject({
      ejercicioId: "peso-muerto",
      zonas: ["lumbar"],
      alternativa: "hip-thrust",
      pedirConfirmacion: true,
    });
    expect(rutina).toEqual(copia);
  });

  it("TST-F6-023 la alternativa sugerida no es de carga alta para ninguna zona declarada ni está bloqueada", () => {
    // Bloqueado el hip thrust, lo que queda de la ficha es la prensa, de otro patrón (TASK-F2-14), y el único otro de
    // bisagra de cadera es el buenos días, de carga alta lumbar: no hay sugerencia. Ni el bloqueado ni el de carga alta.
    const m = marcarCargaAlta([BIBLIOTECA[0] as EjercicioDeFicha], ["lumbar"], [], BIBLIOTECA, ["hip-thrust"]);
    expect(m[0]?.alternativa).toBeNull();
    // Sin el bloqueo ni la etiqueta del buenos días, el mismo armado sí sugiere: el null de arriba sale del filtro.
    const buenosDiasSinCarga = BIBLIOTECA.map((e) => (e.id === "buenos-dias" ? { ...e, cargaAltaPara: [] } : e));
    expect(
      marcarCargaAlta([BIBLIOTECA[0] as EjercicioDeFicha], ["lumbar"], [], buenosDiasSinCarga, ["hip-thrust"])[0]
        ?.alternativa,
    ).toBe("buenos-dias");
    const sin = marcarCargaAlta([BIBLIOTECA[0] as EjercicioDeFicha], ["lumbar"], [], BIBLIOTECA, [
      "hip-thrust",
      "prensa",
    ]);
    expect(sin[0]?.alternativa).toBeNull();
  });

  it("TST-F6-023 si ninguna alternativa de la ficha sirve, sugiere la primera del mismo patrón que pasa el filtro", () => {
    const conPatron: EjercicioDeFicha[] = [
      { ...ficha("peso-muerto", ["lumbar"], { lumbar: ["hip-thrust", "prensa"] }), patron: "bisagra" },
      { ...ficha("buenos-dias", ["lumbar"]), patron: "bisagra" },
      { ...ficha("curl-femoral", ["rodilla"]), patron: "bisagra" },
      { ...ficha("puente-gluteo", []), patron: "bisagra" },
      { ...ficha("extension-cadera", []), patron: "bisagra" },
      { ...ficha("hip-thrust", []), patron: "bisagra" },
      { ...ficha("prensa", []), patron: "empuje-pierna" },
    ];
    const pesoMuerto = conPatron[0] as EjercicioDeFicha;
    const marca = (zonas: string[], bloqueados: string[], biblioteca = conPatron) =>
      marcarCargaAlta([pesoMuerto], zonas, [], biblioteca, bloqueados)[0]?.alternativa;
    // Bloqueado el hip thrust, de la ficha solo queda la prensa, de otro patrón (TASK-F2-14): no se ofrece y se pasa a
    // la primera del mismo patrón de la biblioteca que pasa el filtro.
    expect(marca(["lumbar"], ["hip-thrust"])).toBe("curl-femoral");
    // Sin ninguna de la ficha: la primera del mismo patrón, en el orden de la biblioteca, que no sea de carga alta para
    // ninguna zona declarada ni esté bloqueada. Nunca el mismo ejercicio, ni otro de carga alta para la zona.
    expect(marca(["lumbar"], ["hip-thrust", "prensa"])).toBe("curl-femoral");
    expect(marca(["lumbar", "rodilla"], ["hip-thrust", "prensa"])).toBe("puente-gluteo");
    expect(marca(["lumbar", "rodilla"], ["hip-thrust", "prensa", "puente-gluteo"])).toBe("extension-cadera");
    // Lo que la persona no puede hacer no está en la lista que recibe: no se sugiere.
    const sinEquipo = conPatron.filter((e) => !["hip-thrust", "prensa", "curl-femoral"].includes(e.id));
    expect(marca(["lumbar"], [], sinEquipo)).toBe("puente-gluteo");
    // Si no queda ninguno del patrón, no hay sugerencia: no se inventa una de otro patrón.
    expect(
      marca(
        ["lumbar", "rodilla"],
        ["hip-thrust", "puente-gluteo", "extension-cadera"],
        [...conPatron.slice(0, 6), { ...ficha("remo-polea", []), patron: "traccion" }],
      ),
    ).toBeNull();
    // Un ejercicio propio llega sin patrón (D94): queda marcado sin sugerencia, como antes.
    const sinPatron: EjercicioDeFicha = { id: "mio", cargaAltaPara: ["lumbar"], alternativas: {} };
    expect(marcarCargaAlta([sinPatron], ["lumbar"], [], conPatron, [])[0]?.alternativa).toBeNull();
  });

  it("TST-F6-024 si la persona confirmó mantener el ejercicio no se le vuelve a pedir, y el modo estricto sigue", () => {
    const confirmacion: Confirmacion = {
      id: "c1",
      tipo: "mantener-carga-alta",
      ejercicioId: "peso-muerto",
      zona: "lumbar",
      fecha: AHORA - DIA_MS,
    };
    const marcas = marcarCargaAlta([BIBLIOTECA[0] as EjercicioDeFicha], ["lumbar"], [confirmacion], BIBLIOTECA, []);
    expect(marcas[0]?.pedirConfirmacion).toBe(false);
    expect(marcas[0]?.alternativa).toBe("hip-thrust");
    const e = ejercicioCarga({ id: "peso-muerto", cargaAltaPara: ["lumbar"] });
    expect(esModoEstricto(e, contexto({ zonasDeclaradas: ["lumbar"] }), AHORA)).toEqual({
      estricto: true,
      motivos: ["zona"],
    });
  });

  it("TST-F6-024 una confirmación de otro ejercicio no vale para este", () => {
    const otra: Confirmacion = {
      id: "c1",
      tipo: "mantener-carga-alta",
      ejercicioId: "buenos-dias",
      zona: "lumbar",
      fecha: AHORA,
    };
    expect(
      marcarCargaAlta([BIBLIOTECA[0] as EjercicioDeFicha], ["lumbar"], [otra], BIBLIOTECA, [])[0]?.pedirConfirmacion,
    ).toBe(true);
  });

  it("TST-F6-022 con varias zonas, un ejercicio que está en la lista de más de una se trata con la regla más estricta (basta una)", () => {
    const e = ejercicioCarga({ cargaAltaPara: ["lumbar", "cervical"] });
    expect(cargaAltaPara(e, ["cervical"])).toEqual(["cervical"]);
    expect(cargaAltaPara(e, ["cervical", "lumbar", "rodilla"]).sort()).toEqual(["cervical", "lumbar"]);
    expect(cargaAltaPara(e, ["hombro"])).toEqual([]);
    expect(esModoEstricto(e, contexto({ zonasDeclaradas: ["cervical"] }), AHORA).estricto).toBe(true);
    expect(esModoEstricto(e, contexto({ zonasDeclaradas: ["hombro"] }), AHORA).estricto).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------------------------
type Def = { kg: number; reps: number; rir?: number | null };
type Reg = { sesiones: Sesion[]; series: Serie[] };

function ejercicioCarga(parcial: Partial<EjercicioCarga> = {}): EjercicioCarga {
  return {
    id: "EJ-X",
    patron: "bisagra",
    modo: "kg",
    paso: 250,
    cargaMinima: 2000,
    cargaAltaPara: [],
    estandar: 3000,
    ...parcial,
  };
}
function contexto(parcial: Partial<ContextoCarga> = {}): ContextoCarga {
  return {
    zonasDeclaradas: [],
    modoPrudente: false,
    patrones: {},
    desbloqueos: [],
    experiencia: "intermedio",
    sexo: "hombre",
    pesoCorporal: 75,
    marca1RM: null,
    rutina: null,
    ...parcial,
  };
}
function registrar(id: string, inicio: number, ejercicioId: string, defs: Def[], max = 10): Reg {
  const sesion: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId, series: defs.length, repsMin: 6, repsMax: max }],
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
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesiones: [sesion], series };
}
const tres = (kg: number, rir: number, reps = 10): Def[] => [0, 1, 2].map(() => ({ kg, reps, rir }));
const previa = (id: string, ejercicioId: string, kg: number, rir: number, max = 10) =>
  registrar(id, local(2026, 11, 27, 18), ejercicioId, tres(kg, rir, max), max);
const kg = (c: number | null) => (c === null ? null : c / 100);

describe("progresión de ejercicios de carga alta mantenidos (REQ-F6-09, PAR-44)", () => {
  const lumbar = contexto({ zonasDeclaradas: ["lumbar"] });

  it("TST-F6-025 peso muerto mantenido con zona lumbar, 100 kg y paso de 2,5 kg: con todas las series al tope con RIR 3 sugiere 102,5 kg", () => {
    const e = ejercicioCarga({ id: "peso-muerto", cargaAltaPara: ["lumbar"] });
    const s = sugerirCarga(e, previa("p", "peso-muerto", 100, 3), lumbar, AHORA);
    expect(kg(s.carga)).toBe(102.5);
    expect(s.datos.estricto).toBe(true);
    expect(s.datos.rirExigido).toBe(3);
    expect(s.topeSesion).toBe(10250);
    expect(s.topeSemana).toBe(10500);
  });

  it("TST-F6-026 el mismo ejercicio con RIR 2 se queda en 100 kg", () => {
    const e = ejercicioCarga({ id: "peso-muerto", cargaAltaPara: ["lumbar"] });
    const s = sugerirCarga(e, previa("p", "peso-muerto", 100, 2), lumbar, AHORA);
    expect(kg(s.carga)).toBe(100);
    expect(s.regla).toBe("misma-carga");
    // Sin la zona declarada, el mismo historial sí sube (RIR 2 alcanza).
    expect(kg(sugerirCarga(e, previa("p", "peso-muerto", 100, 2), contexto(), AHORA).carga)).toBe(102.5);
  });

  it("TST-F6-027 sentadilla trasera mantenida con zona lumbar, 80 kg y paso de 2,5 kg (3,1 %): con RIR 3 queda en 80 kg y sube el tope de reps", () => {
    const e = ejercicioCarga({ id: "trasera", patron: "sentadilla", cargaAltaPara: ["lumbar"], estandar: 2500 });
    const s = sugerirCarga(e, previa("p", "trasera", 80, 3), lumbar, AHORA);
    expect(kg(s.carga)).toBe(80);
    expect(s.regla).toBe("sube-rango");
    expect(s.repsMax).toBe(12);
  });

  it("TST-F6-027 la zona de otro lado del cuerpo no vuelve estricto un ejercicio", () => {
    const e = ejercicioCarga({ id: "trasera", patron: "sentadilla", cargaAltaPara: ["lumbar"] });
    const s = sugerirCarga(e, previa("p", "trasera", 80, 2), contexto({ zonasDeclaradas: ["hombro"] }), AHORA);
    expect(s.datos.estricto).toBe(false);
    expect(kg(s.carga)).toBe(82.5);
  });
});

describe("modo prudente (REQ-F6-11, REQ-F1-03, PAR-47)", () => {
  const prudente = contexto({ modoPrudente: true });

  it("TST-F6-032 con modo prudente, press con mancuernas en 20 kg y paso de 2 kg, con RIR 3: sugiere 20 kg y sube el tope de reps", () => {
    const e = ejercicioCarga({ id: "press-man", patron: "empuje", paso: 200, estandar: null });
    const s = sugerirCarga(e, previa("p", "press-man", 20, 3), prudente, AHORA);
    expect(kg(s.carga)).toBe(20);
    expect(s.repsMax).toBe(12);
    expect(s.datos.estricto).toBe(true);
  });

  it("TST-F6-033 con modo prudente, prensa en 120 kg y paso de 2,5 kg (2,1 %): con RIR 2 queda en 120 kg; con RIR 3 sube a 122,5", () => {
    const e = ejercicioCarga({ id: "prensa", patron: "sentadilla", estandar: 5000 });
    expect(kg(sugerirCarga(e, previa("p", "prensa", 120, 2), prudente, AHORA).carga)).toBe(120);
    expect(kg(sugerirCarga(e, previa("p", "prensa", 120, 3), prudente, AHORA).carga)).toBe(122.5);
  });

  it("TST-F6-033 el modo prudente activado a mitad de semana, con referencia de 100 kg y base de 110: el tope semanal pasa a 105 kg", () => {
    const e = ejercicioCarga({ id: "prensa", patron: "sentadilla", estandar: 5000 });
    const h = {
      sesiones: [
        ...previa("p", "prensa", 100, 2).sesiones,
        ...registrar("hoy", local(2026, 11, 30, 9), "prensa", tres(110, 3)).sesiones,
      ],
      series: [
        ...previa("p", "prensa", 100, 2).series,
        ...registrar("hoy", local(2026, 11, 30, 9), "prensa", tres(110, 3)).series,
      ],
    };
    const s = sugerirCarga(e, h, prudente, AHORA);
    expect(kg(s.carga)).toBe(105);
    expect(s.regla).toBe("tope-semanal");
    expect(s.explicacion).toMatch(/5 %/);
    // Con el modo normal, esa misma historia llega a 110.
    expect(kg(sugerirCarga(e, h, contexto(), AHORA).carga)).toBe(110);
  });

  it("TST-F6-032 el modo prudente está activo si la última respuesta del cuestionario tiene algún sí y no hay visto bueno médico", () => {
    const apt = (id: string, fecha: number, respuestas: boolean[], vistoBuenoMedico = false): Aptitud => ({
      id,
      fecha,
      respuestas,
      vistoBuenoMedico,
    });
    const no = Array.from({ length: 7 }, () => false);
    const unSi = [...no.slice(0, 3), true, ...no.slice(4)];
    expect(modoPrudenteActivo([])).toBe(false);
    expect(modoPrudenteActivo([apt("a", 1, unSi)])).toBe(true);
    expect(modoPrudenteActivo([apt("a", 1, unSi, true)])).toBe(false);
    expect(modoPrudenteActivo([apt("a", 1, no)])).toBe(false);
    // Vale la última respuesta, sin importar el orden en que vengan.
    expect(modoPrudenteActivo([apt("b", 2, no), apt("a", 1, unSi)])).toBe(false);
    expect(modoPrudenteActivo([apt("a", 1, no), apt("b", 2, unSi)])).toBe(true);
  });
});

describe("estricto 14 días después de un desbloqueo (REQ-F6-05, D12)", () => {
  it("TST-F6-045 menos de 14 días desde un desbloqueo es estricto; a los 14 vuelven los topes normales", () => {
    const e = ejercicioCarga({ id: "peso-muerto" });
    const con = (dias: number) =>
      esModoEstricto(
        e,
        contexto({ desbloqueos: [{ ejercicioId: "peso-muerto", fecha: AHORA - dias * DIA_MS }] }),
        AHORA,
      );
    expect(con(0)).toEqual({ estricto: true, motivos: ["desbloqueo"] });
    expect(con(13).estricto).toBe(true);
    expect(con(14).estricto).toBe(false);
    expect(esModoEstricto(e, contexto({ desbloqueos: [{ ejercicioId: "otro", fecha: AHORA }] }), AHORA).estricto).toBe(
      false,
    );
  });

  it("TST-F6-045 el desbloqueado usa topes de 2,5 % y 5 % con RIR 3 para subir durante los 14 días", () => {
    const e = ejercicioCarga({ id: "peso-muerto", paso: 250 });
    const hace5 = AHORA - 5 * DIA_MS;
    const ctx = contexto({ desbloqueos: [{ ejercicioId: "peso-muerto", fecha: hace5 - DIA_MS }] });
    const h = registrar("d", hace5, "peso-muerto", tres(70, 2));
    expect(kg(sugerirCarga(e, h, ctx, AHORA).carga)).toBe(70); // RIR 2 no alcanza en modo estricto
    expect(kg(sugerirCarga(e, registrar("d", hace5, "peso-muerto", tres(70, 3)), ctx, AHORA).carga)).toBe(70); // 72,5 es 3,6 % > 2,5 %
    expect(kg(sugerirCarga(e, registrar("d", hace5, "peso-muerto", tres(100, 3)), ctx, AHORA).carga)).toBe(102.5);
  });

  it("TST-F6-045 los motivos se acumulan y se devuelven en un orden fijo", () => {
    const e = ejercicioCarga({ id: "peso-muerto", cargaAltaPara: ["lumbar"] });
    const c = contexto({
      zonasDeclaradas: ["lumbar"],
      modoPrudente: true,
      desbloqueos: [{ ejercicioId: "peso-muerto", fecha: AHORA }],
    });
    expect(esModoEstricto(e, c, AHORA)).toEqual({ estricto: true, motivos: ["zona", "prudente", "desbloqueo"] });
  });
});

describe("dolor en una zona no declarada: estricto 14 días (D38, REQ-F6-04)", () => {
  const dolorEn = (zona: string | null, dolor: number, confirmadaEn: number, punzante = false): Serie => ({
    ...(registrar("d", confirmadaEn, "sentadilla", tres(60, 2)).series[0] as Serie),
    dolor,
    punzante,
    zonaDolor: zona,
    confirmadaEn,
  });

  it("TST-F6-004 solo cuentan las series que cortaron, con una zona real que la persona no declaró", () => {
    const t0 = local(2026, 12, 1, 10);
    const r = (series: Serie[], declaradas: string[]) => zonasDolorNoDeclaradas(series, declaradas);
    expect(r([dolorEn("rodilla", 8, t0)], [])).toEqual([{ zona: "rodilla", fecha: t0 }]);
    expect(r([dolorEn("rodilla", 4, t0)], [])).toHaveLength(1);
    expect(r([dolorEn("rodilla", 0, t0, true)], [])).toHaveLength(1);
    expect(r([dolorEn("rodilla", 3, t0)], [])).toEqual([]);
    expect(r([dolorEn("rodilla", 8, t0)], ["rodilla"])).toEqual([]);
    expect(r([dolorEn(null, 8, t0)], [])).toEqual([]);
    expect(r([dolorEn("otra", 8, t0)], [])).toEqual([]);
  });

  it("TST-F6-004 de una misma zona queda la fecha de la serie más reciente", () => {
    const t0 = local(2026, 12, 1, 10);
    const lista = zonasDolorNoDeclaradas([dolorEn("rodilla", 5, t0), dolorEn("rodilla", 6, t0 + DIA_MS)], []);
    expect(lista).toEqual([{ zona: "rodilla", fecha: t0 + DIA_MS }]);
  });

  it("TST-F6-004 rodilla sin declarar con dolor 8: al día siguiente un ejercicio de carga alta para rodilla va en estricto, el día 14 también y el 15 vuelve a los topes normales", () => {
    const serieDolor = dolorEn("rodilla", 8, local(2026, 12, 1, 10));
    const zonasDolor = zonasDolorNoDeclaradas([serieDolor], []);
    const prensa = ejercicioCarga({ id: "prensa", cargaAltaPara: ["rodilla"] });
    const otra = ejercicioCarga({ id: "remo", cargaAltaPara: ["lumbar"] });
    const el = (dias: number, e: EjercicioCarga) =>
      esModoEstricto(e, contexto({ zonasDolor }), local(2026, 12, 1 + dias, 12));
    expect(el(1, prensa)).toEqual({ estricto: true, motivos: ["dolor-zona"] });
    expect(el(14, prensa).estricto).toBe(true);
    expect(el(15, prensa).estricto).toBe(false);
    expect(el(1, otra).estricto).toBe(false);
    // Sin la zona en el contexto no pasa nada.
    expect(esModoEstricto(prensa, contexto(), local(2026, 12, 2, 12)).estricto).toBe(false);
  });

  it("TST-F6-004 con la zona ya declarada el motivo es la zona, una sola vez", () => {
    const e = ejercicioCarga({ id: "prensa", cargaAltaPara: ["rodilla"] });
    const r = esModoEstricto(
      e,
      contexto({ zonasDeclaradas: ["rodilla"], zonasDolor: [{ zona: "rodilla", fecha: AHORA }] }),
      AHORA,
    );
    expect(r.motivos).toEqual(["zona"]);
  });

  it("TST-F6-004 la carga sugerida de ese ejercicio usa los topes estrictos (RIR 3 para subir) durante los 14 días", () => {
    const e = ejercicioCarga({ id: "prensa", cargaAltaPara: ["rodilla"], paso: 250 });
    const hace5 = AHORA - 5 * DIA_MS;
    const h = registrar("d", hace5, "prensa", tres(70, 2));
    const zonasDolor = [{ zona: "rodilla", fecha: hace5 }];
    expect(kg(sugerirCarga(e, h, contexto(), AHORA).carga)).toBe(72.5); // normal: RIR 2 alcanza
    const estricto = sugerirCarga(e, h, contexto({ zonasDolor }), AHORA);
    expect(estricto.datos.estricto).toBe(true);
    expect(kg(estricto.carga)).toBe(70); // estricto: RIR 2 no alcanza
  });
});

describe("codo y muñeca separadas: el valor anterior en los hechos (REQ-F1-17, DES-F1-06)", () => {
  const dolorEn = (zona: string | null, dolor: number, confirmadaEn: number): Serie => ({
    ...(registrar("d", confirmadaEn, "sentadilla", tres(60, 2)).series[0] as Serie),
    dolor,
    punzante: false,
    zonaDolor: zona,
    confirmadaEn,
  });

  it("TST-F1-061 zonasDe convierte la zona combinada anterior en codo y muñeca, y deja igual cualquier otra", () => {
    expect(ZONA_CODO_MUNECA_ANTERIOR).toBe("codo y muñeca");
    expect(zonasDe(ZONA_CODO_MUNECA_ANTERIOR)).toEqual(["codo", "muñeca"]);
    for (const z of ["codo", "muñeca", "lumbar", "rodilla", "otra"]) expect(zonasDe(z)).toEqual([z]);
  });

  it("TST-F1-061 dolor de 5 en 'codo y muñeca' hace 3 días sin esas zonas declaradas: un ejercicio de carga alta para el codo va en estricto y uno para la muñeca también", () => {
    const hace3 = AHORA - 3 * DIA_MS;
    const zonasDolor = zonasDolorNoDeclaradas([dolorEn(ZONA_CODO_MUNECA_ANTERIOR, 5, hace3)], ["lumbar"]);
    expect(zonasDolor).toEqual([
      { zona: "codo", fecha: hace3 },
      { zona: "muñeca", fecha: hace3 },
    ]);
    const paraCodo = ejercicioCarga({ id: "frances", cargaAltaPara: ["codo"] });
    const paraMuneca = ejercicioCarga({ id: "curl-muneca", cargaAltaPara: ["muñeca"] });
    const otro = ejercicioCarga({ id: "prensa", cargaAltaPara: ["rodilla"] });
    expect(esModoEstricto(paraCodo, contexto({ zonasDolor }), AHORA)).toEqual({
      estricto: true,
      motivos: ["dolor-zona"],
    });
    expect(esModoEstricto(paraMuneca, contexto({ zonasDolor }), AHORA)).toEqual({
      estricto: true,
      motivos: ["dolor-zona"],
    });
    expect(esModoEstricto(otro, contexto({ zonasDolor }), AHORA).estricto).toBe(false);
  });

  it("TST-F1-061 el dolor viejo cuenta para cada zona solo si no está declarada, y sin corte (3 de 10) no cuenta", () => {
    const hace3 = AHORA - 3 * DIA_MS;
    const viejo = dolorEn(ZONA_CODO_MUNECA_ANTERIOR, 5, hace3);
    expect(zonasDolorNoDeclaradas([viejo], ["codo"])).toEqual([{ zona: "muñeca", fecha: hace3 }]);
    expect(zonasDolorNoDeclaradas([viejo], ["muñeca"])).toEqual([{ zona: "codo", fecha: hace3 }]);
    expect(zonasDolorNoDeclaradas([viejo], ["codo", "muñeca"])).toEqual([]);
    expect(zonasDolorNoDeclaradas([dolorEn(ZONA_CODO_MUNECA_ANTERIOR, 3, hace3)], [])).toEqual([]);
    // Con un dolor nuevo en el codo más reciente, queda la fecha más reciente y sin repetir la zona.
    const nuevo = dolorEn("codo", 6, hace3 + DIA_MS);
    expect(zonasDolorNoDeclaradas([viejo, nuevo], [])).toEqual([
      { zona: "codo", fecha: hace3 + DIA_MS },
      { zona: "muñeca", fecha: hace3 },
    ]);
  });
  it("TST-F1-061 la alternativa a un corte guardado con 'codo y muñeca' no carga el codo ni la muñeca y empieza por la lista de esa zona", () => {
    const gimnasio = { lugar: "gimnasio", equipo: [] as string[] };
    for (const e of CATALOGO.filter((x) => x.tipo === "fuerza")) {
      const alt = alternativaPara(e, [], gimnasio, [], ZONA_CODO_MUNECA_ANTERIOR);
      expect(alt?.cargaAltaPara ?? [], e.id).not.toContain("codo");
      expect(alt?.cargaAltaPara ?? [], e.id).not.toContain("muñeca");
      // Lo mismo que con un dolor en el codo y la muñeca declarados a la vez.
      expect(alt?.id, e.id).toBe(alternativaPara(e, ["codo", "muñeca"], gimnasio, [], "codo")?.id);
    }
  });
});

describe("elegirAlternativa (DES-F2-02, DES-D3-05, TASK-F2-14)", () => {
  type F = EjercicioDeFicha & { musculos?: string[] };
  const f = (
    id: string,
    patron: string,
    musculos: string[],
    cargaAlta: string[] = [],
    alts: Record<string, string[]> = {},
  ): F => ({
    id,
    patron,
    musculos,
    cargaAltaPara: cargaAlta,
    alternativas: alts,
  });
  const frontal = f("frontal", "piernas", ["cuádriceps", "glúteos"], ["codo", "rodilla"], {
    codo: ["triceps", "femoral", "goblet"],
    rodilla: ["prensa", "goblet"],
  });
  const candidatos: F[] = [
    f("triceps", "empuje", ["tríceps"]),
    f("puente", "piernas", ["glúteos"]),
    f("femoral", "piernas", ["isquios"]),
    f("goblet", "piernas", ["cuádriceps"]),
    f("prensa", "piernas", ["cuádriceps", "glúteos"]),
    f("extension", "piernas", ["cuádriceps"]),
  ];
  const elegir = (dolor: string[], evitar: string[], lista: readonly F[] = candidatos) =>
    elegirAlternativa(frontal, { dolor, evitar }, lista)?.id ?? null;

  it("TST-F2-044 solo mira las listas de las zonas a evitar, y entre ellas, la primera del mismo patrón y músculo principal", () => {
    // Rodilla: su lista, la primera que trabaja el cuádriceps.
    expect(elegir([], ["rodilla"])).toBe("prensa");
    // Codo: el tríceps es de otro patrón y el femoral no trabaja el cuádriceps: gana la goblet, aunque esté más abajo.
    expect(elegir([], ["codo"])).toBe("goblet");
    // Codo y rodilla: primero la lista del codo (orden de cargaAltaPara), aunque se declaren al revés.
    expect(elegir([], ["rodilla", "codo"])).toBe("goblet");
    // El dolor en la rodilla va antes que la lista del codo.
    expect(elegir(["rodilla"], ["codo", "rodilla"])).toBe("prensa");
  });

  it("TST-F2-044 si ninguna de las listas comparte el músculo principal, la primera de las listas del mismo patrón; después la biblioteca", () => {
    const sinCuadriceps = candidatos.filter((c) => !c.musculos?.includes("cuádriceps"));
    // Lista del codo: tríceps (otro patrón) y femoral (piernas): femoral.
    expect(elegir([], ["codo"], sinCuadriceps)).toBe("femoral");
    // Sin nada de las listas: primero el mismo músculo en el orden de la biblioteca (extension), si no la primera de piernas.
    const fuera = candidatos.filter((c) => !["femoral", "goblet", "prensa"].includes(c.id));
    expect(elegir([], ["codo"], fuera)).toBe("extension");
    expect(
      elegir(
        [],
        ["codo"],
        fuera.filter((c) => c.id !== "extension"),
      ),
    ).toBe("puente");
    // Sin zonas a evitar ninguna lista se mira: paso de la biblioteca.
    expect(elegir([], [])).toBe("goblet");
  });

  it("TST-F2-045 sin candidata del mismo patrón devuelve null, nunca otro patrón; sin patrón, null", () => {
    expect(elegir([], ["codo"], [f("triceps", "empuje", ["tríceps"]), frontal])).toBeNull();
    const propio: EjercicioDeFicha = { id: "mio", cargaAltaPara: ["codo"], alternativas: { codo: ["goblet"] } };
    expect(elegirAlternativa(propio, { dolor: [], evitar: ["codo"] }, candidatos)).toBeNull();
    // Sin músculos se saltean los pasos del músculo principal.
    const sinMusculos: EjercicioDeFicha = { ...frontal, musculos: [] } as F;
    expect(elegirAlternativa(sinMusculos, { dolor: [], evitar: ["codo"] }, candidatos)?.id).toBe("femoral");
  });

  it("TST-F2-046 nunca devuelve el mismo ejercicio ni otro patrón, para toda combinación de zonas", () => {
    const lista = [frontal, ...candidatos];
    for (const dolor of [[], ["codo"], ["rodilla"]]) {
      for (const evitar of [[], ["codo"], ["rodilla"], ["codo", "rodilla"]]) {
        const alt = elegirAlternativa(frontal, { dolor, evitar }, lista);
        expect(alt?.id).not.toBe("frontal");
        expect(alt?.patron).toBe("piernas");
      }
    }
  });

  it("TST-F2-044 marcarCargaAlta: una rutina con la sentadilla frontal y el codo declarado sugiere piernas, no la extensión de tríceps", () => {
    const gimnasio = { lugar: "gimnasio", equipo: [] as string[] };
    const frontalReal = CATALOGO.find((e) => e.id === "EJ-002");
    expect(frontalReal?.alternativas.codo?.[0]).toBe("EJ-056");
    const rutina = frontalReal === undefined ? [] : [frontalReal];
    const [marca] = marcarCargaAlta(rutina, ["codo"], [], disponiblesPara(CATALOGO, gimnasio), []);
    expect(marca?.alternativa).toBe("EJ-003");
    expect(CATALOGO.find((e) => e.id === marca?.alternativa)?.patron).toBe("piernas");
    // La misma elección que alternativaPara.
    expect(marca?.alternativa).toBe(
      frontalReal === undefined ? null : alternativaPara(frontalReal, ["codo"], gimnasio, [])?.id,
    );
    // Con codo y rodilla, el campo `zonas` sigue en orden alfabético, y la elección mira primero la lista del codo.
    const [dos] = marcarCargaAlta(rutina, ["rodilla", "codo"], [], disponiblesPara(CATALOGO, gimnasio), []);
    expect(dos?.zonas).toEqual(["codo", "rodilla"]);
    expect(dos?.alternativa).toBe("EJ-003");
    // Rodilla sola: la prensa, como alternativaPara.
    expect(marcarCargaAlta(rutina, ["rodilla"], [], disponiblesPara(CATALOGO, gimnasio), [])[0]?.alternativa).toBe(
      "EJ-006",
    );
  });

  it("TST-F2-047 marcarCargaAlta con el ejercicio pausado: la sugerencia no carga ninguna otra zona del pausado", () => {
    const pausado = f("pausado", "piernas", ["cuádriceps"], ["rodilla", "cadera"], {
      rodilla: ["carga-cadera", "libre"],
    });
    const lista = [
      pausado,
      f("carga-cadera", "piernas", ["cuádriceps"], ["cadera"]),
      f("libre", "piernas", ["cuádriceps"]),
    ];
    // Sin pausar, solo se evita la rodilla declarada: gana la primera de su lista.
    expect(marcarCargaAlta([pausado], ["rodilla"], [], lista, [])[0]?.alternativa).toBe("carga-cadera");
    // Pausado: se evitan todas las zonas que carga (como alternativaPara); el campo `zonas` sigue siendo el declarado.
    const [marca] = marcarCargaAlta([pausado], ["rodilla"], [], lista, ["pausado"]);
    expect(marca?.zonas).toEqual(["rodilla"]);
    expect(marca?.alternativa).toBe("libre");
  });

  it("TST-F2-047 invariante en el catálogo: con el ejercicio pausado, la sugerencia es del mismo patrón y no comparte ninguna zona de carga alta", () => {
    const gimnasio = { lugar: "gimnasio", equipo: [] as string[] };
    const disponibles = disponiblesPara(CATALOGO, gimnasio);
    let vistas = 0;
    for (const e of CATALOGO.filter((x) => x.tipo === "fuerza" && x.cargaAltaPara.length > 0)) {
      for (const zona of e.cargaAltaPara) {
        const [marca] = marcarCargaAlta([e], [zona], [], disponibles, [e.id]);
        expect(marca?.zonas).toEqual([zona]);
        if (marca?.alternativa === null || marca?.alternativa === undefined) continue;
        vistas++;
        const alt = CATALOGO.find((x) => x.id === marca.alternativa);
        expect(alt?.patron).toBe(e.patron);
        expect(alt?.cargaAltaPara.filter((z) => e.cargaAltaPara.includes(z))).toEqual([]);
        // La misma elección que alternativaPara con el ejercicio pausado.
        expect(marca.alternativa).toBe(alternativaPara(e, [zona], gimnasio, [e.id])?.id);
      }
    }
    expect(vistas).toBeGreaterThan(0);
  });
});
