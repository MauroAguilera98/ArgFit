// REQ-F4-03 · REQ-F4-07 · TST-F4-005 · TST-F4-006 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-022 · TASK-F4-03
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { type DiaRutina, reemplazarEjercicio, sacarEjercicio, validarRutinaPropia } from "../domain/rutinaPropia";
import { diaLogico } from "../domain/tiempo";
import type { ContextoCarga, EjercicioDeRutina, Serie, Sesion } from "../domain/tipos";
import { ejercicioCarga } from "./ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { guardarRutina, leerRutinaVigente } from "./rutinas";

const ej = (ejercicioId: string, parcial: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...parcial,
});
const dia = (nombre: string, ids: string[]): DiaRutina => ({ nombre, ejercicios: ids.map((id) => ej(id)) });
const CINCO_A = ["EJ-001", "EJ-025", "EJ-039", "EJ-015", "EJ-060"];
const CINCO_B = ["EJ-006", "EJ-026", "EJ-042", "EJ-018", "EJ-062"];

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

describe("guardado de la rutina propia (REQ-F4-03)", () => {
  it("TST-F4-005 una rutina de 2 días con 5 ejercicios de 3 series de 8 a 12 queda guardada y es el plan activo", async () => {
    const dias = [dia("Día A", CINCO_A), dia("Día B", CINCO_B)];
    expect(validarRutinaPropia({ nombre: "Mi rutina", dias }).ok).toBe(true);
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias,
      diasSemana: [1, 4],
      ahora: 1_000,
    });
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.rutina.origen).toBe("propia");
    expect(vigente?.version.dias).toEqual(dias);
    expect(vigente?.plan.diasSemana).toEqual([1, 4]);
  });

  it("TST-F4-006 un rango de 12 a 8 reps no se guarda: se rechaza con el código y no escribe nada", async () => {
    const dias = [{ nombre: "A", ejercicios: [ej("EJ-001", { repsMin: 12, repsMax: 8 })] }];
    await expect(
      guardarRutina(db, gen, {
        rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
        versionId: "v1",
        planId: "p1",
        dias,
        diasSemana: [1],
        ahora: 1,
      }),
    ).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await db.versionesRutina.count()).toBe(0);
  });
});

describe("editar la rutina sin tocar el historial (REQ-F4-07)", () => {
  const sesion = (id: string, inicio: number, estado: Sesion["estado"], ids: string[]): Sesion => ({
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: estado === "en curso" ? null : inicio + 3_600_000,
    creadaEn: inicio,
    estado,
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12 })),
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  const guardarV = (versionId: string, dias: DiaRutina[], ahora: number) =>
    guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId,
      planId: `p-${versionId}`,
      dias,
      diasSemana: dias.map((_d, i) => i + 1),
      ahora,
    });

  it("TST-F4-015 al reemplazar el remo con barra por el remo sentado en polea, las 10 sesiones siguen con el remo con barra y la próxima tiene el de polea", async () => {
    const v1 = [dia("A", ["EJ-001", "EJ-039"])];
    await guardarV("v1", v1, 1_000);
    const dias = Array.from({ length: 10 }, (_v, i) =>
      sesion(`s${i}`, 2_000 + i * 86_400_000, "completa", ["EJ-001", "EJ-039"]),
    );
    await db.sesiones.bulkPut(dias);
    const v2 = [reemplazarEjercicio(v1[0] as DiaRutina, 1, "EJ-042")];
    await guardarV("v2", v2, 9_000_000_000);
    const guardadas = await db.sesiones.toArray();
    expect(guardadas).toHaveLength(10);
    for (const s of guardadas) expect(s.fotoPlan.map((f) => f.ejercicioId)).toEqual(["EJ-001", "EJ-039"]);
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-001", "EJ-042"]);
    // La versión anterior sigue guardada, intacta.
    expect((await db.versionesRutina.get("v1"))?.dias).toEqual(v1);
  });

  it("TST-F4-016 sacar un ejercicio con una sesión en curso no cambia esa sesión y la próxima ya no lo tiene", async () => {
    const v1 = [dia("A", ["EJ-001", "EJ-039", "EJ-060"])];
    await guardarV("v1", v1, 1_000);
    await db.sesiones.put(sesion("curso", 2_000, "en curso", ["EJ-001", "EJ-039", "EJ-060"]));
    await guardarV("v2", [sacarEjercicio(v1[0] as DiaRutina, 1)], 3_000);
    const enCurso = await db.sesiones.get("curso");
    expect(enCurso?.estado).toBe("en curso");
    expect(enCurso?.fotoPlan.map((f) => f.ejercicioId)).toEqual(["EJ-001", "EJ-039", "EJ-060"]);
    expect((await leerRutinaVigente(db))?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual([
      "EJ-001",
      "EJ-060",
    ]);
  });

  it("TST-F4-017 al pasar de cuerpo completo de 3 días a torso y piernas de 4, la carga del press banca sale de su último press banca", async () => {
    const press = "EJ-025";
    const antes = Date.UTC(2026, 10, 23, 15);
    const s = sesion("previa", antes, "completa", [press]);
    const series: Serie[] = [1, 2, 3].map((n) => ({
      id: `previa:0:${press}:${n}`,
      sesionId: "previa",
      ejercicioId: press,
      diaLogico: s.diaLogico,
      carga: 6000,
      cargaIngresada: 60,
      unidad: "kg",
      reps: 10,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: antes + n * 60_000,
    }));
    const ficha = ejercicioPorId(press);
    if (ficha === undefined) throw new Error("falta press");
    const contexto: ContextoCarga = {
      zonasDeclaradas: [],
      modoPrudente: false,
      patrones: { [press]: ficha.patron },
      desbloqueos: [],
      experiencia: "intermedio",
      sexo: "hombre",
      pesoCorporal: 80,
      marca1RM: null,
      rutina: { repsMin: 6, repsMax: 10, creadaEn: Date.UTC(2026, 10, 30) },
    };
    // La rutina nueva (otra versión) no es un ejercicio nuevo: el historial del ejercicio manda.
    const sug = sugerirCarga(ejercicioCarga(ficha), { sesiones: [s], series }, contexto, Date.UTC(2026, 11, 2, 15));
    expect(sug.regla).not.toBe("primera-vez");
    expect(sug.carga).not.toBeNull();
    expect(sug.datos.base).toBe(6000);
    expect(sug.carga ?? 0).toBeGreaterThanOrEqual(6000);
    expect(sug.topeSemana === null || (sug.carga ?? 0) <= sug.topeSemana).toBe(true);
  });
});

describe("guardar una rutina larga (REQ-F4-09)", () => {
  it("TST-F4-022 una sesión de más minutos que el perfil avisa pero se puede guardar igual", async () => {
    const d = dia("Larga", [...CINCO_A, ...CINCO_B]);
    expect(validarRutinaPropia({ nombre: "Larga", dias: [d] }).ok).toBe(true);
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Larga", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [d],
      diasSemana: [2],
      ahora: 1,
    });
    expect(await db.versionesRutina.count()).toBe(1);
  });
});
