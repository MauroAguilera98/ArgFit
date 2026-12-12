// REQ-F5-27 · TST-F5-117 · TST-F5-118 · TST-F5-119 · TASK-F5-25
// Ejercicios a un lado (D140): con reps distintas en cada lado, la serie cuenta el lado peor (el de menos reps) para la
// subida de carga, el 1RM estimado y todo lo que lee `reps`. Las series de antes, sin lados, dan los mismos números.
import { describe, expect, it } from "vitest";
import { type Periodo, seriesPorGrupo, seriesPorZona, unoRmEstimado } from "../evolucion";
import { mejorUnoRm } from "../marcaNueva";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, RepsPorLado, Serie, Sesion } from "../tipos";
import { ladoPeor, motivosInvalidos } from "../validacion";
import { xpTotal } from "../xp";
import { sugerirCarga } from "./sugerirCarga";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime();
/** Miércoles 2/12/2026; la sesión previa fue el viernes 27/11. */
const AHORA = local(2026, 12, 2);
const PREVIA = local(2026, 11, 27, 18);
const PRENSA = "EJ-229"; // Prensa de piernas a una pierna

const ejercicio: EjercicioCarga = {
  id: PRENSA,
  patron: "piernas",
  modo: "kg",
  paso: 250,
  cargaMinima: 250,
  cargaAltaPara: [],
  estandar: null,
};
const contexto: ContextoCarga = {
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [PRENSA]: "piernas" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
};

/** Una serie como la guarda la sesión: con lados, `reps` es el lado peor; sin lados, las reps tal cual. */
type Def = { kg: number; reps?: number; lados?: RepsPorLado; rir?: number };
function serie(sesionId: string, i: number, d: Def): Serie {
  const reps = d.lados === undefined ? (d.reps ?? 10) : ladoPeor(d.lados);
  return {
    id: `${sesionId}:0:${PRENSA}:${i + 1}`,
    sesionId,
    ejercicioId: PRENSA,
    diaLogico: diaLogico(PREVIA),
    carga: Math.round(d.kg * 100),
    cargaIngresada: d.kg,
    unidad: "kg",
    reps,
    segundos: null,
    rir: d.rir ?? 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: PREVIA + (i + 1) * 60_000,
    ...(d.lados === undefined ? {} : { porLado: d.lados }),
  };
}
function previa(defs: Def[], id = "previa"): { sesiones: Sesion[]; series: Serie[] } {
  const sesion: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(PREVIA),
    inicio: PREVIA,
    fin: PREVIA + 3_600_000,
    creadaEn: PREVIA,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: PRENSA, series: defs.length, repsMin: 8, repsMax: 12 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  return { sesiones: [sesion], series: defs.map((d, i) => serie(id, i, d)) };
}
const sugerir = (defs: Def[]) => sugerirCarga(ejercicio, previa(defs), contexto, AHORA);

describe("subida de carga con reps por lado (REQ-F5-27, PAR-30)", () => {
  it("TST-F5-117 con 12 de un lado y 11 del otro en una serie, la carga no sube: cuenta el lado peor", () => {
    const s = sugerir([
      { kg: 100, lados: { izq: 12, der: 12 } },
      { kg: 100, lados: { izq: 12, der: 12 } },
      { kg: 100, lados: { izq: 12, der: 11 } },
    ]);
    expect(s.carga).toBe(10000);
    expect(s.regla).not.toBe("doble-progresion");
  });

  it("TST-F5-117 con los dos lados en 12 en todas las series, sube igual que sin anotar los lados", () => {
    const conLados = sugerir([0, 1, 2].map(() => ({ kg: 100, lados: { izq: 12, der: 12 } })));
    const sinLados = sugerir([0, 1, 2].map(() => ({ kg: 100, reps: 12 })));
    expect(conLados.carga).toBe(10250);
    expect(conLados.regla).toBe("doble-progresion");
    expect(conLados).toEqual(sinLados);
  });

  it("TST-F5-117 el lado peor da lo mismo que anotar sus reps sin lados, sea el izquierdo o el derecho", () => {
    for (const lados of [
      { izq: 12, der: 9 },
      { izq: 9, der: 12 },
    ]) {
      const conLados = sugerir([0, 1, 2].map(() => ({ kg: 100, lados })));
      expect(conLados).toEqual(sugerir([0, 1, 2].map(() => ({ kg: 100, reps: 9 }))));
    }
  });
});

describe("1RM estimado con reps por lado (REQ-F5-27, PAR-24)", () => {
  it("TST-F5-118 20 kg con 10 de un lado y 8 del otro, RIR 0: el 1RM es el de 8 reps (25,33 kg), no el de 10", () => {
    const s = serie("s1", 0, { kg: 20, lados: { izq: 10, der: 8 }, rir: 0 });
    expect(s.reps).toBe(8);
    expect(unoRmEstimado(s, "kg")).toBe(2533);
    expect(mejorUnoRm([s], PRENSA)).toBe(2533);
    // Con las 10 del lado mejor habría dado 26,66 kg.
    expect(unoRmEstimado({ ...s, reps: 10 }, "kg")).toBe(2666);
  });
});

describe("las series de antes no cambian (REQ-F5-27)", () => {
  it("TST-F5-119 una serie sin lados es válida y da los mismos números que antes; los lados solo valen si coinciden", () => {
    const vieja = serie("s1", 0, { kg: 20, reps: 10, rir: 0 });
    expect("porLado" in vieja).toBe(false);
    expect(motivosInvalidos(vieja, "kg")).toEqual([]);
    expect(unoRmEstimado(vieja, "kg")).toBe(2666);
    expect(motivosInvalidos({ ...vieja, reps: 10, porLado: { izq: 10, der: 8 } }, "kg")).toEqual(["porLado"]);
    expect(motivosInvalidos({ ...vieja, reps: 8, porLado: { izq: 10, der: 8 } }, "kg")).toEqual([]);
  });

  it("TST-F5-119 una serie con lados que no coinciden queda marcada para revisión y no cuenta para subir", () => {
    const h = previa([0, 1, 2].map(() => ({ kg: 100, reps: 12 })));
    const rota = h.series.map((s, i) => (i === 2 ? { ...s, porLado: { izq: 12, der: 9 } } : s));
    const s = sugerirCarga(ejercicio, { ...h, series: rota }, contexto, AHORA);
    expect(s.carga).toBe(10000);
    expect(s.datos.marcadasParaRevision).toEqual([rota[2]?.id]);
    // La misma sesión sin esa marca rota sí sube: lo que frena es la serie que no coincide.
    expect(sugerirCarga(ejercicio, h, contexto, AHORA).carga).toBe(10250);
  });

  it("TST-F5-119 el volumen (series por grupo y por zona) y la XP dan lo mismo con y sin las reps de cada lado", () => {
    const defs: Def[] = [
      { kg: 100, reps: 10 },
      { kg: 100, reps: 9 },
      { kg: 100, reps: 8, rir: 0 },
    ];
    const viejas = previa(defs);
    // Las mismas series, ahora con cada lado anotado: el lado peor es el de sus reps y el otro hace 2 más.
    const conLados = previa(defs.map((d) => ({ ...d, lados: { izq: (d.reps ?? 10) + 2, der: d.reps ?? 10 } })));
    expect(conLados.series.map((s) => s.reps)).toEqual(viejas.series.map((s) => s.reps));
    expect(conLados.series.every((s) => s.porLado !== undefined && motivosInvalidos(s, "kg").length === 0)).toBe(true);
    const dia = diaLogico(PREVIA);
    const semana: Periodo = { id: "semana", desde: dia, hasta: dia };
    const grupos = seriesPorGrupo(viejas.series, semana);
    expect(grupos.length).toBeGreaterThan(0);
    expect(seriesPorGrupo(conLados.series, semana)).toEqual(grupos);
    const zonas = seriesPorZona(viejas.series, semana);
    expect(zonas.length).toBeGreaterThan(0);
    expect(seriesPorZona(conLados.series, semana)).toEqual(zonas);
    const xp = (h: { sesiones: Sesion[]; series: Serie[] }) =>
      xpTotal({ ...h, misiones: [], planes: [], pausas: [], maxAhora: 0 }, AHORA);
    const xpViejas = xp(viejas);
    expect(xpViejas.xp).toBeGreaterThan(0);
    expect(xp(conLados)).toEqual(xpViejas);
  });
});
