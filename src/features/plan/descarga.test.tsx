// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { aceptar } from "../../domain/recomendaciones";
import type { Plan as PlanGuardado, VersionRutina } from "../../domain/tipos";
import { type DatosPlan, Plan, type ServiciosPlan } from "./Plan";

afterEach(cleanup);

// Miércoles 2 de diciembre de 2026 al mediodía: la sesión de hoy es la del miércoles.
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();

describe("sesión de hoy en el plan durante la descarga (PAR-78)", () => {
  const version: VersionRutina = {
    id: "v1",
    rutinaId: "r1",
    creadaEn: 1,
    dias: [
      {
        nombre: "Día A",
        ejercicios: [
          { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 150 },
          { ejercicioId: "EJ-025", series: 4, repsMin: 8, repsMax: 12, descansoSeg: 90 },
        ],
      },
    ],
  };
  const plan: PlanGuardado = { id: "p1", desde: 1, versionRutinaId: "v1", diasSemana: [3], movimientos: [] };
  const datos = (enDescarga: boolean): DatosPlan => ({
    perfil: {
      lugar: "gimnasio",
      equipo: [],
      experiencia: "intermedio",
      minutosPorSesion: 60,
      zonasSensibles: ["ninguna"],
      diasPorSemana: 1,
      trabajoSentado: false,
    },
    vigente: { origen: "propia", tipo: null, version, plan },
    tests: [],
    bloqueados: [],
    confirmaciones: [],
    ahora: AHORA,
    enDescarga,
  });
  const servicios = (): ServiciosPlan => ({
    elegirPlantilla: vi.fn().mockResolvedValue(undefined),
    aceptar: vi.fn().mockResolvedValue(undefined),
    rechazar: vi.fn().mockResolvedValue(undefined),
    guardarDias: vi.fn().mockResolvedValue(undefined),
    guardarMovilidad: vi.fn().mockResolvedValue(undefined),
  });
  const seriesDeHoy = () =>
    within(screen.getByRole("region", { name: /Sesión de hoy/ }))
      .getAllByRole("listitem")
      .map((li) => li.textContent?.match(/(\d+) × (\d+) a (\d+)/)?.slice(1))
      .filter((x) => x !== undefined);

  it("TST-F6-061 con la descarga en curso la sesión de hoy muestra 2 series donde la rutina tiene 3 o 4, con el mismo rango", () => {
    const d = datos(true);
    render(
      <Plan
        datos={d}
        servicios={servicios()}
        descarga={<p>tarjeta</p>}
        alAceptarNueva={(r, p, s) => aceptar(r, p, d.perfil, d.bloqueados, s)}
      />,
    );
    expect(seriesDeHoy()).toEqual([
      ["2", "6", "10"],
      ["2", "8", "12"],
    ]);
    expect(screen.getByText("tarjeta")).toBeInTheDocument();
    // La rutina guardada no cambió.
    expect(version.dias[0]?.ejercicios.map((e) => e.series)).toEqual([3, 4]);
  });

  it("TST-F6-063 sin descarga (o cancelada) la sesión de hoy va con las series de la rutina", () => {
    const d = datos(false);
    render(
      <Plan datos={d} servicios={servicios()} alAceptarNueva={(r, p, s) => aceptar(r, p, d.perfil, d.bloqueados, s)} />,
    );
    expect(seriesDeHoy().map((x) => x?.[0])).toEqual(["3", "4"]);
  });
});
