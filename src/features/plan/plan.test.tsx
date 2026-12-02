// REQ-F4-03 · REQ-F4-07 · REQ-F4-08 · REQ-F6-05 · TST-F4-007 · TST-F4-008 · TASK-F4-02 · TASK-F4-03
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nombreDe } from "../../catalogo/biblioteca";
import { aceptar } from "../../domain/recomendaciones";
import type { Plan as PlanGuardado, VersionRutina } from "../../domain/tipos";
import { type DatosPlan, Plan, type ServiciosPlan } from "./Plan";
import { RutinaPropia } from "./RutinaPropia";

afterEach(cleanup);

// Un miércoles al mediodía (2 de diciembre de 2026): la sesión de hoy es la única de la semana.
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();
const ej = (ejercicioId: string) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 });
const version = (ids: string[]): VersionRutina => ({
  id: "v1",
  rutinaId: "r1",
  creadaEn: 1,
  dias: [{ nombre: "Día A", ejercicios: ids.map(ej) }],
});
const plan: PlanGuardado = { id: "p1", desde: 1, versionRutinaId: "v1", diasSemana: [3], movimientos: [] };
const perfilBase = {
  lugar: "gimnasio" as const,
  equipo: [],
  experiencia: "intermedio" as const,
  minutosPorSesion: 60,
  zonasSensibles: ["ninguna"],
  diasPorSemana: 1,
  trabajoSentado: false,
};
const datos = (o: Partial<DatosPlan> & { ids?: string[] } = {}): DatosPlan => ({
  perfil: perfilBase,
  vigente: { origen: "propia", tipo: null, version: version(o.ids ?? ["EJ-025", "EJ-001", "EJ-039"]), plan },
  tests: [],
  bloqueados: [],
  confirmaciones: [],
  ahora: AHORA,
  ...o,
});
const servicios = (): ServiciosPlan => ({
  elegirPlantilla: vi.fn().mockResolvedValue(undefined),
  aceptar: vi.fn().mockResolvedValue(undefined),
  rechazar: vi.fn().mockResolvedValue(undefined),
  mover: vi.fn().mockResolvedValue(undefined),
});
const verPlan = (d: DatosPlan, s = servicios()) =>
  render(
    <Plan
      datos={d}
      servicios={s}
      alAceptarNueva={(rutina, p, sug) => aceptar(rutina, p, d.perfil, d.bloqueados, sug)}
    />,
  );

describe("sesión de hoy con ejercicios bloqueados (REQ-F4-08)", () => {
  it("TST-F4-008 un ejercicio bloqueado no figura como planeado hoy: se avisa y se muestra su alternativa, sin pedir aceptación", () => {
    verPlan(datos({ bloqueados: ["EJ-025"] }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    // El aviso nombra el ejercicio bloqueado, pero ninguna fila de la sesión lo trae como planeado.
    const filas = within(hoy).getAllByRole("listitem");
    expect(filas.some((f) => f.textContent?.startsWith(nombreDe("EJ-025") ?? "?"))).toBe(false);
    expect(hoy).toHaveTextContent(/bloqueado por dolor/);
    expect(within(hoy).queryByRole("button")).toBeNull();
  });

  it("TST-F4-008 sin bloqueos, el ejercicio sigue como estaba planeado y no hay aviso", () => {
    verPlan(datos());
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(hoy).toHaveTextContent(nombreDe("EJ-025") ?? "");
    expect(hoy).not.toHaveTextContent(/bloqueado por dolor/);
  });

  it("TST-F4-007 un ejercicio que quedó con carga alta para una zona declarada después va marcado con la alternativa", () => {
    verPlan(datos({ perfil: { ...perfilBase, zonasSensibles: ["lumbar"] } }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(hoy).toHaveTextContent(/Carga alta para lumbar/);
    expect(hoy).toHaveTextContent(/Alternativa sugerida/);
  });
});

describe("rutina propia: reemplazo y guardado con bloqueos (REQ-F6-05)", () => {
  const perfil = { ...perfilBase };
  const inicial = {
    nombre: "Mi rutina",
    dias: [{ dia: 1, rutina: { nombre: "A", ejercicios: [ej("EJ-001"), ej("EJ-039")] } }],
  };
  const montar = (bloqueados: string[], props: { alGuardar?: () => void; alDesbloquear?: () => void } = {}) =>
    render(
      <RutinaPropia
        perfil={perfil}
        bloqueados={bloqueados}
        confirmaciones={[]}
        inicial={inicial}
        alGuardar={props.alGuardar ?? vi.fn()}
        alDesbloquear={props.alDesbloquear ?? vi.fn()}
      />,
    );

  it("TST-F4-007 reemplazar una fila por un ejercicio bloqueado pide el desbloqueo y, sin confirmar, no cambia", async () => {
    montar(["EJ-025"]);
    const fila = screen.getAllByLabelText("Ejercicio")[0] as HTMLSelectElement;
    fireEvent.change(fila, { target: { value: "EJ-025" } });
    expect(screen.getByRole("alertdialog")).toHaveTextContent(/bloqueado por dolor/);
    expect(fila.value).toBe("EJ-001");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect((screen.getAllByLabelText("Ejercicio")[0] as HTMLSelectElement).value).toBe("EJ-001");
  });

  it("TST-F4-007 al confirmar el desbloqueo desde el reemplazo, la fila cambia y se avisa al servicio", async () => {
    const alDesbloquear = vi.fn().mockResolvedValue(undefined);
    montar(["EJ-025"], { alDesbloquear });
    fireEvent.change(screen.getAllByLabelText("Ejercicio")[0] as HTMLSelectElement, { target: { value: "EJ-025" } });
    fireEvent.click(screen.getByRole("button", { name: "Desbloquear y sumar" }));
    await waitFor(() => expect(alDesbloquear).toHaveBeenCalledWith("EJ-025"));
    await waitFor(() => expect((screen.getAllByLabelText("Ejercicio")[0] as HTMLSelectElement).value).toBe("EJ-025"));
  });

  it("TST-F4-007 una rutina que todavía tiene un ejercicio bloqueado no se guarda y dice cuál", async () => {
    const alGuardar = vi.fn();
    montar(["EJ-001"], { alGuardar });
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/bloqueado por dolor/);
    expect(alGuardar).not.toHaveBeenCalled();
  });
});
