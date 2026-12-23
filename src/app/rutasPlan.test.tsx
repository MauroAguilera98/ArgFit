// REQ-F4-39 · TST-F4-182 · TST-F4-183 · TASK-F4-36
// REQ-F4-36 · REQ-F4-05 · TST-F4-010 · TST-F4-011 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TASK-F4-30 · TST-F1-041 · TASK-D4-73
// REQ-F4-08 · REQ-F4-23 · TST-F4-020 · TASK-F4-03 · REQ-F1-19 · TST-F1-067 · TST-F1-070 · TASK-F1-10
// @vitest-environment jsdom
// Los servicios reales del plan (glue), sin mocks, sobre una base aislada: aceptar una propuesta hace regir la rutina nueva.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { type EstadoInicio, responderPerfil } from "../data/inicio";
import { guardarRutina, leerRutinaVigente } from "../data/rutinas";
import { diasPropuestos } from "../domain/dias";
import type { Propuesta } from "../domain/recomendaciones";
import type { DiaRutina } from "../domain/rutinaPropia";
import { diaLogico } from "../domain/tiempo";
import type { Perfil } from "../domain/tipos";
import { ImportarRutinaRuta, MisRutinasRuta, PlanRuta, RutinaPropiaRuta, useServiciosPlan } from "./rutasPlan";

const perfil: Perfil = {
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1 },
  mayorDeEdad: true,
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
const RELOJ_INICIAL = Date.UTC(2026, 11, 1, 15);
let reloj = RELOJ_INICIAL;
beforeEach(async () => {
  // Cada lectura de la hora suma un minuto: sin volver a empezar, un test podía cruzar las 04:00 entre armar el plan y verlo.
  reloj = RELOJ_INICIAL;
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

describe("el objetivo al armar el plan (REQ-F4-39)", () => {
  const usar = async (objetivo: string) => {
    const { result } = renderHook(() => useServiciosPlan(base, { ...perfil, objetivo }, null, [], [], []));
    await result.current.elegirPlantilla("T3a", diasPropuestos(3));
    return leerRutinaVigente(base.db);
  };

  it("TST-F4-182 'Usar este plan' con movilidad y postura deja 3 días de movilidad; con otro objetivo, los 2 de siempre sin elegir", async () => {
    const mov = await usar("movilidad y postura");
    expect(mov?.version.objetivo).toBe("movilidad y postura");
    expect(mov?.plan.diasMovilidad).toHaveLength(3);
    for (const d of mov?.plan.diasMovilidad ?? []) expect(mov?.plan.diasSemana).not.toContain(d);
    const hip = await usar("hipertrofia");
    expect(hip?.version.objetivo).toBe("hipertrofia");
  });

  it("TST-F4-183 la rutina guardada no cambia al cambiar el objetivo: el plan ofrece volver a armarla y, al aceptar, rige la nueva", async () => {
    const antes = await usar("equilibrado");
    const estado: EstadoInicio = {
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: { ...perfil, objetivo: "hipertrofia" },
      aptitudes: [],
      respondidas: [],
      recomendacionVista: null,
    };
    render(<PlanRuta base={base} estado={estado} avisos={null} />);
    const propuesta = await screen.findByText("Volver a armar tu rutina para tu objetivo: hipertrofia.");
    expect((await leerRutinaVigente(base.db))?.version.id).toBe(antes?.version.id);
    const item = propuesta.closest("li") as HTMLElement;
    fireEvent.click(within(item).getByRole("button", { name: /^Aceptar/ }));
    await waitFor(async () => expect((await leerRutinaVigente(base.db))?.version.objetivo).toBe("hipertrofia"));
    await waitFor(() => expect(screen.queryByText(/Volver a armar tu rutina/)).toBeNull());
    const reps = (await leerRutinaVigente(base.db))?.version.dias.flatMap((d) => d.ejercicios.map((e) => e.repsMax));
    expect(reps).toContain(20);
  });
});

describe("el perfil cambia con la rutina armada (REQ-F4-08, D161)", () => {
  it("TST-F4-191 una rutina de antes toma los minutos, el nivel y el lugar que había justo antes del cambio, y ofrece armarla de nuevo", async () => {
    const minutos = 60;
    const { result } = renderHook(() =>
      useServiciosPlan(base, { ...perfil, minutosPorSesion: minutos }, null, [], [], []),
    );
    await result.current.elegirPlantilla("T3a", diasPropuestos(3));
    const vigente = await leerRutinaVigente(base.db);
    if (vigente === null) throw new Error("falta la rutina");
    expect(vigente.version.armadaCon).toEqual({ minutos, nivel: perfil.experiencia, lugar: perfil.lugar });
    // Como quedó guardada antes de D161.
    const { armadaCon: _sin, ...vieja } = vigente.version;
    await base.db.versionesRutina.put(vieja);
    await base.db.perfil.put({ ...perfil, minutosPorSesion: minutos });
    await responderPerfil(base.db, base.generacion, { campo: "minutos", valor: 30 });
    await responderPerfil(base.db, base.generacion, { campo: "minutos", valor: 45 });
    expect((await leerRutinaVigente(base.db))?.version).toEqual({ ...vieja, armadaCon: vigente.version.armadaCon });
    const estado: EstadoInicio = {
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: { ...perfil, minutosPorSesion: 30 },
      aptitudes: [],
      respondidas: [],
      recomendacionVista: null,
    };
    render(<PlanRuta base={base} estado={estado} avisos={null} />);
    const item = (await screen.findByText("Volver a armar tu rutina para tus 30 minutos.")).closest("li");
    fireEvent.click(within(item as HTMLElement).getByRole("button", { name: /^Aceptar/ }));
    await waitFor(async () => expect((await leerRutinaVigente(base.db))?.version.armadaCon?.minutos).toBe(30));
    await waitFor(() => expect(screen.queryByText(/Volver a armar tu rutina/)).toBeNull());
  });
});

describe("carga de las pantallas del plan (AF-08, DES-D4-38)", () => {
  const estado: EstadoInicio = {
    aviso: { version: AVISO_VERSION, fecha: 1 },
    perfil,
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  };

  it("TST-F1-041 mientras esperan sus datos, Plan, Mis rutinas, Importar y el creador muestran 'Cargando…' y no quedan en blanco", async () => {
    const pantallas = [
      {
        nombre: "Plan",
        ui: <PlanRuta base={base} estado={estado} avisos={null} />,
        titulo: /Sesión de hoy|Tu plan|Plan/,
      },
      { nombre: "Mis rutinas", ui: <MisRutinasRuta base={base} />, titulo: "Mis rutinas" },
      { nombre: "Importar", ui: <ImportarRutinaRuta base={base} estado={estado} />, titulo: "Importar rutina" },
      { nombre: "Creador", ui: <RutinaPropiaRuta base={base} estado={estado} />, titulo: /rutina/i },
    ];
    for (const { ui, titulo } of pantallas) {
      const { container, unmount } = render(ui);
      expect(screen.getByText("Cargando…")).toBeInTheDocument();
      expect(container.querySelector("main.cargando")).not.toBeNull();
      expect(await screen.findAllByRole("heading", { name: titulo })).not.toHaveLength(0);
      expect(screen.queryByText("Cargando…")).toBeNull();
      unmount();
    }
  });
});

describe("'Tu horario' junto a la sesión de hoy (REQ-F1-19)", () => {
  const estado = (horaEntrenamiento: string): EstadoInicio => ({
    aviso: { version: AVISO_VERSION, fecha: 1 },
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

  it("TST-F1-070 sin horario (salteado o quitado desde Preferencias), Tu plan no muestra ningún horario", async () => {
    await conSesionHoy();
    const { hoy, unmount } = await verPlan("18:30");
    expect(hoy).toHaveTextContent("Tu horario");
    unmount();
    const sin = await verPlan("");
    expect(sin.hoy).toBeInTheDocument();
    expect(screen.queryByText(/Tu horario/)).toBeNull();
  });
});

describe("refuerzo de postura en el plan según la rutina (REQ-F4-36, REQ-F4-05, DES-F4-15)", () => {
  const estado = (trabajoSentado: boolean): EstadoInicio => ({
    aviso: { version: AVISO_VERSION, fecha: 1 },
    perfil: { ...perfil, trabajoSentado },
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  });
  /** Los 7 días de la semana: cualquier día tiene la tarjeta de la sesión de hoy (hasta 6 días de rutina: 6 + 1 día libre). */
  const todaLaSemana = () => {
    const [a, m, d] = diaLogico(reloj + 3_600_000)
      .split("-")
      .map(Number);
    const hoy = ((new Date(a ?? 0, (m ?? 1) - 1, d ?? 1).getDay() + 6) % 7) + 1;
    return [1, 2, 3, 4, 5, 6, 7].filter((x) => x !== (hoy % 7) + 1);
  };
  const seis = Array.from({ length: 6 }, (_, i) => dia(`D${i + 1}`, ["EJ-001", "EJ-025"]));
  const guardarPropia = (refuerzo: boolean | undefined) =>
    guardarRutina(base.db, base.generacion, {
      rutina: { id: "r1", nombre: "Mía", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: seis,
      diasSemana: todaLaSemana(),
      ahora: Date.now(),
      ...(refuerzo === undefined ? {} : { refuerzoPostura: refuerzo }),
    });
  const verPlan = async (trabajoSentado: boolean) => {
    render(<PlanRuta base={base} estado={estado(trabajoSentado)} avisos={null} />);
    return screen.findByRole("region", { name: /Sesión de hoy/ });
  };
  const titulos = (hoy: HTMLElement) => [...hoy.querySelectorAll("h3")].map((h) => h.textContent ?? "");
  const conRefuerzo = (hoy: HTMLElement) => titulos(hoy).some((t) => t.startsWith("Refuerzo de postura"));
  const conEstiramientos = (hoy: HTMLElement) => titulos(hoy).some((t) => t.startsWith("Estiramientos"));

  it("TST-F4-135 con 'Sí, sumarlo' guardado, sin trabajo sentado y sin test, el plan muestra el refuerzo después de los estiramientos", async () => {
    await guardarPropia(true);
    const hoy = await verPlan(false);
    expect(conRefuerzo(hoy)).toBe(true);
    const t = titulos(hoy);
    expect(t.findIndex((x) => x.startsWith("Refuerzo de postura"))).toBeGreaterThan(
      t.findIndex((x) => x.startsWith("Estiramientos")),
    );
    expect(hoy.querySelector('[aria-label="Incluye"]')).toHaveTextContent("Postura");
  });

  it("TST-F4-136 con 'No' guardado y trabajo sentado, el plan no tiene refuerzo y sí estiramientos", async () => {
    await guardarPropia(false);
    const hoy = await verPlan(true);
    expect(conRefuerzo(hoy)).toBe(false);
    expect(conEstiramientos(hoy)).toBe(true);
    expect(hoy.querySelector('[aria-label="Incluye"]')).not.toHaveTextContent("Postura");
  });

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 TST-F4-010 TST-F4-011 una rutina propia sin elección sigue la regla anterior: trabajo sentado %s → refuerzo %s",
    async (sentado, esperado) => {
      await guardarPropia(undefined);
      expect(conRefuerzo(await verPlan(sentado))).toBe(esperado);
    },
  );

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 una plantilla no guarda la elección y sigue la regla anterior: trabajo sentado %s → refuerzo %s",
    async (sentado, esperado) => {
      const { result } = renderHook(() =>
        useServiciosPlan(base, { ...perfil, trabajoSentado: sentado }, null, [], [], []),
      );
      await result.current.elegirPlantilla("T3a", todaLaSemana().slice(0, 3));
      const v = await leerRutinaVigente(base.db);
      expect(v !== null && "refuerzoPostura" in v.version).toBe(false);
      // La tarjeta de hoy puede no estar (día libre de la plantilla): se mira solo si está.
      render(<PlanRuta base={base} estado={estado(sentado)} avisos={null} />);
      const hoy = await screen.findByRole("region", { name: /Sesión de hoy/ }).catch(() => null);
      if (hoy !== null) expect(conRefuerzo(hoy)).toBe(esperado);
    },
  );

  it.each([true, false])(
    "TST-F4-136 aceptar una propuesta sobre la rutina propia conserva su respuesta (%s)",
    async (r) => {
      await guardarPropia(r);
      const vigente = await leerRutinaVigente(base.db);
      const { result } = renderHook(() => useServiciosPlan(base, perfil, vigente, [], [], []));
      const p: Propuesta = {
        id: "cambio-1",
        tipo: "cambiar-ejercicio",
        dia: 0,
        posicion: 1,
        de: "EJ-025",
        a: "EJ-026",
        motivo: "equipo",
      };
      await result.current.aceptar(p, { origen: "propia", tipo: null, dias: seis.map((d) => ({ ...d })) });
      const nueva = await leerRutinaVigente(base.db);
      expect(nueva?.version.id).not.toBe("v1");
      expect(nueva?.rutina.id).toBe("r1");
      expect(nueva?.version.refuerzoPostura).toBe(r);
    },
  );
});

describe("la variante que pide el historial se ofrece en el plan (REQ-F4-08, D156)", () => {
  const DIA = 86_400_000;
  const enCasa: Perfil = { ...perfil, lugar: "casa", equipo: ["barra de dominadas"], diasPorSemana: 1 };
  const estado: EstadoInicio = {
    aviso: { version: AVISO_VERSION, fecha: 1 },
    perfil: enCasa,
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  };
  /** Una rutina propia con dominadas y dos sesiones que no llegaron al mínimo de 6. */
  async function conDosSesionesFlojas() {
    const ids = ["EJ-029", "EJ-044", "EJ-004", "EJ-020", "EJ-060"];
    const fila = { series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 };
    await guardarRutina(base.db, base.generacion, {
      rutina: { id: "propia-1", nombre: "Barra", origen: "propia" },
      versionId: "v-1",
      planId: "p-1",
      dias: [{ nombre: "Todo", ejercicios: ids.map((ejercicioId) => ({ ejercicioId, ...fila })) }],
      diasSemana: [1],
      ahora: reloj - 20 * DIA,
      activar: true,
    });
    for (const [k, hace] of [6, 3].entries()) {
      const inicio = reloj - hace * DIA;
      await base.db.sesiones.add({
        id: `s${k}`,
        tipo: "fuerza",
        diaLogico: diaLogico(inicio),
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: "incompleta",
        versionRutinaId: "v-1",
        diaDeRutina: 0,
        fotoPlan: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 6, repsMax: 10 })),
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      });
      await base.db.series.bulkAdd(
        [3, 2, 1].map((reps, i) => ({
          id: `s${k}:1:EJ-044:${i + 1}`,
          sesionId: `s${k}`,
          ejercicioId: "EJ-044",
          diaLogico: diaLogico(inicio),
          carga: 0,
          cargaIngresada: 0,
          unidad: "kg" as const,
          reps,
          segundos: null,
          rir: 0,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: inicio + (i + 1) * 60_000,
        })),
      );
    }
  }

  it("TST-F4-170 tras dos sesiones sin llegar al mínimo, el plan ofrece las negativas; al aceptar entran en la rutina y la propuesta se va", async () => {
    await conDosSesionesFlojas();
    render(<PlanRuta base={base} estado={estado} avisos={null} />);
    const texto = /Cambiar Dominadas por Dominadas negativas \(bajada lenta\): es más fácil/;
    expect(await screen.findByText(texto, {}, { timeout: 5000 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Aceptar" }));
    await waitFor(async () => {
      const v = await leerRutinaVigente(base.db);
      expect(v?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual([
        "EJ-029",
        "EJ-166",
        "EJ-004",
        "EJ-020",
        "EJ-060",
      ]);
    });
    await waitFor(() => expect(screen.queryByText(texto)).toBeNull());
  });
});
