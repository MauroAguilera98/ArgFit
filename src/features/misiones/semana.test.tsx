// REQ-F8-03 · REQ-F8-06 · TST-F8-007 · TST-F8-008 · TST-F8-021 · TST-F8-004 · TST-F8-005 · TASK-F8-01 · TASK-F8-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoSemana, type HechosSemana, racha, validarPausa } from "../../domain/semana";
import type { Plan, Serie, Sesion } from "../../domain/tipos";
import { xpTotal } from "../../domain/xp";
import { Misiones } from "./Misiones";
import { Pausas } from "./Pausas";
import { Semana } from "./Semana";

afterEach(cleanup);

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const SEMANA = "2026-11-23";
const CIERRE = local(2026, 11, 30, 5); // lunes 04:00 ya pasó
const plan = (dias: number[]): Plan => ({
  id: "p",
  desde: local(2026, 1, 1),
  versionRutinaId: "v",
  diasSemana: dias,
  movimientos: [],
});
const sesion = (id: string, dia: string, tipo: Sesion["tipo"] = "fuerza"): Sesion => ({
  id,
  tipo,
  diaLogico: dia,
  inicio: local(2026, 11, 23),
  fin: local(2026, 11, 23) + 1,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});
const serie = (sesionId: string, dia: string): Serie => ({
  id: `${sesionId}:0:EJ-001:1`,
  sesionId,
  ejercicioId: "EJ-001",
  diaLogico: dia,
  carga: 5000,
  cargaIngresada: 50,
  unidad: "kg",
  reps: 5,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 1,
});
const hechos = (
  dias: number[],
  hechas: string[],
): HechosSemana & { maxAhora: number; misiones: never[]; pausas: never[] } => ({
  sesiones: hechas.map((d, i) => sesion(`s${i}`, d)),
  series: hechas.map((d, i) => serie(`s${i}`, d)),
  planes: [plan(dias)],
  misiones: [],
  pausas: [],
  maxAhora: 0,
});
const semanales = (h: ReturnType<typeof hechos>) => xpTotal(h, CIERRE).eventos.filter((e) => e.tipo === "semanal");

describe("misión semanal (REQ-F8-03)", () => {
  it("TST-F8-007 plan de 3 días y 2 sesiones: la semana queda cumplida y suma 150 XP al cerrar", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    expect(estadoSemana(SEMANA, h, []).estado).toBe("cumplida");
    expect(semanales(h).map((e) => e.xp)).toEqual([150]);
    // Antes de cerrar la semana todavía no suma.
    expect(xpTotal(h, local(2026, 11, 29, 20)).eventos.filter((e) => e.tipo === "semanal")).toHaveLength(0);
  });

  it("TST-F8-008 plan de 4 días y 2 sesiones: no se cumple (hacían falta 3) y no suma XP", () => {
    const h = hechos([1, 2, 4, 5], [SEMANA, "2026-11-25"]);
    const e = estadoSemana(SEMANA, h, []);
    expect(e).toMatchObject({ estado: "no cumplida", minimo: 3 });
    expect(semanales(h)).toHaveLength(0);
  });

  it("TST-F8-021 una semana cumplida cuyo domingo ya sumó 250 XP igual suma los 150 completos", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    const domingo = "2026-11-29";
    const extra = {
      ...h,
      sesiones: [...h.sesiones, sesion("mov", domingo, "movilidad")],
      misiones: Array.from({ length: 5 }, (_v, i) => ({
        id: `${domingo}:M${i}`,
        diaLogico: domingo,
        instante: local(2026, 11, 29, 12 + i),
      })) as never[],
    };
    const r = xpTotal(extra, CIERRE);
    expect(r.porDia[domingo]).toBeLessThanOrEqual(250);
    expect(r.eventos.find((e) => e.tipo === "semanal")?.xp).toBe(150);
  });

  it("TST-F8-007 la pantalla dice cuántas sesiones llevás, cuántas hacen falta y la racha, con texto", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    const actual = estadoSemana(SEMANA, h, []);
    render(
      <Semana actual={actual} anteriores={[]} racha={racha([actual], [], CIERRE - 8 * 86_400_000)} xpSemanal={150} />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("2 de 3");
    expect(screen.getByRole("status")).toHaveTextContent("150 XP");
  });
});

describe("pausas en pantalla (REQ-F8-06)", () => {
  const props = (alDeclarar = vi.fn(async (_p: unknown) => undefined)) => ({
    pausas: [],
    semanaActual: "2026-11-30",
    validar: (p: Parameters<typeof validarPausa>[0]) => validarPausa(p, [], local(2026, 12, 2)),
    alDeclarar,
    alTerminarAntes: vi.fn(async () => undefined),
  });

  it("TST-F8-015 declarar una pausa de 1 semana desde esta semana la guarda", async () => {
    const p = props();
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    await vi.waitFor(() => expect(p.alDeclarar).toHaveBeenCalledTimes(1));
    expect(p.alDeclarar.mock.calls[0]?.[0]).toMatchObject({ semanaDesde: "2026-11-30", semanaHasta: "2026-11-30" });
  });

  it("TST-F8-016 una pausa que empieza en una semana pasada se rechaza con un motivo y no se guarda", () => {
    const p = { ...props(), semanaActual: "2026-11-16" };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(p.alDeclarar).not.toHaveBeenCalled();
  });
});

describe("misiones en pantalla (REQ-F8-02)", () => {
  it("TST-F8-004 las misiones se ven con su estado en texto y las de 1 toque tienen un botón", () => {
    const marcar = vi.fn(async (_id: string) => undefined);
    render(
      <Misiones
        misiones={[
          { id: "M01", cumplida: true },
          { id: "M10", cumplida: false },
        ]}
        zona={null}
        alMarcar={marcar}
      />,
    );
    expect(screen.getByText(/Completá la sesión de hoy/)).toHaveTextContent("cumplida (+20 XP)");
    fireEvent.click(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ }));
    expect(marcar).toHaveBeenCalledWith("M10");
  });

  it("TST-F8-005 una misión cumplida no ofrece volver a marcarla", () => {
    render(<Misiones misiones={[{ id: "M10", cumplida: true }]} zona={null} alMarcar={vi.fn(async () => undefined)} />);
    expect(screen.queryByRole("button", { name: /Marcar como hecha/ })).toBeNull();
  });
});
