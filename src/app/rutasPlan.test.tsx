// REQ-F4-08 · REQ-F4-23 · TST-F4-020 · TASK-F4-03
// @vitest-environment jsdom
// Los servicios reales del plan (glue), sin mocks, sobre una base aislada: aceptar una propuesta hace regir la rutina nueva.
import "fake-indexeddb/auto";
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { leerRutinaVigente } from "../data/rutinas";
import { diasPropuestos } from "../domain/dias";
import type { Propuesta } from "../domain/recomendaciones";
import type { DiaRutina } from "../domain/rutinaPropia";
import type { Perfil } from "../domain/tipos";
import { useServiciosPlan } from "./rutasPlan";

const perfil: Perfil = {
  id: "yo",
  avisoAceptado: { version: "1", fecha: 1 },
  edad: 30,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  sexo: "hombre",
  unidades: "kg",
};
const dia = (nombre: string, ids: string[]): DiaRutina => ({
  nombre,
  ejercicios: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 })),
});
const tres = [dia("A", ["EJ-001", "EJ-025"]), dia("B", ["EJ-006", "EJ-026"]), dia("A", ["EJ-001", "EJ-025"])];
const cuatro = [dia("T", ["EJ-025"]), dia("P", ["EJ-001"]), dia("T", ["EJ-039"]), dia("P", ["EJ-006"])];

let base: BaseDePrueba;
let reloj = Date.UTC(2026, 11, 1, 15);
beforeEach(async () => {
  base = await abrirBaseDePrueba();
  // Cada escritura en un instante distinto, como cuando la persona toca de a una.
  vi.spyOn(Date, "now").mockImplementation(() => (reloj += 60_000));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await cerrarBaseDePrueba(base);
});

async function aceptar(de: "T3a" | "T4a", a: "T3a" | "T4a", dias: DiaRutina[]) {
  const vigente = (await leerRutinaVigente(base.db)) ?? null;
  const { result } = renderHook(() => useServiciosPlan(base, perfil, vigente, [], [], []));
  const p: Propuesta = { id: `tipo-${de}-${a}`, tipo: "cambiar-tipo", de, a };
  await result.current.aceptar(p, { origen: "plantilla", tipo: a, dias });
}

describe("aceptar propuestas del plan (REQ-F4-08)", () => {
  it("TST-F4-020 aceptar 'Pasar de T4a a T3a' después de 'Pasar de T3a a T4a' vuelve a hacer regir T3a", async () => {
    const { result } = renderHook(() => useServiciosPlan(base, perfil, null, [], [], []));
    await result.current.elegirPlantilla("T3a", diasPropuestos(3));
    expect((await leerRutinaVigente(base.db))?.rutina.id).toBe("plantilla-T3a");
    await aceptar("T3a", "T4a", cuatro);
    expect((await leerRutinaVigente(base.db))?.rutina.id).toBe("plantilla-T4a");
    await aceptar("T4a", "T3a", tres);
    const vigente = await leerRutinaVigente(base.db);
    expect(vigente?.rutina.id).toBe("plantilla-T3a");
    expect(vigente?.plan.diasSemana).toHaveLength(3);
    expect(await base.db.plan.count()).toBe(3);
  });
});
