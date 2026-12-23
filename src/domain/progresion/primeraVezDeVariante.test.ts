// REQ-F6-14 · REQ-F6-15 · TST-F6-202 · TST-F6-203 · TST-F6-205 · TASK-D3-33 · DES-D3-03
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { vieneDe } from "../variantes";
import { sugerirCarga } from "./sugerirCarga";

const FLEXIONES = "EJ-029";
const PRESS = "EJ-026";
const T0 = new Date(2026, 9, 27, 18, 0).getTime();
const dia = (n: number) => T0 + n * 86_400_000;
type Def = { reps: number; rir?: number; dolor?: number };

// 0,6 × peso corporal (PAR-87): el 20 % de 80 kg son 9,6 kg, y hacia abajo al paso de las mancuernas, 8.
const press: EjercicioCarga = {
  id: PRESS,
  patron: "empuje",
  modo: "kg",
  paso: 200,
  cargaMinima: 200,
  cargaAltaPara: [],
  estandar: null,
  partida: 600,
};
const contexto = (p: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [PRESS]: "empuje", [FLEXIONES]: "empuje" },
  desbloqueos: [],
  experiencia: "principiante",
  sexo: "hombre",
  pesoCorporal: 80,
  marca1RM: null,
  rutina: { repsMin: 6, repsMax: 10, creadaEn: 0 },
  rutinaPropia: true,
  vieneDe: vieneDe(PRESS),
  ...p,
});
function hizo(defs: Def[], n = 0): { sesiones: Sesion[]; series: Serie[] } {
  const inicio = dia(n);
  const comun = { sesionId: `s${n}`, ejercicioId: FLEXIONES, diaLogico: diaLogico(inicio) };
  return {
    sesiones: [
      {
        id: `s${n}`,
        tipo: "fuerza",
        diaLogico: diaLogico(inicio),
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: "completa",
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: FLEXIONES, series: 3, repsMin: 6, repsMax: 10 }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      },
    ],
    series: defs.map((d, i) => ({
      ...comun,
      id: `s${n}:0:${FLEXIONES}:${i + 1}`,
      carga: 0,
      cargaIngresada: 0,
      unidad: "kg",
      reps: d.reps,
      segundos: null,
      rir: d.rir ?? 2,
      calentamiento: false,
      dolor: d.dolor ?? 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    })),
  };
}
const quince = (n = 3): Def[] => Array.from({ length: n }, () => ({ reps: 15 }));

describe("la primera vez con pesas de un principiante que ya completó la versión sin pesas (REQ-F6-14, D163)", () => {
  it("TST-F6-202 3 series de 15 flexiones: el press con mancuernas arranca en 8 kg, no en 2, y dice de dónde sale", () => {
    const s = sugerirCarga(press, hizo(quince()), contexto(), dia(3));
    expect(s.regla).toBe("primera-vez");
    expect(s.carga).toBe(800);
    expect(s.explicacion).toBe(
      "8 kg: primera vez en este ejercicio, sale de tu peso corporal (80 kg), porque ya hacés 15 repeticiones sin pesas. Ajustala para terminar todas las series con RIR 3 o más.",
    );
    // Menos que un intermedio, que arranca en el 30 %.
    expect(sugerirCarga(press, hizo(quince()), contexto({ experiencia: "intermedio" }), dia(3)).carga).toBe(1400);
    const mujer = contexto({ sexo: "mujer", pesoCorporal: 60 });
    expect(sugerirCarga(press, hizo(quince()), mujer, dia(3)).carga).toBe(400);
  });

  it("TST-F6-203 sin completar las 15, al límite, hace 28 días o con algo que frena, sigue en la carga mínima", () => {
    const minima = (defs: Def[], p: Partial<ContextoCarga> = {}, cuando = 3) =>
      expect(sugerirCarga(press, hizo(defs), contexto(p), dia(cuando)).carga).toBe(200);
    minima([]);
    minima([{ reps: 15 }, { reps: 15 }, { reps: 12 }]);
    minima(quince(2));
    minima([{ reps: 15 }, { reps: 15 }, { reps: 15, rir: 0 }]);
    minima([{ reps: 15 }, { reps: 15 }, { reps: 15, dolor: 5 }]);
    minima(quince(), {}, 28);
    minima(quince(), { modoPrudente: true });
    minima(quince(), { enDescarga: true });
    minima(quince(), { pesoCorporal: null });
    minima(quince(), { vieneDe: [] });
    const conZona = { ...press, cargaAltaPara: ["hombro"] };
    expect(sugerirCarga(conZona, hizo(quince()), contexto({ zonasDeclaradas: ["hombro"] }), dia(3)).carga).toBe(200);
  });

  it("TST-F6-203 solo cuentan los que se hacen por repeticiones, sin kg, y tienen a este de paso siguiente", () => {
    expect(vieneDe(PRESS)).toContain(FLEXIONES);
    for (const id of vieneDe("EJ-001")) expect(ejercicioPorId(id)?.paso).toBe("reps");
    expect(vieneDe("EJ-001")).not.toContain("EJ-003");
  });
});

describe("la explicación nombra lo que hiciste (REQ-F6-15)", () => {
  it("TST-F6-205 con 3 series de 15 en un rango de 6 a 10 dice 15, y con 10 dice 10", () => {
    const flexiones: EjercicioCarga = { ...press, id: FLEXIONES, modo: "reps", paso: 0, cargaMinima: 0, partida: null };
    const texto = (reps: number) =>
      sugerirCarga(flexiones, hizo([{ reps }, { reps }, { reps }]), contexto({ vieneDe: [] }), dia(3)).explicacion;
    expect(texto(15)).toContain("porque hiciste las 3 series de 15 reps con RIR 2");
    expect(texto(10)).toContain("porque hiciste las 3 series de 10 reps con RIR 2");
  });
});
