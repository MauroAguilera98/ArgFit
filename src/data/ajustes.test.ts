// REQ-F2-06 · REQ-F2-07 · TST-F2-012 · TST-F2-013 · TST-F2-014 · TASK-F2-03 · REQ-F1-17 · TASK-F1-08 · TASK-D1-06
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { diaLogico } from "../domain/tiempo";
import type { ContextoCarga, EjercicioBase, EjercicioPropio, Serie, Sesion } from "../domain/tipos";
import { cargaMinimaDe, ejercicioCarga, guardarAjuste, guardarPropio, leerAjuste, pasoDe } from "./ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion } from "./escribir";

let db: ArgFitDb;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const ej = (id: string): EjercicioBase => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

/** Sesión previa con 3 series al tope del rango y RIR 2, para que la regla quiera subir. */
function sesionPrevia(ejercicioId: string, carga: number): { sesiones: Sesion[]; series: Serie[] } {
  const inicio = new Date(2026, 10, 25, 18, 0).getTime();
  const sesion: Sesion = {
    id: "previa",
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId, series: 3, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = [1, 2, 3].map(
    (n): Serie => ({
      id: `previa:0:${ejercicioId}:${n}`,
      sesionId: "previa",
      ejercicioId,
      diaLogico: sesion.diaLogico,
      carga,
      cargaIngresada: carga / 100,
      unidad: "kg",
      reps: 10,
      segundos: null,
      rir: 3,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + n * 60_000,
    }),
  );
  return { sesiones: [sesion], series };
}
const contexto = (zonas: string[] = []): ContextoCarga => ({
  zonasDeclaradas: zonas,
  modoPrudente: false,
  patrones: {},
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
});
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();

describe("ajustes y ejercicios propios guardados (REQ-F2-06, REQ-F2-07)", () => {
  it("TST-F2-012 el press banca con paso de 1,25 kg pasa a 0,5 kg y la próxima subida sugerida usa 0,5 kg", async () => {
    const banca = ej("EJ-025");
    expect(pasoDe(banca, null)).toBe(125);
    const generacion = await leerGeneracion(db);
    await guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 50, cargaMinima: null });
    const ajuste = (await leerAjuste(db, "EJ-025")) ?? null;
    expect(pasoDe(banca, ajuste)).toBe(50);
    const h = sesionPrevia("EJ-025", 8000);
    const antes = sugerirCarga(ejercicioCarga(banca, null), h, contexto(), AHORA);
    const despues = sugerirCarga(ejercicioCarga(banca, ajuste), h, contexto(), AHORA);
    expect(antes.carga).toBe(8125);
    expect(despues.carga).toBe(8050);
    expect(cargaMinimaDe(banca, ajuste)).toBe(banca.cargaMinima);
  });

  it("TST-F2-012 la carga mínima editada la usan las reglas y no pisa el paso", async () => {
    const generacion = await leerGeneracion(db);
    await guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: null, cargaMinima: 2000 });
    const ajuste = (await leerAjuste(db, "EJ-025")) ?? null;
    expect(cargaMinimaDe(ej("EJ-025"), ajuste)).toBe(2000);
    expect(pasoDe(ej("EJ-025"), ajuste)).toBe(125);
    expect(ejercicioCarga(ej("EJ-025"), ajuste)).toMatchObject({ paso: 125, cargaMinima: 2000, modo: "kg" });
  });

  it("TST-F2-012 guardar el ajuste pasa por escribir(): con otra generación no se guarda nada", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      guardarAjuste(db, generacion + 1, { ejercicioId: "EJ-025", paso: 50, cargaMinima: null }),
    ).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await leerAjuste(db, "EJ-025")).toBeUndefined();
  });

  it("TST-F2-014 un ejercicio propio se guarda por escribir() y vuelve igual, sin duplicarse con un doble toque", async () => {
    const propio: EjercicioPropio = {
      id: "P-1",
      nombre: "Remo en máquina Hammer",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["ninguna"],
    };
    const generacion = await leerGeneracion(db);
    await Promise.all([guardarPropio(db, generacion, propio), guardarPropio(db, generacion, propio)]);
    expect(await db.ejerciciosPropios.toArray()).toEqual([propio]);
    await expect(guardarPropio(db, generacion + 1, { ...propio, id: "P-2" })).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.ejerciciosPropios.get("P-2")).toBeUndefined();
  });

  describe("TST-F2-015 guardarPropio valida y rechaza con un código", () => {
    const valido: EjercicioPropio = {
      id: "P-v",
      nombre: "Remo en máquina Hammer",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["lumbar"],
    };
    const casos: [string, Partial<EjercicioPropio>][] = [
      ["nombre vacío", { nombre: "" }],
      ["nombre de solo espacios", { nombre: "   " }],
      ["zonas sin responder (lista vacía no es 'ninguna')", { zonasCargaAlta: [] }],
      ["zonas con 'ninguna' junto a otra", { zonasCargaAlta: ["ninguna", "lumbar"] }],
      // D113: "codo" ya es una zona; la combinada anterior no se puede elegir en un ejercicio propio.
      ["una zona que no existe", { zonasCargaAlta: ["codo y muñeca"] }],
      ["paso 0", { paso: 0 }],
      ["paso negativo", { paso: -250 }],
      ["paso NaN", { paso: Number.NaN }],
      ["paso infinito", { paso: Number.POSITIVE_INFINITY }],
    ];
    for (const [nombre, cambio] of casos) {
      it(`TST-F2-015 ${nombre}: se rechaza con ARGFIT-F2-PROPIO y no se guarda nada`, async () => {
        const generacion = await leerGeneracion(db);
        await expect(guardarPropio(db, generacion, { ...valido, ...cambio })).rejects.toThrow("ARGFIT-F2-PROPIO");
        expect(await db.ejerciciosPropios.count()).toBe(0);
      });
    }

    it("TST-F2-014 con una zona, con 'ninguna' (['ninguna']) y con varias zonas se guarda", async () => {
      const generacion = await leerGeneracion(db);
      await guardarPropio(db, generacion, { ...valido, id: "P-1", zonasCargaAlta: ["lumbar"] });
      await guardarPropio(db, generacion, { ...valido, id: "P-2", zonasCargaAlta: ["ninguna"] });
      await guardarPropio(db, generacion, { ...valido, id: "P-3", zonasCargaAlta: ["lumbar", "rodilla"] });
      expect(await db.ejerciciosPropios.count()).toBe(3);
    });
  });

  it("TST-F2-013 un paso fuera de rango no se guarda aunque llegue hasta la capa de datos", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 1000, cargaMinima: null }),
    ).rejects.toThrow();
    await expect(
      guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 0, cargaMinima: null }),
    ).rejects.toThrow();
    expect(await leerAjuste(db, "EJ-025")).toBeUndefined();
  });
});
