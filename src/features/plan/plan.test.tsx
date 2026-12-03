// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15 · REQ-F4-03 · REQ-F4-07 · REQ-F4-08 · REQ-F4-14 · REQ-F4-15 · REQ-F6-05 · TST-F4-007 · TST-F4-008 · TST-F4-037 · TST-F4-038 · TST-F4-039 · TST-F4-040 · TST-F4-041 · TST-F4-042 · TST-F4-043 · TST-F4-044 · TASK-F4-02 · TASK-F4-03 · TASK-F4-05 · TASK-F4-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nombreDe } from "../../catalogo/biblioteca";
import { aceptar } from "../../domain/recomendaciones";
import type { Plan as PlanGuardado, VersionRutina } from "../../domain/tipos";
import { type DatosPlan, Plan, pasoSiguiente, type ServiciosPlan } from "./Plan";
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
  guardarDias: vi.fn().mockResolvedValue(undefined),
  guardarMovilidad: vi.fn().mockResolvedValue(undefined),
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

describe("semana a mitad de semana (REQ-F4-14)", () => {
  // Hoy es miércoles; las sesiones son martes (ya pasó), jueves y sábado.
  const tresDias = (): DatosPlan => {
    const v: VersionRutina = {
      id: "v1",
      rutinaId: "r1",
      creadaEn: 1,
      dias: ["Push A", "Pull A", "Piernas A"].map((nombre) => ({ nombre, ejercicios: [ej("EJ-025")] })),
    };
    return datos({
      vigente: { origen: "propia", tipo: null, version: v, plan: { ...plan, diasSemana: [2, 4, 6] } },
    });
  };
  const fila = (dia: string) => {
    const semana = screen.getByRole("region", { name: "Tu semana" });
    const f = within(semana)
      .getAllByRole("listitem")
      .find((li) => li.textContent?.startsWith(dia));
    if (f === undefined) throw new Error(`sin fila de ${dia}`);
    return f;
  };

  it("TST-F4-037 hoy figura marcado aunque sea de descanso y la sesión del martes dice que ya pasó, sin selector", () => {
    verPlan(tresDias());
    expect(fila("miércoles")).toHaveAttribute("aria-current", "date");
    expect(fila("miércoles")).toHaveTextContent("(hoy)");
    expect(fila("martes")).toHaveTextContent(/ya pasó/);
    expect(fila("martes")).toHaveTextContent(/semana que viene/);
    expect(within(fila("martes")).queryByRole("combobox")).toBeNull();
  });

  it("TST-F4-038 el selector muestra el día actual de la sesión y no ofrece días pasados", () => {
    verPlan(tresDias());
    const selector = within(fila("jueves")).getByRole("combobox") as HTMLSelectElement;
    expect(selector.selectedOptions[0]?.textContent).toBe("jueves");
    const opciones = Array.from(selector.options).map((o) => o.textContent ?? "");
    expect(opciones.some((o) => /lunes$|martes$|Elegí/i.test(o) && !/semana que viene/.test(o))).toBe(false);
    expect(opciones).toContain("viernes");
  });

  it("TST-F4-038 elegir otro día mueve la sesión; dejar el mismo no hace nada", () => {
    const s = servicios();
    verPlan(tresDias(), s);
    const selector = within(fila("jueves")).getByRole("combobox") as HTMLSelectElement;
    fireEvent.change(selector, { target: { value: selector.value } });
    expect(s.mover).not.toHaveBeenCalled();
    const viernes = Array.from(selector.options).find((o) => o.textContent === "viernes");
    fireEvent.change(selector, { target: { value: viernes?.value ?? "" } });
    expect(s.mover).toHaveBeenCalledTimes(1);
  });
});

describe("siguiente paso (REQ-F4-15)", () => {
  it("TST-F4-039 en un día de descanso y sin tests, 'Seguir' lleva al test de movilidad y postura", () => {
    verPlan(
      datos({
        vigente: { ...(datos().vigente as NonNullable<DatosPlan["vigente"]>), plan: { ...plan, diasSemana: [4] } },
      }),
    );
    expect(screen.getByRole("link", { name: /Seguir: hacer el test/ })).toHaveAttribute("href", "/evaluacion");
  });

  it("TST-F4-040 con sesión hoy, 'Seguir' lleva a la sesión de hoy; con tests y descanso, al personaje", () => {
    verPlan(datos());
    expect(screen.getByRole("link", { name: /Seguir: empezar a entrenar/ })).toHaveAttribute("href", "/sesion");
    expect(pasoSiguiente(true, false, true)?.href).toBe("/personaje");
  });

  it("TST-F4-041 sin plan elegido no hay botón 'Seguir'", () => {
    verPlan(datos({ vigente: null }));
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(pasoSiguiente(false, true, true)).toBeNull();
  });
});

describe("después de entrenar (REQ-F4-16)", () => {
  it("TST-F4-042 con la sesión de hoy terminada no se ofrece empezarla de nuevo y 'Seguir' lleva al paso que sigue", () => {
    verPlan(datos({ sesionDeHoy: "terminada" }));
    expect(screen.queryByRole("link", { name: /empezar a entrenar|Empezar sesión/ })).toBeNull();
    expect(screen.getAllByRole("status").some((e) => /Ya terminaste/.test(e.textContent ?? ""))).toBe(true);
    expect(screen.getByRole("link", { name: /Seguir: hacer el test/ })).toHaveAttribute("href", "/evaluacion");
  });

  it("TST-F4-043 con la sesión de hoy en curso, 'Seguir' la retoma", () => {
    verPlan(datos({ sesionDeHoy: "en curso" }));
    expect(screen.getByRole("link", { name: "Seguir: retomar la sesión de hoy" })).toHaveAttribute("href", "/sesion");
    expect(screen.getByRole("link", { name: "Retomar la sesión de hoy" })).toHaveAttribute("href", "/sesion");
  });

  it("TST-F4-044 una sesión de hoy sin empezar sigue ofreciendo empezar; terminada, nunca", () => {
    expect(pasoSiguiente(true, true, true, null)?.texto).toBe("Seguir: empezar a entrenar");
    expect(pasoSiguiente(true, true, true, "terminada")?.href).toBe("/personaje");
    expect(pasoSiguiente(true, true, false, "terminada")?.href).toBe("/evaluacion");
  });
});

describe("sesión de hoy y semana de un vistazo (REQ-F4-18)", () => {
  const dosDias: VersionRutina = {
    ...version(["EJ-025", "EJ-001", "EJ-039"]),
    dias: [
      { nombre: "Día A", ejercicios: ["EJ-025", "EJ-001"].map(ej) },
      { nombre: "Día B", ejercicios: ["EJ-025", "EJ-001", "EJ-039"].map(ej) },
    ],
  };
  const planDos: PlanGuardado = { ...plan, diasSemana: [1, 3] };
  const conDos = (o: Partial<DatosPlan> = {}) =>
    datos({ vigente: { origen: "propia", tipo: null, version: dosDias, plan: planDos }, ...o });

  it("TST-F4-047 la tarjeta de hoy trae etiqueta, minutos, cantidad de ejercicios y el botón; la semana marca hecha y hoy", () => {
    verPlan(conDos({ diasHechos: ["2026-11-30"] }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy: Día B/ });
    expect(within(hoy).getByText("Fuerza")).toBeInTheDocument();
    expect(hoy).toHaveTextContent(/\d+ min · 3 ejercicios/);
    expect(within(hoy).getByRole("link", { name: "Empezar sesión" })).toHaveAttribute("href", "/sesion");
    const semana = screen.getByRole("region", { name: "Esta semana" });
    expect(within(semana).getByLabelText("lunes: hecha")).toBeInTheDocument();
    expect(within(semana).getByLabelText("miércoles: hoy")).toHaveAttribute("aria-current", "date");
    expect(within(semana).getByLabelText("sábado: descanso")).toBeInTheDocument();
  });

  it("TST-F4-048 con la sesión terminada no se ofrece empezarla; en curso, el botón la retoma", () => {
    verPlan(conDos({ sesionDeHoy: "terminada", diasHechos: ["2026-12-02"] }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(hoy).toHaveTextContent("Ya terminaste esta sesión hoy.");
    expect(within(hoy).queryByRole("link", { name: "Empezar sesión" })).toBeNull();
    expect(screen.getByLabelText("miércoles: hecha (hoy)")).toBeInTheDocument();
    cleanup();
    verPlan(conDos({ sesionDeHoy: "en curso" }));
    const retomada = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(within(retomada).getByRole("link", { name: "Retomar la sesión de hoy" })).toHaveAttribute("href", "/sesion");
  });
});

describe("días de la rutina y movilidad con días propios (D61)", () => {
  const dosSesiones: VersionRutina = {
    ...version(["EJ-025"]),
    dias: [
      { nombre: "Día A", ejercicios: [ej("EJ-025")] },
      { nombre: "Día B", ejercicios: [ej("EJ-001")] },
    ],
  };
  const planDos: PlanGuardado = { ...plan, diasSemana: [1, 3] };
  const conDos = (p: PlanGuardado = planDos) =>
    datos({ vigente: { origen: "propia", tipo: null, version: dosSesiones, plan: p } });
  const seccion = () => screen.getByRole("region", { name: "Días de tu rutina" });

  it("TST-F4-049 cada sesión tiene su selector de día y se guardan en orden", async () => {
    const s = servicios();
    verPlan(conDos(), s);
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 1: Día A/), { target: { value: "2" } });
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "6" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    await waitFor(() => expect(s.guardarDias).toHaveBeenCalledWith([2, 6]));
    expect(await screen.findByText("Días de la rutina guardados.")).toBeInTheDocument();
  });

  it("TST-F4-050 una sesión en un día igual o anterior se rechaza con su explicación y no guarda", () => {
    const s = servicios();
    verPlan(conDos(), s);
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Cada sesión va después de la anterior");
    expect(s.guardarDias).not.toHaveBeenCalled();
  });

  it("TST-F4-051 la movilidad puede repetir un día de fuerza y se guarda ordenada", async () => {
    const s = servicios();
    verPlan(conDos({ ...planDos, diasMovilidad: [] }), s);
    const caja = within(seccion()).getByRole("group", { name: /Movilidad y postura/ });
    fireEvent.click(within(caja).getByLabelText("sábado"));
    fireEvent.click(within(caja).getByLabelText("lunes"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    await waitFor(() => expect(s.guardarMovilidad).toHaveBeenCalledWith([1, 6]));
  });

  it("TST-F4-052 sin días elegidos se ven marcados los propuestos", () => {
    verPlan(conDos());
    const caja = within(seccion()).getByRole("group", { name: /Movilidad y postura/ });
    expect(within(caja).getByLabelText("martes")).toBeChecked();
    expect(within(caja).getByLabelText("lunes")).not.toBeChecked();
  });

  it("TST-F4-053 sin ningún día marcado se guarda la lista vacía", async () => {
    const s = servicios();
    verPlan(conDos({ ...planDos, diasMovilidad: [2] }), s);
    const caja = within(seccion()).getByRole("group", { name: /Movilidad y postura/ });
    fireEvent.click(within(caja).getByLabelText("martes"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    await waitFor(() => expect(s.guardarMovilidad).toHaveBeenCalledWith([]));
  });

  it("TST-F4-051 la semana muestra la movilidad también en un día de fuerza y en uno de descanso", () => {
    verPlan(conDos({ ...planDos, diasMovilidad: [1, 6] }));
    const semana = screen.getByRole("heading", { name: "Tu semana" }).closest("section") as HTMLElement;
    const items = within(semana).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("más movilidad y postura");
    expect(items[5]).toHaveTextContent("Movilidad y postura (opcional)");
    expect(items[2]).not.toHaveTextContent("movilidad");
  });

  it("TST-F4-052 TST-F4-053 sin elegir se ven los propuestos; con la lista vacía, ningún día de movilidad", () => {
    verPlan(conDos());
    const sem = () => screen.getByRole("heading", { name: "Tu semana" }).closest("section") as HTMLElement;
    expect(within(sem()).getAllByText(/Movilidad y postura \(opcional\)/).length).toBeGreaterThan(0);
    cleanup();
    verPlan(conDos({ ...planDos, diasMovilidad: [] }));
    expect(within(sem()).queryByText(/Movilidad y postura \(opcional\)/)).toBeNull();
    expect(within(sem()).queryByText(/más movilidad/)).toBeNull();
  });

  it("si el guardado falla se avisa", async () => {
    const s = servicios();
    (s.guardarDias as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("x"));
    verPlan(conDos(), s);
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos guardar los días");
  });
});
