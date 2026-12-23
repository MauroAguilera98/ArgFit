// REQ-F4-10 · TST-F4-162 · TASK-D3-28
// REQ-F5-26 · TST-F5-075 · TST-F5-076 · TASK-F5-17 · DES-F5-07 · REQ-F4-04 · TST-F4-132 · TST-F4-009 · TASK-F4-29 · TASK-D4-60 · TASK-D4-61 · TST-F4-143 · TST-F4-144 · TST-F4-145 · TASK-D4-68 · DES-D4-45 · TST-F6-066 · TASK-D4-71 · DES-D4-48 · TASK-D4-73
// REQ-F4-30 · TST-F4-102 · TST-F4-103 · TASK-F4-22 · DES-F4-11 · TST-F4-113 · TST-F4-114 · TASK-D4-50 · TASK-D4-51 · TASK-D4-53
// REQ-F4-18 · TST-F4-047 · TST-F4-072 · TST-F4-073 · TASK-D4-42 · DES-D4-30
// REQ-F4-15 · REQ-F4-26 · TST-F4-086 · TST-F4-087 · TST-F4-089 · TST-F4-090 · TASK-F4-14
// REQ-F4-19 · TST-F4-055 · TASK-F4-10 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · TASK-F2-14 · REQ-F4-16 · TST-F4-078 · TST-F4-079 · TASK-F4-06
// REQ-F4-10 · REQ-F4-11 · TST-F4-049 · TST-F4-050 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TASK-F4-07 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15 · REQ-F4-03 · REQ-F4-07 · REQ-F4-08 · REQ-F4-14 · REQ-F4-15 · REQ-F6-05 · TST-F4-007 · TST-F4-008 · TST-F4-037 · TST-F4-038 · TST-F4-039 · TST-F4-040 · TST-F4-041 · TST-F4-042 · TST-F4-043 · TST-F4-044 · TASK-F4-02 · TASK-F4-03 · TASK-F4-05 · TASK-F4-06 · REQ-F4-12 · REQ-F4-13 · REQ-F4-24 · TST-F4-078 · TST-F4-092 · TASK-F4-15 · TST-F4-070 · TST-F4-071 · TST-F4-072 · TST-F4-073 · TST-F4-074 · TST-F4-075 · TST-F4-076 · TST-F4-077 · TASK-F4-12
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { BIBLIOTECA, ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { MUEVE_LA_ZONA } from "../../catalogo/movilidadPorZona";
import {
  AVISO_SESION_SIN_TEST,
  AVISO_SIN_TEST,
  armarCalentamiento,
  calentamientoVigente,
  cierrePostura,
  patronesDeLaSesion,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../../domain/calentamiento";
import { diasPropuestos } from "../../domain/dias";
import { avisoRecomendacion, DIAS_MAX, DIAS_MIN, tiposPara } from "../../domain/plan";
import { aceptar } from "../../domain/recomendaciones";
import { ejerciciosDeHoy } from "../../domain/rutinaPropia";
import type { Plan as PlanGuardado, VersionRutina } from "../../domain/tipos";
import css from "../../ui/tema.css?raw";
import { MENSAJE_GUARDAR_DIAS } from "./DiasRutina";
import { type Compartir, compartirDelNavegador, MisRutinas, type RutinaDeLaLista } from "./MisRutinas";
import { MovilidadPlan } from "./MovilidadPerfil";
import { type DatosPlan, Plan, type ServiciosPlan } from "./Plan";
import { Recomendaciones } from "./Recomendaciones";
import { RutinaPropia } from "./RutinaPropia";

const enGimnasio = (experiencia: string) => ({ experiencia, lugar: "gimnasio", equipo: [] as string[] });

afterEach(cleanup);

/** Texto de estado visible de una parada del camino ("hecho", "pasó" o vacío). */
const estadoVisible = (parada: HTMLElement) => parada.querySelector(".camino-estado")?.textContent ?? "";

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

const verMov = (d: DatosPlan, s = servicios()) =>
  render(<MovilidadPlan datos={d} guardarMovilidad={s.guardarMovilidad} />);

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
    dias: [{ nombre: "A", ejercicios: [ej("EJ-001"), ej("EJ-039")] }],
  };
  const montar = (bloqueados: string[], props: { alGuardar?: () => void; alDesbloquear?: () => void } = {}) => {
    const vista = render(
      <RutinaPropia
        perfil={perfil}
        bloqueados={bloqueados}
        confirmaciones={[]}
        inicial={inicial}
        alGuardar={props.alGuardar ?? vi.fn()}
        alDesbloquear={props.alDesbloquear ?? vi.fn()}
      />,
    );
    // REQ-F4-35: al editar, los ejercicios del día arrancan plegados; la persona los despliega para tocarlos.
    for (const b of screen.queryAllByRole("button", { name: /^Ejercicios \(\d+\)$/ })) fireEvent.click(b);
    return vista;
  };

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

describe("enlace a la rutina propia (REQ-F4-19)", () => {
  it("TST-F4-055 el Plan ya no repite 'Mi rutina propia': crear y editar rutinas se hace en Mis rutinas (D85)", () => {
    verPlan(datos());
    expect(screen.queryByRole("link", { name: "Mi rutina propia" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Atajos" })).toBeNull();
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

  it("TST-F4-037 la fila de la semana marca hoy aunque sea de descanso y la sesión del martes como pasada", () => {
    verPlan(tresDias());
    const semana = screen.getByRole("region", { name: "Esta semana" });
    expect(within(semana).getByLabelText(/^miércoles: .* \(hoy\)$/)).toHaveAttribute("aria-current", "date");
    expect(within(semana).getByLabelText("martes: ya pasó")).toBeInTheDocument();
  });

  it("TST-F4-038 'Tu plan' no trae la lista de 7 días ni selectores para mover sesiones", () => {
    verPlan(tresDias());
    expect(screen.queryByRole("heading", { name: "Tu semana" })).toBeNull();
    expect(screen.queryByText(/Mover esta sesión/)).toBeNull();
    expect(screen.queryByLabelText(/Mover la sesión/)).toBeNull();
  });
});

/** Un día sin sesión en el plan: el plan guardado tiene su único día el jueves y hoy es miércoles. */
const diaSinSesion = (o: Partial<DatosPlan> = {}) =>
  datos({
    vigente: { ...(datos().vigente as NonNullable<DatosPlan["vigente"]>), plan: { ...plan, diasSemana: [4] } },
    ...o,
  });

describe("siguiente paso (REQ-F4-15)", () => {
  it("TST-F4-039 en un día de descanso y sin tests, el pie del plan no ofrece ningún 'Seguir'", () => {
    verPlan(
      datos({
        vigente: { ...(datos().vigente as NonNullable<DatosPlan["vigente"]>), plan: { ...plan, diasSemana: [4] } },
      }),
    );
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
  });

  it("TST-F4-040 con sesión hoy sin empezar, la sesión se abre con 'Empezar sesión' y el pie no lo repite con 'Seguir'", () => {
    verPlan(datos());
    expect(screen.getByRole("link", { name: "Empezar sesión" })).toHaveAttribute("href", "/sesion");
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
  });

  it("TST-F4-041 sin plan elegido no hay botón 'Seguir'", () => {
    verPlan(datos({ vigente: null }));
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    cleanup();
    verPlan(datos({ vigente: null, sesionDeHoy: "en curso" }));
    expect(screen.queryByRole("link", { name: /Seguir|Retomar/ })).toBeNull();
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
  });
});

describe("después de entrenar (REQ-F4-16)", () => {
  it("TST-F4-042 con la sesión de hoy terminada no se ofrece empezarla de nuevo, dice que ya la terminó y no hay 'Seguir'", () => {
    verPlan(datos({ sesionDeHoy: "terminada" }));
    expect(screen.queryByRole("link", { name: /empezar a entrenar|Empezar sesión/ })).toBeNull();
    expect(screen.getAllByRole("status").some((e) => /Ya terminaste/.test(e.textContent ?? ""))).toBe(true);
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
  });

  it("TST-F4-043 con la sesión de hoy en curso, 'Retomar la sesión de hoy' la retoma y nada más; en un día sin sesión en el plan, la tarjeta 'Tenés una sesión en curso' la retoma con 'Retomar la sesión' y no hay 'Seguir'", () => {
    verPlan(datos({ sesionDeHoy: "en curso" }));
    expect(screen.getAllByRole("link", { name: /etomar la sesión/ })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Retomar la sesión de hoy" })).toHaveAttribute("href", "/sesion");
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
    cleanup();
    verPlan(diaSinSesion({ sesionDeHoy: "en curso" }));
    const tarjeta = screen.getByRole("region", { name: "Tenés una sesión en curso" });
    expect(tarjeta).toHaveClass("tarjeta", "sesion-hoy");
    expect(within(tarjeta).getByRole("heading", { level: 2 })).toBeInTheDocument();
    const retomar = within(tarjeta).getByRole("link", { name: "Retomar la sesión" });
    expect(retomar).toHaveAttribute("href", "/sesion");
    expect(retomar).toHaveClass("primario");
    expect(tarjeta).not.toHaveTextContent("Sesión de hoy:");
    expect(tarjeta).toHaveTextContent("Sin terminar:");
    expect(screen.getAllByRole("link", { name: /etomar/ })).toHaveLength(1);
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Empezar sesión" })).toBeNull();
  });

  it("TST-F4-043 en un día sin sesión en el plan y sin sesión en curso no hay tarjeta de retomar, ni 'Seguir'", () => {
    verPlan(diaSinSesion());
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Seguir|Retomar/ })).toBeNull();
  });

  it("TST-F4-043 en un día sin sesión en el plan con la sesión terminada se lee 'Ya terminaste la sesión de hoy.' y no hay tarjeta ni 'Seguir'", () => {
    verPlan(diaSinSesion({ sesionDeHoy: "terminada" }));
    expect(screen.getAllByRole("status").some((e) => e.textContent === "Ya terminaste la sesión de hoy.")).toBe(true);
    // TASK-D4-61: el aviso va con el estilo de aviso (tarjeta) de la app.
    expect(screen.getAllByRole("status").find((e) => e.textContent === "Ya terminaste la sesión de hoy.")).toHaveClass(
      "aviso",
    );
    expect(screen.queryByRole("region", { name: "Tenés una sesión en curso" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Seguir|Retomar/ })).toBeNull();
  });

  it("TST-F4-044 una sesión de hoy sin empezar sigue ofreciendo empezar; terminada, nunca", () => {
    verPlan(datos());
    expect(screen.getByRole("link", { name: "Empezar sesión" })).toBeInTheDocument();
    cleanup();
    verPlan(datos({ sesionDeHoy: "terminada" }));
    expect(screen.queryByRole("link", { name: /Empezar sesión|Retomar|Seguir/ })).toBeNull();
    cleanup();
    verPlan(diaSinSesion({ sesionDeHoy: "terminada" }));
    expect(screen.queryByRole("link", { name: /Empezar sesión|Retomar|Seguir/ })).toBeNull();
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

  it("TST-F4-047 la tarjeta de hoy trae etiqueta, minutos, cantidad de ejercicios y el botón; la semana dice hecho y marca hoy con borde, sin texto de estado", () => {
    verPlan(conDos({ diasHechos: ["2026-11-30"] }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy: Día B/ });
    expect(within(hoy).getByText("Fuerza")).toBeInTheDocument();
    // Duración y cantidad de ejercicios en grande, cada una con su etiqueta (pedido de Mauro: menos texto plano).
    const datos = [...hoy.querySelectorAll(".sesion-datos div")].map((d) => d.textContent);
    expect(datos[0]).toMatch(/^Duración\d+ min$/);
    expect(datos[1]).toBe("Ejercicios3");
    expect(within(hoy).getByRole("link", { name: "Empezar sesión" })).toHaveAttribute("href", "/sesion");
    const semana = screen.getByRole("region", { name: "Esta semana" });
    const lunes = within(semana).getByLabelText("lunes: hecha");
    expect(lunes).toHaveTextContent("hecho");
    const miercoles = within(semana).getByLabelText("miércoles: hoy");
    expect(miercoles).toHaveAttribute("aria-current", "date");
    expect(within(semana).getByLabelText("sábado: descanso")).toBeInTheDocument();
    // Sin texto de estado: hoy, el descanso y lo pendiente llevan el día y lo que toca, nada más.
    expect(estadoVisible(miercoles)).toBe("");
    expect(miercoles).toHaveTextContent(/^Xmiércoles/);
    const sabado = within(semana).getByLabelText("sábado: descanso");
    expect(estadoVisible(sabado)).toBe("");
    expect(sabado).toHaveTextContent(/^SsábadoLibre$/);
    // Ningún estado visible dice otra cosa que "hecho" o "pasó" (D71).
    const estados = [...semana.querySelectorAll(".camino-estado")].map((e) => e.textContent ?? "");
    expect(estados).toHaveLength(7);
    for (const e of estados) expect(e).toMatch(/^(hecho|pasó)?$/);
    // La parada de hoy es la más grande y lleva borde (DES-D4-30).
    expect(css).toMatch(
      /aria-current="date"\] \.camino-nodo\s*\{[^}]*width: 56px[^}]*border: 3px solid var\(--texto\)/,
    );
    expect(css).toMatch(/\.camino-nodo\s*\{[^}]*width: 44px/);
    // La sesión de hoy va antes que el camino, para que el botón de empezar no quede debajo (DES-D4-30).
    expect(hoy.compareDocumentPosition(semana) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F4-048 con la sesión terminada no se ofrece empezarla; en curso, el botón la retoma", () => {
    verPlan(conDos({ sesionDeHoy: "terminada", diasHechos: ["2026-12-02"] }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(hoy).toHaveTextContent("Ya terminaste la sesión de hoy.");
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
  const botonDias = () => within(seccion()).getByRole("button", { name: /^Días de tu rutina/ });
  /** "Días de tu rutina" arranca cerrado (REQ-F4-32): se abre antes de elegir los días. */
  const abrirDias = () => fireEvent.click(botonDias());
  const seccionMov = () => screen.getByRole("region", { name: "Movilidad y postura" });
  const botonPanel = () => within(seccionMov()).getByRole("button", { name: /^Movilidad y postura/ });
  const abrirPanel = () => {
    fireEvent.click(botonPanel());
    return within(seccionMov()).getByRole("group", { name: "Días de movilidad y postura" });
  };

  it("TST-F4-049 cada sesión tiene su selector de día y se guarda su día", async () => {
    const s = servicios();
    verPlan(conDos(), s);
    abrirDias();
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 1: Día A/), { target: { value: "2" } });
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "6" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    await waitFor(() => expect(s.guardarDias).toHaveBeenCalledWith([2, 6]));
    expect(await screen.findByText("Días de la rutina guardados.")).toBeInTheDocument();
  });

  it("TST-F4-049 una sesión puede ir antes que la anterior: se guarda por sesión, sin ordenar (D152)", async () => {
    const s = servicios();
    verPlan(conDos(), s);
    abrirDias();
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 1: Día A/), { target: { value: "7" } });
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    await waitFor(() => expect(s.guardarDias).toHaveBeenCalledWith([7, 4]));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(botonDias()).toHaveTextContent("· jueves y domingo");
  });

  it("TST-F4-049 un plan guardado sin orden muestra cada sesión con su día", () => {
    verPlan(conDos({ ...planDos, diasSemana: [7, 4] }));
    abrirDias();
    expect(within(seccion()).getByLabelText(/Sesión 1: Día A/)).toHaveValue("7");
    expect(within(seccion()).getByLabelText(/Sesión 2: Día B/)).toHaveValue("4");
  });

  it("TST-F4-050 dos sesiones el mismo día se rechazan con su explicación y no guarda", () => {
    const s = servicios();
    verPlan(conDos(), s);
    abrirDias();
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Cada sesión va en un día distinto.");
    expect(s.guardarDias).not.toHaveBeenCalled();
  });

  it("TST-F4-051 la movilidad puede repetir un día de fuerza y se guarda ordenada", async () => {
    const s = servicios();
    verMov(conDos({ ...planDos, diasMovilidad: [] }), s);
    const caja = abrirPanel();
    fireEvent.click(within(caja).getByLabelText("sábado"));
    fireEvent.click(within(caja).getByLabelText("lunes"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    await waitFor(() => expect(s.guardarMovilidad).toHaveBeenCalledWith([1, 6]));
  });

  it("TST-F4-052 sin días elegidos se ven marcados los propuestos", () => {
    verMov(conDos());
    const caja = abrirPanel();
    expect(within(caja).getByLabelText("martes")).toBeChecked();
    expect(within(caja).getByLabelText("lunes")).not.toBeChecked();
  });

  it("TST-F4-053 sin ningún día marcado se guarda la lista vacía", async () => {
    const s = servicios();
    verMov(conDos({ ...planDos, diasMovilidad: [2] }), s);
    const caja = abrirPanel();
    fireEvent.click(within(caja).getByLabelText("martes"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    await waitFor(() => expect(s.guardarMovilidad).toHaveBeenCalledWith([]));
  });

  it("TST-F4-074 el panel entra cerrado, se abre con un toque y su título resume los días; al guardar se cierra y los días siguen marcados", async () => {
    const s = servicios();
    verMov(conDos({ ...planDos, diasMovilidad: [] }), s);
    const boton = botonPanel();
    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(boton).toHaveTextContent("· sin días");
    const panel = document.getElementById(boton.getAttribute("aria-controls") ?? "");
    expect(panel).toHaveAttribute("hidden");
    const caja = abrirPanel();
    expect(botonPanel()).toHaveAttribute("aria-expanded", "true");
    expect(panel).not.toHaveAttribute("hidden");
    fireEvent.click(within(caja).getByLabelText("lunes"));
    fireEvent.click(within(caja).getByLabelText("sábado"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    await waitFor(() => expect(s.guardarMovilidad).toHaveBeenCalledWith([1, 6]));
    await waitFor(() => expect(botonPanel()).toHaveAttribute("aria-expanded", "false"));
    expect(botonPanel()).toHaveTextContent("· lunes y sábado");
    expect(panel).toHaveAttribute("hidden");
    const reabierta = abrirPanel();
    expect(within(reabierta).getByLabelText("lunes")).toBeChecked();
    expect(within(reabierta).getByLabelText("sábado")).toBeChecked();
    expect(within(reabierta).getByLabelText("martes")).not.toBeChecked();
  });

  it("TST-F4-075 si el guardado de la movilidad falla, el panel sigue abierto con los días y el error, y no dice que se guardó", async () => {
    const s = servicios();
    (s.guardarMovilidad as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("x"));
    verMov(conDos({ ...planDos, diasMovilidad: [] }), s);
    const caja = abrirPanel();
    fireEvent.click(within(caja).getByLabelText("lunes"));
    fireEvent.click(within(caja).getByLabelText("sábado"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar movilidad y postura" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_GUARDAR_DIAS);
    expect(botonPanel()).toHaveAttribute("aria-expanded", "true");
    expect(within(caja).getByLabelText("lunes")).toBeChecked();
    expect(within(caja).getByLabelText("sábado")).toBeChecked();
    expect(screen.queryByText("Días de movilidad y postura guardados.")).toBeNull();
    // Abierto el título no repite los días (REQ-F4-32 aplicado a movilidad); al cerrar sigue con los de antes.
    fireEvent.click(botonPanel());
    expect(botonPanel()).toHaveTextContent("· sin días");
  });

  it("TST-F4-074 hay 24 px de espacio entre las sesiones y 'Guardar días de la rutina'", () => {
    verPlan(conDos());
    abrirDias();
    expect(screen.getByRole("button", { name: "Guardar días de la rutina" })).toHaveClass("dias-rutina-guardar");
    expect(css).toMatch(/\.dias-rutina-guardar\s*\{[^}]*margin-top:\s*24px/);
  });

  const camino = () => screen.getByRole("region", { name: "Esta semana" });
  /** Los días que la semana del plan marca como de movilidad, por su nombre. */
  const diasMovilidadEnCamino = () =>
    Array.from(camino().querySelectorAll<HTMLElement>('li[data-tipo="movilidad"]')).map(
      (li) => (li.getAttribute("aria-label") ?? "").split(":")[0]?.toLowerCase() ?? "",
    );

  it("TST-F4-051 los días de movilidad elegidos, también uno de fuerza, se ven en el panel del Plan y en la semana del plan", () => {
    verMov(conDos({ ...planDos, diasMovilidad: [1, 6] }));
    // El panel no repite la lista de días arriba (pedido de Mauro): el título del panel los dice.
    expect(botonPanel()).toHaveTextContent("Movilidad y postura · lunes y sábado");
    expect(screen.queryByRole("heading", { name: "Movilidad y postura (opcional)" })).toBeNull();
    cleanup();
    verPlan(conDos({ ...planDos, diasMovilidad: [1, 6] }));
    expect(diasMovilidadEnCamino()).toContain("sábado");
  });

  it("TST-F4-052 TST-F4-053 sin elegir se ven los propuestos; con la lista vacía, ningún día de movilidad", () => {
    verMov(conDos());
    expect(botonPanel()).not.toHaveTextContent("· sin días");
    cleanup();
    verPlan(conDos());
    expect(diasMovilidadEnCamino().length).toBeGreaterThan(0);
    cleanup();
    verMov(conDos({ ...planDos, diasMovilidad: [] }));
    expect(botonPanel()).toHaveTextContent("· sin días");
    cleanup();
    verPlan(conDos({ ...planDos, diasMovilidad: [] }));
    expect(diasMovilidadEnCamino()).toEqual([]);
  });

  it("TST-F4-113 el panel de movilidad del Plan trae la tarjeta de la sesión con su duración, lo opcional en una línea y sin título ni lista repetidos", () => {
    verMov(conDos());
    abrirPanel();
    const a = screen.getByRole("link", { name: "Hacer una sesión de movilidad" });
    expect(document.getElementById(a.getAttribute("aria-describedby") ?? "")).toHaveTextContent(
      /^Unos \d+ min de movilidad y postura, cuando quieras\.$/,
    );
    expect(screen.getByText(/^Es opcional: si no las hacés/)).toBeInTheDocument();
    // Solo el título del panel: ningún otro encabezado ni la lista de días repetida.
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.queryByText(/: \d+ min, \d+ ejercicios$/)).toBeNull();
  });

  it("TST-F4-114 con 6 días y sin días propios, la línea de lo opcional suma el bloque de 8 minutos", () => {
    verMov(conDos({ ...planDos, diasSemana: [1, 2, 3, 4, 5, 6] }));
    abrirPanel();
    expect(screen.getByText(/^Es opcional:/)).toHaveTextContent(
      /una va como bloque de \d+ min al final de la sesión de fuerza más corta\.$/,
    );
    cleanup();
    verMov(conDos());
    abrirPanel();
    expect(screen.getByText(/^Es opcional:/)).not.toHaveTextContent("bloque");
  });

  it("TST-F4-111 los días de movilidad son tarjetas que se marcan al tocarlas y, abierto, el título no repite los días", () => {
    verMov(conDos({ ...planDos, diasMovilidad: [2] }));
    expect(botonPanel()).toHaveTextContent("Movilidad y postura · martes");
    const caja = abrirPanel();
    expect(botonPanel()).toHaveTextContent(/^Movilidad y postura$/);
    const martes = within(caja).getByLabelText("martes");
    const tarjeta = martes.closest("label") as HTMLElement;
    expect(tarjeta).toHaveClass("tarjeta", "dias-movilidad-dia");
    expect(tarjeta.querySelector(".dias-movilidad-marca svg")).not.toBeNull();
    const sabado = within(caja).getByLabelText("sábado");
    expect((sabado.closest("label") as HTMLElement).querySelector(".dias-movilidad-marca svg")).toBeNull();
    fireEvent.click(sabado);
    expect(sabado).toBeChecked();
    expect((sabado.closest("label") as HTMLElement).querySelector(".dias-movilidad-marca svg")).not.toBeNull();
    expect(css).toMatch(/label\.dias-movilidad-dia\s*\{[^}]*min-height:\s*44px/);
  });

  it("TST-F4-112 sin días de movilidad, ninguna tarjeta lleva tilde y cerrado dice 'sin días'", () => {
    verMov(conDos({ ...planDos, diasMovilidad: [] }));
    expect(botonPanel()).toHaveTextContent("Movilidad y postura · sin días");
    const caja = abrirPanel();
    expect(caja.querySelectorAll(".dias-movilidad-marca svg")).toHaveLength(0);
    expect(within(caja).getAllByRole("checkbox")).toHaveLength(7);
  });

  it("si el guardado falla se avisa", async () => {
    const s = servicios();
    (s.guardarDias as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("x"));
    verPlan(conDos(), s);
    abrirDias();
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos guardar los días");
  });

  it("TST-F4-108 'Días de tu rutina' arranca cerrado con los días en el título, se abre y al guardar se cierra con los días nuevos", async () => {
    const s = servicios();
    verPlan(conDos(), s);
    expect(botonDias()).toHaveAttribute("aria-expanded", "false");
    expect(botonDias()).toHaveTextContent("Días de tu rutina · lunes y miércoles");
    expect(within(seccion()).queryByRole("combobox")).toBeNull();
    abrirDias();
    expect(botonDias()).toHaveAttribute("aria-expanded", "true");
    expect(botonDias()).toHaveTextContent(/^Días de tu rutina$/);
    expect(within(seccion()).getAllByRole("combobox")).toHaveLength(2);
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    await waitFor(() => expect(s.guardarDias).toHaveBeenCalledWith([1, 5]));
    expect(await within(seccion()).findByRole("status")).toHaveTextContent("Días de la rutina guardados.");
    expect(botonDias()).toHaveAttribute("aria-expanded", "false");
    expect(botonDias()).toHaveTextContent("· lunes y viernes");
    abrirDias();
    fireEvent.click(botonDias());
    expect(botonDias()).toHaveAttribute("aria-expanded", "false");
    expect(within(seccion()).queryByRole("combobox")).toBeNull();
  });

  it("TST-F4-109 con un día rechazado o un guardado que falla, el panel sigue abierto y al cerrarlo dice los días de antes", async () => {
    const s = servicios();
    verPlan(conDos(), s);
    abrirDias();
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Cada sesión va en un día distinto.");
    expect(botonDias()).toHaveAttribute("aria-expanded", "true");
    expect(botonDias()).toHaveTextContent(/^Días de tu rutina$/);
    (s.guardarDias as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("x"));
    fireEvent.change(within(seccion()).getByLabelText(/Sesión 2: Día B/), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar días de la rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_GUARDAR_DIAS);
    expect(botonDias()).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByText("Días de la rutina guardados.")).toBeNull();
    fireEvent.click(botonDias());
    expect(botonDias()).toHaveTextContent("Días de tu rutina · lunes y miércoles");
  });
});

describe("elegir el tipo de rutina (REQ-F4-12, REQ-F4-13, D71)", () => {
  const avanzado: DatosPlan["perfil"] = { ...perfilBase, experiencia: "avanzado", diasPorSemana: 3 };
  const sinPlan = (perfil = avanzado) => datos({ vigente: null, perfil });
  const contador = () => screen.getByRole("group", { name: "Días por semana" }).querySelector("output");
  const radios = () => screen.getAllByRole("radio") as HTMLInputElement[];
  const tarjeta = (r: HTMLInputElement) => r.closest("label.opcion") as HTMLElement;

  it("TST-F4-070 el contador arranca en los días del perfil, sin selector, y las tarjetas muestran los tipos con la elegida marcada con tilde", () => {
    verPlan(sinPlan());
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(contador()).toHaveTextContent("3");
    expect(contador()).toHaveAttribute("aria-live", "polite");
    const tipos = tiposPara(3, enGimnasio("avanzado"));
    expect(radios()).toHaveLength(tipos.length);
    const marcados = radios().filter((r) => r.checked);
    expect(marcados).toHaveLength(1);
    expect(tarjeta(radios()[0] as HTMLInputElement)).toHaveTextContent("(recomendado)");
    // Solo la elegida lleva tilde y borde de acento.
    for (const r of radios()) {
      expect(tarjeta(r).querySelector("svg") !== null).toBe(r.checked);
      expect(tarjeta(r).dataset.elegida).toBe(String(r.checked));
    }
    expect(css).toMatch(/\.opcion\[data-elegida="true"\]\s*\{[^}]*var\(--acento\)/);
  });

  it("TST-F4-070 al tocar + el contador sube, las tarjetas son las de los nuevos días y la elección vuelve al recomendado", () => {
    verPlan(sinPlan());
    fireEvent.click(radios()[1] as HTMLInputElement);
    expect(radios()[1]?.checked).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Más días" }));
    expect(contador()).toHaveTextContent("4");
    expect(radios()).toHaveLength(tiposPara(4, enGimnasio("avanzado")).length);
    expect(radios()[0]?.checked).toBe(true);
    expect(radios().filter((r) => r.checked)).toHaveLength(1);
  });

  it("TST-F4-071 con 3 días y nivel avanzado hay una sola frase con 'Usar 4 días'; 'Usar este plan' guarda con 3 y 'Usar 4 días' pasa el contador a 4", async () => {
    const s = servicios();
    verPlan(sinPlan(), s);
    const aviso = avisoRecomendacion(3, "avanzado");
    if (aviso === null) throw new Error("el aviso debería existir");
    expect(screen.getAllByText(/recomendamos/)).toHaveLength(1);
    expect(screen.getByText(`${aviso.texto}.`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Usar este plan" }));
    await waitFor(() =>
      expect(s.elegirPlantilla).toHaveBeenCalledWith(tiposPara(3, enGimnasio("avanzado"))[0]?.id, diasPropuestos(3)),
    );
    fireEvent.click(screen.getByRole("button", { name: `Usar ${aviso.diasSugeridos} días` }));
    expect(contador()).toHaveTextContent(String(aviso.diasSugeridos));
    expect(screen.queryByRole("button", { name: /^Usar \d/ })).toBeNull();
    expect(screen.getAllByText(/recomendamos/)).toHaveLength(1);
  });

  it("TST-F4-162 'Usar este plan' con cuerpo completo de 4 días guarda los días separados", async () => {
    const s = servicios();
    verPlan(sinPlan(), s);
    fireEvent.click(screen.getByRole("button", { name: "Más días" }));
    const i = tiposPara(4, enGimnasio("avanzado")).findIndex((t) => t.id === "T4b");
    fireEvent.click(radios()[i] as HTMLInputElement);
    fireEvent.click(screen.getByRole("button", { name: "Usar este plan" }));
    await waitFor(() => expect(s.elegirPlantilla).toHaveBeenCalledWith("T4b", [1, 3, 5, 6]));
  });

  it("TST-F4-071 el + no pasa del máximo ni el − baja del mínimo", () => {
    verPlan(sinPlan());
    const menos = screen.getByRole("button", { name: "Menos días" });
    const mas = screen.getByRole("button", { name: "Más días" });
    for (let i = 0; i < 10; i++) fireEvent.click(menos);
    expect(contador()).toHaveTextContent(String(DIAS_MIN));
    expect(menos).toBeDisabled();
    expect(mas).toBeEnabled();
    for (let i = 0; i < 10; i++) fireEvent.click(mas);
    expect(contador()).toHaveTextContent(String(DIAS_MAX));
    expect(mas).toBeDisabled();
    expect(menos).toBeEnabled();
  });

  it("TST-F4-071 con los días dentro del rango no hay botón 'Usar N días' y la frase es la del rango", () => {
    verPlan(sinPlan({ ...avanzado, diasPorSemana: 5 }));
    expect(screen.queryByRole("button", { name: /^Usar \d/ })).toBeNull();
    expect(screen.getAllByText(/recomendamos/)).toHaveLength(1);
    expect(screen.getByText(/Para tu nivel recomendamos 4 a 6 días/)).toBeInTheDocument();
  });

  it("TST-F4-029 un principiante con 6 días sigue viendo el aviso de empezar con menos y puede seguir igual", async () => {
    const s = servicios();
    verPlan(sinPlan({ ...perfilBase, experiencia: "principiante", diasPorSemana: 6 }), s);
    expect(screen.getAllByRole("status").some((e) => /conviene empezar con menos/.test(e.textContent ?? ""))).toBe(
      true,
    );
    fireEvent.click(screen.getByRole("button", { name: "Usar este plan" }));
    await waitFor(() => expect(s.elegirPlantilla).toHaveBeenCalled());
  });
});

describe("pestañas fijas (REQ-F4-26, D85)", () => {
  it("TST-F4-089 las pestañas del plan y de Mi perfil quedan fijas justo debajo del encabezado", () => {
    expect(css).toMatch(/\.secciones\s*\{[^}]*position:\s*sticky[^}]*top:\s*var\(--alto-encabezado\)/);
    expect(css).toMatch(/\.encabezado\s*\{[^}]*min-height:\s*var\(--alto-encabezado\)/);
  });

  it("TST-F4-090 las pestañas fijas tienen fondo opaco y quedan por debajo del encabezado", () => {
    const reglas = (sel: RegExp) => [...css.matchAll(sel)].map((m) => m[1]).join(" ");
    const secciones = reglas(/\.secciones\s*\{([^}]*)\}/g);
    const encabezado = reglas(/\.encabezado\s*\{([^}]*)\}/g);
    expect(secciones).toMatch(/background:\s*var\(--fondo\)/);
    const z = (b: string) => Number(/z-index:\s*(\d+)/.exec(b)?.[1]);
    expect(z(secciones)).toBeLessThan(z(encabezado));
    expect(z(secciones)).toBeGreaterThan(0);
  });
});

describe("Seguir con el personaje ya visto (REQ-F4-15, D85)", () => {
  it("TST-F4-086 con todo hecho y el personaje ya visto, 'Seguir' no aparece", () => {
    verPlan(
      datos({
        vigente: { ...(datos().vigente as NonNullable<DatosPlan["vigente"]>), plan: { ...plan, diasSemana: [4] } },
      }),
    );
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
  });

  it("TST-F4-087 sin haber visto el personaje tampoco hay 'Seguir': al personaje se llega por su pestaña", () => {
    verPlan(
      datos({
        vigente: { ...(datos().vigente as NonNullable<DatosPlan["vigente"]>), plan: { ...plan, diasSemana: [4] } },
      }),
    );
    expect(screen.queryByRole("link", { name: /Seguir/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /ver mi personaje/ })).toBeNull();
  });
});

describe("atajos como tarjetas (REQ-F4-24, D71)", () => {
  it("TST-F4-076 la tarjeta-botón de movilidad vive en el panel de movilidad del Plan, con ícono, título y explicación, y lleva a su pantalla", () => {
    verPlan(datos());
    // El panel entra cerrado: la tarjeta no se ve hasta abrirlo.
    expect(screen.queryByRole("link", { name: "Hacer una sesión de movilidad" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Movilidad y postura/ }));
    expect(screen.queryByRole("heading", { name: "Movilidad y postura (opcional)" })).toBeNull();
    const destinos = {
      "Hacer una sesión de movilidad": "/sesion/movilidad",
    };
    for (const [titulo, href] of Object.entries(destinos)) {
      const a = screen.getByRole("link", { name: titulo });
      expect(a).toHaveAttribute("href", href);
      expect(a).toHaveClass("atajo");
      expect(a.querySelector("svg")).not.toBeNull();
      const explicacion = document.getElementById(a.getAttribute("aria-describedby") ?? "");
      expect((explicacion?.textContent ?? "").length).toBeGreaterThan(0);
      expect(a).toContainElement(explicacion);
    }
    expect(css).toMatch(/a\.atajo\s*\{[^}]*min-height:\s*(4[4-9]|[5-9]\d)px/);
  });

  it("TST-F4-092 el Plan trae el panel de movilidad y postura cerrado, debajo de los días de cada sesión de fuerza", () => {
    verPlan(datos());
    const dias = screen.getByRole("region", { name: "Días de tu rutina" });
    const mov = screen.getByRole("region", { name: "Movilidad y postura" });
    expect(dias.compareDocumentPosition(mov) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(mov).getByRole("button", { name: /^Movilidad y postura/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("TST-F4-077 sin plan ve 'Armar mi propia rutina' como tarjeta-botón y no 'Hacer una sesión de movilidad'", () => {
    verPlan(datos({ vigente: null }));
    const armar = screen.getByRole("link", { name: "Armar mi propia rutina" });
    expect(armar).toHaveClass("atajo");
    expect(armar).toHaveAttribute("href", "/plan/rutina");
    expect(screen.queryByRole("link", { name: "Hacer una sesión de movilidad" })).toBeNull();
    // Sin plan elegido no hay panel de movilidad (REQ-F4-24).
    expect(screen.queryByRole("region", { name: "Movilidad y postura" })).toBeNull();
  });
});

describe("la semana con hecho y pasó (REQ-F4-18, D71)", () => {
  // Hoy jueves 3 de diciembre: fuerza lunes, miércoles y viernes; movilidad opcional el martes.
  const JUEVES = new Date(2026, 11, 3, 12, 0).getTime();
  const v: VersionRutina = {
    id: "v1",
    rutinaId: "r1",
    creadaEn: 1,
    dias: ["Push A", "Pull A", "Piernas A"].map((nombre) => ({ nombre, ejercicios: [ej("EJ-025")] })),
  };
  const conMov = (o: Partial<DatosPlan> = {}) =>
    datos({
      vigente: {
        origen: "propia",
        tipo: null,
        version: v,
        plan: { ...plan, diasSemana: [1, 3, 5], diasMovilidad: [2] },
      },
      ahora: JUEVES,
      diasHechos: ["2026-11-30"],
      ...o,
    });
  const celdas = () => within(screen.getByRole("region", { name: "Esta semana" })).getAllByRole("listitem");

  it("TST-F4-072 lunes y martes dicen hecho en verde, el miércoles pasó en rojo y el resto queda en blanco con solo su letra; el jueves lleva el borde de hoy", () => {
    verPlan(conMov({ diasMovilidadHechos: ["2026-12-01"] }));
    const [lun, mar, mie, jue, vie, sab, dom] = celdas() as HTMLElement[];
    for (const c of [lun, mar]) {
      expect(c?.dataset.estado).toBe("hecha");
      expect(c).toHaveTextContent(/hecho$/);
    }
    expect(mie?.dataset.estado).toBe("ya pasó");
    expect(mie).toHaveTextContent(/pasó$/);
    for (const c of [jue, vie, sab, dom]) expect(estadoVisible(c as HTMLElement)).toBe("");
    // Cada parada dice su día y lo que toca (DES-D4-30).
    expect(lun).toHaveTextContent(/^LlunesPush Ahecho$/);
    expect(mar).toHaveTextContent(/^MmartesMovilidadhecho$/);
    expect(vie).toHaveTextContent(/^VviernesPiernas A$/);
    expect(sab).toHaveTextContent(/^SsábadoLibre$/);
    expect(jue).toHaveAttribute("aria-current", "date");
    expect(celdas().filter((c) => c.hasAttribute("aria-current"))).toHaveLength(1);
    expect(css).toMatch(/data-estado="hecha"\] \.camino-nodo\s*\{[^}]*var\(--exito\)/);
    expect(css).toMatch(/data-estado="ya pasó"\] \.camino-nodo\s*\{[^}]*var\(--peligro\)/);
  });

  it("TST-F4-073 con el martes de movilidad sin hacer dice pasó y no mov; cada día dice su estado completo en el nombre accesible", () => {
    verPlan(conMov());
    const [, mar] = celdas() as [HTMLElement, HTMLElement];
    expect(mar.dataset.estado).toBe("ya pasó");
    expect(mar).toHaveTextContent(/pasó$/);
    expect(estadoVisible(mar)).toBe("pasó");
    expect(estadoVisible(mar)).not.toMatch(/mov/i);
    expect(screen.getByLabelText("martes: ya pasó")).toBeInTheDocument();
    expect(screen.getByLabelText("viernes: pendiente")).toBeInTheDocument();
    expect(screen.getByLabelText("sábado: descanso")).toBeInTheDocument();
    for (const c of celdas()) expect(c.getAttribute("aria-label") ?? "").toMatch(/^\p{L}+: [\p{L} ]+/u);
  });

  it("TST-F4-073 una movilidad opcional de hoy o de más adelante sigue como 'movilidad opcional', sin texto visible", () => {
    verPlan(
      conMov({
        vigente: {
          origen: "propia",
          tipo: null,
          version: v,
          plan: { ...plan, diasSemana: [1, 3, 5], diasMovilidad: [4, 6] },
        },
      }),
    );
    expect(estadoVisible(screen.getByLabelText(/^jueves: movilidad opcional/))).toBe("");
    expect(screen.getByLabelText("sábado: movilidad opcional")).toHaveTextContent(/^SsábadoMovilidad$/);
  });
});

describe("la sesión terminada se pliega (REQ-F4-16)", () => {
  it("TST-F4-078 con la sesión de hoy terminada la rutina queda plegada bajo 'Ver la sesión' y se abre con un toque", () => {
    verPlan(datos({ sesionDeHoy: "terminada" }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    const resumen = within(hoy).getByText("Ver la sesión");
    const detalle = resumen.closest("details");
    expect(detalle).not.toBeNull();
    expect(detalle).not.toHaveAttribute("open");
    // La flecha hacia abajo la dibuja la hoja de estilos sobre esta clase; sin ella el resumen no parece abrible.
    expect(resumen).toHaveClass("desplegable");
    expect(detalle).toContainElement(within(hoy).getByText(nombreDe("EJ-025") ?? "", { exact: false }));
    fireEvent.click(resumen);
    expect(detalle).toHaveAttribute("open");
  });

  it("TST-F4-079 sin terminar y en curso, la rutina de hoy también arranca plegada bajo 'Ver la sesión', con la ficha a la derecha", () => {
    for (const estado of [null, "en curso"] as const) {
      const { unmount } = verPlan(datos({ sesionDeHoy: estado }));
      const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
      const resumen = within(hoy).getByText("Ver la sesión");
      expect(resumen).toHaveClass("desplegable");
      const detalle = resumen.closest("details");
      expect(detalle).not.toHaveAttribute("open");
      // Toda la rutina (calentamiento, ejercicios y lo que siga) va adentro del plegable, nada suelto en la tarjeta.
      for (const h3 of hoy.querySelectorAll("h3")) expect(detalle).toContainElement(h3 as HTMLElement);
      const filas = hoy.querySelectorAll(".ejercicios-hoy .fila-ejercicio");
      expect(filas.length).toBeGreaterThan(0);
      // "Series × repeticiones" en la ficha, último elemento de la fila (la que el estilo deja a la derecha).
      for (const fila of filas) {
        expect(fila.lastElementChild).toHaveClass("fila-ejercicio-ficha");
        expect(fila.lastElementChild?.textContent).toMatch(/\d+ × /);
      }
      fireEvent.click(resumen);
      expect(detalle).toHaveAttribute("open");
      unmount();
    }
  });
});

describe("marca de nivel en la alternativa sugerida (REQ-F2-03, D76)", () => {
  // Biblioteca real: en casa con barra de dominadas y el hombro declarado, la alternativa de las dominadas con lastre
  // (carga alta para hombro) es la de su mismo patrón y músculo que queda disponible: las dominadas, de nivel intermedio
  // (TASK-F2-14: la alternativa siempre es del mismo patrón). Sin bloqueos.
  const conNivel = (experiencia: "principiante" | "intermedio") =>
    datos({
      ids: ["EJ-045"],
      perfil: {
        ...perfilBase,
        lugar: "casa",
        equipo: ["barra de dominadas"],
        experiencia,
        zonasSensibles: ["hombro"],
      },
    });
  const filaSugerida = () => {
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    const fila = within(hoy)
      .getAllByRole("listitem")
      .find((li) => /Alternativa sugerida/.test(li.textContent ?? ""));
    if (fila === undefined) throw new Error("falta la alternativa sugerida");
    return fila;
  };

  it("TST-F2-028 una principiante ve la alternativa intermedia en su plan, con la marca 'Intermedio' amarilla", () => {
    expect(ejercicioPorId("EJ-044")?.nivel).toBe("intermedio");
    verPlan(conNivel("principiante"));
    const fila = filaSugerida();
    // Con el punto: "Dominadas" sola también está en el nombre del ejercicio marcado.
    expect(fila).toHaveTextContent(`Alternativa sugerida: ${nombreDe("EJ-044") ?? "?"}.`);
    expect(within(fila).getByText("Intermedio")).toHaveClass("marca-nivel", "marca-nivel-amarillo");
  });

  it("TST-F2-029 una intermedia ve la misma alternativa en su plan, sin ninguna marca de nivel", () => {
    verPlan(conNivel("intermedio"));
    const fila = filaSugerida();
    // Con el punto: "Dominadas" sola también está en el nombre del ejercicio marcado.
    expect(fila).toHaveTextContent(`Alternativa sugerida: ${nombreDe("EJ-044") ?? "?"}.`);
    expect(fila.querySelector(".marca-nivel")).toBeNull();
  });
});

describe("filas de botones de las recomendaciones (AF-05, DES-D4-33)", () => {
  it("TST-F1-041 'Aceptar' y 'Rechazar' de cada propuesta van juntos en una fila de botones", () => {
    render(
      <Recomendaciones
        propuestas={[{ id: "p1", tipo: "calentamiento", a: ["cadera"] }]}
        alAceptar={vi.fn()}
        alRechazar={vi.fn()}
      />,
    );
    const aceptar = screen.getByRole("button", { name: "Aceptar" });
    const rechazar = screen.getByRole("button", { name: "Rechazar" });
    expect(aceptar.parentElement).toHaveClass("fila-botones");
    expect(rechazar.parentElement).toBe(aceptar.parentElement);
  });
});

describe("exportar una rutina desde Mis rutinas (REQ-F4-30, DES-F4-11)", () => {
  const torsoYPierna: RutinaDeLaLista = {
    id: "r-tp",
    nombre: "Torso y pierna",
    activa: false,
    dias: [
      { nombre: "Torso A", ejercicios: [ej("EJ-025"), ej("EJ-042")] },
      { nombre: "Pierna A", ejercicios: [ej("EJ-003")] },
      { nombre: "Torso B", ejercicios: [ej("EJ-035"), ej("EJ-047")] },
      { nombre: "Pierna B", ejercicios: [ej("EJ-060")] },
    ],
  };
  const montarLista = (compartir: Compartir) =>
    render(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas
          rutinas={[torsoYPierna]}
          alEmpezar={vi.fn()}
          alDuplicar={vi.fn(async () => "")}
          alEliminar={vi.fn(async () => undefined)}
          compartir={compartir}
        />
      </Router>,
    );
  const exportar = () => {
    fireEvent.click(screen.getByRole("button", { name: "Más acciones de Torso y pierna" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Exportar" }));
  };

  it("TST-F10-005 el mensaje de una acción va arriba de la lista de rutinas, no al final de la pantalla", async () => {
    const copiar = vi.fn(async (_texto: string) => undefined);
    montarLista({ compartir: vi.fn(async () => undefined), copiar });
    exportar();
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Exportar Torso y pierna" })).getByRole("button", { name: "Copiar" }),
    );
    const estado = await screen.findByRole("status");
    const lista = screen.getByRole("list");
    // El mensaje precede a la lista en el orden del documento (PV-15, PV-33).
    expect(estado.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F4-102 al elegir copiar, copia el texto v1 con los 4 días y los 6 ejercicios, sin datos de la persona, y lo confirma", async () => {
    const copiar = vi.fn(async (_texto: string) => undefined);
    const compartir = vi.fn(async () => undefined);
    montarLista({ compartir, copiar });
    exportar();
    const ventana = screen.getByRole("dialog", { name: "Exportar Torso y pierna" });
    fireEvent.click(within(ventana).getByRole("button", { name: "Copiar" }));
    await waitFor(() => expect(copiar).toHaveBeenCalledTimes(1));
    expect(compartir).not.toHaveBeenCalled();
    const texto = copiar.mock.calls[0]?.[0] ?? "";
    expect(texto.startsWith("ArgFit · rutina")).toBe(true);
    expect(texto).toContain("Torso y pierna");
    expect(texto.split("\n").filter((l) => l.startsWith("Día "))).toHaveLength(4);
    const lineas = texto.split("\n").filter((l) => l.startsWith("- "));
    expect(lineas).toHaveLength(6);
    for (const l of lineas) expect(l).toMatch(/· 3 × 8-12 · 60 s \[EJ-\d{3}\]$/);
    expect(texto).not.toMatch(/kg|lb|zona|dolor|lumbar/i);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("status")).toHaveTextContent(/Copiaste Torso y pierna/);
    expect(screen.getByRole("button", { name: "Más acciones de Torso y pierna" })).toHaveFocus();
  });

  it("TST-F4-102 compartir usa lo que tenga el dispositivo y confirma que compartió; si se cancela, no dice nada", async () => {
    const compartir = vi
      .fn<NonNullable<Compartir["compartir"]>>()
      .mockRejectedValueOnce(Object.assign(new Error("cancelado"), { name: "AbortError" }))
      .mockResolvedValueOnce(undefined);
    const copiar = vi.fn(async () => undefined);
    montarLista({ compartir, copiar });
    exportar();
    const boton = within(screen.getByRole("dialog")).getByRole("button", { name: "Compartir" });
    fireEvent.click(boton);
    await waitFor(() => expect(compartir).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(boton).toBeEnabled());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
    expect(copiar).not.toHaveBeenCalled();
    fireEvent.click(boton);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/Compartiste Torso y pierna/));
    expect(compartir.mock.calls[1]?.[0]).toMatch(/^ArgFit · rutina v1/);
  });

  it("TST-F4-102 la ventana lleva 'Cerrar' secundario y el principal a su derecha: 'Compartir', o 'Copiar' si es lo único", () => {
    // TASK-D4-60 (DES-D4-43): mismo modelo que "Todavía no", con las acciones a la derecha.
    const nombres = (ventana: HTMLElement) =>
      within(ventana)
        .getAllByRole("button")
        .map((b) => b.textContent);
    const principal = (ventana: HTMLElement) =>
      within(ventana)
        .getAllByRole("button")
        .filter((b) => b.classList.contains("primario"))
        .map((b) => b.textContent);
    // Con los dos: Cerrar, Copiar (secundario) y Compartir (principal).
    montarLista({ compartir: vi.fn(async () => undefined), copiar: vi.fn(async () => undefined) });
    exportar();
    let ventana = screen.getByRole("dialog", { name: "Exportar Torso y pierna" });
    expect(nombres(ventana)).toEqual(["Cerrar", "Copiar", "Compartir"]);
    expect(principal(ventana)).toEqual(["Compartir"]);
    expect(within(ventana).getByRole("button", { name: "Cerrar" }).parentElement).toHaveClass(
      "ventana-acciones-derecha",
    );
    cleanup();
    // Solo copiar: Copiar pasa a ser el principal.
    montarLista({ compartir: null, copiar: vi.fn(async () => undefined) });
    exportar();
    ventana = screen.getByRole("dialog", { name: "Exportar Torso y pierna" });
    expect(nombres(ventana)).toEqual(["Cerrar", "Copiar"]);
    expect(principal(ventana)).toEqual(["Copiar"]);
    cleanup();
    // Sin copiar ni compartir: solo Cerrar, también a la derecha.
    montarLista({ compartir: null, copiar: null });
    exportar();
    ventana = screen.getByRole("dialog", { name: "Exportar Torso y pierna" });
    expect(nombres(ventana)).toEqual(["Cerrar"]);
    expect(within(ventana).getByRole("button", { name: "Cerrar" }).parentElement).toHaveClass(
      "ventana-acciones-derecha",
    );
  });

  it("TST-F4-103 sin copiar ni compartir muestra el texto seleccionado en un cuadro y no dice que lo copió", () => {
    montarLista({ compartir: null, copiar: null });
    exportar();
    const ventana = screen.getByRole("dialog");
    const cuadro = within(ventana).getByRole("textbox", { name: "Texto de la rutina" }) as HTMLTextAreaElement;
    expect(cuadro).toHaveAttribute("readonly");
    expect(cuadro.value.startsWith("ArgFit · rutina v1")).toBe(true);
    expect(cuadro.selectionStart).toBe(0);
    expect(cuadro.selectionEnd).toBe(cuadro.value.length);
    expect(within(ventana).queryByRole("button", { name: "Copiar" })).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(document.body).not.toHaveTextContent(/Copiaste|Compartiste/);
  });

  it("TST-F4-103 si copiar falla, también muestra el texto para copiarlo a mano, sin decir que lo copió", async () => {
    montarLista({ compartir: null, copiar: vi.fn(async () => Promise.reject(new Error("sin permiso"))) });
    exportar();
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Copiar" }));
    expect(await screen.findByRole("textbox", { name: "Texto de la rutina" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("TST-F4-103 del navegador toma compartir y copiar solo si existen", () => {
    expect(compartirDelNavegador({})).toEqual({ compartir: null, copiar: null });
    const writeText = vi.fn(async () => undefined);
    const conPortapapeles = compartirDelNavegador({ clipboard: { writeText } as unknown as Clipboard });
    expect(conPortapapeles.compartir).toBeNull();
    expect(conPortapapeles.copiar).not.toBeNull();
  });
});

describe("entrar directo a la sesión desde el plan (REQ-F5-26, DES-F5-07)", () => {
  afterEach(() => {
    vi.useRealTimers();
    window.history.replaceState(null, "", "/");
  });
  /** Toca el enlace y devuelve el estado del historial con el que se navegó a la sesión. */
  const tocar = (enlace: HTMLElement) => {
    window.history.replaceState(null, "", "/plan");
    fireEvent.click(enlace);
    expect(window.location.pathname).toBe("/sesion");
    return window.history.state as unknown;
  };

  it("TST-F5-075 'Empezar sesión' lleva a la sesión con el permiso: la hora del toque", () => {
    verPlan(datos());
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    const empezar = within(hoy).getByRole("link", { name: "Empezar sesión" });
    // Sigue siendo un enlace a la sesión (se puede abrir en otra pestaña), no un botón.
    expect(empezar).toHaveAttribute("href", "/sesion");
    // El toque llega un minuto después de dibujar el plan: el permiso lleva la hora del toque, no la del dibujo.
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 60_000 });
    const estado = tocar(empezar) as { empezar?: unknown } | null;
    expect(typeof estado?.empezar).toBe("number");
    expect(Math.abs(Number(estado?.empezar) - Date.now())).toBeLessThan(1_000);
  });

  it("TST-F5-076 con la sesión de hoy en curso, 'Retomar la sesión de hoy' no lleva el permiso", () => {
    verPlan(datos({ sesionDeHoy: "en curso" }));
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    expect(tocar(within(hoy).getByRole("link", { name: "Retomar la sesión de hoy" }))).toBeNull();
  });
});

describe("calentamiento y vuelta a la calma de hoy según los ejercicios del día (REQ-F4-04, D128)", () => {
  const delPatron = (patron: string, n: number) =>
    BIBLIOTECA.filter((e) => e.tipo === "fuerza" && e.patron === patron)
      .slice(0, n)
      .map((e) => e.id);
  /** Los nombres de la lista que sigue al título del bloque (`Calentamiento · 5 min`, `Vuelta a la calma · …`). */
  const listaDe = (titulo: RegExp): string[] => {
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    let el: Element | null = within(hoy).getByRole("heading", { name: titulo }).nextElementSibling;
    while (el !== null && el.tagName !== "UL") el = el.nextElementSibling;
    return [...(el?.querySelectorAll(".fila-ejercicio-nombre") ?? [])].map((x) => x.textContent ?? "");
  };
  /** Lo que arma la sesión con los ejercicios de hoy (los mismos de `ejerciciosDeHoy`, que van a la foto del plan). */
  const esperado = (d: DatosPlan) => {
    const dia = d.vigente?.version.dias[0] ?? { nombre: "", ejercicios: [] };
    const deHoy = ejerciciosDeHoy(dia, d.perfil, d.bloqueados, d.confirmaciones, d.propios ?? []);
    const vigentes = calentamientoVigente(d.tests, d.confirmaciones);
    const zonas = zonasDeLaSesion(
      patronesDeLaSesion(
        deHoy.ejercicios.map((x) => x.ejercicio.ejercicioId),
        [...BIBLIOTECA, ...(d.propios ?? [])],
      ),
      vigentes,
    );
    const cal = armarCalentamiento(d.perfil, d.tests, d.bloqueados, vigentes, zonas);
    const cierre = cierrePostura(d.perfil, d.tests, d.bloqueados);
    const calma = vueltaALaCalma(
      d.perfil,
      d.tests,
      d.bloqueados,
      [...cal.ejercicios, ...(cierre?.ejercicios ?? [])].map((p) => p.ejercicioId),
      zonas,
    );
    const nombres = (pasos: readonly { ejercicioId: string }[]) => pasos.map((p) => nombreDe(p.ejercicioId) ?? "");
    return { cal: nombres(cal.ejercicios), calma: nombres(calma) };
  };

  it("TST-F4-132 un día de empuje y uno de piernas muestran calentamientos distintos, los mismos que arma la sesión", () => {
    const vistos: string[][] = [];
    for (const ids of [delPatron("empuje", 2), delPatron("piernas", 2)]) {
      const d = datos({ ids });
      verPlan(d);
      const { cal, calma } = esperado(d);
      expect(listaDe(/^Calentamiento/)).toEqual(cal);
      expect(listaDe(/^Estiramientos/)).toEqual(calma);
      expect(cal).toHaveLength(4);
      vistos.push(cal);
      cleanup();
    }
    expect(vistos[0]).not.toEqual(vistos[1]);
  });

  it("TST-F4-132 con un ejercicio bloqueado por dolor, el Plan usa los de hoy (con su alternativa), como la sesión", () => {
    const d = datos({
      ids: [...delPatron("empuje", 1), ...delPatron("piernas", 1)],
      bloqueados: delPatron("empuje", 1),
    });
    verPlan(d);
    expect(listaDe(/^Calentamiento/)).toEqual(esperado(d).cal);
    expect(listaDe(/^Estiramientos/)).toEqual(esperado(d).calma);
  });

  it("TST-F6-173 con la rodilla dolida, el Plan no lista movilidad que la mueve", () => {
    const d = datos({ ids: delPatron("piernas", 2), movilidadExcluida: MUEVE_LA_ZONA.rodilla ?? [] });
    verPlan(d);
    const nombres = (MUEVE_LA_ZONA.rodilla ?? []).map((id) => nombreDe(id) ?? "");
    const lista = [...listaDe(/^Calentamiento/), ...listaDe(/^Estiramientos/)];
    expect(lista.length).toBeGreaterThan(4);
    for (const n of lista) expect(nombres).not.toContain(n);
  });

  it("TST-F4-009 sin test: con ejercicios que aportan zonas avisa que sale de los de hoy; solo de core, el aviso general", () => {
    verPlan(datos({ ids: delPatron("empuje", 2) }));
    expect(screen.getByRole("region", { name: /Sesión de hoy/ })).toHaveTextContent(AVISO_SESION_SIN_TEST);
    cleanup();
    const core = datos({ ids: delPatron("core", 2) });
    verPlan(core);
    expect(screen.getByRole("region", { name: /Sesión de hoy/ })).toHaveTextContent(AVISO_SIN_TEST);
    expect(listaDe(/^Calentamiento/)).toEqual(esperado(core).cal);
  });
});

describe("tarjeta 'Movilidad de hoy' con 'Empezar movilidad' (REQ-F4-11, DES-D4-45)", () => {
  // Hoy miércoles (día 3): con fuerza el miércoles, o solo con movilidad si la fuerza cae el viernes.
  const conMovilidad = (diasSemana: number[], diasMovilidad: number[], o: Partial<DatosPlan> = {}) =>
    datos({
      vigente: {
        origen: "propia",
        tipo: null,
        version: version(["EJ-025", "EJ-001", "EJ-039"]),
        plan: { ...plan, diasSemana, diasMovilidad },
      },
      ...o,
    });
  const tarjeta = () => screen.getByRole("region", { name: "Movilidad de hoy" });
  const abiertos = () => document.querySelectorAll("details[open]").length;

  it("TST-F4-143 en un día de movilidad la tarjeta se ve sin abrir nada, con la duración y un enlace a /sesion/movilidad con ícono y texto", () => {
    verPlan(conMovilidad([5], [3]));
    expect(abiertos()).toBe(0);
    const t = tarjeta();
    expect(within(t).getByRole("heading", { name: "Movilidad de hoy" })).toBeVisible();
    // La duración va en la misma fila que el título, como "N min" (sin "Unos"), con el ícono de reloj decorativo.
    const titulo = within(t).getByRole("heading", { name: "Movilidad de hoy" });
    const fila = titulo.parentElement as HTMLElement;
    expect(fila).toHaveClass("titulo-con-dato");
    const dato = fila.querySelector(".dato-titulo") as HTMLElement;
    expect(dato.textContent).toMatch(/^\d+ min$/);
    expect(dato.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(t).not.toHaveTextContent(/unos/i);
    expect(css).toMatch(/\.titulo-con-dato\s*\{[^}]*align-items:\s*baseline[^}]*justify-content:\s*space-between/);
    expect(css).toMatch(/\.dato-titulo\s*\{[^}]*white-space:\s*nowrap[^}]*color:\s*var\(--texto-suave\)/);
    const enlace = within(t).getByRole("link", { name: "Empezar movilidad" });
    expect(enlace).toHaveAttribute("href", "/sesion/movilidad");
    expect(enlace).toHaveClass("boton-movilidad");
    const icono = enlace.querySelector("svg");
    expect(icono).not.toBeNull();
    expect(icono).toHaveAttribute("aria-hidden", "true");
    // El estilo usa solo variables del tema: azul de la app con su texto de contraste.
    expect(css).toMatch(/a\.boton-movilidad\s*\{[^}]*background:\s*var\(--acento\)[^}]*color:\s*var\(--sobre-acento\)/);
  });

  it("TST-F4-144 un día sin movilidad no tiene la tarjeta", () => {
    verPlan(conMovilidad([3], [2]));
    expect(screen.queryByRole("region", { name: "Movilidad de hoy" })).toBeNull();
    expect(screen.queryByRole("link", { name: /movilidad/i })).toBeNull();
  });

  it("TST-F4-144 con la movilidad de hoy ya hecha dice 'Ya hiciste la movilidad de hoy.' y no ofrece el botón", () => {
    verPlan(conMovilidad([5], [3], { diasMovilidadHechos: ["2026-12-02"] }));
    expect(within(tarjeta()).getByRole("status")).toHaveTextContent("Ya hiciste la movilidad de hoy.");
    expect(within(tarjeta()).queryByRole("link")).toBeNull();
  });

  it("TST-F4-145 un día con fuerza y movilidad muestra los dos botones: el de movilidad después y con otra clase", () => {
    verPlan(conMovilidad([3], [3]));
    const fuerza = screen.getByRole("link", { name: "Empezar sesión" });
    const mov = screen.getByRole("link", { name: "Empezar movilidad" });
    expect(fuerza.compareDocumentPosition(mov) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(fuerza).toHaveClass("primario");
    expect(mov).not.toHaveClass("primario");
    expect(mov).toHaveClass("boton-movilidad");
    expect(fuerza).toHaveAttribute("href", "/sesion");
  });

  it("TST-F4-145 con una movilidad sin terminar el botón dice 'Retomar la movilidad' y apunta a la misma ruta", () => {
    verPlan(conMovilidad([5], [3], { movilidadEnCurso: true }));
    const enlace = within(tarjeta()).getByRole("link", { name: "Retomar la movilidad" });
    expect(enlace).toHaveAttribute("href", "/sesion/movilidad");
    expect(screen.queryByRole("link", { name: "Empezar movilidad" })).toBeNull();
  });

  it("TST-F4-145 con una sesión de fuerza en curso de otro día tampoco hay botón de movilidad y la tarjeta dice qué hacer", () => {
    verPlan(conMovilidad([5], [3], { fuerzaEnCurso: true }));
    expect(within(tarjeta()).queryByRole("link", { name: /movilidad/i })).toBeNull();
    // TASK-F5-30: y lleva a la sesión de fuerza, que ese día no tiene otra entrada en el plan.
    expect(within(tarjeta()).getByRole("link", { name: "Retomar la sesión de fuerza" })).toHaveAttribute(
      "href",
      "/sesion",
    );
    expect(tarjeta()).toHaveTextContent("Terminá o retomá tu sesión de fuerza para empezar la movilidad.");
  });

  it("TST-F4-145 con la movilidad de hoy hecha y otra movilidad en curso, gana 'Retomar la movilidad'", () => {
    verPlan(conMovilidad([5], [3], { diasMovilidadHechos: ["2026-12-02"], movilidadEnCurso: true }));
    const enlace = within(tarjeta()).getByRole("link", { name: "Retomar la movilidad" });
    expect(enlace).toHaveAttribute("href", "/sesion/movilidad");
    expect(within(tarjeta()).queryByText("Ya hiciste la movilidad de hoy.")).toBeNull();
  });

  it("TST-F4-145 con la sesión de fuerza en curso no hay botón de movilidad y la tarjeta dice qué hacer", () => {
    verPlan(conMovilidad([3], [3], { sesionDeHoy: "en curso" }));
    expect(within(tarjeta()).queryByRole("link")).toBeNull();
    expect(tarjeta()).toHaveTextContent("Terminá o retomá tu sesión de fuerza para empezar la movilidad.");
    expect(screen.getByRole("link", { name: "Retomar la sesión de hoy" })).toBeInTheDocument();
  });
});

describe("tarjeta de la descarga también sin plan vigente (REQ-F6-17, DES-D4-48)", () => {
  const tarjetaFalsa = <section aria-label="Tarjeta de la descarga">descarga</section>;
  const verConDescarga = (d: DatosPlan) =>
    render(
      <Plan
        datos={d}
        servicios={servicios()}
        descarga={tarjetaFalsa}
        alAceptarNueva={(rutina, p, sug) => aceptar(rutina, p, d.perfil, d.bloqueados, sug)}
      />,
    );

  it("TST-F6-066 sin plan elegido, el Plan dibuja la tarjeta una sola vez, arriba de la elección de plan", () => {
    verConDescarga(datos({ vigente: null }));
    expect(screen.getAllByRole("region", { name: "Tarjeta de la descarga" })).toHaveLength(1);
    const tarjeta = screen.getByRole("region", { name: "Tarjeta de la descarga" });
    const eleccion = screen.getByRole("group", { name: "Días por semana" });
    expect(tarjeta.compareDocumentPosition(eleccion) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F6-066 con plan vigente sigue una sola vez, entre la sesión de hoy y los días de la rutina", () => {
    verConDescarga(datos());
    expect(screen.getAllByRole("region", { name: "Tarjeta de la descarga" })).toHaveLength(1);
    const tarjeta = screen.getByRole("region", { name: "Tarjeta de la descarga" });
    const hoy = screen.getByRole("region", { name: /Sesión de hoy/ });
    const dias = screen.getByRole("region", { name: "Días de tu rutina" });
    expect(hoy.compareDocumentPosition(tarjeta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tarjeta.compareDocumentPosition(dias) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
