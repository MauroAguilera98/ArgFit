// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TST-F6-065 · TASK-D3-13 · TASK-D3-14 · REQ-F1-10 · TST-F1-077 · TASK-D4-48 · TASK-D4-62
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { aceptar } from "../../domain/recomendaciones";
import type { Plan as PlanGuardado, VersionRutina } from "../../domain/tipos";
import { Descarga, TEXTO_CONFIRMAR_EMPEZAR } from "./Descarga";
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

describe("empezar la descarga con una sesión de fuerza en la semana (REQ-F6-17, D121)", () => {
  const tarjeta = (puedeCancelar: boolean, alEmpezar = vi.fn().mockResolvedValue(undefined)) => {
    render(
      <Descarga
        enCurso={false}
        ofrecida={false}
        puedeCancelar={puedeCancelar}
        lugar="semana"
        alEmpezar={alEmpezar}
        alCancelar={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    return alEmpezar;
  };
  const empezar = () => screen.getByRole("button", { name: "Empezar la semana de descarga" });

  it("TST-F6-065 con una sesión de fuerza en la semana pide confirmar, dice que no se va a poder cancelar y sin confirmar no empieza", () => {
    const alEmpezar = tarjeta(false);
    fireEvent.click(empezar());
    const aviso = screen.getByRole("alertdialog");
    expect(aviso).toHaveAccessibleName(TEXTO_CONFIRMAR_EMPEZAR);
    expect(aviso).toHaveTextContent(/esta semana ya no se va a poder cancelar/);
    expect(within(aviso).getByRole("button", { name: "Empezar igual" })).toHaveFocus();
    expect(alEmpezar).not.toHaveBeenCalled();
    // "No" cierra el aviso sin empezar y el foco vuelve al botón.
    fireEvent.click(within(aviso).getByRole("button", { name: "No, seguir sin descarga" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(empezar()).toHaveFocus();
    // Escape también cierra sin empezar.
    fireEvent.click(empezar());
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(empezar()).toHaveFocus();
    expect(alEmpezar).not.toHaveBeenCalled();
  });

  it("TST-F6-065 confirmando, la empieza una sola vez", async () => {
    const alEmpezar = tarjeta(false);
    fireEvent.click(empezar());
    const confirmar = screen.getByRole("button", { name: "Empezar igual" });
    fireEvent.click(confirmar);
    fireEvent.click(confirmar);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-065 si falla el guardado, el aviso sigue abierto con el error para reintentar", async () => {
    const alEmpezar = tarjeta(false, vi.fn().mockRejectedValue(new Error("x")));
    fireEvent.click(empezar());
    fireEvent.click(screen.getByRole("button", { name: "Empezar igual" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-065 sin sesión de fuerza en la semana, un solo toque la empieza sin pedir confirmación", () => {
    const alEmpezar = tarjeta(true);
    fireEvent.click(empezar());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(alEmpezar).toHaveBeenCalledTimes(1);
  });
});

describe("cancelar la descarga a la vista (REQ-F1-10, DES-D4-34)", () => {
  it("TST-F1-077 con una sesión de fuerza ya hecha, 'Cancelar la descarga' se ve apagado con el motivo y tocarlo no cancela", () => {
    const alCancelar = vi.fn(async () => undefined);
    render(
      <Descarga
        enCurso
        ofrecida={false}
        puedeCancelar={false}
        lugar="semana"
        alEmpezar={vi.fn(async () => undefined)}
        alCancelar={alCancelar}
      />,
    );
    const cancelar = screen.getByRole("button", { name: "Cancelar la descarga" });
    expect(cancelar).toHaveAttribute("aria-disabled", "true");
    expect(cancelar).toHaveAccessibleDescription("Como ya entrenaste esta semana, la descarga sigue hasta que cierre.");
    fireEvent.click(cancelar);
    expect(alCancelar).not.toHaveBeenCalled();
  });

  it("TST-F1-077 antes de entrenar, 'Cancelar la descarga' está activo y la cancela", async () => {
    const alCancelar = vi.fn(async () => undefined);
    render(
      <Descarga
        enCurso
        ofrecida={false}
        puedeCancelar
        lugar="semana"
        alEmpezar={vi.fn(async () => undefined)}
        alCancelar={alCancelar}
      />,
    );
    const cancelar = screen.getByRole("button", { name: "Cancelar la descarga" });
    expect(cancelar).not.toHaveAttribute("aria-disabled");
    fireEvent.click(cancelar);
    await waitFor(() => expect(alCancelar).toHaveBeenCalledTimes(1));
  });
});

describe("botón de empezar la descarga según el lugar (DES-D4-44, TASK-D4-62)", () => {
  const tarjeta = (lugar: "plan" | "semana", alEmpezar = vi.fn().mockResolvedValue(undefined)) => {
    render(
      <Descarga
        enCurso={false}
        ofrecida
        puedeCancelar
        lugar={lugar}
        alEmpezar={alEmpezar}
        alCancelar={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    return alEmpezar;
  };

  it("TST-F6-063 en el Plan el botón es secundario para no competir con 'Empezar sesión', y empieza igual", () => {
    const alEmpezar = tarjeta("plan");
    expect(screen.getByRole("region", { name: "Semana de descarga" })).toBeInTheDocument();
    const empezar = screen.getByRole("button", { name: "Empezar la semana de descarga" });
    expect(empezar).not.toHaveClass("primario");
    fireEvent.click(empezar);
    expect(alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-063 en 'Pausas y descarga' sigue como está: principal", () => {
    const alEmpezar = tarjeta("semana");
    const empezar = screen.getByRole("button", { name: "Empezar la semana de descarga" });
    expect(empezar).toHaveClass("primario");
    fireEvent.click(empezar);
    expect(alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-063 en el Plan, con una sesión de fuerza en la semana, la confirmación no cambia", () => {
    render(
      <Descarga
        enCurso={false}
        ofrecida
        puedeCancelar={false}
        lugar="plan"
        alEmpezar={vi.fn().mockResolvedValue(undefined)}
        alCancelar={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar la semana de descarga" }));
    const aviso = screen.getByRole("alertdialog");
    expect(aviso).toHaveAccessibleName(TEXTO_CONFIRMAR_EMPEZAR);
    expect(within(aviso).getByRole("button", { name: "Empezar igual" })).toHaveClass("primario");
  });
});
