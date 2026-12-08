// REQ-F4-08 · REQ-F4-23 · TST-F4-020 · TASK-F4-03 · REQ-F1-19 · TST-F1-067 · TST-F1-069 · TASK-F1-10
// @vitest-environment jsdom
// Los servicios reales del plan (glue), sin mocks, sobre una base aislada: aceptar una propuesta hace regir la rutina nueva.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { EstadoInicio } from "../data/inicio";
import { leerRutinaVigente } from "../data/rutinas";
import { diasPropuestos } from "../domain/dias";
import type { Propuesta } from "../domain/recomendaciones";
import type { DiaRutina } from "../domain/rutinaPropia";
import { diaLogico } from "../domain/tiempo";
import type { Perfil } from "../domain/tipos";
import { PlanRuta, useServiciosPlan } from "./rutasPlan";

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
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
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
  cleanup();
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

describe("'Tu horario' junto a la sesión de hoy (REQ-F1-19)", () => {
  const estado = (horaEntrenamiento: string): EstadoInicio => ({
    aviso: { version: "1", fecha: 1 },
    perfil: { ...perfil, horaEntrenamiento },
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  });
  /** Un plan de 3 días que incluye el día de hoy (1 = lunes … 7 = domingo): hoy tiene la tarjeta de la sesión. */
  async function conSesionHoy() {
    const [a, m, d] = diaLogico(reloj + 3_600_000)
      .split("-")
      .map(Number);
    const hoy = ((new Date(a ?? 0, (m ?? 1) - 1, d ?? 1).getDay() + 6) % 7) + 1;
    const dias = [hoy, ((hoy + 1) % 7) + 1, ((hoy + 3) % 7) + 1].sort((x, y) => x - y);
    const { result } = renderHook(() => useServiciosPlan(base, perfil, null, [], [], []));
    await result.current.elegirPlantilla("T3a", dias);
  }
  const verPlan = async (hora: string) => {
    const r = render(<PlanRuta base={base} estado={estado(hora)} avisos={null} />);
    return { ...r, hoy: await screen.findByRole("region", { name: /Sesión de hoy/ }) };
  };

  it("TST-F1-067 con 18:30 guardado, Tu plan muestra 'Tu horario: 18:30' en la tarjeta de la sesión de hoy", async () => {
    await conSesionHoy();
    const { hoy } = await verPlan("18:30");
    expect(hoy).toHaveTextContent("Tu horario: 18:30");
    expect(screen.getAllByText(/Tu horario/)).toHaveLength(1);
  });

  it("TST-F1-069 sin horario (salteado o quitado desde Preferencias), Tu plan no muestra ningún horario", async () => {
    await conSesionHoy();
    const { hoy, unmount } = await verPlan("18:30");
    expect(hoy).toHaveTextContent("Tu horario");
    unmount();
    const sin = await verPlan("");
    expect(sin.hoy).toBeInTheDocument();
    expect(screen.queryByText(/Tu horario/)).toBeNull();
  });
});
