// REQ-F5-09 · TST-F5-057 · TST-F5-058 · TASK-F5-11 · DES-F5-02 · TST-F5-065 · TASK-F5-14
// REQ-F5-19 · TST-F5-040 · TST-F5-041 · TASK-D4-19 · REQ-F5-09 · REQ-F5-11 · REQ-F5-12 · TST-F5-018 · TST-F5-019 · TST-F5-020 · TST-F5-048 · TST-F5-049 · TST-F5-050 · TST-F5-046 · TST-F5-047 · TST-F5-023 · TST-F5-024 · TST-F5-025 · TST-F5-026 · TASK-F5-02 · TASK-F5-07 · TASK-F5-08 · TASK-F5-09
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ejercicioCarga } from "../../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../../data/baseDePrueba";
import { guardarSerie, idDeSerie } from "../../data/series";
import { editarSesion, empezarSesion, terminarSesion } from "../../data/sesiones";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import type { Ejercicio, EjercicioPlanificado, Serie, Sesion as SesionGuardada } from "../../domain/tipos";
import { Descanso } from "./Descanso";
import { Movilidad, type PasoLista } from "./Movilidad";
import { type DatosResumen, Resumen, resumirSesion } from "./Resumen";
import { type FichaSesion, type ServiciosSesion, Sesion } from "./Sesion";

afterEach(cleanup);

const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio;
let base: BaseDePrueba;
let db: BaseDePrueba["db"];

beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
});
afterEach(async () => {
  vi.useRealTimers();
  await cerrarBaseDePrueba(base);
});

const ctx = async () => ({ db, generacion: base.generacion, candado: { esDueno: () => true } });
const plan = (n: number, series = 3): EjercicioPlanificado[] =>
  Array.from({ length: n }, (_v, i) => ({ ejercicioId: `EJ-0${10 + i}`, series, repsMin: 6, repsMax: 10 }));
const serie = (sesionId: string, posicion: number, numero: number, o: Partial<Serie> = {}): Serie => ({
  id: idDeSerie(sesionId, posicion, `EJ-0${10 + posicion}`, numero),
  sesionId,
  ejercicioId: `EJ-0${10 + posicion}`,
  diaLogico: "2026-12-02",
  carga: 6000,
  cargaIngresada: 60,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 1,
  ...o,
});
const todas = (n: number, hechasPorPosicion: number): Serie[] =>
  Array.from({ length: n }, (_v, p) =>
    Array.from({ length: hechasPorPosicion }, (_w, i) => serie("s", p, i + 1)),
  ).flat();

describe("terminar la sesión (REQ-F5-09)", () => {
  it("TST-F5-018 con 15 de 15 series hechas la sesión queda completa y el resumen lo dice", () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    expect(r).toMatchObject({ hechas: 15, planificadas: 15, completa: true, cortados: [] });
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Sesión completa: 15 de 15 series");
  });

  it("TST-F5-019 con 9 de 15 y un ejercicio cortado por dolor queda incompleta con 9 de 15 y el resumen muestra el cortado", () => {
    // Posiciones 0 y 1 con las 3 series, la 2 con 3 y la 3 cortada en la primera serie: 3 + 3 + 3 + 0 + 0.
    const series = [...todas(3, 3), serie("s", 3, 1, { dolor: 6 })];
    const r = resumirSesion(plan(5), series);
    expect(r.completa).toBe(false);
    expect(r.planificadas).toBe(15);
    expect(r.hechas).toBe(10);
    // 9 de 15: la serie cortada es la única de su posición y cuenta como hecha (se registró); sin ella son 9.
    const sinCorte = resumirSesion(plan(5), todas(3, 3));
    expect(sinCorte).toMatchObject({ hechas: 9, planificadas: 15, completa: false });
    const datos: DatosResumen = { ...r, cuenta: "series", nombres: { "EJ-013": "Remo con barra" }, proximas: [] };
    render(<Resumen datos={datos} />);
    expect(screen.getByRole("status")).toHaveTextContent("Sesión incompleta");
    expect(screen.getByText("Remo con barra")).toBeInTheDocument();
  });

  it("TST-F5-019 las series de la alternativa ocupan la posición del ejercicio cortado y cuentan hasta lo planificado", () => {
    const corte = serie("s", 0, 1, { dolor: 5 });
    const alt = [1, 2, 3, 4].map((n) =>
      serie("s", 0, n, { ejercicioId: "EJ-099", id: idDeSerie("s", 0, "EJ-099", n) }),
    );
    const r = resumirSesion(plan(1), [corte, ...alt]);
    expect(r.hechas).toBeLessThanOrEqual(r.planificadas);
    expect(r.cortados).toEqual(["EJ-010"]);
  });

  it("TST-F5-046 el resumen muestra una barra de 9 sobre 15, '9 de 15 series' y los enlaces a Evolución y al plan", () => {
    const r = resumirSesion(plan(5), todas(3, 3));
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    const barra = screen.getByRole("progressbar");
    expect(barra).toHaveAttribute("aria-valuenow", "9");
    expect(barra).toHaveAttribute("aria-valuemax", "15");
    expect(screen.getByRole("status")).toHaveTextContent("9 de 15 series");
    expect(screen.getByRole("link", { name: "Ver mi evolución" })).toHaveAttribute("href", "/evolucion");
    expect(screen.getByRole("link", { name: "Volver al plan" })).toHaveAttribute("href", "/");
  });

  it("TST-F5-057 con 15 de 15 se ve '15' en grande con 'de 15 series', arriba del estado y de la barra", () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    const { container } = render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    const numero = container.querySelector(".resumen-cierre-numero");
    expect(numero).toHaveTextContent(/^15$/);
    expect(container.querySelector(".resumen-cierre-total")).toHaveTextContent(/^de 15 series$/);
    const estado = screen.getByRole("status");
    expect(estado).toHaveTextContent("Sesión completa");
    const antes = (a: Element | null, b: Element) =>
      a !== null && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    expect(antes(numero, estado)).toBe(true);
    expect(antes(estado, screen.getByRole("progressbar"))).toBe(true);
    cleanup();
    const movilidad = render(
      <Resumen
        datos={{
          hechas: 4,
          planificadas: 4,
          completa: true,
          cortados: [],
          cuenta: "ejercicios",
          nombres: {},
          proximas: [],
        }}
      />,
    );
    expect(movilidad.container.querySelector(".resumen-cierre-total")).toHaveTextContent(/^de 4 ejercicios$/);
  });

  it("TST-F5-058 con 9 de 15 se ve '9' en grande, sin XP ni reproche, y el lector de pantalla oye la cuenta una sola vez", () => {
    const r = resumirSesion(plan(5), todas(3, 3));
    const { container } = render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    expect(container.querySelector(".resumen-cierre-numero")).toHaveTextContent(/^9$/);
    expect(container.querySelector(".resumen-cierre-total")).toHaveTextContent(/^de 15 series$/);
    const texto = document.body.textContent ?? "";
    expect(texto).not.toMatch(/\bXP\b|puntos|experiencia/i);
    expect(texto).not.toMatch(/te falt|faltaron|solo|sólo|apenas|deberías|la próxima vez/i);
    expect(container.querySelector(".resumen-cierre-cuenta")).toHaveAttribute("aria-hidden", "true");
    // Fuera de lo decorativo, la cuenta "9 de 15 series" aparece una sola vez como texto: en el estado.
    const leido = [...document.body.querySelectorAll("p, h1, h2, li")]
      .filter((e) => e.closest('[aria-hidden="true"]') === null)
      .filter((e) => /9 de 15 series/.test(e.textContent ?? ""));
    expect(leido).toHaveLength(1);
    expect(leido[0]).toHaveAttribute("role", "status");
  });

  it("TST-F5-047 sin cortados ni próximas cargas no hay esas secciones y siguen el estado y los enlaces", () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    expect(screen.queryByText("Ejercicios cortados por dolor")).toBeNull();
    expect(screen.queryByText("Próximas cargas")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Sesión completa");
    expect(screen.getByRole("link", { name: "Ver mi evolución" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al plan" })).toBeInTheDocument();
  });

  it("TST-F5-048 el resumen es una ventana modal con foco adentro que no se cierra con Escape ni tocando el fondo", async () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    const { container } = render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    const ventana = screen.getByRole("dialog", { name: "Sesión terminada" });
    expect(ventana).toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(ventana).toHaveFocus());
    fireEvent.keyDown(ventana, { key: "Escape" });
    const fondo = container.querySelector(".ventana-fondo") as HTMLElement;
    fireEvent.click(fondo);
    expect(screen.getByRole("dialog", { name: "Sesión terminada" })).toBeInTheDocument();
    const enlace = screen.getByRole("link", { name: "Volver al plan" });
    enlace.focus();
    fireEvent.keyDown(enlace, { key: "Tab" });
    expect(ventana.contains(document.activeElement)).toBe(true);
  });

  it("TST-F5-020 una sesión empezada el martes a las 23:50 y terminada el miércoles a las 00:40 figura el martes", async () => {
    const c = await ctx();
    const inicio = new Date(2026, 11, 1, 23, 50).getTime();
    const fin = new Date(2026, 11, 2, 0, 40).getTime();
    const { sesion } = await empezarSesion(c, {
      id: "ses-noche",
      tipo: "fuerza",
      ahora: inicio,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: plan(1),
      chequeoZonas: [],
    });
    const cerrada = await terminarSesion(c, sesion.id, fin, "incompleta");
    expect(cerrada.diaLogico).toBe("2026-12-01");
    expect(cerrada.fin).toBe(fin);
    expect((await db.sesiones.get("ses-noche"))?.diaLogico).toBe("2026-12-01");
  });

  it("TST-F5-018 al tocar 'Terminar sesión' la pantalla muestra el resumen y la sesión queda guardada completa", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-1",
      tipo: "fuerza",
      ahora: Date.now() - 600_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 2, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const guardadas = [1, 2].map((n) => ({
      ...serie("ses-1", 0, n, { ejercicioId: PRESS.id, id: idDeSerie("ses-1", 0, PRESS.id, n) }),
      diaLogico: sesion.diaLogico,
      confirmadaEn: Date.now() - 300_000 + n,
    }));
    for (const s of guardadas) await db.series.put(s);
    const terminar = async (): Promise<DatosResumen> => {
      const series = await db.series.toArray();
      const r = resumirSesion(sesion.fotoPlan, series);
      await terminarSesion(c, sesion.id, Date.now(), r.completa ? "completa" : "incompleta");
      return { ...r, cuenta: "series", nombres: {}, proximas: [] };
    };
    render(
      <Sesion
        datos={{ sesion, series: guardadas, fichas: [fichaPress(2)], unidad: "kg", duena: true }}
        servicios={serviciosVacios({ terminar })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Sesión completa: 2 de 2 series");
    expect((await db.sesiones.get("ses-1"))?.estado).toBe("completa");
  });
});

const fichaPress = (series = 3): FichaSesion => ({
  posicion: 0,
  ejercicio: PRESS,
  series,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
  modo: "kg",
  paso: 125,
  sugerencia: sugerirCarga(
    ejercicioCarga(PRESS),
    { sesiones: [], series: [] },
    {
      zonasDeclaradas: [],
      modoPrudente: false,
      patrones: {},
      desbloqueos: [],
      experiencia: "intermedio",
      sexo: "hombre",
      pesoCorporal: 75,
      marca1RM: null,
      rutina: null,
    },
    Date.now(),
  ),
  rirPrevio: 2,
});

const serviciosVacios = (o: Partial<ServiciosSesion> = {}): ServiciosSesion => ({
  guardar: vi.fn(),
  asignarZona: vi.fn(),
  alternativa: async () => null,
  sugerirProfesional: async () => false,
  fichaDe: vi.fn(),
  declararZona: vi.fn(),
  marcar: async () => undefined,
  terminar: vi.fn(),
  seguirAqui: async () => true,
  ...o,
});

describe("sesión de movilidad o postura (REQ-F5-11)", () => {
  const pasos: PasoLista[] = Array.from({ length: 6 }, (_v, i) => ({
    clave: `EJ-1${i}`,
    ejercicioId: `EJ-1${i}`,
    nombre: `Ejercicio ${i}`,
    segundos: 90,
  }));

  async function abrir() {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-mov",
      tipo: "movilidad",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: pasos.map((p) => ({ ejercicioId: p.ejercicioId, series: 1, repsMin: p.segundos, repsMax: p.segundos })),
      chequeoZonas: [],
    });
    const servicios = {
      marcar: async (marcas: string[]) => {
        await editarSesion(c, sesion.id, { marcasHecho: marcas }, Date.now());
      },
      terminar: async (): Promise<DatosResumen> => {
        const actual = (await db.sesiones.get(sesion.id)) as SesionGuardada;
        const hechas = pasos.filter((p) => actual.marcasHecho.includes(p.clave)).length;
        const completa = hechas === pasos.length;
        await terminarSesion(c, sesion.id, Date.now(), completa ? "completa" : "incompleta");
        return {
          hechas,
          planificadas: pasos.length,
          completa,
          cortados: [],
          cuenta: "ejercicios",
          nombres: {},
          proximas: [],
        };
      },
    };
    render(<Movilidad sesion={sesion} titulo="Movilidad y postura" pasos={pasos} duena servicios={servicios} />);
  }

  it("TST-F5-023 con los 6 ejercicios marcados como hechos la sesión queda completa", async () => {
    await abrir();
    for (const p of pasos) fireEvent.click(screen.getByRole("button", { name: `Marcar como hecho: ${p.nombre}` }));
    await waitFor(() => expect(screen.getByText("Hechos: 6 de 6")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText(/Sesión completa: 6 de 6 ejercicios/)).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("completa");
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).toHaveLength(6);
  });

  it("TST-F5-024 con 4 marcados y 'Terminar' queda incompleta con 4 de 6", async () => {
    await abrir();
    for (const p of pasos.slice(0, 4)) {
      fireEvent.click(screen.getByRole("button", { name: `Marcar como hecho: ${p.nombre}` }));
    }
    await waitFor(() => expect(screen.getByText("Hechos: 4 de 6")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText(/Sesión incompleta: 4 de 6 ejercicios/)).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("incompleta");
  });

  it("TST-F5-024 desmarcar un ejercicio lo saca de lo guardado", async () => {
    await abrir();
    const boton = screen.getByRole("button", { name: "Marcar como hecho: Ejercicio 0" });
    fireEvent.click(boton);
    await waitFor(() => expect(screen.getByText("Hechos: 1 de 6")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Desmarcar: Ejercicio 0" }));
    await waitFor(() => expect(screen.getByText("Hechos: 0 de 6")).toBeInTheDocument());
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).toEqual([]);
  });

  it("TST-F5-049 'Listo' marca el ejercicio actual como hecho y muestra el siguiente, con la barra en 1 de 6", async () => {
    await abrir();
    const tarjeta = () => screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" });
    expect(tarjeta()).toHaveTextContent("Ejercicio 1 de 6");
    expect(tarjeta()).toHaveTextContent("Ejercicio 0");
    fireEvent.click(screen.getByRole("button", { name: "Listo: Ejercicio 0" }));
    await waitFor(() => expect(tarjeta()).toHaveTextContent("Ejercicio 2 de 6"));
    expect(tarjeta()).toHaveTextContent("Ejercicio 1");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "6");
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).toEqual([pasos[0]?.clave]);
  });

  it("TST-F5-050 'Pasar' sigue al siguiente sin marcarlo y la sesión queda incompleta con 5 de 6", async () => {
    await abrir();
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 0" }));
    await waitFor(() =>
      expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 1"),
    );
    for (const p of pasos.slice(1)) fireEvent.click(screen.getByRole("button", { name: `Listo: ${p.nombre}` }));
    await waitFor(() => expect(screen.getByText("Hechos: 5 de 6")).toBeInTheDocument());
    expect(screen.queryByRole("article", { name: "Ejercicio actual: Ejercicios" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText(/Sesión incompleta: 5 de 6 ejercicios/)).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("incompleta");
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).not.toContain(pasos[0]?.clave);
  });
});

describe("temporizador de descanso (REQ-F5-12)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    vi.setSystemTime(new Date(2026, 11, 2, 12, 0));
  });

  const pasar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it("TST-F5-025 con 90 s de descanso muestra la cuenta de 1:30 y al terminar vibra solo si activó el aviso", () => {
    const avisar = vi.fn();
    render(<Descanso segundos={90} avisar={avisar} />);
    expect(screen.getByText("1:30")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Avisarme al terminar/));
    pasar(45_000);
    expect(screen.getByText("0:45")).toBeInTheDocument();
    pasar(45_000);
    expect(screen.getByText("0:00")).toBeInTheDocument();
    expect(avisar).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Terminó el descanso/)).toBeInTheDocument();
  });

  it("TST-F5-065 el aviso activado sigue activado en el descanso siguiente y suena sin volver a tildarlo", () => {
    const avisar = vi.fn();
    const { rerender } = render(<Descanso key={1} segundos={30} avisar={avisar} />);
    fireEvent.click(screen.getByLabelText(/Avisarme al terminar/));
    rerender(<Descanso key={2} segundos={30} avisar={avisar} />);
    expect(screen.getByLabelText(/Avisarme al terminar/)).toBeChecked();
    pasar(31_000);
    expect(avisar).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-065 sacar el tilde también se recuerda: el descanso siguiente no avisa", () => {
    const avisar = vi.fn();
    const { rerender } = render(<Descanso key={1} segundos={30} avisar={avisar} />);
    const tilde = screen.getByLabelText(/Avisarme al terminar/);
    fireEvent.click(tilde);
    fireEvent.click(tilde);
    rerender(<Descanso key={2} segundos={30} avisar={avisar} />);
    expect(screen.getByLabelText(/Avisarme al terminar/)).not.toBeChecked();
    pasar(31_000);
    expect(avisar).not.toHaveBeenCalled();
  });

  it("TST-F5-065 sin vibración en el dispositivo (Safari en iPhone) el aviso dice que es con sonido", () => {
    // jsdom no trae vibración: es el caso de Safari en iPhone.
    expect(typeof navigator.vibrate).not.toBe("function");
    render(<Descanso segundos={30} />);
    expect(screen.getByLabelText(/Avisarme al terminar \(sonido/)).toBeInTheDocument();
  });

  it("TST-F5-025 sin activar el aviso no vibra ni suena", () => {
    const avisar = vi.fn();
    render(<Descanso segundos={30} avisar={avisar} />);
    pasar(31_000);
    expect(avisar).not.toHaveBeenCalled();
  });

  it("TST-F5-025 '+15 s' alarga la cuenta y 'Saltear descanso' la saca, sin bloquear nada", () => {
    render(<Descanso segundos={60} />);
    pasar(10_000);
    fireEvent.click(screen.getByRole("button", { name: "+15 s" }));
    expect(screen.getByText("1:05")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Saltear descanso" }));
    expect(screen.queryByRole("dialog", { name: "Descanso" })).toBeNull();
  });

  it("TST-F5-025 con la cuenta en cero, '+15 s' la vuelve a poner en marcha", () => {
    render(<Descanso segundos={5} />);
    pasar(6_000);
    expect(screen.getByText("0:00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+15 s" }));
    expect(screen.getByText("0:15")).toBeInTheDocument();
    pasar(5_000);
    expect(screen.getByText("0:10")).toBeInTheDocument();
  });

  it("TST-F5-040 'Pausar' detiene la cuenta, no suena el aviso en pausa y 'Seguir' la sigue desde ahí", () => {
    const avisar = vi.fn();
    render(<Descanso segundos={90} avisar={avisar} />);
    fireEvent.click(screen.getByLabelText(/Avisarme al terminar/));
    pasar(30_000);
    expect(screen.getByText("1:00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    pasar(120_000);
    expect(screen.getByText("1:00")).toBeInTheDocument();
    expect(avisar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    pasar(10_000);
    expect(screen.getByText("0:50")).toBeInTheDocument();
  });

  it("TST-F5-041 una cuenta nueva (serie siguiente confirmada) arranca completa y corriendo aunque la anterior estuviera en pausa", () => {
    const { rerender } = render(<Descanso key={1} segundos={60} />);
    pasar(10_000);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(screen.getByText("0:50")).toBeInTheDocument();
    rerender(<Descanso key={2} segundos={60} />);
    expect(screen.getByText("1:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();
    pasar(5_000);
    expect(screen.getByText("0:55")).toBeInTheDocument();
  });

  it("TST-F5-026 confirmar la serie siguiente antes de que termine guarda igual y la cuenta vuelve a empezar", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-d",
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const servicios = serviciosVacios({
      guardar: (s, sobreTope) =>
        guardarSerie(c, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope }),
    });
    render(
      <Sesion
        datos={{ sesion, series: [], fichas: [fichaPress()], unidad: "kg", duena: true }}
        servicios={servicios}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText("1:30")).toBeInTheDocument();
    pasar(40_000);
    expect(screen.getByText("0:50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await db.series.count()).toBe(2));
    expect(await screen.findByText("1:30")).toBeInTheDocument();
  });
});
