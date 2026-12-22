// REQ-F5-09 · TST-F5-018 · TST-F5-104 · TASK-F5-24
// REQ-F5-01 · TST-F5-106 · TASK-F5-23
// REQ-F5-09 · TST-F5-057 · TST-F5-058 · TASK-F5-11 · DES-F5-02 · TST-F5-065 · TASK-F5-14 · REQ-F8-11 · REQ-F7-16 · TST-F4-148 · TST-F8-033 · TST-F8-034 · TST-F8-035 · TST-F7-046 · TST-F7-047 · TASK-F8-04 · TASK-D4-60 · TASK-D4-61 · TASK-D4-62 · TASK-D4-68 · TST-F5-087 · TST-F5-088 · TASK-D4-70 · DES-D4-47 · TASK-D4-74 · TASK-D4-75 · DES-D4-51 · TST-F5-089 · TST-F5-090
// REQ-F5-19 · TST-F5-040 · TST-F5-041 · TASK-D4-19 · REQ-F5-09 · REQ-F5-11 · REQ-F5-12 · TST-F5-018 · TST-F5-019 · TST-F5-020 · TST-F5-048 · TST-F5-049 · TST-F5-050 · TST-F5-046 · TST-F5-047 · TST-F5-023 · TST-F5-024 · TST-F5-025 · TST-F5-026 · TASK-F5-02 · TASK-F5-07 · TASK-F5-08 · TASK-F5-09
// REQ-F5-09 · TST-F5-104 · TASK-F5-22
// REQ-F9-04 · REQ-F5-13 · TST-F9-064 · TST-F5-138 · TASK-D2-09
// TST-F5-094 · TST-F5-095 · TST-F5-096 · TST-F5-097 · TST-F5-098 · TST-F5-099 · DES-F5-02 · TASK-F5-21
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { ejercicioCarga } from "../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { Candado } from "../data/candado";
import { ErrorGuardado } from "../data/escribir";
import { construirArchivo } from "../data/exportar";
import { importarDatos, prepararImportacion } from "../data/importar";
import { leerPersistencia } from "../data/persistencia";
import * as progreso from "../data/progreso";
import { guardarSerie, idDeSerie, reescribirPuntajes } from "../data/series";
import { borrarSesion, editarSesion, empezarSesion, terminarSesion } from "../data/sesiones";
import { MISIONES_VISIBLES } from "../domain/misiones";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { MENSAJE_ERROR_GUARDAR } from "../domain/puedeEntrenar";
import type { Ejercicio, EjercicioPlanificado, Serie, Sesion as SesionGuardada } from "../domain/tipos";
import { xpDeCierre, xpTotal } from "../domain/xp";
import { MENSAJE_SIN_ESPACIO } from "../features/errorGuardar";
import { CIERRE_TRAS_CERO_MS, Descanso } from "../features/sesion/Descanso";
import { Movilidad, type PasoLista } from "../features/sesion/Movilidad";
import { type DatosResumen, Resumen, resumirSesion } from "../features/sesion/Resumen";
import { type FichaSesion, type ServiciosSesion, Sesion } from "../features/sesion/Sesion";
import css from "../ui/tema.css?raw";
import { MisionesHoy } from "./rutasAviso";
import { crearServiciosSesion } from "./sesion/servicios";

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
    expect(screen.getByRole("status")).toHaveTextContent(/^Sesión completa$/);
  });

  it("TST-F5-090 el resumen dice la cuenta una sola vez; completa dice 'Sesión completa' sin números y la incompleta, sin reproches", () => {
    const completa = resumirSesion(plan(5), todas(5, 3));
    const { unmount } = render(<Resumen datos={{ ...completa, cuenta: "series", nombres: {}, proximas: [] }} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^Sesión completa$/);
    expect(screen.getByText("de 15 series")).toBeVisible();
    expect(screen.getAllByText(/15/)).toHaveLength(2); // número grande + total (la barra los dice en su etiqueta)
    unmount();
    const incompleta = resumirSesion(plan(5), todas(3, 3));
    render(<Resumen datos={{ ...incompleta, cuenta: "series", nombres: {}, proximas: [] }} />);
    const estado = screen.getByRole("status");
    expect(estado).toHaveTextContent(/^Sesión incompleta$/);
    expect(estado.textContent ?? "").not.toMatch(/\d|falt|no lograste|fallaste|lástima/i);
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
    expect(screen.getByLabelText("Estado de la sesión")).toHaveTextContent("9 de 15 series");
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

  it("TST-F5-058 con 9 de 15 se ve '9' en grande y, debajo, la XP que sumó, sin reproche, y el lector de pantalla oye la cuenta una sola vez", () => {
    const r = resumirSesion(plan(5), todas(3, 3));
    // D124: la XP de la sesión va debajo de la cuenta (TST-F5-058 reescrito). 9 de 15 son 60 XP (PAR-02).
    const xp = { ganada: 60, nivel: 1, xpEnNivel: 60, xpParaSiguiente: 140 };
    const { container } = render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [], xp }} />);
    expect(container.querySelector(".resumen-cierre-numero")).toHaveTextContent(/^9$/);
    expect(container.querySelector(".resumen-cierre-total")).toHaveTextContent(/^de 15 series$/);
    const sumada = screen.getByRole("heading", { name: "+60 XP" });
    expect((screen.getByRole("status").compareDocumentPosition(sumada) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0).toBe(
      true,
    );
    // La frase de la barra del nivel ("Te faltan N XP para el nivel M", TST-F7-046) es la única con "te faltan": se saca
    // antes de buscar reproches, que siguen prohibidos en todo el resto del resumen.
    const texto = (document.body.textContent ?? "").replace(/Te faltan \d+ XP para el nivel \d+\./, "");
    expect(texto).not.toMatch(/te falt|faltaron|solo|sólo|apenas|deberías|la próxima vez/i);
    // TASK-D4-75: la cuenta "9 de 15 series" aparece una sola vez, en la cifra grande (que ya no es decorativa), y el
    // estado no repite los números (TST-F5-058 ajustado por el pedido de Mauro, TST-F5-090).
    expect(container.querySelector(".resumen-cierre-cuenta")).not.toHaveAttribute("aria-hidden");
    const leido = [...document.body.querySelectorAll("p, h1, h2, li")]
      .filter((e) => e.closest('[aria-hidden="true"]') === null)
      .filter((e) => /9 de 15 series/.test(e.textContent ?? ""));
    expect(leido).toHaveLength(1);
    expect(leido[0]).toHaveClass("resumen-cierre-cuenta");
    expect(screen.getByRole("status")).not.toHaveTextContent(/\d/);
  });

  it("TST-F5-047 cada fila de 'Próximas cargas' muestra el peso una sola vez (TASK-D4-61)", () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    const proximas = [
      { ejercicioId: "a", nombre: "Press", carga: "60 kg", explicacion: "60 kg: subís porque llegaste al tope." },
      { ejercicioId: "b", nombre: "Remo", carga: "40 kg", explicacion: "Mantené la carga de hoy." },
    ];
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas }} />);
    const filas = screen.getAllByRole("listitem").filter((li) => li.className.includes("tarjeta"));
    expect(filas[0]?.textContent?.match(/60 kg/g)).toHaveLength(1);
    expect(filas[1]?.textContent).toBe("Remo: 40 kg. Mantené la carga de hoy.");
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

  it("TST-F5-048 el resumen lleva 'Ver mi evolución' secundario y 'Volver al plan' principal, a la derecha de la ventana", () => {
    // TASK-D4-60 (DES-D4-43): mismo modelo que la ventana "Todavía no", mismos destinos.
    const r = resumirSesion(plan(5), todas(5, 3));
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    const evolucion = screen.getByRole("link", { name: "Ver mi evolución" });
    const volver = screen.getByRole("link", { name: "Volver al plan" });
    expect(evolucion.parentElement).toHaveClass("ventana-acciones-derecha");
    expect(volver.parentElement).toBe(evolucion.parentElement);
    expect(evolucion).not.toHaveClass("primario");
    expect(volver).toHaveClass("primario");
    expect(evolucion.compareDocumentPosition(volver) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F5-048 'Ver mi evolución' y 'Volver al plan' no se parten en dos renglones a 360 px: cuando no entran lado a lado, se apilan", () => {
    const r = resumirSesion(plan(5), todas(5, 3));
    render(<Resumen datos={{ ...r, cuenta: "series", nombres: {}, proximas: [] }} />);
    const fila = screen.getByRole("link", { name: "Ver mi evolución" }).parentElement;
    expect(fila).toHaveClass("resumen-cierre-salidas", "ventana-acciones-derecha");
    // La regla de la fila del cierre gana a la grilla de dos columnas de la ventana (misma especificidad, va después).
    const iFila = css.search(/\.ventana \.resumen-cierre-salidas\.ventana-acciones-derecha\s*\{[^}]*flex-wrap:\s*wrap/);
    const iGrilla = css.search(/\.ventana \.ventana-acciones-derecha:has\(> :nth-child\(2\)\)\s*\{/);
    expect(iFila).toBeGreaterThan(iGrilla);
    expect(iGrilla).toBeGreaterThan(-1);
    const base = css.match(
      /\.ventana \.resumen-cierre-salidas\.ventana-acciones-derecha > a\s*\{[^}]*flex:\s*1 1 ([\d.]+)rem/,
    );
    // Cada botón pide al menos 13 rem: a 360 px los dos no entran en una fila y van uno debajo del otro, a todo el ancho.
    expect(Number(base?.[1])).toBeGreaterThanOrEqual(13);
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
    expect(await screen.findByRole("status")).toHaveTextContent(/^Sesión completa$/);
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

  async function abrir(
    cambios: Partial<{ marcar: (m: string[]) => Promise<void>; terminar: () => Promise<DatosResumen> }> = {},
  ) {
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
    const registrados = {
      marcar: vi.fn(cambios.marcar ?? servicios.marcar),
      terminar: vi.fn(cambios.terminar ?? servicios.terminar),
    };
    render(<Movilidad sesion={sesion} titulo="Movilidad y postura" pasos={pasos} duena servicios={registrados} />);
    return registrados;
  }

  /** "Listo" en los primeros `n` ejercicios. */
  const listoEnLos = (n: number) => {
    for (const p of pasos.slice(0, n)) fireEvent.click(screen.getByRole("button", { name: `Listo: ${p.nombre}` }));
  };

  it("TST-F5-023 con los 6 ejercicios marcados como hechos la sesión queda completa", async () => {
    await abrir();
    listoEnLos(5);
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5"));
    // TASK-D4-70: el sexto se marca y se termina con el "Terminar" de la tarjeta, sin pantalla intermedia.
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("completa");
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).toHaveLength(6);
  });

  it("TST-F5-089 la sesión de movilidad no muestra 'Hechos:' y el avance sigue en la barra y en 'Ejercicio N de M'", async () => {
    await abrir();
    expect(screen.queryByText(/Hechos:/)).toBeNull();
    listoEnLos(2);
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2"));
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "2 de 6");
    expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 3 de 6");
    expect(screen.queryByText(/Hechos:/)).toBeNull();
  });

  it("TST-F5-024 'Terminar' se dibuja secundario sin ningún ejercicio hecho y principal desde el primero (TASK-D4-61)", async () => {
    await abrir();
    expect(screen.getByRole("button", { name: "Terminar" })).not.toHaveClass("primario");
    const primero = pasos[0];
    if (primero === undefined) throw new Error("sin pasos");
    fireEvent.click(screen.getByRole("button", { name: `Listo: ${primero.nombre}` }));
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1"));
    expect(screen.getByRole("button", { name: "Terminar" })).toHaveClass("primario");
  });

  it("TST-F5-024 con 4 marcados y 'Terminar' de abajo queda incompleta con 4 de 6", async () => {
    await abrir();
    listoEnLos(4);
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4"));
    // Antes del último se sigue terminando antes de tiempo con el "Terminar" de abajo.
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión incompleta")).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("incompleta");
  });

  it("TST-F5-024 con 4 marcados y los 2 que faltan pasados queda incompleta con 4 de 6", async () => {
    await abrir();
    listoEnLos(4);
    // Los 2 que faltan se pasan sin marcar (TASK-D4-68: la sesión ya no tiene la lista plegable); "Pasar" en el último termina.
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 4" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 5" }));
    expect(await screen.findByText("Sesión incompleta")).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("incompleta");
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
    for (const p of pasos.slice(1, 5)) fireEvent.click(screen.getByRole("button", { name: `Listo: ${p.nombre}` }));
    await waitFor(() =>
      expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent(
        "Ejercicio 6 de 6",
      ),
    );
    // El último se marca y termina con el "Terminar" de la tarjeta (TASK-D4-70).
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión incompleta")).toBeInTheDocument();
    expect((await db.sesiones.get("ses-mov"))?.estado).toBe("incompleta");
    expect((await db.sesiones.get("ses-mov"))?.marcasHecho).not.toContain(pasos[0]?.clave);
  });

  const enElUltimo = async (cambios: Parameters<typeof abrir>[0] = {}) => {
    const r = await abrir(cambios);
    listoEnLos(5);
    await waitFor(() => expect(screen.getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeInTheDocument());
    return r;
  };

  it("TST-F5-087 en el último ejercicio la tarjeta ofrece 'Pasar' y 'Terminar', sin 'Listo' ni otro 'Terminar'", async () => {
    await enElUltimo();
    const tarjeta = screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" });
    expect(within(tarjeta).getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeInTheDocument();
    expect(within(tarjeta).getByRole("button", { name: "Terminar" })).toHaveClass("primario");
    expect(screen.queryByRole("button", { name: /^Listo/ })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Terminar" })).toHaveLength(1);
  });

  it("TST-F5-087 'Terminar' en el último lo marca, deja la sesión completa con 6 de 6 y muestra el resumen sin la pantalla final", async () => {
    await enElUltimo();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
    expect(screen.queryByText(/Listo: hiciste/)).toBeNull();
    expect(screen.queryByText(/^Hechos:/)).toBeNull();
    const guardada = await db.sesiones.get("ses-mov");
    expect(guardada?.estado).toBe("completa");
    expect(guardada?.marcasHecho).toContain(pasos[5]?.clave);
  });

  it("TST-F5-087 un doble toque en 'Terminar' marca y termina una sola vez", async () => {
    const { marcar, terminar } = await enElUltimo();
    const boton = screen.getByRole("button", { name: "Terminar" });
    fireEvent.click(boton);
    fireEvent.click(boton);
    await screen.findByText("Sesión completa");
    expect(marcar).toHaveBeenCalledTimes(6);
    expect(terminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-087 mientras guarda, 'Pasar' y 'Terminar' de la tarjeta no responden", async () => {
    let soltar: () => void = () => undefined;
    const { terminar } = await enElUltimo({
      marcar: () =>
        new Promise<void>((resolver) => {
          soltar = resolver;
        }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(screen.getByRole("button", { name: "Terminar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeDisabled();
    expect(terminar).not.toHaveBeenCalled();
    await act(async () => soltar());
  });

  it("TST-F5-088 'Pasar' en el último termina la sesión sin marcarlo: incompleta con 5 de 6 y con el resumen", async () => {
    await enElUltimo();
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 5" }));
    expect(await screen.findByText("Sesión incompleta")).toBeInTheDocument();
    const guardada = await db.sesiones.get("ses-mov");
    expect(guardada?.estado).toBe("incompleta");
    expect(guardada?.marcasHecho).not.toContain(pasos[5]?.clave);
  });

  it("TST-F5-088 si no se puede guardar la marca, 'Terminar' no termina: sigue en el ejercicio con el aviso y se puede reintentar", async () => {
    let falla = false;
    const { terminar } = await enElUltimo({
      marcar: async () => {
        if (falla) throw new Error("sin lugar");
      },
    });
    falla = true;
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(terminar).not.toHaveBeenCalled();
    expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 6 de 6");
    expect(screen.getByRole("button", { name: "Terminar" })).toBeEnabled();
    falla = false;
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
  });

  const resumenCompleto: DatosResumen = {
    hechas: 6,
    planificadas: 6,
    completa: true,
    cortados: [],
    cuenta: "ejercicios",
    nombres: {},
    proximas: [],
  };

  it("TST-F5-088 si falla el cierre después de guardar la marca, sigue la tarjeta del último con el aviso y el reintento solo repite el cierre", async () => {
    let falla = false;
    const { terminar, marcar } = await enElUltimo({
      terminar: async () => {
        if (falla) throw new Error("cierre");
        return resumenCompleto;
      },
    });
    const marcasAntes = marcar.mock.calls.length;
    falla = true;
    screen.getByRole("button", { name: "Terminar" }).focus();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.queryByText(/Sesión completa/)).toBeNull();
    expect(screen.queryByText(/Listo: hiciste/)).toBeNull();
    expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 6 de 6");
    expect(screen.getAllByRole("button", { name: "Terminar" })).toHaveLength(1);
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminar" })).toHaveFocus());
    expect(marcar).toHaveBeenCalledTimes(marcasAntes + 1);
    falla = false;
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
    expect(terminar).toHaveBeenCalledTimes(2);
    expect(marcar).toHaveBeenCalledTimes(marcasAntes + 1);
  });

  it("TST-F5-088 'Pasar' en el último con el cierre fallido: aviso, sigue en el ejercicio y se puede reintentar", async () => {
    let falla = true;
    const { terminar } = await enElUltimo({
      terminar: async () => {
        if (falla) throw new Error("cierre");
        return { ...resumenCompleto, hechas: 5, completa: false };
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 5" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 6 de 6");
    await waitFor(() => expect(screen.getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeEnabled());
    falla = false;
    fireEvent.click(screen.getByRole("button", { name: "Pasar: Ejercicio 5" }));
    expect(await screen.findByText("Sesión incompleta")).toBeInTheDocument();
    expect(terminar).toHaveBeenCalledTimes(2);
  });

  it("TST-F5-138 sin espacio, tildar o terminar la movilidad avisa en palabras qué hacer y la sesión sigue abierta", async () => {
    const sinEspacio = new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO");
    let fallaMarca = false;
    let fallaCierre = true;
    const { terminar } = await enElUltimo({
      marcar: async () => {
        if (fallaMarca) throw sinEspacio;
      },
      terminar: async () => {
        if (fallaCierre) throw sinEspacio;
        return resumenCompleto;
      },
    });
    // Tildar el último con "Terminar": la marca no se guarda.
    fallaMarca = true;
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_SIN_ESPACIO);
    expect(aviso).toHaveTextContent(/sin espacio/);
    expect(aviso).toHaveTextContent(/Liberá espacio/);
    expect(aviso).toHaveTextContent(/exportá un respaldo desde Mis datos/);
    expect(aviso).not.toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(terminar).not.toHaveBeenCalled();
    expect(screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" })).toHaveTextContent("Ejercicio 6 de 6");
    // La marca se guarda y el cierre no: el mismo aviso, y la sesión sigue en el último.
    fallaMarca = false;
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminar" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_SIN_ESPACIO);
    expect(screen.queryByText("Sesión completa")).toBeNull();
    fallaCierre = false;
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminar" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
  });

  it("TST-F5-087 mientras se guarda el cierre, el 'Terminar' de abajo (antes del último) está deshabilitado", async () => {
    let soltar: (d: DatosResumen) => void = () => undefined;
    const { terminar } = await abrir({
      terminar: () =>
        new Promise<DatosResumen>((resolver) => {
          soltar = resolver;
        }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Terminar" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(terminar).toHaveBeenCalledTimes(1);
    await act(async () => soltar({ ...resumenCompleto, hechas: 0, completa: false }));
  });

  it("TST-F5-087 sin ser la dueña, en el último ejercicio los botones de la tarjeta están deshabilitados y no hay otro 'Terminar'", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-mov-3",
      tipo: "movilidad",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      chequeoZonas: [],
    });
    const terminar = vi.fn();
    render(
      <Movilidad
        sesion={{ ...sesion, marcasHecho: pasos.slice(0, 5).map((p) => p.clave) }}
        titulo="Movilidad y postura"
        pasos={pasos}
        duena={false}
        servicios={{ marcar: vi.fn(), terminar }}
      />,
    );
    expect(screen.getByRole("button", { name: "Pasar: Ejercicio 5" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Terminar" })).toBeDisabled();
    expect(screen.getAllByRole("button", { name: "Terminar" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(terminar).not.toHaveBeenCalled();
  });

  it("TST-F5-087 una sesión de un solo ejercicio muestra 'Terminar' en la tarjeta desde el inicio", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-mov-4",
      tipo: "movilidad",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      chequeoZonas: [],
    });
    const marcar = vi.fn().mockResolvedValue(undefined);
    const terminar = vi.fn().mockResolvedValue({ ...resumenCompleto, hechas: 1, planificadas: 1 });
    render(
      <Movilidad
        sesion={sesion}
        titulo="Movilidad y postura"
        pasos={pasos.slice(0, 1)}
        duena
        servicios={{ marcar, terminar }}
      />,
    );
    const tarjeta = screen.getByRole("article", { name: "Ejercicio actual: Ejercicios" });
    expect(tarjeta).toHaveTextContent("Ejercicio 1 de 1");
    expect(within(tarjeta).getByRole("button", { name: "Terminar" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Terminar" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    expect(marcar).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-087 una sesión retomada con todo marcado muestra 'Listo: hiciste todos los ejercicios.' y un solo 'Terminar'", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-mov-2",
      tipo: "movilidad",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      chequeoZonas: [],
    });
    const hecha = { ...sesion, marcasHecho: pasos.map((p) => p.clave) };
    const terminar = vi.fn().mockResolvedValue({
      hechas: 6,
      planificadas: 6,
      completa: true,
      cortados: [],
      cuenta: "ejercicios",
      nombres: {},
      proximas: [],
    });
    render(
      <Movilidad
        sesion={hecha}
        titulo="Movilidad y postura"
        pasos={pasos}
        duena
        servicios={{ marcar: vi.fn(), terminar }}
      />,
    );
    expect(screen.getByRole("note")).toHaveTextContent("Listo: hiciste todos los ejercicios.");
    expect(screen.getAllByRole("button", { name: "Terminar" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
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

  it("el descanso es un disco que se descarga y el número late en los últimos 3 segundos (DES-D4-10, ideas originales)", () => {
    render(<Descanso segundos={60} avisar={vi.fn()} />);
    const carga = () => document.querySelector(".descanso-aro-carga") as SVGCircleElement;
    const largo = Number(carga().getAttribute("stroke-dasharray"));
    const vacio = () => Number(carga().getAttribute("stroke-dashoffset")) / largo;
    expect(vacio()).toBeCloseTo(0);
    pasar(30_000);
    expect(vacio()).toBeCloseTo(0.5);
    expect(screen.getByText("0:30")).not.toHaveClass("descanso-ultimos");
    pasar(27_000);
    expect(screen.getByText("0:03")).toHaveClass("descanso-ultimos");
    // Sumar 15 s vuelve a cargar el disco hasta lo que queda.
    fireEvent.click(screen.getByRole("button", { name: "+15 s" }));
    expect(screen.getByText("0:18")).not.toHaveClass("descanso-ultimos");
    expect(vacio()).toBeCloseTo(1 - 18 / 60);
    pasar(18_000);
    expect(screen.getByText("0:00")).not.toHaveClass("descanso-ultimos");
    expect(vacio()).toBeCloseTo(1);
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.descanso-tiempo output\.descanso-ultimos/,
    );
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
    expect(screen.queryByRole("region", { name: "Descanso" })).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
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
    const guardar = vi.fn<ServiciosSesion["guardar"]>((s, sobreTope) =>
      guardarSerie(c, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope }),
    );
    render(
      <Sesion
        datos={{ sesion, series: [], fichas: [fichaPress()], unidad: "kg", duena: true }}
        servicios={serviciosVacios({ guardar })}
      />,
    );
    // El descanso aparece cuando termina el guardado, que es asíncrono, y la cuenta corre desde un efecto. Si ese dibujo
    // queda fuera de `act`, React conecta el efecto un instante después de mostrar "1:30", y adelantar el reloj en ese
    // hueco no mueve la cuenta (así fallaba este test de a ratos en la CI). Por eso se espera el guardado dentro de `act`:
    // al salir, la cuenta ya está dibujada y corriendo.
    // La primera serie arranca sin RIR (TASK-F5-23): se elige antes, fuera del `act` que espera el guardado.
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      expect(guardar).toHaveBeenCalledTimes(1);
      await guardar.mock.results[0]?.value;
    });
    expect(screen.getByText("1:30")).toBeInTheDocument();
    pasar(40_000);
    expect(screen.getByText("0:50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await db.series.count()).toBe(2));
    expect(await screen.findByText("1:30")).toBeInTheDocument();
  });

  it("TST-F5-025 los tres botones van parejos en una fila de la barra y 'Avisarme al terminar' es la casilla de la app de 44 px (TASK-D4-62, TASK-F5-21)", () => {
    render(<Descanso segundos={60} />);
    const ventana = screen.getByRole("region", { name: "Descanso" });
    expect(ventana).toHaveClass("descanso-barra");
    const nombres = ["Pausar", "+15 s", "Saltear descanso"];
    const botones = nombres.map((n) => screen.getByRole("button", { name: n }));
    const fila = botones[0]?.parentElement;
    expect(fila).toHaveClass("descanso-botones");
    for (const b of botones) expect(b.parentElement).toBe(fila);
    expect(fila?.getAttribute("style")).toBeNull();
    // Tres columnas iguales también a 360 px (DES-D4-44 en la barra); en cero, sin "Pausar", dos mitades.
    expect(css).toMatch(
      /\.descanso-botones\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/,
    );
    expect(css).toMatch(
      /\.descanso-botones:has\(> :nth-child\(2\):last-child\)\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
    );
    // Ningún botón tiene objetivo menor de 44 px ni se parte: el alto mínimo lo da la regla de los botones.
    for (const b of botones) expect(b).toHaveStyle({ minHeight: "44px", minWidth: "44px" });
    // La casilla: mismo control, mismo nombre, dentro de la tarjeta de opción de la app (borde, 44 px o más).
    const casilla = screen.getByLabelText(/Avisarme al terminar/);
    expect(casilla).toHaveAttribute("type", "checkbox");
    const tarjeta = casilla.closest("label");
    expect(tarjeta).toHaveClass("opcion", "descanso-casilla");
    expect(tarjeta).toHaveAttribute("data-elegida", "false");
    expect(tarjeta?.getAttribute("style")).toBeNull();
    expect(ventana).toContainElement(tarjeta);
    expect(css).toMatch(/\.opcion\s*\{[^}]*min-height:\s*44px/);
    fireEvent.click(casilla);
    expect(casilla).toBeChecked();
    expect(tarjeta).toHaveAttribute("data-elegida", "true");
  });
});

describe("descanso en una barra que no tapa la serie y sobrevive a una recarga (REQ-F5-12, TASK-F5-21)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    vi.setSystemTime(new Date(2026, 11, 2, 12, 0));
  });

  const pasar = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const barra = () => screen.getByRole("region", { name: "Descanso" });

  /** Abre la sesión de fuerza con el press de 3 series y el guardado de verdad. */
  async function abrir() {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-b",
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const guardar = vi.fn<ServiciosSesion["guardar"]>((s, sobreTope) =>
      guardarSerie(c, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope }),
    );
    const mostrar = async () =>
      render(
        <Sesion
          datos={{ sesion, series: await db.series.toArray(), fichas: [fichaPress()], unidad: "kg", duena: true }}
          servicios={serviciosVacios({ guardar })}
        />,
      );
    await mostrar();
    // La primera serie arranca sin RIR (TASK-F5-23); la segunda repite el elegido.
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    return { guardar, mostrar };
  }

  /** Confirma la serie en pantalla y espera el guardado dentro de `act` (como TST-F5-026). */
  async function confirmar(guardar: ReturnType<typeof vi.fn<ServiciosSesion["guardar"]>>) {
    const antes = guardar.mock.calls.length;
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      await guardar.mock.results[antes]?.value;
    });
  }

  it("TST-F5-094 con la cuenta corriendo la serie siguiente se ve, se cambia y se confirma, y la barra no se lleva el foco", async () => {
    const { guardar } = await abrir();
    const hecha = screen.getByRole("button", { name: "Hecha" });
    hecha.focus();
    await confirmar(guardar);
    // Una barra, no una ventana: sin diálogo, sin foco atrapado y sin dejar el resto de la pantalla inerte.
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(barra()).not.toHaveAttribute("aria-modal");
    expect(barra().contains(document.activeElement)).toBe(false);
    expect(screen.getByRole("main")).not.toHaveAttribute("inert");
    expect(document.documentElement.dataset.descanso).toBe("curso");
    pasar(40_000);
    expect(within(barra()).getByText("0:50")).toBeInTheDocument();
    // La serie 2 está a la vista y se cambia con la cuenta corriendo.
    const reps = screen.getByLabelText(/^Repeticiones/);
    const valor = Number((reps as HTMLInputElement).value);
    fireEvent.click(screen.getByRole("button", { name: "Menos repeticiones" }));
    expect(reps).toHaveValue(String(valor - 1));
    await confirmar(guardar);
    expect(guardar).toHaveBeenCalledTimes(2);
    expect(guardar.mock.calls[1]?.[0].reps).toBe(valor - 1);
    expect(await db.series.count()).toBe(2);
    // Confirmar reinicia la cuenta (TST-F5-026).
    expect(within(barra()).getByText("1:30")).toBeInTheDocument();
    // El final de la página se puede llevar por encima de la barra.
    expect(css).toMatch(/html\[data-descanso="curso"\] body\s*\{[^}]*padding-bottom:[^}]*var\(--alto-descanso/);
    expect(css).toMatch(
      /\.descanso-barra\s*\{[^}]*position:\s*fixed;[^}]*bottom:\s*calc\(var\(--alto-nav\) \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
  });

  it("TST-F5-098 al volver a abrir la sesión, la cuenta corriendo sigue con lo que falta desde el fin original", async () => {
    const { guardar, mostrar } = await abrir();
    await confirmar(guardar);
    pasar(40_000);
    expect(within(barra()).getByText("0:50")).toBeInTheDocument();
    // El sistema vuelve a cargar la página: la pantalla se va y vuelve 10 s después.
    cleanup();
    pasar(10_000);
    await mostrar();
    expect(within(barra()).getByText("0:40")).toBeInTheDocument();
    pasar(5_000);
    expect(within(barra()).getByText("0:35")).toBeInTheDocument();
  });

  it("TST-F5-098 la cuenta en pausa vuelve en pausa con lo que quedaba", async () => {
    const { guardar, mostrar } = await abrir();
    await confirmar(guardar);
    pasar(40_000);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    cleanup();
    pasar(60_000);
    await mostrar();
    expect(within(barra()).getByText("0:50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    pasar(5_000);
    expect(within(barra()).getByText("0:45")).toBeInTheDocument();
  });

  it("TST-F5-099 si el fin ya pasó, o si la persona lo salteó, al volver a abrir no aparece la barra", async () => {
    const { guardar, mostrar } = await abrir();
    await confirmar(guardar);
    pasar(40_000);
    cleanup();
    pasar(60_000);
    await mostrar();
    expect(screen.queryByRole("region", { name: "Descanso" })).toBeNull();
    expect(document.documentElement.dataset.descanso).toBeUndefined();
    // Saltear lo borra: tampoco vuelve aunque falte tiempo.
    await confirmar(guardar);
    expect(barra()).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Saltear descanso" }));
    cleanup();
    pasar(1_000);
    await mostrar();
    expect(screen.queryByRole("region", { name: "Descanso" })).toBeNull();
  });

  it("TST-F5-097 la sesión pide la pantalla encendida al abrir y la suelta al terminar", async () => {
    const soltar = vi.fn(async () => {});
    const request = vi.fn(async () => ({ released: false, release: soltar }));
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request } });
    try {
      const c = await ctx();
      const { sesion } = await empezarSesion(c, {
        id: "ses-w",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      });
      const terminar = async (): Promise<DatosResumen> => ({
        ...resumirSesion(sesion.fotoPlan, []),
        cuenta: "series",
        nombres: {},
        proximas: [],
      });
      render(
        <Sesion
          datos={{ sesion, series: [], fichas: [fichaPress()], unidad: "kg", duena: true }}
          servicios={serviciosVacios({ terminar })}
        />,
      );
      await act(async () => {});
      expect(request).toHaveBeenCalledWith("screen");
      expect(soltar).not.toHaveBeenCalled();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
      });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
      });
      expect(await screen.findByRole("heading", { name: "Sesión terminada" })).toBeInTheDocument();
      expect(soltar).toHaveBeenCalledTimes(1);
    } finally {
      Reflect.deleteProperty(navigator, "wakeLock");
    }
  });
});

describe("la barra del descanso se va sola en cero (REQ-F5-12, TASK-F5-21)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
    vi.setSystemTime(new Date(2026, 11, 2, 12, 0));
  });

  const pasar = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const barra = () => screen.queryByRole("region", { name: "Descanso" });

  it("TST-F5-095 en cero avisa una vez, dice que terminó y a los 4 s la barra se va sola", () => {
    const avisar = vi.fn();
    render(<Descanso segundos={5} avisar={avisar} />);
    fireEvent.click(screen.getByLabelText(/Avisarme al terminar/));
    pasar(5_000);
    expect(avisar).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Terminó el descanso/)).toBeInTheDocument();
    expect(document.documentElement.dataset.descanso).toBe("curso");
    pasar(CIERRE_TRAS_CERO_MS - 1);
    expect(barra()).toBeInTheDocument();
    pasar(1);
    expect(barra()).toBeNull();
    expect(document.documentElement.dataset.descanso).toBeUndefined();
    expect(avisar).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-096 '+15 s' antes de los 4 s del cero vuelve a poner la cuenta en marcha y la barra se queda", () => {
    render(<Descanso segundos={5} avisar={vi.fn()} />);
    pasar(5_000);
    pasar(CIERRE_TRAS_CERO_MS - 1_000);
    fireEvent.click(screen.getByRole("button", { name: "+15 s" }));
    expect(screen.getByText("0:15")).toBeInTheDocument();
    pasar(2_000);
    expect(barra()).toBeInTheDocument();
    expect(screen.getByText("0:13")).toBeInTheDocument();
    // Se va recién a los 4 s del cero nuevo.
    pasar(13_000);
    expect(screen.getByText("0:00")).toBeInTheDocument();
    pasar(CIERRE_TRAS_CERO_MS);
    expect(barra()).toBeNull();
  });

  it("TST-F5-094 un control que recibe el foco debajo de la barra se lleva por encima de ella", () => {
    render(
      <>
        <button type="button">Terminar sesión</button>
        <Descanso segundos={60} avisar={vi.fn()} />
      </>,
    );
    const barraVista = barra() as HTMLElement;
    const terminar = screen.getByRole("button", { name: "Terminar sesión" });
    // La barra empieza a 600 px; el botón termina a 650 px: con el foco quedaría tapado.
    vi.spyOn(barraVista, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 600, 360, 124));
    const caja = vi.spyOn(terminar, "getBoundingClientRect").mockReturnValue(new DOMRect(16, 606, 328, 44));
    const desplazar = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    terminar.focus();
    expect(desplazar).toHaveBeenCalledWith({ top: 58, behavior: "instant" });
    // Con el control ya por encima de la barra no se mueve nada.
    desplazar.mockClear();
    caja.mockReturnValue(new DOMRect(16, 500, 328, 44));
    terminar.blur();
    terminar.focus();
    expect(desplazar).not.toHaveBeenCalled();
    // Los controles de la propia barra no mueven la página.
    screen.getByRole("button", { name: "Pausar" }).focus();
    expect(desplazar).not.toHaveBeenCalled();
    desplazar.mockRestore();
  });

  it("TST-F5-095 en pausa la barra no se va sola", () => {
    render(<Descanso segundos={60} avisar={vi.fn()} />);
    pasar(10_000);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    pasar(120_000);
    expect(barra()).toBeInTheDocument();
    expect(screen.getByText("0:50")).toBeInTheDocument();
  });
});

describe("XP de la sesión en el resumen de cierre (REQ-F7-16, D124)", () => {
  const datos = (xp: DatosResumen["xp"]): DatosResumen => ({
    ...resumirSesion(plan(5), todas(5, 3)),
    cuenta: "series",
    nombres: {},
    proximas: [],
    ...(xp === undefined ? {} : { xp }),
  });

  it("TST-F7-046 nivel 3 con 500 XP y +120: dice '+120 XP', 'Nivel 3' y una barra con 'Te faltan 130 XP para el nivel 4'", () => {
    render(<Resumen datos={datos({ ganada: 120, nivel: 3, xpEnNivel: 170, xpParaSiguiente: 130 })} />);
    expect(screen.getByRole("heading", { name: "+120 XP" })).toBeInTheDocument();
    expect(screen.getByText("Nivel 3")).toBeInTheDocument();
    const barra = screen.getByRole("progressbar", { name: "Progreso al nivel 4" });
    expect(barra).toHaveAttribute("value", "170");
    expect(barra).toHaveAttribute("max", "300");
    expect(screen.getByText("Te faltan 130 XP para el nivel 4.")).toBeInTheDocument();
    // La barra de avance de la sesión sigue siendo la suya.
    expect(screen.getByRole("progressbar", { name: /Avance de la sesión/ })).toBeInTheDocument();
  });

  it("TST-F7-047 una segunda sesión de fuerza del día: '+0 XP' y que hoy ya sumó su sesión de fuerza, sin culpa ni urgencia", () => {
    render(
      <Resumen datos={datos({ ganada: 0, nivel: 2, xpEnNivel: 10, xpParaSiguiente: 240, motivo: "otra-fuerza" })} />,
    );
    expect(screen.getByRole("heading", { name: "+0 XP" })).toBeInTheDocument();
    expect(
      screen.getByText("Esta no suma XP porque la de fuerza de hoy ya contó. El entrenamiento queda guardado igual."),
    ).toBeInTheDocument();
    const texto = (document.body.textContent ?? "").replace(/Te faltan \d+ XP para el nivel \d+\./, "");
    expect(texto).not.toMatch(
      /te falt|faltaron|solo|sólo|apenas|deberías|perdiste|ya mismo|antes de que|última oportunidad|¡/i,
    );
    cleanup();
    render(
      <Resumen datos={datos({ ganada: 40, nivel: 2, xpEnNivel: 50, xpParaSiguiente: 200, motivo: "tope-diario" })} />,
    );
    expect(screen.getByText("Por hoy ya no suma más XP. Lo que hiciste queda guardado.")).toBeInTheDocument();
  });

  it("TST-F7-046 en el nivel máximo no hay barra del nivel; sin XP calculada el resumen se muestra igual", () => {
    render(<Resumen datos={datos({ ganada: 100, nivel: 100, xpEnNivel: 40_000, xpParaSiguiente: 0 })} />);
    expect(screen.getByText("Nivel 100")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar", { name: /Progreso al nivel/ })).toBeNull();
    expect(screen.queryByText(/Te faltan/)).toBeNull();
    cleanup();
    render(<Resumen datos={datos(undefined)} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^Sesión completa$/);
    expect(screen.queryByText(/\bXP\b/)).toBeNull();
  });
});

describe("misiones escondidas y XP por bloque, por el camino real (REQ-F8-11, DES-F8-03)", () => {
  const CLAVES = {
    cal: ["cal:EJ-A", "cal:EJ-B"],
    cierre: ["cierre:EJ-C"],
    calma: ["calma:EJ-D", "calma:EJ-E", "calma:EJ-F"],
  };
  const TODAS = [...CLAVES.cal, ...CLAVES.cierre, ...CLAVES.calma];
  const HOY = new Date(2026, 11, 2, 18, 0).getTime();
  const hechos = async () => {
    const h = await progreso.leerHechos(db);
    return xpTotal(h, HOY + 7_200_000);
  };

  /** Una sesión de fuerza de 1 serie, hecha, con las marcas pedidas; terminada con las claves de los bloques. */
  async function sesionTerminada(
    id: string,
    inicio: number,
    marcas: string[],
    /** `null`: terminada sin claves, como una sesión de antes del cambio. */
    claves: { cal: string[]; cierre: string[]; calma: string[] } | null = CLAVES,
  ) {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id,
      tipo: "fuerza",
      ahora: inicio,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: plan(1, 1),
      chequeoZonas: [],
    });
    await db.series.put({ ...serie(id, 0, 1), diaLogico: sesion.diaLogico, confirmadaEn: inicio + 60_000 });
    if (marcas.length > 0) await editarSesion(c, id, { marcasHecho: marcas }, inicio + 90_000);
    return terminarSesion(c, id, inicio + 120_000, "completa", claves ?? undefined);
  }

  it("TST-F8-033 terminar con los tres bloques marcados suma 100 de la sesión y 60 de los bloques, sin lista de misiones", async () => {
    expect(MISIONES_VISIBLES).toBe(false);
    const terminada = await sesionTerminada("ses-b", HOY, TODAS);
    const dia = terminada.diaLogico;
    expect((await db.misiones.toArray()).map((m) => m.id).sort()).toEqual(
      [`${dia}:B-CAL`, `${dia}:B-CALMA`, `${dia}:B-CIERRE`].sort(),
    );
    // La fila del día guarda las claves (también las de la vuelta a la calma) sin lista de misiones.
    const fila = await db.misionesDia.get(dia);
    expect(fila?.misiones).toEqual([]);
    expect(fila?.claves).toEqual(CLAVES);
    const r = await hechos();
    expect(r.eventos.find((e) => e.id === "ses-b")?.xp).toBe(100);
    expect(r.xp).toBe(160);
    // No se aceptan misiones de 1 toque, aunque una lista vieja de hoy la tenga.
    await db.misionesDia.put({ diaLogico: dia, misiones: ["M10", "M12", "M13"], guardadaEn: HOY });
    expect(await progreso.marcarMision(db, base.generacion, "M10", HOY + 200_000)).toBe(false);
    expect(await db.misiones.where("id").equals(`${dia}:M10`).count()).toBe(0);
  });

  it("TST-F8-033 la pantalla del plan no muestra el panel de misiones ni genera la lista del día", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const asegurar = vi.spyOn(progreso, "asegurarMisionesDelDia");
    const { container } = render(<MisionesHoy base={base} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(/Misiones de hoy/i)).toBeNull();
    expect(asegurar).not.toHaveBeenCalled();
    expect(await db.misionesDia.count()).toBe(0);
  });

  it("TST-F8-033 el resumen de los servicios reales muestra la XP de la sesión con sus bloques (+160)", async () => {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-real",
      tipo: "fuerza",
      ahora: Date.now() - 600_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    await db.series.put({
      ...serie("ses-real", 0, 1, { ejercicioId: PRESS.id, id: idDeSerie("ses-real", 0, PRESS.id, 1) }),
      diaLogico: sesion.diaLogico,
      confirmadaEn: Date.now() - 300_000,
    });
    await editarSesion(c, "ses-real", { marcasHecho: TODAS }, Date.now() - 200_000);
    const paso = (clave: string) => ({ clave, ejercicioId: clave.split(":")[1] ?? "", nombre: clave, segundos: 30 });
    const candado: Candado = {
      tomar: async () => true,
      seguirAqui: async () => true,
      soltar: vi.fn(),
      esDueno: () => true,
      estado: () => "dueno",
      alCambiar: () => () => undefined,
      cerrar: () => undefined,
    };
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno: {
        perfil: {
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
        },
        aptitudes: [],
      },
      sesion,
      plan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10, descansoSeg: 90 }],
      ejercicios: [PRESS],
      bloques: [
        { titulo: "Calentamiento", pasos: CLAVES.cal.map(paso) },
        { titulo: "Estiramientos", pasos: CLAVES.calma.map(paso) },
        { titulo: "Refuerzo de postura", pasos: CLAVES.cierre.map(paso) },
      ],
      alDeclarar: async () => undefined,
    });
    const resumen = await servicios.terminar();
    expect(resumen.xp).toEqual({ ganada: 160, nivel: 1, xpEnNivel: 160, xpParaSiguiente: 40 });
    expect(candado.soltar).toHaveBeenCalledTimes(1);
  });

  it("el resumen de los servicios reales trae la marca nueva del ejercicio que superó su mejor 1RM (DES-D4-21)", async () => {
    const c = await ctx();
    // Una sesión anterior: 50 kg × 8 (1RM 63,33 kg).
    await db.series.put({
      ...serie("ses-vieja", 0, 1, { ejercicioId: PRESS.id, id: idDeSerie("ses-vieja", 0, PRESS.id, 1) }),
      carga: 5000,
      cargaIngresada: 50,
      diaLogico: "2026-11-20",
      confirmadaEn: Date.now() - 20 * 86_400_000,
    });
    const { sesion } = await empezarSesion(c, {
      id: "ses-marca",
      tipo: "fuerza",
      ahora: Date.now() - 600_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    // Hoy: 60 kg × 8 (1RM 76 kg).
    await db.series.put({
      ...serie("ses-marca", 0, 1, { ejercicioId: PRESS.id, id: idDeSerie("ses-marca", 0, PRESS.id, 1) }),
      diaLogico: sesion.diaLogico,
      confirmadaEn: Date.now() - 300_000,
    });
    const candado: Candado = {
      tomar: async () => true,
      seguirAqui: async () => true,
      soltar: vi.fn(),
      esDueno: () => true,
      estado: () => "dueno",
      alCambiar: () => () => undefined,
      cerrar: () => undefined,
    };
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno: {
        perfil: {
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
        },
        aptitudes: [],
      },
      sesion,
      plan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10, descansoSeg: 90 }],
      ejercicios: [PRESS],
      bloques: [],
      alDeclarar: async () => undefined,
    });
    const resumen = await servicios.terminar();
    expect(resumen.marcas).toEqual([PRESS.id]);
  });

  it("TST-F9-064 terminar una sesión de fuerza con los servicios reales vuelve a pedir que el navegador no borre los datos", async () => {
    const c = await ctx();
    await db.meta.put({
      clave: "persistencia",
      valor: { concedida: false, avisoVisto: true, pedidoEn: Date.now() - 3_600_000 },
    });
    const { sesion } = await empezarSesion(c, {
      id: "ses-persist",
      tipo: "fuerza",
      ahora: Date.now() - 600_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const persist = vi.fn(async () => true);
    Object.defineProperty(navigator, "storage", { value: { persist }, configurable: true });
    try {
      const candado: Candado = {
        tomar: async () => true,
        seguirAqui: async () => true,
        soltar: vi.fn(),
        esDueno: () => true,
        estado: () => "dueno",
        alCambiar: () => () => undefined,
        cerrar: () => undefined,
      };
      const servicios = crearServiciosSesion({
        base,
        candado,
        entorno: {
          perfil: {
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
          },
          aptitudes: [],
        },
        sesion,
        plan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10, descansoSeg: 90 }],
        ejercicios: [PRESS],
        bloques: [],
        alDeclarar: async () => undefined,
      });
      await servicios.terminar();
      await waitFor(async () => expect((await leerPersistencia(db))?.concedida).toBe(true));
      expect(persist).toHaveBeenCalledTimes(1);
      expect((await leerPersistencia(db))?.avisoVisto).toBe(true);
    } finally {
      Reflect.deleteProperty(navigator, "storage");
    }
  });

  it("TST-F8-034 con 2 de 3 pasos de la vuelta a la calma no suma; una segunda sesión con todo el calentamiento lo suma una vez", async () => {
    const primera = await sesionTerminada("ses-1", HOY, ["calma:EJ-D", "calma:EJ-E"]);
    const dia = primera.diaLogico;
    expect(await db.misiones.count()).toBe(0);
    await sesionTerminada("ses-2", HOY + 3_600_000, [...CLAVES.cal]);
    expect((await db.misiones.toArray()).map((m) => m.id)).toEqual([`${dia}:B-CAL`]);
    const r = await hechos();
    // 100 de una sola sesión de fuerza en el día y 20 del calentamiento, una vez.
    expect(r.porDia[dia]).toBe(120);
    // Desmarcar un paso del calentamiento lo resta (D32).
    await editarSesion(await ctx(), "ses-2", { marcasHecho: ["cal:EJ-A"] }, HOY + 7_000_000);
    expect(await db.misiones.count()).toBe(0);
    expect((await hechos()).porDia[dia]).toBe(100);
  });

  it("TST-F8-035 con 3 misiones cumplidas ayer, borrar la sesión de hoy conserva los 60 de ayer y resta los 20 del calentamiento", async () => {
    const ayer = "2026-12-01";
    for (const m of ["M01", "M02", "M03"])
      await db.misiones.put({
        id: `${ayer}:${m}`,
        diaLogico: ayer,
        misionId: m,
        hechaEn: new Date(2026, 11, 1, 19).getTime(),
      });
    const hoy = await sesionTerminada("ses-hoy", HOY, [...CLAVES.cal]);
    expect((await hechos()).xp).toBe(60 + 100 + 20);
    await borrarSesion(await ctx(), "ses-hoy", HOY + 3_600_000);
    expect((await db.misiones.toArray()).map((m) => m.id).sort()).toEqual(
      [`${ayer}:M01`, `${ayer}:M02`, `${ayer}:M03`].sort(),
    );
    expect(await db.misiones.where("id").startsWith(`${hoy.diaLogico}:`).count()).toBe(0);
    expect((await hechos()).xp).toBe(60);
  });

  it("TST-F8-035 dos sesiones de fuerza del día con claves distintas: cada bloque lo sostiene la sesión que lo completó", async () => {
    // La 1 completa su calentamiento; la 2 tiene otras claves de calentamiento y no las completa.
    const OTRAS = { cal: ["cal:EJ-X", "cal:EJ-Y"], cierre: ["cierre:EJ-Z"], calma: [] };
    const primera = await sesionTerminada("ses-1", HOY, [...CLAVES.cal]);
    await sesionTerminada("ses-2", HOY + 3_600_000, ["cal:EJ-X"], OTRAS);
    const dia = primera.diaLogico;
    const ids = async () => (await db.misiones.toArray()).map((m) => m.id);
    expect(await ids()).toEqual([`${dia}:B-CAL`]);
    expect((await db.misionesDia.get(dia))?.clavesPorSesion).toEqual({ "ses-1": CLAVES, "ses-2": OTRAS });
    // Editar la 1 (sin tocar su calentamiento) reevalúa el día con las claves de cada sesión: B-CAL sigue.
    await editarSesion(await ctx(), "ses-1", { marcasHecho: [...CLAVES.cal, "cierre:EJ-C"] }, HOY + 7_000_000);
    expect(await ids()).toEqual([`${dia}:B-CAL`, `${dia}:B-CIERRE`]);
    // Borrar la 2 no resta lo que sostiene la 1, y saca sus claves de la fila del día.
    await borrarSesion(await ctx(), "ses-2", HOY + 7_100_000);
    expect(await ids()).toEqual([`${dia}:B-CAL`, `${dia}:B-CIERRE`]);
    expect((await db.misionesDia.get(dia))?.clavesPorSesion).toEqual({ "ses-1": CLAVES });
    // Borrar la 1 resta sus bloques.
    await borrarSesion(await ctx(), "ses-1", HOY + 7_200_000);
    expect(await ids()).toEqual([]);
    expect((await db.misionesDia.get(dia))?.clavesPorSesion).toEqual({});
  });

  it("TST-F8-035 editar un día viejo que solo tiene las claves del día (sin claves por sesión) no crea bloques", async () => {
    // Una sesión de antes del cambio: terminada sin claves, con el calentamiento completo marcado.
    const vieja = await sesionTerminada("ses-vieja", HOY, [...CLAVES.cal], null);
    const dia = vieja.diaLogico;
    await db.misionesDia.put({
      diaLogico: dia,
      misiones: [],
      guardadaEn: HOY,
      claves: { cal: CLAVES.cal, cierre: [] },
    });
    await editarSesion(await ctx(), "ses-vieja", { marcasHecho: [...CLAVES.cal, "cierre:EJ-C"] }, HOY + 7_000_000);
    expect(await db.misiones.count()).toBe(0);
    await progreso.cumplirSolas(db, base.generacion, HOY + 7_100_000);
    expect(await db.misiones.count()).toBe(0);
  });

  it("TST-F8-033 con las misiones escondidas, una lista vieja del día no se cumple sola: solo suman los bloques", async () => {
    const dia = "2026-12-02";
    await db.misionesDia.put({ diaLogico: dia, misiones: ["M01", "M04", "M20"], guardadaEn: HOY - 3_600_000 });
    await db.tests.put({ id: "t-hoy", tipo: "movilidad", fecha: HOY, valores: {}, completo: true, pesoCorporal: null });
    await sesionTerminada("ses-l", HOY, [...CLAVES.cal]);
    await progreso.cumplirSolas(db, base.generacion, HOY + 200_000);
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toEqual(["B-CAL"]);
    // La lista vieja queda guardada como estaba (no se borra ni se cambia).
    expect((await db.misionesDia.get(dia))?.misiones).toEqual(["M01", "M04", "M20"]);
  });

  it("TST-F8-035 un respaldo con bloques y claves de la vuelta a la calma se exporta e importa entero", async () => {
    const terminada = await sesionTerminada("ses-x", HOY, TODAS);
    const archivo = await construirArchivo(db, HOY + 200_000);
    const otra = await abrirBaseDePrueba();
    try {
      const preparada = prepararImportacion(archivo.texto, { ahora: HOY + 300_000 });
      await importarDatos(otra.db, otra.generacion, preparada, HOY + 300_000, {
        canal: () => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }),
      });
      expect((await otra.db.misiones.toArray()).map((m) => m.misionId).sort()).toEqual([
        "B-CAL",
        "B-CALMA",
        "B-CIERRE",
      ]);
      expect((await otra.db.misionesDia.get(terminada.diaLogico))?.claves).toEqual(CLAVES);
      expect((await otra.db.misionesDia.get(terminada.diaLogico))?.clavesPorSesion).toEqual({ "ses-x": CLAVES });
    } finally {
      await cerrarBaseDePrueba(otra);
    }
  });
});

describe("disco nuevo y XP que se carga en el resumen de cierre (DES-D4-21, ideas originales)", () => {
  const base = (): DatosResumen => ({
    ...resumirSesion(plan(5), todas(5, 3)),
    cuenta: "series",
    nombres: {},
    proximas: [],
  });

  it("TST-F4-046 una sesión que carga el par 3 de 4 lo muestra entrando en la barra, y el Plan ya lo da por visto", () => {
    localStorage.clear();
    const { container } = render(
      <Resumen datos={{ ...base(), semana: { semana: "2026-12-07", hechas: 3, planificadas: 4 } }} />,
    );
    const semana = screen.getByRole("region", { name: "Tu semana" });
    expect(semana).toHaveTextContent("Cargaste el par 3 de 4.");
    expect(container.querySelectorAll(".barra-semana-disco")).toHaveLength(8);
    expect(container.querySelectorAll(".barra-semana-disco.cargado")).toHaveLength(6);
    // Solo entra el par nuevo, un disco de cada lado; los dos pares de antes ya se vieron.
    expect(container.querySelectorAll(".barra-semana-disco.entra")).toHaveLength(2);
    expect(localStorage.getItem("argfit.barraVista")).toBe("2026-12-07|3");
    // Sin culpa: no dice cuánto falta.
    expect(semana.textContent).not.toMatch(/falt/i);
    localStorage.clear();
  });

  it("TST-F4-148 la sesión que completa la semana la festeja en el resumen, con el sello Semana completa", () => {
    localStorage.clear();
    const { container } = render(
      <Resumen datos={{ ...base(), semana: { semana: "2026-12-07", hechas: 4, planificadas: 4 } }} />,
    );
    const semana = screen.getByRole("region", { name: "Tu semana" });
    expect(semana).toHaveTextContent("Cargaste el par 4 de 4: barra cargada.");
    expect(container.querySelector(".barra-semana-svg")).toHaveAttribute("data-festejo", "true");
    expect(container.querySelector(".barra-semana-sello")).toHaveTextContent("Semana completa");
    // Ya lo vio: al volver al Plan no festeja de nuevo.
    expect(localStorage.getItem("argfit.barraVista")).toBe("2026-12-07|4");
    localStorage.clear();
  });

  it("TST-F4-046 sin disco nuevo (otra sesión del día, movilidad o sin datos) el resumen no muestra la barra", () => {
    render(<Resumen datos={base()} />);
    expect(screen.queryByRole("region", { name: "Tu semana" })).toBeNull();
  });

  it("TST-F7-046 la barra del nivel marca en amarillo el tramo que sumó la sesión, desde donde estaba", () => {
    const { container } = render(
      <Resumen datos={{ ...base(), xp: { ganada: 120, nivel: 3, xpEnNivel: 170, xpParaSiguiente: 130 } }} />,
    );
    // 170 de 300: antes estaba en 50 (17 %), la sesión suma hasta 170 (57 %).
    const previo = container.querySelector<HTMLElement>(".barra-xp-previo");
    const ganado = container.querySelector<HTMLElement>(".barra-xp-ganado");
    expect(previo?.style.width).toMatch(/^16\.66/);
    expect(ganado?.style.left).toMatch(/^16\.66/);
    expect(ganado?.style.width).toMatch(/^40(\.0+\d*)?%$/);
    expect(container.querySelector(".barra-xp")).toHaveAttribute("aria-hidden", "true");
    cleanup();
    // Si la sesión hizo subir de nivel, el tramo arranca en 0.
    const subio = render(
      <Resumen datos={{ ...base(), xp: { ganada: 120, nivel: 4, xpEnNivel: 30, xpParaSiguiente: 270 } }} />,
    );
    expect(subio.container.querySelector<HTMLElement>(".barra-xp-previo")?.style.width).toBe("0%");
    expect(subio.container.querySelector<HTMLElement>(".barra-xp-ganado")?.style.width).toMatch(/^10(\.0+\d*)?%$/);
  });
});

describe("marcas nuevas de hoy en el resumen de cierre (DES-D4-21, ideas originales)", () => {
  const datos = (o: Partial<DatosResumen> = {}): DatosResumen => ({
    ...resumirSesion(plan(2), todas(2, 3)),
    cuenta: "series",
    nombres: { "EJ-010": "Press banca", "EJ-011": "Sentadilla" },
    proximas: [],
    ...o,
  });

  it("lista los ejercicios con marca nueva, con su nombre", () => {
    render(<Resumen datos={datos({ marcas: ["EJ-011"] })} />);
    const marcas = screen.getByRole("region", { name: "Marcas nuevas de hoy" });
    const nombres = within(marcas)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(nombres).toEqual(["Sentadilla"]);
  });

  it("sin marcas no hay esa sección", () => {
    render(<Resumen datos={datos()} />);
    expect(screen.queryByRole("region", { name: "Marcas nuevas de hoy" })).toBeNull();
    render(<Resumen datos={datos({ marcas: [] })} />);
    expect(screen.queryByRole("region", { name: "Marcas nuevas de hoy" })).toBeNull();
  });
});

describe("terminar con una sola lectura del historial (TASK-F5-22)", () => {
  const DIA_MS = 86_400_000;
  const EJS = ["EJ-001", "EJ-025", "EJ-039", "EJ-006", "EJ-015"];
  const CLAVES = { cal: ["cal:EJ-A", "cal:EJ-B"], cierre: ["cierre:EJ-C"], calma: ["calma:EJ-D"] };
  const paso = (clave: string) => ({ clave, ejercicioId: clave.split(":")[1] ?? "", nombre: clave, segundos: 30 });

  /** Un año inventado: 200 sesiones de 20 series, misiones, tests, una pausa y los puntajes como los escribe la app. */
  async function sembrarAnio(ahora: number) {
    const sesiones: SesionGuardada[] = [];
    const series: Serie[] = [];
    for (let n = 0; n < 200; n++) {
      const inicio = ahora - (1 + Math.floor(n * 1.8)) * DIA_MS - 6 * 3_600_000;
      const id = `ses-gen-${String(n).padStart(3, "0")}`;
      const dia = new Date(inicio).toISOString().slice(0, 10);
      sesiones.push({
        id,
        tipo: "fuerza",
        diaLogico: dia,
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: n % 7 === 0 ? "incompleta" : "completa",
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: EJS.map((ejercicioId) => ({ ejercicioId, series: 4, repsMin: 6, repsMax: 10 })),
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      });
      EJS.forEach((ejercicioId, posicion) => {
        for (let numero = 1; numero <= 4; numero++)
          series.push({
            ...serie(id, posicion, numero, { ejercicioId, id: idDeSerie(id, posicion, ejercicioId, numero) }),
            diaLogico: dia,
            carga: 4000 + Math.floor((199 - n) / 20) * 250,
            cargaIngresada: (4000 + Math.floor((199 - n) / 20) * 250) / 100,
            confirmadaEn: inicio + posicion * 600_000 + numero * 90_000,
          });
      });
    }
    await db.transaction("rw", db.tables, async () => {
      await db.sesiones.bulkPut(sesiones);
      await db.series.bulkPut(series);
      await db.misiones.bulkPut(
        sesiones.flatMap((x) =>
          ["M01", "B-CAL"].map((m) => ({
            id: `${x.diaLogico}:${m}`,
            diaLogico: x.diaLogico,
            misionId: m,
            hechaEn: x.inicio,
          })),
        ),
      );
      await db.tests.bulkPut(
        Array.from({ length: 12 }, (_v, i) => ({
          id: `test-${i}`,
          tipo: "peso",
          fecha: ahora - (360 - i * 30) * DIA_MS,
          valores: {},
          completo: true,
          pesoCorporal: 75 + i / 10,
        })),
      );
      await db.pausas.put({
        id: "pausa-1",
        semanaDesde: "2026-08-03",
        semanaHasta: "2026-08-10",
        motivo: "viaje",
        terminoAntes: false,
      });
      await reescribirPuntajes(db, sesiones[sesiones.length - 1]?.diaLogico ?? "2026-01-01", ahora, [
        "fuerza",
        "disciplina",
      ]);
    });
  }

  /** La sesión de hoy con 5 series y todas las marcas de los bloques, lista para terminar con los servicios reales. */
  async function sesionDeHoy(ahora: number) {
    const c = await ctx();
    const { sesion } = await empezarSesion(c, {
      id: "ses-hoy",
      tipo: "fuerza",
      ahora: ahora - 3_600_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 5, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    for (let n = 1; n <= 5; n++)
      await guardarSerie(c, {
        serie: {
          ...serie("ses-hoy", 0, n, { ejercicioId: PRESS.id, id: idDeSerie("ses-hoy", 0, PRESS.id, n) }),
          diaLogico: sesion.diaLogico,
          carga: 7000,
          cargaIngresada: 70,
          confirmadaEn: ahora - 3_000_000 + n * 60_000,
        },
        modo: "kg",
        ejercicios: BIBLIOTECA,
        ahora: ahora - 3_000_000 + n * 60_000,
      });
    await editarSesion(
      c,
      "ses-hoy",
      { marcasHecho: [...CLAVES.cal, ...CLAVES.cierre, ...CLAVES.calma] },
      ahora - 60_000,
    );
    return (await db.sesiones.get("ses-hoy")) as SesionGuardada;
  }

  it("TST-F5-104 con un año de datos, los hechos de después salen de los de antes y son los mismos que leyendo todo de nuevo", async () => {
    const ahora = new Date(2026, 11, 2, 19, 0).getTime();
    await sembrarAnio(ahora);
    await sesionDeHoy(ahora);
    const antes = await progreso.leerHechos(db);
    const terminada = await terminarSesion(await ctx(), "ses-hoy", ahora, "completa", CLAVES);
    const derivados = await progreso.hechosTrasTerminar(db, antes, terminada);
    const releidos = await progreso.leerHechos(db);
    // Terminar cambió la sesión, sus misiones y los puntajes: lo derivado lo tiene que reflejar igual que una lectura nueva.
    expect(releidos.misiones.length).toBeGreaterThan(antes.misiones.length);
    expect(derivados).toEqual(releidos);
    expect(xpTotal(derivados, ahora)).toEqual(xpTotal(releidos, ahora));
  }, 60_000);

  it("TST-F5-104 terminar con los servicios reales da la misma XP que el cálculo de antes y lee las series enteras una sola vez", async () => {
    const ahora = new Date(2026, 11, 2, 19, 0).getTime();
    vi.useFakeTimers({ toFake: ["Date"], now: ahora });
    await sembrarAnio(ahora);
    const sesion = await sesionDeHoy(ahora);
    // El cálculo de antes: la XP leyendo todo el historial antes y después de terminar, con la misma hora.
    const xpAntesViejo = xpTotal(await progreso.leerHechos(db), ahora);
    const candado: Candado = {
      tomar: async () => true,
      seguirAqui: async () => true,
      soltar: vi.fn(),
      esDueno: () => true,
      estado: () => "dueno",
      alCambiar: () => () => undefined,
      cerrar: () => undefined,
    };
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno: {
        perfil: {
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
        },
        aptitudes: [],
      },
      sesion,
      plan: [{ ejercicioId: PRESS.id, series: 5, repsMin: 6, repsMax: 10, descansoSeg: 90 }],
      ejercicios: [PRESS],
      bloques: [
        { titulo: "Calentamiento", pasos: CLAVES.cal.map(paso) },
        { titulo: "Estiramientos", pasos: CLAVES.calma.map(paso) },
        { titulo: "Refuerzo de postura", pasos: CLAVES.cierre.map(paso) },
      ],
      alDeclarar: async () => undefined,
    });
    const enteras = vi.spyOn(db.series, "toArray");
    const resumen = await servicios.terminar();
    expect(enteras).toHaveBeenCalledTimes(1);
    enteras.mockRestore();
    const esperado = xpDeCierre(xpAntesViejo, xpTotal(await progreso.leerHechos(db), ahora));
    expect(esperado.ganada).toBeGreaterThan(0);
    expect(resumen.xp).toEqual(esperado);
  }, 60_000);
});
